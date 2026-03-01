import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey, { global: { headers: { Authorization: authHeader } } });

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Check usage limits
    const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
    const { data: usage } = await supabase
      .from("usage_tracking")
      .select("optimization_count")
      .eq("user_id", user.id)
      .eq("month", currentMonth)
      .single();

    const count = usage?.optimization_count ?? 0;
    // Free tier limit: 50/month (check subscription status for paid users later)
    if (count >= 50) {
      return new Response(JSON.stringify({ error: "Monthly optimization limit reached. Upgrade to Pro for unlimited optimizations.", limit_reached: true }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { shipment_ids, vehicle_id, green_routing } = await req.json();

    // Fetch shipments
    const { data: shipments } = await supabase.from("shipments").select("*").in("id", shipment_ids || []);
    const { data: vehicle } = vehicle_id
      ? await supabase.from("vehicles").select("*").eq("id", vehicle_id).single()
      : { data: null };

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const prompt = `You are a logistics route optimization engine. Given the following shipments and vehicle, generate an optimized route.

Shipments: ${JSON.stringify(shipments || [])}
Vehicle: ${JSON.stringify(vehicle || "any available")}
Green Routing Enabled: ${green_routing ? "Yes - optimize for minimum emissions, prefer eco-friendly paths" : "No"}

Return a JSON object with:
- name: string (route name)
- total_distance_km: number
- estimated_duration_minutes: number
- estimated_cost: number
- co2_saved_kg: number (estimated CO2 savings vs non-optimized)
- emissions_kg: number (estimated total emissions)
- waypoints: array of {lat, lng, address, order, shipment_id}
- optimization_notes: string (brief explanation of optimization strategy)`;

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: "You are a route optimization API. Always respond with valid JSON only, no markdown." },
          { role: "user", content: prompt },
        ],
        tools: [{
          type: "function",
          function: {
            name: "return_optimized_route",
            description: "Return the optimized route data",
            parameters: {
              type: "object",
              properties: {
                name: { type: "string" },
                total_distance_km: { type: "number" },
                estimated_duration_minutes: { type: "number" },
                estimated_cost: { type: "number" },
                co2_saved_kg: { type: "number" },
                emissions_kg: { type: "number" },
                waypoints: { type: "array", items: { type: "object", properties: { lat: { type: "number" }, lng: { type: "number" }, address: { type: "string" }, order: { type: "number" }, shipment_id: { type: "string" } } } },
                optimization_notes: { type: "string" },
              },
              required: ["name", "total_distance_km", "estimated_duration_minutes", "estimated_cost", "co2_saved_kg", "emissions_kg", "waypoints", "optimization_notes"],
              additionalProperties: false,
            },
          },
        }],
        tool_choice: { type: "function", function: { name: "return_optimized_route" } },
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        return new Response(JSON.stringify({ error: "AI rate limit exceeded. Please try again later." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      if (aiResponse.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      throw new Error(`AI gateway error: ${aiResponse.status}`);
    }

    const aiData = await aiResponse.json();
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
    const routeData = toolCall ? JSON.parse(toolCall.function.arguments) : null;

    if (!routeData) throw new Error("Failed to parse AI response");

    // Save route to database
    const { data: route, error: routeError } = await supabase.from("routes").insert({
      name: routeData.name,
      total_distance_km: routeData.total_distance_km,
      estimated_duration_minutes: routeData.estimated_duration_minutes,
      estimated_cost: routeData.estimated_cost,
      co2_saved_kg: routeData.co2_saved_kg,
      emissions_kg: routeData.emissions_kg,
      waypoints: routeData.waypoints,
      shipment_ids: shipment_ids,
      vehicle_id: vehicle_id || null,
      status: "optimized",
      optimized_at: new Date().toISOString(),
    }).select().single();

    if (routeError) throw routeError;

    // Increment usage counter
    await supabase.from("usage_tracking").upsert(
      { user_id: user.id, month: currentMonth, optimization_count: count + 1 },
      { onConflict: "user_id,month" }
    );

    return new Response(JSON.stringify({ route, optimization_notes: routeData.optimization_notes }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("optimize-route error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

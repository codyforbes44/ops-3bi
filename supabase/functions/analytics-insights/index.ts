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
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    // Verify user auth
    const userClient = createClient(supabaseUrl, supabaseKey, { global: { headers: { Authorization: authHeader } } });
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Fetch summary data
    const [shipmentsRes, routesRes, deliveriesRes, vehiclesRes] = await Promise.all([
      supabase.from("shipments").select("status, created_at, priority").limit(200),
      supabase.from("routes").select("total_distance_km, estimated_cost, co2_saved_kg, emissions_kg, status").limit(100),
      supabase.from("deliveries").select("status, delivered_at, picked_up_at, created_at").limit(200),
      supabase.from("vehicles").select("status, mileage_km, last_maintenance_date, type, capacity_kg").limit(50),
    ]);

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const prompt = `Analyze this logistics data and provide 4-6 actionable business insights.

Shipments (${shipmentsRes.data?.length || 0}): ${JSON.stringify(shipmentsRes.data?.slice(0, 50) || [])}
Routes (${routesRes.data?.length || 0}): ${JSON.stringify(routesRes.data?.slice(0, 30) || [])}
Deliveries (${deliveriesRes.data?.length || 0}): ${JSON.stringify(deliveriesRes.data?.slice(0, 50) || [])}
Vehicles (${vehiclesRes.data?.length || 0}): ${JSON.stringify(vehiclesRes.data || [])}

Focus on: cost-saving opportunities, underutilized vehicles, delivery performance patterns, sustainability improvements, and operational efficiency. If there's limited data, provide recommendations for getting started.`;

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: "You are a logistics analytics advisor. Return structured insights." },
          { role: "user", content: prompt },
        ],
        tools: [{
          type: "function",
          function: {
            name: "return_insights",
            description: "Return analytics insights",
            parameters: {
              type: "object",
              properties: {
                insights: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      title: { type: "string" },
                      description: { type: "string" },
                      category: { type: "string", enum: ["cost", "performance", "sustainability", "fleet", "operations"] },
                      impact: { type: "string", enum: ["high", "medium", "low"] },
                    },
                    required: ["title", "description", "category", "impact"],
                    additionalProperties: false,
                  },
                },
              },
              required: ["insights"],
              additionalProperties: false,
            },
          },
        }],
        tool_choice: { type: "function", function: { name: "return_insights" } },
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Try again later." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      if (aiResponse.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      throw new Error(`AI error: ${aiResponse.status}`);
    }

    const aiData = await aiResponse.json();
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
    const insightsData = toolCall ? JSON.parse(toolCall.function.arguments) : { insights: [] };

    return new Response(JSON.stringify(insightsData), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("analytics-insights error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

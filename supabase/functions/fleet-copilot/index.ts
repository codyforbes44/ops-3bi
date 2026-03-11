import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

async function getFleetContext(): Promise<string> {
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  const [vehicles, drivers, shipments, deliveries, routes] = await Promise.all([
    supabase.from("vehicles").select("id, name, status, fuel_level, mileage_km, type, fuel_type"),
    supabase.from("drivers").select("id, full_name, status, email"),
    supabase.from("shipments").select("id, status, priority, cargo_type, reference_number"),
    supabase.from("deliveries").select("id, status, delivered_at, created_at"),
    supabase.from("routes").select("id, status, total_distance_km, estimated_cost, co2_saved_kg"),
  ]);

  const vData = vehicles.data ?? [];
  const dData = drivers.data ?? [];
  const sData = shipments.data ?? [];
  const delData = deliveries.data ?? [];
  const rData = routes.data ?? [];

  const vByStatus: Record<string, number> = {};
  vData.forEach((v) => { vByStatus[v.status] = (vByStatus[v.status] || 0) + 1; });

  const dByStatus: Record<string, number> = {};
  dData.forEach((d) => { dByStatus[d.status] = (dByStatus[d.status] || 0) + 1; });

  const sByStatus: Record<string, number> = {};
  sData.forEach((s) => { sByStatus[s.status] = (sByStatus[s.status] || 0) + 1; });

  const delByStatus: Record<string, number> = {};
  delData.forEach((d) => { delByStatus[d.status] = (delByStatus[d.status] || 0) + 1; });

  const totalDelivered = delData.filter((d) => d.status === "delivered").length;
  const totalDel = delData.length;
  const onTimeRate = totalDel > 0 ? Math.round((totalDelivered / totalDel) * 100) : 0;

  const totalDistance = rData.reduce((acc, r) => acc + (r.total_distance_km || 0), 0);
  const totalCost = rData.reduce((acc, r) => acc + (r.estimated_cost || 0), 0);
  const totalCO2Saved = rData.reduce((acc, r) => acc + (r.co2_saved_kg || 0), 0);

  const avgFuel = vData.length > 0 ? Math.round(vData.reduce((a, v) => a + (v.fuel_level || 0), 0) / vData.length) : 0;

  return `
## Current Fleet Statistics (Live Data)

**Vehicles (${vData.length} total):** ${Object.entries(vByStatus).map(([k, v]) => `${v} ${k}`).join(", ")}
- Average fuel level: ${avgFuel}%
- Types: ${[...new Set(vData.map(v => v.type))].join(", ")}

**Drivers (${dData.length} total):** ${Object.entries(dByStatus).map(([k, v]) => `${v} ${k}`).join(", ")}

**Shipments (${sData.length} total):** ${Object.entries(sByStatus).map(([k, v]) => `${v} ${k}`).join(", ")}

**Deliveries (${totalDel} total):** ${Object.entries(delByStatus).map(([k, v]) => `${v} ${k}`).join(", ")}
- On-time delivery rate: ${onTimeRate}%

**Routes (${rData.length} total):**
- Total distance: ${Math.round(totalDistance)} km
- Total estimated cost: $${Math.round(totalCost)}
- CO₂ saved: ${Math.round(totalCO2Saved)} kg

**Top Drivers:** ${dData.slice(0, 5).map(d => d.full_name).join(", ")}
**Vehicle Names:** ${vData.slice(0, 8).map(v => `${v.name} (${v.status})`).join(", ")}
`;
}

const SYSTEM_PROMPT = `You are the 3BI.AI Fleet Copilot — an intelligent assistant that has real-time access to the company's fleet operations data. You can answer questions about vehicles, drivers, shipments, deliveries, routes, costs, and sustainability metrics.

When users ask about fleet data, reference the live statistics provided below. Be specific with numbers. Use emojis sparingly for visual appeal.

If asked about features, pricing, or how-to questions, help with those too:
- **Starter**: $49/mo (10 vehicles, 100 optimizations)
- **Professional**: $149/mo (50 vehicles, unlimited optimizations, AI, API)
- **Enterprise**: Custom pricing

Navigation tips: Dashboard (/dashboard), Fleet (/fleet), Drivers (/drivers), Routes (/routes), Shipments (/shipments), Deliveries (/deliveries), Analytics (/analytics), Settings (/settings)

Keep responses concise and actionable. Use bullet points for lists.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    // Fetch live fleet context
    const fleetContext = await getFleetContext();

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: SYSTEM_PROMPT + "\n\n" + fleetContext },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI service unavailable" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("fleet-copilot error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

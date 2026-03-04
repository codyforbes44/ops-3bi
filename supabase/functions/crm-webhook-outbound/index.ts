import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { shipment_id, status, driver_name, timestamp } = await req.json();

    if (!shipment_id || !status) {
      return new Response(JSON.stringify({ error: "Missing shipment_id or status" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Find all active CRM connections with outbound webhook URLs
    const { data: connections } = await supabase
      .from("crm_connections")
      .select("*")
      .eq("is_active", true)
      .not("webhook_url_outbound", "is", null);

    if (!connections || connections.length === 0) {
      return new Response(JSON.stringify({ message: "No outbound webhooks configured" }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const payload = {
      event_type: "delivery_status_update",
      data: {
        shipment_id,
        status,
        driver_name: driver_name || null,
        timestamp: timestamp || new Date().toISOString(),
        source: "RouteFlow",
      },
    };

    const results = [];

    for (const conn of connections) {
      if (!conn.webhook_url_outbound) continue;

      let success = false;
      let errorMsg = null;

      // Retry up to 3 times
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const resp = await fetch(conn.webhook_url_outbound, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

          if (resp.ok || resp.status < 500) {
            success = true;
            break;
          }
          errorMsg = `HTTP ${resp.status}`;
        } catch (e) {
          errorMsg = (e instanceof Error ? e.message : "Unknown error");
        }

        // Exponential backoff
        if (attempt < 2) await new Promise((r) => setTimeout(r, 1000 * Math.pow(2, attempt)));
      }

      // Log
      await supabase.from("crm_sync_logs").insert({
        user_id: conn.user_id,
        crm_connection_id: conn.id,
        direction: "outbound",
        event_type: "delivery_status_update",
        payload,
        status: success ? "success" : "error",
        error_message: errorMsg,
      });

      results.push({ connection_id: conn.id, success, error: errorMsg });
    }

    return new Response(JSON.stringify({ results }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e instanceof Error ? e.message : "Unknown error") }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});

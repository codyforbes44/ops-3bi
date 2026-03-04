import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { connection_id, event_type, payload } = body;

    if (!connection_id || !event_type) {
      return new Response(JSON.stringify({ error: "Missing connection_id or event_type" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: connection, error: connError } = await supabase
      .from("erp_connections")
      .select("*")
      .eq("id", connection_id)
      .eq("is_active", true)
      .single();

    if (connError || !connection || !connection.webhook_url_outbound) {
      await supabase.from("erp_sync_logs").insert({
        user_id: connection?.user_id || "00000000-0000-0000-0000-000000000000",
        erp_connection_id: connection_id,
        direction: "outbound",
        event_type,
        payload: payload || {},
        status: "error",
        error_message: "Connection not found or no outbound URL configured",
      });
      return new Response(JSON.stringify({ error: "Invalid connection or no outbound URL" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const outboundPayload = {
      event_type,
      timestamp: new Date().toISOString(),
      source: "routeflow",
      data: payload || {},
    };

    // Retry logic with exponential backoff
    let lastError = "";
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await fetch(connection.webhook_url_outbound, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(outboundPayload),
        });

        if (response.ok) {
          await supabase.from("erp_sync_logs").insert({
            user_id: connection.user_id,
            erp_connection_id: connection.id,
            direction: "outbound",
            event_type,
            payload: outboundPayload,
            status: "success",
          });

          return new Response(JSON.stringify({ success: true, attempt: attempt + 1 }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        lastError = `HTTP ${response.status}`;
      } catch (e) {
        lastError = (e instanceof Error ? e.message : "Unknown error");
      }

      if (attempt < 2) {
        await new Promise((r) => setTimeout(r, Math.pow(2, attempt) * 1000));
      }
    }

    // All retries failed
    await supabase.from("erp_sync_logs").insert({
      user_id: connection.user_id,
      erp_connection_id: connection.id,
      direction: "outbound",
      event_type,
      payload: outboundPayload,
      status: "error",
      error_message: `Failed after 3 attempts: ${lastError}`,
    });

    return new Response(JSON.stringify({ error: "Outbound webhook failed", details: lastError }), {
      status: 502,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: (error instanceof Error ? error.message : "Unknown error") }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

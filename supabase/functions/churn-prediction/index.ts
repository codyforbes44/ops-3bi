import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Get all users with their engagement data
    const { data: profiles } = await supabase.from("profiles").select("id, full_name, company, created_at");
    if (!profiles?.length) {
      return new Response(JSON.stringify({ predictions: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get usage data
    const { data: usage } = await supabase.from("usage_tracking").select("*");
    const { data: events } = await supabase.from("engagement_events").select("user_id, event_type, created_at").order("created_at", { ascending: false }).limit(500);

    // Build user summaries
    const userSummaries = profiles.map((p) => {
      const userUsage = usage?.filter((u) => u.user_id === p.id) || [];
      const userEvents = events?.filter((e) => e.user_id === p.id) || [];
      const totalOptimizations = userUsage.reduce((sum, u) => sum + u.optimization_count, 0);
      const lastEvent = userEvents[0]?.created_at || p.created_at;
      const daysSinceLastActivity = Math.floor((Date.now() - new Date(lastEvent).getTime()) / (1000 * 60 * 60 * 24));
      
      return {
        user_id: p.id,
        name: p.full_name || "Unknown",
        company: p.company || "N/A",
        total_optimizations: totalOptimizations,
        event_count: userEvents.length,
        days_since_last_activity: daysSinceLastActivity,
        account_age_days: Math.floor((Date.now() - new Date(p.created_at).getTime()) / (1000 * 60 * 60 * 24)),
      };
    });

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content: "You are a churn prediction analyst. Analyze user engagement data and return predictions.",
          },
          {
            role: "user",
            content: `Analyze these users for churn risk. Return a JSON array of predictions.\n\nUsers:\n${JSON.stringify(userSummaries, null, 2)}\n\nFor each user, return: { user_id, name, company, risk_score (low/medium/high), reason, recommended_action }`,
          },
        ],
        tools: [{
          type: "function",
          function: {
            name: "churn_predictions",
            description: "Return churn predictions for users",
            parameters: {
              type: "object",
              properties: {
                predictions: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      user_id: { type: "string" },
                      name: { type: "string" },
                      company: { type: "string" },
                      risk_score: { type: "string", enum: ["low", "medium", "high"] },
                      reason: { type: "string" },
                      recommended_action: { type: "string" },
                    },
                    required: ["user_id", "name", "risk_score", "reason", "recommended_action"],
                  },
                },
              },
              required: ["predictions"],
            },
          },
        }],
        tool_choice: { type: "function", function: { name: "churn_predictions" } },
      }),
    });

    if (!response.ok) {
      const t = await response.text();
      console.error("AI error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI service unavailable" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiData = await response.json();
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
    let predictions = [];
    if (toolCall?.function?.arguments) {
      try {
        predictions = JSON.parse(toolCall.function.arguments).predictions || [];
      } catch { predictions = []; }
    }

    return new Response(JSON.stringify({ predictions }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("churn-prediction error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

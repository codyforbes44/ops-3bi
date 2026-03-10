import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const today = new Date();
    const in7Days = new Date(today);
    in7Days.setDate(in7Days.getDate() + 7);

    const todayStr = today.toISOString().split("T")[0];
    const in7DaysStr = in7Days.toISOString().split("T")[0];

    // Find vehicles with next_maintenance_date within 7 days or past due
    const { data: vehicles, error } = await supabase
      .from("vehicles")
      .select("id, name, next_maintenance_date, last_maintenance_date, mileage_km")
      .not("next_maintenance_date", "is", null)
      .lte("next_maintenance_date", in7DaysStr)
      .order("next_maintenance_date", { ascending: true });

    if (error) throw error;

    if (!vehicles || vehicles.length === 0) {
      return new Response(
        JSON.stringify({ message: "No upcoming or overdue maintenance found.", alerts: [] }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const alerts = vehicles.map((v) => {
      const nextDate = new Date(v.next_maintenance_date);
      const diffDays = Math.ceil((nextDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      let severity: "overdue" | "due_today" | "upcoming";
      if (diffDays < 0) severity = "overdue";
      else if (diffDays === 0) severity = "due_today";
      else severity = "upcoming";

      return {
        vehicle_id: v.id,
        vehicle_name: v.name,
        next_maintenance_date: v.next_maintenance_date,
        days_until: diffDays,
        severity,
        mileage_km: v.mileage_km,
      };
    });

    // Log reminders to analytics_logs for dashboard consumption
    for (const alert of alerts) {
      await supabase.from("analytics_logs").insert({
        event_type: "maintenance_reminder",
        event_data: alert,
      });
    }

    return new Response(
      JSON.stringify({
        message: `${alerts.length} maintenance alert(s) generated.`,
        alerts,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

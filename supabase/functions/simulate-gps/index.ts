import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Chicago area bounding box
const CENTER = { lat: 41.865, lng: -87.63 };
const RADIUS = 0.04; // ~4km spread

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Fetch all vehicles
    const { data: vehicles, error: fetchError } = await supabase
      .from("vehicles")
      .select("id, name, current_lat, current_lng, tracking_status, speed_kmh, heading, fuel_level");

    if (fetchError) throw fetchError;

    if (!vehicles || vehicles.length === 0) {
      return new Response(
        JSON.stringify({ message: "No vehicles found. Creating sample vehicles." }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const updates = [];

    for (const v of vehicles) {
      // If no position yet, seed randomly around Chicago
      let lat = v.current_lat ?? CENTER.lat + (Math.random() - 0.5) * RADIUS * 2;
      let lng = v.current_lng ?? CENTER.lng + (Math.random() - 0.5) * RADIUS * 2;

      // Randomly decide status
      const rand = Math.random();
      let status: string;
      let speed: number;

      if (rand < 0.6) {
        status = "moving";
        speed = 15 + Math.random() * 60; // 15-75 km/h
      } else if (rand < 0.85) {
        status = "idle";
        speed = 0;
      } else {
        status = "stopped";
        speed = 0;
      }

      // Move if moving — simulate ~1 second of travel
      if (status === "moving") {
        const heading = v.heading ?? Math.random() * 360;
        const headingRad = (heading * Math.PI) / 180;
        // ~speed km/h for 5 seconds in degrees
        const dist = (speed / 3600) * 5 * (1 / 111); // degrees per 5 seconds
        lat += Math.cos(headingRad) * dist;
        lng += Math.sin(headingRad) * dist / Math.cos((lat * Math.PI) / 180);

        // Keep within bounds, bounce heading if out of range
        let newHeading = heading + (Math.random() - 0.5) * 40; // drift ±20°
        if (lat > CENTER.lat + RADIUS || lat < CENTER.lat - RADIUS) {
          newHeading = 360 - newHeading;
          lat = Math.max(CENTER.lat - RADIUS, Math.min(CENTER.lat + RADIUS, lat));
        }
        if (lng > CENTER.lng + RADIUS || lng < CENTER.lng - RADIUS) {
          newHeading = 180 - newHeading;
          lng = Math.max(CENTER.lng - RADIUS, Math.min(CENTER.lng + RADIUS, lng));
        }

        // Slowly drain fuel for moving vehicles
        const currentFuel = (v as Record<string, unknown>).fuel_level as number | null;
        const newFuel = currentFuel != null ? Math.max(5, currentFuel - Math.random() * 0.5) : 50 + Math.random() * 50;

        const { error } = await supabase
          .from("vehicles")
          .update({
            current_lat: lat,
            current_lng: lng,
            speed_kmh: Math.round(speed * 10) / 10,
            heading: ((newHeading % 360) + 360) % 360,
            tracking_status: status,
            position_updated_at: new Date().toISOString(),
            fuel_level: Math.round(newFuel * 10) / 10,
          })
          .eq("id", v.id);

        if (error) throw error;
        updates.push({ id: v.id, name: v.name, status, speed: Math.round(speed) });
      } else {
        const { error } = await supabase
          .from("vehicles")
          .update({
            current_lat: lat,
            current_lng: lng,
            speed_kmh: 0,
            tracking_status: status,
            position_updated_at: new Date().toISOString(),
          })
          .eq("id", v.id);

        if (error) throw error;
        updates.push({ id: v.id, name: v.name, status, speed: 0 });
      }
    }

    return new Response(
      JSON.stringify({ updated: updates.length, vehicles: updates }),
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

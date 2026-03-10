import { supabase } from "@/integrations/supabase/client";

export interface GeofenceViolationRow {
  id: string;
  geofence_id: string;
  vehicle_id: string;
  violation_type: string;
  vehicle_lat: number;
  vehicle_lng: number;
  acknowledged: boolean;
  created_at: string;
  geofence_name: string;
  geofence_color: string | null;
  vehicle_name: string;
}

export async function fetchGeofenceViolations(): Promise<GeofenceViolationRow[]> {
  // Fetch violations with joined geofence + vehicle names
  const { data, error } = await supabase
    .from("geofence_violations")
    .select("*, geofences(name, color), vehicles(name)")
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) throw error;

  return (data ?? []).map((row: Record<string, unknown>) => {
    const geofence = row.geofences as Record<string, unknown> | null;
    const vehicle = row.vehicles as Record<string, unknown> | null;
    return {
      id: row.id as string,
      geofence_id: row.geofence_id as string,
      vehicle_id: row.vehicle_id as string,
      violation_type: row.violation_type as string,
      vehicle_lat: row.vehicle_lat as number,
      vehicle_lng: row.vehicle_lng as number,
      acknowledged: row.acknowledged as boolean,
      created_at: row.created_at as string,
      geofence_name: (geofence?.name as string) ?? "Unknown Zone",
      geofence_color: (geofence?.color as string) ?? null,
      vehicle_name: (vehicle?.name as string) ?? "Unknown Vehicle",
    };
  });
}

export async function acknowledgeViolation(id: string) {
  const { error } = await supabase
    .from("geofence_violations")
    .update({ acknowledged: true })
    .eq("id", id);
  if (error) throw error;
}

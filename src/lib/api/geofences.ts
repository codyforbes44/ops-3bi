import { supabase } from "@/integrations/supabase/client";

export interface Geofence {
  id: string;
  name: string;
  zone_type: "circle" | "polygon" | "preset";
  center_lng: number | null;
  center_lat: number | null;
  radius_km: number | null;
  polygon_coords: number[][] | null;
  color: string;
  is_active: boolean;
  user_id: string;
  created_at: string;
}

export interface GeofenceViolation {
  id: string;
  geofence_id: string;
  vehicle_id: string;
  violation_type: string;
  vehicle_lat: number;
  vehicle_lng: number;
  created_at: string;
  acknowledged: boolean;
}

export async function fetchGeofences(): Promise<Geofence[]> {
  const { data, error } = await supabase
    .from("geofences")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as Geofence[];
}

export async function insertGeofence(geofence: {
  name: string;
  zone_type: string;
  center_lng?: number;
  center_lat?: number;
  radius_km?: number;
  polygon_coords?: number[][];
  color?: string;
  user_id: string;
}) {
  const { data, error } = await supabase
    .from("geofences")
    .insert(geofence as Record<string, unknown>)
    .select()
    .single();
  if (error) throw error;
  return data as unknown as Geofence;
}

export async function deleteGeofence(id: string) {
  const { error } = await supabase.from("geofences").delete().eq("id", id);
  if (error) throw error;
}

export async function fetchViolations(limit = 20): Promise<GeofenceViolation[]> {
  const { data, error } = await supabase
    .from("geofence_violations")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as unknown as GeofenceViolation[];
}

export async function insertViolation(violation: {
  geofence_id: string;
  vehicle_id: string;
  violation_type: string;
  vehicle_lat: number;
  vehicle_lng: number;
  user_id: string;
}) {
  const { error } = await supabase
    .from("geofence_violations")
    .insert(violation as Record<string, unknown>);
  if (error) throw error;
}

/** Check if a point is inside a circle geofence */
export function isInsideCircle(
  lng: number,
  lat: number,
  centerLng: number,
  centerLat: number,
  radiusKm: number
): boolean {
  const R = 6371; // Earth radius in km
  const dLat = ((lat - centerLat) * Math.PI) / 180;
  const dLng = ((lng - centerLng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((centerLat * Math.PI) / 180) *
      Math.cos((lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c <= radiusKm;
}

/** Check if a point is inside a polygon (ray-casting) */
export function isInsidePolygon(lng: number, lat: number, polygon: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i][0], yi = polygon[i][1];
    const xj = polygon[j][0], yj = polygon[j][1];
    const intersect = yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

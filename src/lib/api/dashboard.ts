import { supabase } from "@/integrations/supabase/client";
import type { DashboardStats, MaintenanceAlert } from "@/types";
import { MAINTENANCE_ALERT_THRESHOLD_MS } from "@/lib/constants";

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const [v, s, d, r] = await Promise.all([
    supabase.from("vehicles").select("id", { count: "exact", head: true }),
    supabase.from("shipments").select("id", { count: "exact", head: true }),
    supabase.from("deliveries").select("id", { count: "exact", head: true }),
    supabase.from("routes").select("id", { count: "exact", head: true }),
  ]);
  return {
    vehicles: v.count ?? 0,
    shipments: s.count ?? 0,
    deliveries: d.count ?? 0,
    routes: r.count ?? 0,
  };
}

export async function fetchRecentShipments(limit = 5) {
  const { data, error } = await supabase
    .from("shipments")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function fetchMaintenanceAlerts(): Promise<MaintenanceAlert[]> {
  const { data } = await supabase
    .from("vehicles")
    .select("id, name, next_maintenance_date, mileage_km, status")
    .not("next_maintenance_date", "is", null)
    .order("next_maintenance_date", { ascending: true })
    .limit(5);
  if (!data) return [];
  return (data as MaintenanceAlert[]).filter((v) => {
    if (!v.next_maintenance_date) return false;
    return new Date(v.next_maintenance_date).getTime() - Date.now() < MAINTENANCE_ALERT_THRESHOLD_MS;
  });
}

export async function fetchOnboardingProgress(userId: string) {
  const { data } = await supabase
    .from("profiles")
    .select("onboarding_progress")
    .eq("id", userId)
    .single();
  return data?.onboarding_progress as { step: number; completed: boolean } | null;
}

export async function invokeChurnPrediction() {
  const { data, error } = await supabase.functions.invoke("churn-prediction");
  if (error) throw error;
  return data?.predictions ?? [];
}

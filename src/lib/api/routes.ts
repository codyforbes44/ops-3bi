import { supabase } from "@/integrations/supabase/client";
import type { Route } from "@/types";

export async function fetchRoutes(): Promise<Route[]> {
  const { data, error } = await supabase
    .from("routes")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function invokeOptimizeRoute(shipmentIds: string[], greenRouting: boolean) {
  const { data, error } = await supabase.functions.invoke("optimize-route", {
    body: { shipment_ids: shipmentIds, green_routing: greenRouting },
  });
  if (error) throw error;
  if (data?.error) {
    const err = new Error(data.limit_reached ? "Monthly limit reached. Upgrade to Pro." : data.error);
    throw err;
  }
  return data;
}

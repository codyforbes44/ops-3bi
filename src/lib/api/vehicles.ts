import { supabase } from "@/integrations/supabase/client";
import type { Vehicle, VehicleInsert } from "@/types";

export async function fetchVehicles(): Promise<Vehicle[]> {
  const { data, error } = await supabase
    .from("vehicles")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function insertVehicle(vehicle: VehicleInsert) {
  const { data, error } = await supabase.from("vehicles").insert(vehicle).select().single();
  if (error) throw error;
  return data;
}

export async function updateVehiclesStatus(ids: string[], status: string) {
  const { error } = await supabase
    .from("vehicles")
    .update({ status } as any)
    .in("id", ids);
  if (error) throw error;
}

export async function invokePredictMaintenance() {
  const { data, error } = await supabase.functions.invoke("predict-maintenance");
  if (error) throw error;
  if (data?.error) throw new Error(data.error);
  return data.predictions ?? [];
}

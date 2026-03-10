import { supabase } from "@/integrations/supabase/client";
import type { Driver, DriverInsert } from "@/types";

export async function fetchDrivers(): Promise<Driver[]> {
  const { data, error } = await supabase
    .from("drivers")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function insertDriver(driver: DriverInsert) {
  const { data, error } = await supabase.from("drivers").insert(driver).select().single();
  if (error) throw error;
  return data;
}

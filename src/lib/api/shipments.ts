import { supabase } from "@/integrations/supabase/client";
import type { Shipment, ShipmentInsert } from "@/types";

export async function fetchShipments(): Promise<Shipment[]> {
  const { data, error } = await supabase
    .from("shipments")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function fetchPendingShipments(limit = 20) {
  const { data, error } = await supabase
    .from("shipments")
    .select("id, reference_number, origin_address, destination_address")
    .eq("status", "pending")
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function insertShipment(shipment: ShipmentInsert) {
  const { data, error } = await supabase.from("shipments").insert(shipment).select().single();
  if (error) throw error;
  return data;
}

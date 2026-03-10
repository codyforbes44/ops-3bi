import { supabase } from "@/integrations/supabase/client";
import type { CRMConnection, CRMContact, CRMOrder, CRMSyncLog } from "@/types";

export async function fetchCRMConnections(): Promise<CRMConnection[]> {
  const { data, error } = await supabase.from("crm_connections").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function fetchCRMContacts(limit = 20): Promise<CRMContact[]> {
  const { data, error } = await supabase.from("crm_contacts").select("*").order("synced_at", { ascending: false }).limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function fetchCRMOrders(limit = 20): Promise<CRMOrder[]> {
  const { data, error } = await supabase.from("crm_orders").select("*").order("synced_at", { ascending: false }).limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function fetchCRMPendingOrders(limit = 5): Promise<CRMOrder[]> {
  const { data, error } = await supabase
    .from("crm_orders")
    .select("*")
    .eq("is_test", false)
    .in("status", ["pending", "processing"])
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function fetchCRMSyncLogs(limit = 50): Promise<CRMSyncLog[]> {
  const { data, error } = await supabase.from("crm_sync_logs").select("*").order("created_at", { ascending: false }).limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function createCRMConnection(params: { userId: string; provider: string; displayName: string; webhookUrl?: string }) {
  const { data, error } = await supabase
    .from("crm_connections")
    .insert({
      user_id: params.userId,
      provider: params.provider,
      display_name: params.displayName,
      webhook_url_outbound: params.webhookUrl || null,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateCRMConnection(id: string, updates: Partial<CRMConnection>) {
  const { error } = await supabase.from("crm_connections").update(updates).eq("id", id);
  if (error) throw error;
}

export async function deleteCRMConnection(id: string) {
  const { error } = await supabase.from("crm_connections").delete().eq("id", id);
  if (error) throw error;
}

export async function convertCRMOrderToShipment(order: CRMOrder) {
  const { error } = await supabase.from("shipments").insert({
    origin_address: "Warehouse",
    destination_address: order.shipping_address || "Address pending",
    priority: order.priority || "normal",
    notes: `From CRM order ${order.order_number || order.external_id}`,
    cargo_type: "general",
  });
  if (error) throw error;
  await supabase.from("crm_orders").update({ status: "processing" }).eq("id", order.id);
}

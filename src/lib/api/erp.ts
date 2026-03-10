import { supabase } from "@/integrations/supabase/client";
import type { ERPConnection, ERPInventory, ERPOrder, ERPSyncLog } from "@/types";

export async function fetchERPConnections(): Promise<ERPConnection[]> {
  const { data, error } = await supabase.from("erp_connections").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function fetchERPInventory(limit = 50): Promise<ERPInventory[]> {
  const { data, error } = await supabase.from("erp_inventory").select("*").order("synced_at", { ascending: false }).limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function fetchERPOrders(limit = 50): Promise<ERPOrder[]> {
  const { data, error } = await supabase.from("erp_orders").select("*").order("synced_at", { ascending: false }).limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function fetchERPSyncLogs(limit = 50): Promise<ERPSyncLog[]> {
  const { data, error } = await supabase.from("erp_sync_logs").select("*").order("created_at", { ascending: false }).limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function fetchERPLowStock(): Promise<ERPInventory[]> {
  const { data } = await supabase
    .from("erp_inventory")
    .select("*")
    .eq("is_test", false)
    .order("synced_at", { ascending: false })
    .limit(100);
  if (!data) return [];
  return data.filter((i) => i.quantity_on_hand < i.reorder_level && i.reorder_level > 0);
}

export async function fetchERPPendingOrderCount(): Promise<number> {
  const { count } = await supabase
    .from("erp_orders")
    .select("id", { count: "exact", head: true })
    .eq("is_test", false)
    .eq("status", "pending");
  return count ?? 0;
}

export async function createERPConnection(params: { userId: string; provider: string; displayName: string; webhookUrl?: string }) {
  const { data, error } = await supabase
    .from("erp_connections")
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

export async function updateERPConnection(id: string, updates: Partial<ERPConnection>) {
  const { error } = await supabase.from("erp_connections").update(updates).eq("id", id);
  if (error) throw error;
}

export async function deleteERPConnection(id: string) {
  const { error } = await supabase.from("erp_connections").delete().eq("id", id);
  if (error) throw error;
}

export async function convertERPOrderToShipment(order: ERPOrder, userId?: string) {
  const { error } = await supabase.from("shipments").insert({
    origin_address: "Warehouse",
    destination_address: order.shipping_address || "TBD",
    cargo_type: "erp_order",
    priority: order.priority,
    notes: `ERP Order: ${order.order_number || order.id}`,
    created_by: userId || null,
  });
  if (error) throw error;
  await supabase.from("erp_orders").update({ status: "processing" }).eq("id", order.id);
}

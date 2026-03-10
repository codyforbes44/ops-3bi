import { supabase } from "@/integrations/supabase/client";
import type { AuditLog, UserSetting } from "@/types";

export async function fetchUserSettings(userId: string): Promise<UserSetting[]> {
  const { data, error } = await supabase.from("user_settings").select("*").eq("user_id", userId);
  if (error) throw error;
  return data ?? [];
}

export async function upsertUserSetting(userId: string, key: string, value: string) {
  const { error } = await supabase.from("user_settings").upsert(
    { user_id: userId, setting_key: key, setting_value: value },
    { onConflict: "user_id,setting_key" }
  );
  if (error) throw error;
}

export async function updateProfile(userId: string, updates: { full_name: string; company: string; phone: string }) {
  const { error } = await supabase.from("profiles").update(updates).eq("id", userId);
  if (error) throw error;
}

export async function fetchAuditLogs(limit = 20): Promise<AuditLog[]> {
  const { data, error } = await supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function invokeAnalyticsInsights() {
  const { data, error } = await supabase.functions.invoke("analytics-insights");
  if (error) throw error;
  if (data?.error) throw new Error(data.error);
  return data.insights ?? [];
}

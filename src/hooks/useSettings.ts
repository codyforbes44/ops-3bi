import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import { fetchUserSettings, upsertUserSetting, updateProfile, fetchAuditLogs, invokeAnalyticsInsights } from "@/lib/api/settings";
import type { AnalyticsInsight } from "@/types";

export function useUserSettings(userId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.userSettings(userId ?? ""),
    queryFn: () => fetchUserSettings(userId!),
    enabled: !!userId,
  });
}

export function useSaveProfile() {
  return useMutation({
    mutationFn: ({ userId, updates }: { userId: string; updates: { full_name: string; company: string; phone: string } }) =>
      updateProfile(userId, updates),
  });
}

export function useSaveSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, settings }: { userId: string; settings: Array<{ key: string; value: string }> }) => {
      for (const s of settings) {
        await upsertUserSetting(userId, s.key, s.value);
      }
    },
    onSuccess: (_, variables) => queryClient.invalidateQueries({ queryKey: queryKeys.userSettings(variables.userId) }),
  });
}

export function useAuditLogs() {
  return useQuery({ queryKey: queryKeys.auditLogs, queryFn: () => fetchAuditLogs() });
}

export function useAnalyticsInsights() {
  return useMutation<AnalyticsInsight[], Error>({
    mutationFn: invokeAnalyticsInsights,
  });
}

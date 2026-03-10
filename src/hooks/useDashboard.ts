import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import { fetchDashboardStats, fetchRecentShipments, fetchMaintenanceAlerts, fetchOnboardingProgress, invokeChurnPrediction } from "@/lib/api/dashboard";
import { supabase } from "@/integrations/supabase/client";
import { useEffect } from "react";
import type { ChurnPrediction } from "@/types";

export function useDashboardStats() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: queryKeys.dashboardStats,
    queryFn: fetchDashboardStats,
  });

  useEffect(() => {
    const channel = supabase
      .channel("dashboard-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "shipments" }, () => {
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboardStats });
        queryClient.invalidateQueries({ queryKey: queryKeys.recentShipments });
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "vehicles" }, () => {
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboardStats });
        queryClient.invalidateQueries({ queryKey: queryKeys.maintenanceAlerts });
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "deliveries" }, () => {
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboardStats });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [queryClient]);

  return query;
}

export function useRecentShipments(limit = 5) {
  return useQuery({
    queryKey: queryKeys.recentShipments,
    queryFn: () => fetchRecentShipments(limit),
  });
}

export function useMaintenanceAlerts() {
  return useQuery({
    queryKey: queryKeys.maintenanceAlerts,
    queryFn: fetchMaintenanceAlerts,
  });
}

export function useOnboardingProgress(userId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.onboardingProgress(userId ?? ""),
    queryFn: () => fetchOnboardingProgress(userId!),
    enabled: !!userId,
  });
}

export function useChurnPrediction() {
  return useMutation<ChurnPrediction[], Error>({
    mutationFn: invokeChurnPrediction,
  });
}

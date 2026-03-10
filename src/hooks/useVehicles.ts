import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import { fetchVehicles, insertVehicle, invokePredictMaintenance, updateVehiclesStatus } from "@/lib/api/vehicles";
import { supabase } from "@/integrations/supabase/client";
import { useEffect } from "react";
import type { VehicleInsert, MaintenancePrediction } from "@/types";

export function useVehicles() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: queryKeys.vehicles,
    queryFn: fetchVehicles,
  });

  useEffect(() => {
    const channel = supabase
      .channel("fleet-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "vehicles" }, () => {
        queryClient.invalidateQueries({ queryKey: queryKeys.vehicles });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [queryClient]);

  return query;
}

export function useAddVehicle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vehicle: VehicleInsert) => insertVehicle(vehicle),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.vehicles }),
  });
}

export function useBulkUpdateVehicleStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ ids, status }: { ids: string[]; status: string }) => updateVehiclesStatus(ids, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.vehicles }),
  });
}

export function usePredictMaintenance() {
  return useMutation<MaintenancePrediction[], Error>({
    mutationFn: invokePredictMaintenance,
  });
}

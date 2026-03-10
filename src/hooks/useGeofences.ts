import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import {
  fetchGeofences,
  insertGeofence,
  deleteGeofence,
  fetchViolations,
  type Geofence,
} from "@/lib/api/geofences";

export type { Geofence };

export function useGeofences() {
  return useQuery({
    queryKey: queryKeys.geofences,
    queryFn: fetchGeofences,
  });
}

export function useAddGeofence() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: insertGeofence,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.geofences }),
  });
}

export function useDeleteGeofence() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteGeofence,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.geofences }),
  });
}

export function useGeofenceViolations() {
  return useQuery({
    queryKey: queryKeys.geofenceViolations,
    queryFn: () => fetchViolations(50),
    refetchInterval: 10000,
  });
}

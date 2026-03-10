import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import { fetchGeofenceViolations, acknowledgeViolation } from "@/lib/api/geofenceViolations";

export function useGeofenceViolations() {
  return useQuery({
    queryKey: queryKeys.geofenceViolations,
    queryFn: fetchGeofenceViolations,
  });
}

export function useAcknowledgeViolation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: acknowledgeViolation,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.geofenceViolations }),
  });
}

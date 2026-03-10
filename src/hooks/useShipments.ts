import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import { fetchShipments, fetchPendingShipments, insertShipment } from "@/lib/api/shipments";
import type { ShipmentInsert } from "@/types";

export function useShipments() {
  return useQuery({
    queryKey: queryKeys.shipments,
    queryFn: fetchShipments,
  });
}

export function usePendingShipments() {
  return useQuery({
    queryKey: queryKeys.pendingShipments,
    queryFn: () => fetchPendingShipments(),
  });
}

export function useAddShipment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (shipment: ShipmentInsert) => insertShipment(shipment),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.shipments }),
  });
}

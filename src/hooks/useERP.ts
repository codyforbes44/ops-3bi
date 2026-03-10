import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import {
  fetchERPConnections, fetchERPInventory, fetchERPOrders, fetchERPSyncLogs,
  fetchERPLowStock, fetchERPPendingOrderCount, createERPConnection,
  updateERPConnection, deleteERPConnection, convertERPOrderToShipment,
} from "@/lib/api/erp";
import type { ERPOrder } from "@/types";

export function useERPConnections() {
  return useQuery({ queryKey: queryKeys.erpConnections, queryFn: fetchERPConnections });
}

export function useERPInventory() {
  return useQuery({ queryKey: queryKeys.erpInventory, queryFn: () => fetchERPInventory() });
}

export function useERPOrders() {
  return useQuery({ queryKey: queryKeys.erpOrders, queryFn: () => fetchERPOrders() });
}

export function useERPSyncLogs() {
  return useQuery({ queryKey: queryKeys.erpSyncLogs, queryFn: () => fetchERPSyncLogs() });
}

export function useERPLowStock() {
  return useQuery({ queryKey: queryKeys.erpLowStock, queryFn: fetchERPLowStock });
}

export function useERPPendingOrderCount() {
  return useQuery({ queryKey: queryKeys.erpPendingOrderCount, queryFn: fetchERPPendingOrderCount });
}

export function useCreateERPConnection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createERPConnection,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.erpConnections }),
  });
}

export function useUpdateERPConnection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Record<string, unknown> }) => updateERPConnection(id, updates),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.erpConnections }),
  });
}

export function useDeleteERPConnection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteERPConnection,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.erpConnections }),
  });
}

export function useConvertERPOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ order, userId }: { order: ERPOrder; userId?: string }) => convertERPOrderToShipment(order, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.erpOrders });
      queryClient.invalidateQueries({ queryKey: queryKeys.shipments });
    },
  });
}

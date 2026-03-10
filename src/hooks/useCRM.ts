import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import {
  fetchCRMConnections, fetchCRMContacts, fetchCRMOrders, fetchCRMSyncLogs,
  fetchCRMPendingOrders, createCRMConnection, updateCRMConnection, deleteCRMConnection,
  convertCRMOrderToShipment,
} from "@/lib/api/crm";
import type { CRMOrder } from "@/types";

export function useCRMConnections() {
  return useQuery({ queryKey: queryKeys.crmConnections, queryFn: fetchCRMConnections });
}

export function useCRMContacts() {
  return useQuery({ queryKey: queryKeys.crmContacts, queryFn: () => fetchCRMContacts() });
}

export function useCRMOrders() {
  return useQuery({ queryKey: queryKeys.crmOrders, queryFn: () => fetchCRMOrders() });
}

export function useCRMPendingOrders() {
  return useQuery({ queryKey: queryKeys.crmPendingOrders, queryFn: () => fetchCRMPendingOrders() });
}

export function useCRMSyncLogs() {
  return useQuery({ queryKey: queryKeys.crmSyncLogs, queryFn: () => fetchCRMSyncLogs() });
}

export function useCreateCRMConnection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCRMConnection,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.crmConnections }),
  });
}

export function useUpdateCRMConnection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Record<string, unknown> }) => updateCRMConnection(id, updates),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.crmConnections }),
  });
}

export function useDeleteCRMConnection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteCRMConnection,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.crmConnections }),
  });
}

export function useConvertCRMOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (order: CRMOrder) => convertCRMOrderToShipment(order),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.crmPendingOrders }),
  });
}

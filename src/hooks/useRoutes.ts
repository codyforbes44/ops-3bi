import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import { fetchRoutes, invokeOptimizeRoute } from "@/lib/api/routes";

export function useRoutes() {
  return useQuery({
    queryKey: queryKeys.routes,
    queryFn: fetchRoutes,
  });
}

export function useOptimizeRoute() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ shipmentIds, greenRouting }: { shipmentIds: string[]; greenRouting: boolean }) =>
      invokeOptimizeRoute(shipmentIds, greenRouting),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.routes }),
  });
}

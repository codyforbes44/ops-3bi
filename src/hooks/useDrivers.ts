import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import { fetchDrivers, insertDriver } from "@/lib/api/drivers";
import type { DriverInsert } from "@/types";

export function useDrivers() {
  return useQuery({
    queryKey: queryKeys.drivers,
    queryFn: fetchDrivers,
  });
}

export function useAddDriver() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (driver: DriverInsert) => insertDriver(driver),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.drivers }),
  });
}

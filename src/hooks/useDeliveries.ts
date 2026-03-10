import { useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import { fetchDeliveries } from "@/lib/api/deliveries";
import { supabase } from "@/integrations/supabase/client";
import { useEffect } from "react";

export function useDeliveries() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: queryKeys.deliveries,
    queryFn: fetchDeliveries,
  });

  useEffect(() => {
    const channel = supabase
      .channel("deliveries-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "deliveries" }, () => {
        queryClient.invalidateQueries({ queryKey: queryKeys.deliveries });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [queryClient]);

  return query;
}

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatusBadge from "@/components/dashboard/StatusBadge";
import PageHeader from "@/components/layout/PageHeader";
import { ResponsiveTable, Column } from "@/components/ui/responsive-table";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Map, Package } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";
import { format } from "date-fns";

const Deliveries = () => {
  const [deliveries, setDeliveries] = useState<Tables<"deliveries">[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    const { data } = await supabase.from("deliveries").select("*").order("created_at", { ascending: false });
    if (data) setDeliveries(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();

    const channel = supabase
      .channel("deliveries-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "deliveries" }, () => fetchData())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const columns: Column<Tables<"deliveries">>[] = [
    { header: "ID", cell: (d) => <span className="font-mono text-sm">{d.id.slice(0, 8)}</span> },
    { header: "Status", cell: (d) => <StatusBadge status={d.status} /> },
    { header: "Picked Up", cell: (d) => d.picked_up_at ? format(new Date(d.picked_up_at), "MMM d, HH:mm") : "—" },
    { header: "Delivered", cell: (d) => d.delivered_at ? format(new Date(d.delivered_at), "MMM d, HH:mm") : "—" },
    { header: "Recipient", cell: (d) => d.recipient_name || "—" },
    { header: "Proof", cell: (d) => d.proof_of_delivery_url ? "✓" : "—" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-5 sm:space-y-6">
        <PageHeader title="Deliveries" subtitle="Track and manage all deliveries" />

        <Card>
          <CardHeader><CardTitle className="font-display text-lg flex items-center gap-2"><Map className="h-5 w-5" /> All Deliveries {!loading && `(${deliveries.length})`}</CardTitle></CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3" role="status" aria-label="Loading deliveries">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : deliveries.length === 0 ? (
              <EmptyState
                icon={Package}
                title="No deliveries yet"
                description="Deliveries will appear here once routes are assigned and shipments are dispatched."
              />
            ) : (
              <ResponsiveTable data={deliveries} columns={columns} keyExtractor={(d) => d.id} />
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Deliveries;

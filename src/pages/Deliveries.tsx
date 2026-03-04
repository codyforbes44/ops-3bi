import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatusBadge from "@/components/dashboard/StatusBadge";
import PageHeader from "@/components/layout/PageHeader";
import { ResponsiveTable, Column } from "@/components/ui/responsive-table";
import { DataCard } from "@/components/ui/data-card";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Map, Package } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";
import { format } from "date-fns";

const Deliveries = () => {
  const [deliveries, setDeliveries] = useState<Tables<"deliveries">[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setFetchError(null);
    const { data, error } = await supabase.from("deliveries").select("*").order("created_at", { ascending: false });
    if (error) { setFetchError(error.message); }
    else if (data) { setDeliveries(data); }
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

        <DataCard
          icon={Package}
          title="All Deliveries"
          count={deliveries.length}
          loading={loading}
          isEmpty={deliveries.length === 0}
          error={fetchError}
          onRetry={fetchData}
          emptyTitle="No deliveries yet"
          emptyDescription="Deliveries will appear here once routes are assigned and shipments are dispatched."
        >
          <ResponsiveTable data={deliveries} columns={columns} keyExtractor={(d) => d.id} />
        </DataCard>
      </div>
    </DashboardLayout>
  );
};

export default Deliveries;

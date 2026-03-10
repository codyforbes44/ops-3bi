import DashboardLayout from "@/components/layout/DashboardLayout";
import StatusBadge from "@/components/dashboard/StatusBadge";
import PageHeader from "@/components/layout/PageHeader";
import { ResponsiveTable, Column } from "@/components/ui/responsive-table";
import { DataCard } from "@/components/ui/data-card";
import { Package } from "lucide-react";
import { useDeliveries } from "@/hooks/useDeliveries";
import { format } from "date-fns";
import type { Delivery } from "@/types";

const columns: Column<Delivery>[] = [
  { header: "ID", cell: (d) => <span className="font-mono text-sm">{d.id.slice(0, 8)}</span> },
  { header: "Status", cell: (d) => <StatusBadge status={d.status} /> },
  { header: "Picked Up", cell: (d) => d.picked_up_at ? format(new Date(d.picked_up_at), "MMM d, HH:mm") : "—" },
  { header: "Delivered", cell: (d) => d.delivered_at ? format(new Date(d.delivered_at), "MMM d, HH:mm") : "—" },
  { header: "Recipient", cell: (d) => d.recipient_name || "—" },
  { header: "Proof", cell: (d) => d.proof_of_delivery_url ? "✓" : "—" },
];

const Deliveries = () => {
  const { data: deliveries = [], isLoading, error, refetch } = useDeliveries();

  return (
    <DashboardLayout>
      <div className="space-y-5 sm:space-y-6">
        <PageHeader title="Deliveries" subtitle="Track and manage all deliveries" />

        <DataCard
          icon={Package}
          title="All Deliveries"
          count={deliveries.length}
          loading={isLoading}
          isEmpty={deliveries.length === 0}
          error={error?.message ?? null}
          onRetry={() => refetch()}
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

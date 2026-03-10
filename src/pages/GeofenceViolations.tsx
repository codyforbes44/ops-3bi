import DashboardLayout from "@/components/layout/DashboardLayout";
import PageHeader from "@/components/layout/PageHeader";
import { DataCard } from "@/components/ui/data-card";
import { ResponsiveTable, Column } from "@/components/ui/responsive-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShieldAlert, CheckCircle2 } from "lucide-react";
import { useGeofenceViolations, useAcknowledgeViolation } from "@/hooks/useGeofenceViolations";
import type { GeofenceViolationRow } from "@/lib/api/geofenceViolations";
import { format } from "date-fns";

const columns: Column<GeofenceViolationRow>[] = [
  {
    header: "Vehicle",
    cell: (row) => <span className="font-medium">{row.vehicle_name}</span>,
  },
  {
    header: "Zone",
    cell: (row) => (
      <div className="flex items-center gap-2">
        {row.geofence_color && (
          <div
            className="h-2.5 w-2.5 rounded-full shrink-0"
            style={{ backgroundColor: row.geofence_color }}
          />
        )}
        <span>{row.geofence_name}</span>
      </div>
    ),
  },
  {
    header: "Type",
    cell: (row) => (
      <Badge variant={row.violation_type === "exit" ? "destructive" : "secondary"} className="capitalize text-xs">
        {row.violation_type}
      </Badge>
    ),
  },
  {
    header: "Location",
    cell: (row) => (
      <span className="text-xs text-muted-foreground font-mono">
        {row.vehicle_lat.toFixed(4)}, {row.vehicle_lng.toFixed(4)}
      </span>
    ),
  },
  {
    header: "Timestamp",
    cell: (row) => (
      <span className="text-sm text-muted-foreground">
        {format(new Date(row.created_at), "MMM d, yyyy HH:mm:ss")}
      </span>
    ),
  },
  {
    header: "Status",
    accessorKey: "acknowledged",
    cell: (row) =>
      row.acknowledged ? (
        <Badge variant="outline" className="text-xs gap-1">
          <CheckCircle2 className="h-3 w-3" /> Acknowledged
        </Badge>
      ) : (
        <Badge variant="destructive" className="text-xs">Unacknowledged</Badge>
      ),
  },
];

const GeofenceViolations = () => {
  const { data: violations = [], isLoading, error, refetch } = useGeofenceViolations();
  const ackMutation = useAcknowledgeViolation();

  const unacknowledgedCount = violations.filter((v) => !v.acknowledged).length;

  const columnsWithAction: Column<GeofenceViolationRow>[] = [
    ...columns,
    {
      header: "",
      cell: (row) =>
        !row.acknowledged ? (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs"
            disabled={ackMutation.isPending}
            onClick={() => ackMutation.mutate(row.id)}
          >
            Acknowledge
          </Button>
        ) : null,
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-5 sm:space-y-6 pb-20">
        <PageHeader
          title="Geofence Violations"
          subtitle={
            unacknowledgedCount > 0
              ? `${unacknowledgedCount} unacknowledged alert${unacknowledgedCount > 1 ? "s" : ""}`
              : "All alerts acknowledged"
          }
        />

        <DataCard
          icon={ShieldAlert}
          title="Violation History"
          loading={isLoading}
          isEmpty={violations.length === 0}
          error={error?.message ?? null}
          onRetry={() => refetch()}
          emptyTitle="No violations recorded"
          emptyDescription="Geofence violations will appear here when vehicles leave defined zones."
        >
          <ResponsiveTable
            data={violations}
            columns={columnsWithAction}
            keyExtractor={(v) => v.id}
          />
        </DataCard>
      </div>
    </DashboardLayout>
  );
};

export default GeofenceViolations;

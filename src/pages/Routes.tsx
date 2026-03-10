import { useState, useCallback } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatusBadge from "@/components/dashboard/StatusBadge";
import PageHeader from "@/components/layout/PageHeader";
import { ResponsiveTable, Column } from "@/components/ui/responsive-table";
import { DataCard } from "@/components/ui/data-card";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Route as RouteIcon, Zap, Leaf, Loader2 } from "lucide-react";
import { useRoutes, useOptimizeRoute } from "@/hooks/useRoutes";
import { usePendingShipments } from "@/hooks/useShipments";
import type { Route } from "@/types";

const columns: Column<Route>[] = [
  { header: "Name", cell: (r) => <span className="font-medium">{r.name || "Unnamed Route"}</span> },
  { header: "Distance", cell: (r) => r.total_distance_km ? `${r.total_distance_km} km` : "—" },
  { header: "Duration", cell: (r) => r.estimated_duration_minutes ? `${r.estimated_duration_minutes} min` : "—" },
  { header: "Est. Cost", cell: (r) => r.estimated_cost ? `$${r.estimated_cost}` : "—" },
  { header: "CO₂ Saved", cell: (r) => r.co2_saved_kg ? `${r.co2_saved_kg} kg` : "—" },
  { header: "Emissions", cell: (r) => r.emissions_kg ? `${r.emissions_kg} kg` : "—" },
  { header: "Status", cell: (r) => <StatusBadge status={r.status} /> },
];

const Routes = () => {
  const { data: routes = [], isLoading, error, refetch } = useRoutes();
  const { data: pendingShipments = [] } = usePendingShipments();
  const optimizeRoute = useOptimizeRoute();
  const [greenRouting, setGreenRouting] = useState(false);

  const handleOptimize = useCallback(async () => {
    if (pendingShipments.length === 0) { toast.info("No pending shipments to optimize."); return; }
    try {
      const data = await optimizeRoute.mutateAsync({
        shipmentIds: pendingShipments.map((s) => s.id),
        greenRouting,
      });
      toast.success(`Route optimized! ${data?.optimization_notes || ""}`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Optimization failed");
    }
  }, [pendingShipments, greenRouting, optimizeRoute]);

  return (
    <DashboardLayout>
      <div className="space-y-5 sm:space-y-6">
        <PageHeader
          title="Route Optimization"
          subtitle="Plan and optimize delivery routes"
          actions={
            <>
              <div className="flex items-center gap-2">
                <Switch id="green-routing" checked={greenRouting} onCheckedChange={setGreenRouting} />
                <Label htmlFor="green-routing" className="flex items-center gap-1 text-sm cursor-pointer">
                  <Leaf className="h-4 w-4 text-secondary" /> <span className="hidden sm:inline">Eco-Friendly</span>
                </Label>
              </div>
              <Button size="sm" onClick={handleOptimize} disabled={optimizeRoute.isPending}>
                {optimizeRoute.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Zap className="h-4 w-4 mr-2" />}
                {optimizeRoute.isPending ? "Optimizing..." : "Optimize"}
              </Button>
            </>
          }
        />

        <Card>
          <CardContent className="p-0">
            <div className="h-48 sm:h-64 rounded-lg flex flex-col items-center justify-center bg-muted/50 space-y-3 px-4">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <RouteIcon className="h-6 w-6 text-primary" />
              </div>
              <div className="text-center space-y-1">
                <p className="font-display font-semibold text-sm">Route Visualization</p>
                <p className="text-muted-foreground text-xs max-w-xs">Optimized routes will appear on the map once you create shipments and run optimization.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {pendingShipments.length > 0 && (
          <Card>
            <CardContent className="py-3">
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{pendingShipments.length}</span> pending shipments ready for optimization
              </p>
            </CardContent>
          </Card>
        )}

        <DataCard
          icon={RouteIcon}
          title="Routes"
          count={routes.length}
          loading={isLoading}
          isEmpty={routes.length === 0}
          error={error?.message ?? null}
          onRetry={() => refetch()}
          emptyTitle="No routes yet"
          emptyDescription="Create shipments and optimize routes to get started."
        >
          <ResponsiveTable data={routes} columns={columns} keyExtractor={(r) => r.id} />
        </DataCard>
      </div>
    </DashboardLayout>
  );
};

export default Routes;

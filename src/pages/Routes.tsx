import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatusBadge from "@/components/dashboard/StatusBadge";
import PageHeader from "@/components/layout/PageHeader";
import { ResponsiveTable, Column } from "@/components/ui/responsive-table";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Route as RouteIcon, Zap, Leaf, Loader2 } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";

const Routes = () => {
  const [routes, setRoutes] = useState<Tables<"routes">[]>([]);
  const [loading, setLoading] = useState(true);
  const [greenRouting, setGreenRouting] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [pendingShipments, setPendingShipments] = useState<any[]>([]);

  const fetchRoutes = async () => {
    const { data } = await supabase.from("routes").select("*").order("created_at", { ascending: false });
    if (data) setRoutes(data);
    setLoading(false);
  };

  const fetchPendingShipments = async () => {
    const { data } = await supabase.from("shipments").select("id, reference_number, origin_address, destination_address").eq("status", "pending").limit(20);
    if (data) setPendingShipments(data);
  };

  useEffect(() => { fetchRoutes(); fetchPendingShipments(); }, []);

  const handleOptimize = async () => {
    if (pendingShipments.length === 0) { toast.info("No pending shipments to optimize."); return; }
    setOptimizing(true);
    try {
      const { data, error } = await supabase.functions.invoke("optimize-route", {
        body: { shipment_ids: pendingShipments.map((s) => s.id), green_routing: greenRouting },
      });
      if (error) throw error;
      if (data?.error) { toast.error(data.limit_reached ? "Monthly limit reached. Upgrade to Pro." : data.error); return; }
      toast.success(`Route optimized! ${data.optimization_notes || ""}`);
      fetchRoutes();
    } catch (e: any) {
      toast.error(e.message || "Optimization failed");
    } finally {
      setOptimizing(false);
    }
  };

  const columns: Column<Tables<"routes">>[] = [
    { header: "Name", cell: (r) => <span className="font-medium">{r.name || "Unnamed Route"}</span> },
    { header: "Distance", cell: (r) => r.total_distance_km ? `${r.total_distance_km} km` : "—" },
    { header: "Duration", cell: (r) => r.estimated_duration_minutes ? `${r.estimated_duration_minutes} min` : "—" },
    { header: "Est. Cost", cell: (r) => r.estimated_cost ? `$${r.estimated_cost}` : "—" },
    { header: "CO₂ Saved", cell: (r) => r.co2_saved_kg ? `${r.co2_saved_kg} kg` : "—" },
    { header: "Emissions", cell: (r) => (r as any).emissions_kg ? `${(r as any).emissions_kg} kg` : "—" },
    { header: "Status", cell: (r) => <StatusBadge status={r.status} /> },
  ];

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
              <Button size="sm" onClick={handleOptimize} disabled={optimizing}>
                {optimizing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Zap className="h-4 w-4 mr-2" />}
                {optimizing ? "Optimizing..." : "Optimize"}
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

        <Card>
          <CardHeader><CardTitle className="font-display text-lg flex items-center gap-2"><RouteIcon className="h-5 w-5" /> Routes {!loading && `(${routes.length})`}</CardTitle></CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3" role="status" aria-label="Loading routes">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : routes.length === 0 ? (
              <EmptyState
                icon={RouteIcon}
                title="No routes yet"
                description="Create shipments and optimize routes to get started."
              />
            ) : (
              <ResponsiveTable data={routes} columns={columns} keyExtractor={(r) => r.id} />
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Routes;

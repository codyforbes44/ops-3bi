import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Route as RouteIcon, Zap, Leaf, Loader2 } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";

const Routes = () => {
  const [routes, setRoutes] = useState<Tables<"routes">[]>([]);
  const [greenRouting, setGreenRouting] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [pendingShipments, setPendingShipments] = useState<any[]>([]);

  const fetchRoutes = async () => {
    const { data } = await supabase.from("routes").select("*").order("created_at", { ascending: false });
    if (data) setRoutes(data);
  };

  const fetchPendingShipments = async () => {
    const { data } = await supabase.from("shipments").select("id, reference_number, origin_address, destination_address").eq("status", "pending").limit(20);
    if (data) setPendingShipments(data);
  };

  useEffect(() => {
    fetchRoutes();
    fetchPendingShipments();
  }, []);

  const handleOptimize = async () => {
    if (pendingShipments.length === 0) {
      toast.info("No pending shipments to optimize. Create shipments first.");
      return;
    }
    setOptimizing(true);
    try {
      const { data, error } = await supabase.functions.invoke("optimize-route", {
        body: {
          shipment_ids: pendingShipments.map((s) => s.id),
          green_routing: greenRouting,
        },
      });

      if (error) throw error;
      if (data?.error) {
        if (data.limit_reached) {
          toast.error("Monthly optimization limit reached. Upgrade to Pro for unlimited.");
        } else {
          toast.error(data.error);
        }
        return;
      }

      toast.success(`Route optimized! ${data.optimization_notes || ""}`);
      fetchRoutes();
    } catch (e: any) {
      toast.error(e.message || "Optimization failed");
    } finally {
      setOptimizing(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold">Route Optimization</h1>
            <p className="text-muted-foreground">Plan and optimize delivery routes</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch id="green-routing" checked={greenRouting} onCheckedChange={setGreenRouting} />
              <Label htmlFor="green-routing" className="flex items-center gap-1 text-sm cursor-pointer">
                <Leaf className="h-4 w-4 text-secondary" /> Eco-Friendly
              </Label>
            </div>
            <Button onClick={handleOptimize} disabled={optimizing}>
              {optimizing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Zap className="h-4 w-4 mr-2" />}
              {optimizing ? "Optimizing..." : "Optimize Routes"}
            </Button>
          </div>
        </div>

        {/* Map Placeholder */}
        <Card>
          <CardContent className="p-0">
            <div className="h-64 bg-muted rounded-lg flex items-center justify-center">
              <div className="text-center space-y-2">
                <RouteIcon className="h-12 w-12 text-muted-foreground mx-auto" />
                <p className="text-muted-foreground">Map integration ready — add your Google Maps API key in Settings → Integrations</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pending shipments info */}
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
          <CardHeader><CardTitle className="font-display text-lg flex items-center gap-2"><RouteIcon className="h-5 w-5" /> Routes ({routes.length})</CardTitle></CardHeader>
          <CardContent>
            {routes.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No routes yet. Create shipments and optimize routes to get started.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Distance</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Est. Cost</TableHead>
                    <TableHead>CO₂ Saved</TableHead>
                    <TableHead>Emissions</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {routes.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">{r.name || "Unnamed Route"}</TableCell>
                      <TableCell>{r.total_distance_km ? `${r.total_distance_km} km` : "—"}</TableCell>
                      <TableCell>{r.estimated_duration_minutes ? `${r.estimated_duration_minutes} min` : "—"}</TableCell>
                      <TableCell>{r.estimated_cost ? `$${r.estimated_cost}` : "—"}</TableCell>
                      <TableCell>{r.co2_saved_kg ? `${r.co2_saved_kg} kg` : "—"}</TableCell>
                      <TableCell>{(r as any).emissions_kg ? `${(r as any).emissions_kg} kg` : "—"}</TableCell>
                      <TableCell><StatusBadge status={r.status} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Routes;

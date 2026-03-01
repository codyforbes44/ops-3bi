import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Route as RouteIcon, Zap } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";

const Routes = () => {
  const [routes, setRoutes] = useState<Tables<"routes">[]>([]);

  const fetch = async () => {
    const { data } = await supabase.from("routes").select("*").order("created_at", { ascending: false });
    if (data) setRoutes(data);
  };

  useEffect(() => { fetch(); }, []);

  const handleOptimize = () => {
    toast.info("Route optimization API ready — connect your external VRP solver to enable live optimization.");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold">Route Optimization</h1>
            <p className="text-muted-foreground">Plan and optimize delivery routes</p>
          </div>
          <Button onClick={handleOptimize} variant="default">
            <Zap className="h-4 w-4 mr-2" /> Optimize Routes
          </Button>
        </div>

        {/* Map Placeholder */}
        <Card>
          <CardContent className="p-0">
            <div className="h-64 bg-muted rounded-lg flex items-center justify-center">
              <div className="text-center space-y-2">
                <RouteIcon className="h-12 w-12 text-muted-foreground mx-auto" />
                <p className="text-muted-foreground">Map integration ready — add your Google Maps API key to enable</p>
              </div>
            </div>
          </CardContent>
        </Card>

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

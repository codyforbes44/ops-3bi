import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/layout/DashboardLayout";
import KPICard from "@/components/dashboard/KPICard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Truck, Package, Map, DollarSign, Clock, Leaf, TrendingUp } from "lucide-react";

const Dashboard = () => {
  const { roles, profile } = useAuth();
  const isAdmin = roles.includes("admin");
  const isDispatcher = roles.includes("dispatcher");
  const isDriver = roles.includes("driver");

  const [stats, setStats] = useState({ vehicles: 0, shipments: 0, deliveries: 0, routes: 0 });
  const [recentShipments, setRecentShipments] = useState<any[]>([]);

  useEffect(() => {
    const fetchStats = async () => {
      const [v, s, d, r] = await Promise.all([
        supabase.from("vehicles").select("id", { count: "exact", head: true }),
        supabase.from("shipments").select("id", { count: "exact", head: true }),
        supabase.from("deliveries").select("id", { count: "exact", head: true }),
        supabase.from("routes").select("id", { count: "exact", head: true }),
      ]);
      setStats({
        vehicles: v.count || 0,
        shipments: s.count || 0,
        deliveries: d.count || 0,
        routes: r.count || 0,
      });
    };

    const fetchRecent = async () => {
      const { data } = await supabase
        .from("shipments")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(5);
      if (data) setRecentShipments(data);
    };

    fetchStats();
    fetchRecent();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold">
            {isDriver ? "My Dashboard" : isDispatcher ? "Dispatch Center" : "Operations Dashboard"}
          </h1>
          <p className="text-muted-foreground">
            Welcome back, {profile?.full_name || "User"}
          </p>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KPICard title="Active Vehicles" value={stats.vehicles} icon={Truck} variant="primary" trend={{ value: 12, isPositive: true }} />
          <KPICard title="Total Shipments" value={stats.shipments} icon={Package} variant="default" trend={{ value: 8, isPositive: true }} />
          <KPICard title="Deliveries" value={stats.deliveries} icon={Map} variant="success" trend={{ value: 15, isPositive: true }} />
          {(isAdmin || isDispatcher) && (
            <KPICard title="Active Routes" value={stats.routes} icon={TrendingUp} variant="warning" />
          )}
          {isDriver && (
            <KPICard title="On-Time Rate" value="94%" icon={Clock} variant="success" trend={{ value: 3, isPositive: true }} />
          )}
        </div>

        {/* Admin / Dispatcher KPIs */}
        {isAdmin && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <KPICard title="Est. Fuel Savings" value="$12,450" icon={DollarSign} variant="success" subtitle="This month" trend={{ value: 18, isPositive: true }} />
            <KPICard title="On-Time Rate" value="94.2%" icon={Clock} variant="primary" trend={{ value: 2.1, isPositive: true }} />
            <KPICard title="CO₂ Saved" value="2.4 tons" icon={Leaf} variant="success" subtitle="This month" trend={{ value: 22, isPositive: true }} />
          </div>
        )}

        {/* Recent Shipments Table */}
        {(isAdmin || isDispatcher) && (
          <Card>
            <CardHeader>
              <CardTitle className="font-display text-lg">Recent Shipments</CardTitle>
            </CardHeader>
            <CardContent>
              {recentShipments.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No shipments yet. Create your first shipment to get started.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Reference</TableHead>
                      <TableHead>Origin</TableHead>
                      <TableHead>Destination</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Priority</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentShipments.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell className="font-mono text-sm">{s.reference_number}</TableCell>
                        <TableCell className="max-w-[200px] truncate">{s.origin_address}</TableCell>
                        <TableCell className="max-w-[200px] truncate">{s.destination_address}</TableCell>
                        <TableCell><StatusBadge status={s.status} /></TableCell>
                        <TableCell><StatusBadge status={s.priority} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;

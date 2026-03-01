import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/layout/DashboardLayout";
import KPICard from "@/components/dashboard/KPICard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import OnboardingWizard from "@/components/onboarding/OnboardingWizard";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Truck, Package, Map, DollarSign, Clock, Leaf, TrendingUp, Wrench, Users, Loader2 } from "lucide-react";
import { toast } from "sonner";
import CRMOrdersWidget from "@/components/crm/CRMOrdersWidget";
import ERPInventoryWidget from "@/components/erp/ERPInventoryWidget";

const Dashboard = () => {
  const { user, roles, profile } = useAuth();
  const isAdmin = roles.includes("admin");
  const isDispatcher = roles.includes("dispatcher");
  const isDriver = roles.includes("driver");

  const [stats, setStats] = useState({ vehicles: 0, shipments: 0, deliveries: 0, routes: 0 });
  const [recentShipments, setRecentShipments] = useState<any[]>([]);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [maintenanceAlerts, setMaintenanceAlerts] = useState<any[]>([]);
  const [churnPredictions, setChurnPredictions] = useState<any[]>([]);
  const [loadingChurn, setLoadingChurn] = useState(false);

  // Check onboarding status
  useEffect(() => {
    if (user) {
      supabase
        .from("profiles")
        .select("onboarding_progress")
        .eq("id", user.id)
        .single()
        .then(({ data }) => {
          const progress = data?.onboarding_progress as any;
          if (!progress || !progress.completed) {
            setShowOnboarding(true);
          }
        });
    }
  }, [user]);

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

    const fetchMaintenanceAlerts = async () => {
      const { data } = await supabase
        .from("vehicles")
        .select("id, name, next_maintenance_date, mileage_km, status")
        .not("next_maintenance_date", "is", null)
        .order("next_maintenance_date", { ascending: true })
        .limit(5);
      if (data) setMaintenanceAlerts(data.filter((v) => {
        if (!v.next_maintenance_date) return false;
        const diff = new Date(v.next_maintenance_date).getTime() - Date.now();
        return diff < 14 * 24 * 60 * 60 * 1000; // within 14 days
      }));
    };

    fetchStats();
    fetchRecent();
    if (isAdmin || isDispatcher) fetchMaintenanceAlerts();

    // Realtime subscriptions
    const channel = supabase
      .channel("dashboard-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "shipments" }, () => { fetchStats(); fetchRecent(); })
      .on("postgres_changes", { event: "*", schema: "public", table: "vehicles" }, () => { fetchStats(); fetchMaintenanceAlerts(); })
      .on("postgres_changes", { event: "*", schema: "public", table: "deliveries" }, () => fetchStats())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [isAdmin, isDispatcher]);

  return (
    <DashboardLayout>
      <OnboardingWizard open={showOnboarding} onComplete={() => setShowOnboarding(false)} />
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

        {/* Admin KPIs */}
        {isAdmin && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <KPICard title="Est. Fuel Savings" value="$12,450" icon={DollarSign} variant="success" subtitle="This month" trend={{ value: 18, isPositive: true }} />
            <KPICard title="On-Time Rate" value="94.2%" icon={Clock} variant="primary" trend={{ value: 2.1, isPositive: true }} />
            <KPICard title="CO₂ Saved" value="2.4 tons" icon={Leaf} variant="success" subtitle="This month" trend={{ value: 22, isPositive: true }} />
          </div>
        )}

        {/* Maintenance Alerts */}
        {(isAdmin || isDispatcher) && maintenanceAlerts.length > 0 && (
          <Card className="border-warning/50">
            <CardHeader>
              <CardTitle className="font-display text-lg flex items-center gap-2 text-warning">
                <Wrench className="h-5 w-5" /> Upcoming Maintenance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {maintenanceAlerts.map((v) => (
                  <div key={v.id} className="flex items-center justify-between p-3 rounded-lg bg-warning/10">
                    <div>
                      <p className="font-medium">{v.name}</p>
                      <p className="text-sm text-muted-foreground">Due: {new Date(v.next_maintenance_date).toLocaleDateString()}</p>
                    </div>
                    <StatusBadge status={v.status} />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* User Health / Churn Prediction (Admin) */}
        {isAdmin && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="font-display text-lg flex items-center gap-2">
                  <Users className="h-5 w-5" /> User Health
                </CardTitle>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    setLoadingChurn(true);
                    try {
                      const { data, error } = await supabase.functions.invoke("churn-prediction");
                      if (error) throw error;
                      setChurnPredictions(data?.predictions || []);
                    } catch (e: any) {
                      toast.error(e.message || "Failed to load predictions");
                    } finally {
                      setLoadingChurn(false);
                    }
                  }}
                  disabled={loadingChurn}
                >
                  {loadingChurn ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                  Analyze
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {churnPredictions.length === 0 ? (
                <p className="text-center text-muted-foreground py-4 text-sm">Click Analyze to run AI churn prediction</p>
              ) : (
                <div className="space-y-2">
                  {churnPredictions.map((p, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="space-y-1">
                        <p className="font-medium text-sm">{p.name}</p>
                        <p className="text-xs text-muted-foreground">{p.reason}</p>
                        <p className="text-xs text-primary">{p.recommended_action}</p>
                      </div>
                      <Badge variant={p.risk_score === "high" ? "destructive" : p.risk_score === "medium" ? "default" : "secondary"}>
                        {p.risk_score}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* CRM Orders Widget */}
        {(isAdmin || isDispatcher) && <CRMOrdersWidget />}

        {/* ERP Inventory Widget */}
        {(isAdmin || isDispatcher) && <ERPInventoryWidget />}

        {/* Recent Shipments */}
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

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/layout/DashboardLayout";
import KPICard from "@/components/dashboard/KPICard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import OnboardingWizard from "@/components/onboarding/OnboardingWizard";
import PageHeader from "@/components/layout/PageHeader";
import { ResponsiveTable, Column } from "@/components/ui/responsive-table";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Truck, Package, Map, DollarSign, Clock, Leaf, TrendingUp, Wrench, Users, Loader2, ChevronDown } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { TableSkeleton, KPIGridSkeleton } from "@/components/ui/page-skeletons";
import { DataCard } from "@/components/ui/data-card";
import { toast } from "sonner";
import CRMOrdersWidget from "@/components/crm/CRMOrdersWidget";
import ERPInventoryWidget from "@/components/erp/ERPInventoryWidget";
import { useIsMobile } from "@/hooks/use-mobile";

const Dashboard = () => {
  const { user, roles, profile } = useAuth();
  const isAdmin = roles.includes("admin");
  const isDispatcher = roles.includes("dispatcher");
  const isDriver = roles.includes("driver");
  const isMobile = useIsMobile();

  const [stats, setStats] = useState({ vehicles: 0, shipments: 0, deliveries: 0, routes: 0 });
  const [recentShipments, setRecentShipments] = useState<any[]>([]);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [maintenanceAlerts, setMaintenanceAlerts] = useState<any[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingShipments, setLoadingShipments] = useState(true);
  const [shipmentsError, setShipmentsError] = useState<string | null>(null);
  const [churnPredictions, setChurnPredictions] = useState<any[]>([]);
  const [loadingChurn, setLoadingChurn] = useState(false);
  const [maintenanceOpen, setMaintenanceOpen] = useState(!isMobile);
  const [churnOpen, setChurnOpen] = useState(!isMobile);
  const [crmOpen, setCrmOpen] = useState(!isMobile);
  const [erpOpen, setErpOpen] = useState(!isMobile);

  useEffect(() => {
    if (user) {
      supabase
        .from("profiles")
        .select("onboarding_progress")
        .eq("id", user.id)
        .single()
        .then(({ data }) => {
          const progress = data?.onboarding_progress as any;
          if (!progress || !progress.completed) setShowOnboarding(true);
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
      setStats({ vehicles: v.count || 0, shipments: s.count || 0, deliveries: d.count || 0, routes: r.count || 0 });
      setLoadingStats(false);
    };

    const fetchRecent = async () => {
      setShipmentsError(null);
      const { data, error } = await supabase.from("shipments").select("*").order("created_at", { ascending: false }).limit(5);
      if (error) { setShipmentsError(error.message); }
      else if (data) { setRecentShipments(data); }
      setLoadingShipments(false);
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
        return new Date(v.next_maintenance_date).getTime() - Date.now() < 14 * 24 * 60 * 60 * 1000;
      }));
    };

    fetchStats();
    fetchRecent();
    if (isAdmin || isDispatcher) fetchMaintenanceAlerts();

    const channel = supabase
      .channel("dashboard-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "shipments" }, () => { fetchStats(); fetchRecent(); })
      .on("postgres_changes", { event: "*", schema: "public", table: "vehicles" }, () => { fetchStats(); fetchMaintenanceAlerts(); })
      .on("postgres_changes", { event: "*", schema: "public", table: "deliveries" }, () => fetchStats())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [isAdmin, isDispatcher]);

  const shipmentColumns: Column<any>[] = [
    { header: "Reference", accessorKey: "reference_number", className: "font-mono text-sm" },
    { header: "Origin", accessorKey: "origin_address", className: "max-w-[200px] truncate" },
    { header: "Destination", accessorKey: "destination_address", className: "max-w-[200px] truncate" },
    { header: "Status", cell: (s) => <StatusBadge status={s.status} /> },
    { header: "Priority", cell: (s) => <StatusBadge status={s.priority} /> },
  ];

  return (
    <DashboardLayout>
      <OnboardingWizard open={showOnboarding} onComplete={() => setShowOnboarding(false)} />
      <div className="space-y-5 sm:space-y-6">
        <PageHeader
          title={isDriver ? "My Dashboard" : isDispatcher ? "Dispatch Center" : "Operations Dashboard"}
          subtitle={`Welcome back, ${profile?.full_name || "User"}`}
        />

        {/* KPI Grid – horizontal scroll on mobile */}
        {loadingStats ? (
          <KPIGridSkeleton />
        ) : (
          <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
            <div className="flex gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-4 min-w-max sm:min-w-0">
              <KPICard title="Active Vehicles" value={stats.vehicles} icon={Truck} variant="primary" trend={{ value: 12, isPositive: true }} />
              <KPICard title="Total Shipments" value={stats.shipments} icon={Package} variant="default" trend={{ value: 8, isPositive: true }} />
              <KPICard title="Deliveries" value={stats.deliveries} icon={Map} variant="success" trend={{ value: 15, isPositive: true }} />
              {(isAdmin || isDispatcher) && <KPICard title="Active Routes" value={stats.routes} icon={TrendingUp} variant="warning" />}
              {isDriver && <KPICard title="On-Time Rate" value="94%" icon={Clock} variant="success" trend={{ value: 3, isPositive: true }} />}
            </div>
          </div>
        )}

        {/* Admin KPIs */}
        {isAdmin && (
          <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
            <div className="flex gap-4 sm:grid sm:grid-cols-3 min-w-max sm:min-w-0">
              <KPICard title="Est. Fuel Savings" value="$12,450" icon={DollarSign} variant="success" subtitle="This month" trend={{ value: 18, isPositive: true }} />
              <KPICard title="On-Time Rate" value="94.2%" icon={Clock} variant="primary" trend={{ value: 2.1, isPositive: true }} />
              <KPICard title="CO₂ Saved" value="2.4 tons" icon={Leaf} variant="success" subtitle="This month" trend={{ value: 22, isPositive: true }} />
            </div>
          </div>
        )}

        {/* Maintenance Alerts */}
        {(isAdmin || isDispatcher) && maintenanceAlerts.length > 0 && (
          <Collapsible open={maintenanceOpen} onOpenChange={setMaintenanceOpen}>
            <Card className="border-warning/50">
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer">
                  <CardTitle className="font-display text-lg flex items-center gap-2 text-warning">
                    <Wrench className="h-5 w-5" /> Upcoming Maintenance ({maintenanceAlerts.length})
                    <ChevronDown className={`h-4 w-4 ml-auto transition-transform ${maintenanceOpen ? "rotate-180" : ""}`} />
                  </CardTitle>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent>
                  <div className="space-y-2">
                    {maintenanceAlerts.map((v) => (
                      <div key={v.id} className="flex items-center justify-between p-3 rounded-lg bg-warning/10">
                        <div>
                          <p className="font-medium text-sm">{v.name}</p>
                          <p className="text-xs sm:text-sm text-muted-foreground">Due: {new Date(v.next_maintenance_date).toLocaleDateString()}</p>
                        </div>
                        <StatusBadge status={v.status} />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>
        )}

        {/* User Health / Churn */}
        {isAdmin && (
          <Collapsible open={churnOpen} onOpenChange={setChurnOpen}>
            <Card>
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer">
                  <div className="flex items-center justify-between">
                    <CardTitle className="font-display text-lg flex items-center gap-2">
                      <Users className="h-5 w-5" /> User Health
                      <ChevronDown className={`h-4 w-4 transition-transform ${churnOpen ? "rotate-180" : ""}`} />
                    </CardTitle>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={async (e) => {
                        e.stopPropagation();
                        setLoadingChurn(true);
                        try {
                          const { data, error } = await supabase.functions.invoke("churn-prediction");
                          if (error) throw error;
                          setChurnPredictions(data?.predictions || []);
                          setChurnOpen(true);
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
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent>
                  {churnPredictions.length === 0 ? (
                    <p className="text-center text-muted-foreground py-4 text-sm">Click Analyze to run AI churn prediction</p>
                  ) : (
                    <div className="space-y-2">
                      {churnPredictions.map((p, i) => (
                        <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <div className="space-y-1 min-w-0">
                            <p className="font-medium text-sm truncate">{p.name}</p>
                            <p className="text-xs text-muted-foreground">{p.reason}</p>
                            <p className="text-xs text-primary">{p.recommended_action}</p>
                          </div>
                          <Badge variant={p.risk_score === "high" ? "destructive" : p.risk_score === "medium" ? "default" : "secondary"} className="shrink-0 ml-2">
                            {p.risk_score}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>
        )}

        {/* CRM Orders Widget */}
        {(isAdmin || isDispatcher) && (
          <Collapsible open={crmOpen} onOpenChange={setCrmOpen}>
            <CollapsibleTrigger asChild>
              <div className="flex items-center gap-2 cursor-pointer mb-1 sm:hidden">
                <span className="text-sm font-medium">CRM Orders</span>
                <ChevronDown className={`h-4 w-4 transition-transform ${crmOpen ? "rotate-180" : ""}`} />
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent className="sm:!block">
              <CRMOrdersWidget />
            </CollapsibleContent>
          </Collapsible>
        )}

        {/* ERP Inventory Widget */}
        {(isAdmin || isDispatcher) && (
          <Collapsible open={erpOpen} onOpenChange={setErpOpen}>
            <CollapsibleTrigger asChild>
              <div className="flex items-center gap-2 cursor-pointer mb-1 sm:hidden">
                <span className="text-sm font-medium">ERP Inventory</span>
                <ChevronDown className={`h-4 w-4 transition-transform ${erpOpen ? "rotate-180" : ""}`} />
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent className="sm:!block">
              <ERPInventoryWidget />
            </CollapsibleContent>
          </Collapsible>
        )}

        {/* Recent Shipments */}
        {(isAdmin || isDispatcher) && (
          <DataCard
            icon={Package}
            title="Recent Shipments"
            loading={loadingShipments}
            isEmpty={recentShipments.length === 0}
            error={shipmentsError}
            onRetry={() => { setLoadingShipments(true); setShipmentsError(null); supabase.from("shipments").select("*").order("created_at", { ascending: false }).limit(5).then(({ data, error }) => { if (error) setShipmentsError(error.message); else if (data) setRecentShipments(data); setLoadingShipments(false); }); }}
            emptyTitle="No shipments yet"
            emptyDescription="Create your first shipment to get started."
          >
            <ResponsiveTable
              data={recentShipments}
              columns={shipmentColumns}
              keyExtractor={(s) => s.id}
            />
          </DataCard>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;

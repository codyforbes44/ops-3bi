import { useState, useCallback, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/layout/DashboardLayout";
import KPICard from "@/components/dashboard/KPICard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import OnboardingWizard from "@/components/onboarding/OnboardingWizard";
import PageHeader from "@/components/layout/PageHeader";
import { ResponsiveTable, Column } from "@/components/ui/responsive-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Truck, Package, Map, DollarSign, Clock, Leaf, TrendingUp, Wrench, Users, Loader2, ChevronDown } from "lucide-react";
import { KPIGridSkeleton } from "@/components/ui/page-skeletons";
import { DataCard } from "@/components/ui/data-card";
import { toast } from "sonner";
import CRMOrdersWidget from "@/components/crm/CRMOrdersWidget";
import ERPInventoryWidget from "@/components/erp/ERPInventoryWidget";
import { useIsMobile } from "@/hooks/use-mobile";
import { useDashboardStats, useRecentShipments, useMaintenanceAlerts, useOnboardingProgress, useChurnPrediction } from "@/hooks/useDashboard";
import type { Shipment, ChurnPrediction } from "@/types";

const shipmentColumns: Column<Shipment>[] = [
  { header: "Reference", accessorKey: "reference_number", className: "font-mono text-sm" },
  { header: "Origin", accessorKey: "origin_address", className: "max-w-[200px] truncate" },
  { header: "Destination", accessorKey: "destination_address", className: "max-w-[200px] truncate" },
  { header: "Status", cell: (s) => <StatusBadge status={s.status} /> },
  { header: "Priority", cell: (s) => <StatusBadge status={s.priority} /> },
];

const ChurnPredictionItem = ({ prediction }: { prediction: ChurnPrediction }) => (
  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
    <div className="space-y-1 min-w-0">
      <p className="font-medium text-sm truncate">{prediction.name}</p>
      <p className="text-xs text-muted-foreground">{prediction.reason}</p>
      <p className="text-xs text-primary">{prediction.recommended_action}</p>
    </div>
    <Badge
      variant={prediction.risk_score === "high" ? "destructive" : prediction.risk_score === "medium" ? "default" : "secondary"}
      className="shrink-0 ml-2"
    >
      {prediction.risk_score}
    </Badge>
  </div>
);

const Dashboard = () => {
  const { user, profile } = useAuth();
  const isMobile = useIsMobile();

  const { data: stats, isLoading: loadingStats } = useDashboardStats();
  const { data: recentShipments = [], isLoading: loadingShipments, error: shipmentsError, refetch: refetchShipments } = useRecentShipments();
  const { data: maintenanceAlerts = [] } = useMaintenanceAlerts();
  const { data: onboardingProgress } = useOnboardingProgress(user?.id);
  const churnMutation = useChurnPrediction();

  const [showOnboarding, setShowOnboarding] = useState(false);
  const [maintenanceOpen, setMaintenanceOpen] = useState(!isMobile);
  const [churnOpen, setChurnOpen] = useState(!isMobile);
  const [crmOpen, setCrmOpen] = useState(!isMobile);
  const [erpOpen, setErpOpen] = useState(!isMobile);

  const showOnboardingWizard = useMemo(() => {
    if (showOnboarding) return true;
    if (!onboardingProgress) return false;
    return !onboardingProgress.completed;
  }, [onboardingProgress, showOnboarding]);

  const handleAnalyzeChurn = useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await churnMutation.mutateAsync();
      setChurnOpen(true);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to load predictions");
    }
  }, [churnMutation]);

  const safeStats = stats ?? { vehicles: 0, shipments: 0, deliveries: 0, routes: 0 };

  return (
    <DashboardLayout>
      <OnboardingWizard open={showOnboardingWizard} onComplete={() => setShowOnboarding(false)} />
      <div className="space-y-5 sm:space-y-6">
        <PageHeader title="Operations Dashboard" subtitle={`Welcome back, ${profile?.full_name || "User"}`} />

        {loadingStats ? (
          <KPIGridSkeleton />
        ) : (
          <div className="relative -mx-4 px-4 sm:mx-0 sm:px-0">
            <div className="overflow-x-auto sm:overflow-visible [mask-image:linear-gradient(to_right,black_85%,transparent)] sm:[mask-image:none]">
              <div className="flex gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-4 min-w-max sm:min-w-0">
                <KPICard title="Active Vehicles" value={safeStats.vehicles} icon={Truck} variant="primary" trend={{ value: 12, isPositive: true }} />
                <KPICard title="Total Shipments" value={safeStats.shipments} icon={Package} variant="default" trend={{ value: 8, isPositive: true }} />
                <KPICard title="Deliveries" value={safeStats.deliveries} icon={Map} variant="success" trend={{ value: 15, isPositive: true }} />
                <KPICard title="Active Routes" value={safeStats.routes} icon={TrendingUp} variant="warning" />
              </div>
            </div>
          </div>
        )}

        <div className="relative -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="overflow-x-auto sm:overflow-visible [mask-image:linear-gradient(to_right,black_85%,transparent)] sm:[mask-image:none]">
            <div className="flex gap-4 sm:grid sm:grid-cols-3 min-w-max sm:min-w-0">
              <KPICard title="Est. Fuel Savings" value="$12,450" icon={DollarSign} variant="success" subtitle="This month" trend={{ value: 18, isPositive: true }} />
              <KPICard title="On-Time Rate" value="94.2%" icon={Clock} variant="primary" trend={{ value: 2.1, isPositive: true }} />
              <KPICard title="CO₂ Saved" value="2.4 tons" icon={Leaf} variant="success" subtitle="This month" trend={{ value: 22, isPositive: true }} />
            </div>
          </div>
        </div>

        {maintenanceAlerts.length > 0 && (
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

        <Collapsible open={churnOpen} onOpenChange={setChurnOpen}>
          <Card>
            <CollapsibleTrigger asChild>
              <CardHeader className="cursor-pointer">
                <div className="flex items-center justify-between">
                  <CardTitle className="font-display text-lg flex items-center gap-2">
                    <Users className="h-5 w-5" /> User Health
                    <ChevronDown className={`h-4 w-4 transition-transform ${churnOpen ? "rotate-180" : ""}`} />
                  </CardTitle>
                  <Button size="sm" variant="outline" onClick={handleAnalyzeChurn} disabled={churnMutation.isPending}>
                    {churnMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                    Analyze
                  </Button>
                </div>
              </CardHeader>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <CardContent>
                {!churnMutation.data || churnMutation.data.length === 0 ? (
                  <p className="text-center text-muted-foreground py-4 text-sm">Click Analyze to run AI churn prediction</p>
                ) : (
                  <div className="space-y-2">
                    {churnMutation.data.map((p, i) => <ChurnPredictionItem key={i} prediction={p} />)}
                  </div>
                )}
              </CardContent>
            </CollapsibleContent>
          </Card>
        </Collapsible>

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

        <DataCard
          icon={Package}
          title="Recent Shipments"
          loading={loadingShipments}
          isEmpty={recentShipments.length === 0}
          error={shipmentsError?.message ?? null}
          onRetry={() => refetchShipments()}
          emptyTitle="No shipments yet"
          emptyDescription="Create your first shipment to get started."
        >
          <ResponsiveTable data={recentShipments} columns={shipmentColumns} keyExtractor={(s) => s.id} />
        </DataCard>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;

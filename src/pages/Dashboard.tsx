import { useState, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/layout/DashboardLayout";
import OnboardingWizard from "@/components/onboarding/OnboardingWizard";
import PageHeader from "@/components/layout/PageHeader";
import HeroKPICards from "@/components/dashboard/HeroKPICards";
import FleetHealthGauge from "@/components/dashboard/FleetHealthGauge";
import RouteMapSection from "@/components/dashboard/RouteMapSection";
import ActivityFeed from "@/components/dashboard/ActivityFeed";
import AnalyticsCharts from "@/components/dashboard/AnalyticsCharts";
import AIInsightsPanel from "@/components/dashboard/AIInsightsPanel";
import QuickActionsBar from "@/components/dashboard/QuickActionsBar";
import DemandForecastChart from "@/components/dashboard/DemandForecastChart";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { ResponsiveTable, Column } from "@/components/ui/responsive-table";
import { DataCard } from "@/components/ui/data-card";
import { Package } from "lucide-react";
import { useDashboardStats, useRecentShipments, useOnboardingProgress } from "@/hooks/useDashboard";
import { useVehicles } from "@/hooks/useVehicles";
import type { Shipment } from "@/types";

const shipmentColumns: Column<Shipment>[] = [
  { header: "Reference", accessorKey: "reference_number", className: "font-mono text-sm" },
  { header: "Origin", accessorKey: "origin_address", className: "max-w-[200px] truncate" },
  { header: "Destination", accessorKey: "destination_address", className: "max-w-[200px] truncate" },
  { header: "Status", cell: (s) => <StatusBadge status={s.status} /> },
  { header: "Priority", cell: (s) => <StatusBadge status={s.priority} /> },
];

const Dashboard = () => {
  const { user, profile } = useAuth();
  const { data: recentShipments = [], isLoading: loadingShipments, error: shipmentsError, refetch: refetchShipments } = useRecentShipments();
  const { data: onboardingProgress } = useOnboardingProgress(user?.id);
  const { data: vehicles = [] } = useVehicles();

  const [showOnboarding, setShowOnboarding] = useState(false);

  const showOnboardingWizard = useMemo(() => {
    if (showOnboarding) return true;
    if (!onboardingProgress) return false;
    return !onboardingProgress.completed;
  }, [onboardingProgress, showOnboarding]);

  return (
    <DashboardLayout>
      <OnboardingWizard open={showOnboardingWizard} onComplete={() => setShowOnboarding(false)} />
      <div className="space-y-5 sm:space-y-6 pb-20">
        <div className="flex items-center gap-3">
          <PageHeader title="Operations Dashboard" subtitle={`Welcome back, ${profile?.full_name || "User"}`} />
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success/10 border border-success/20">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
            </span>
            <span className="text-[10px] font-semibold text-success uppercase tracking-wider">Live</span>
          </div>
        </div>

        {/* Fleet Health Gauge + Hero KPI Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-4">
          <FleetHealthGauge vehicles={vehicles} />
          <HeroKPICards />
        </div>

        {/* AI Demand Forecast */}
        <DemandForecastChart />

        {/* Map + Activity Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <RouteMapSection />
          </div>
          <div className="lg:col-span-1">
            <ActivityFeed />
          </div>
        </div>

        {/* AI Insights */}
        <AIInsightsPanel />

        {/* Analytics Charts */}
        <AnalyticsCharts />

        {/* Recent Shipments */}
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

      {/* Floating Quick Actions */}
      <QuickActionsBar />
    </DashboardLayout>
  );
};

export default Dashboard;

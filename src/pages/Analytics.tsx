import { useState, useCallback, useMemo } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import KPICard from "@/components/dashboard/KPICard";
import PageHeader from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { DollarSign, Clock, Leaf, Truck, Download, FileText, Sparkles, Loader2, ChevronDown, Share2, MoreHorizontal } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import { toast } from "sonner";
import { exportCSV } from "@/lib/export-utils";
import SocialShareButtons from "@/components/growth/SocialShareButtons";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAnalyticsInsights } from "@/hooks/useSettings";
import { COST_DATA, DELIVERY_PERFORMANCE_DATA, FLEET_UTILIZATION_DATA, CHART_COLORS, QUICK_STATS, impactVariant } from "@/lib/constants";
import type { AnalyticsInsight } from "@/types";
import React from "react";

const InsightItem = React.memo(({ insight }: { insight: AnalyticsInsight }) => (
  <div className="p-3 rounded-lg bg-muted/50 space-y-1">
    <div className="flex items-center gap-2 flex-wrap">
      <p className="font-medium text-sm">{insight.title}</p>
      <Badge variant={impactVariant(insight.impact)} className="text-xs">{insight.impact}</Badge>
      <Badge variant="outline" className="text-xs">{insight.category}</Badge>
    </div>
    <p className="text-sm text-muted-foreground">{insight.description}</p>
  </div>
));
InsightItem.displayName = "InsightItem";

const Analytics = () => {
  const isMobile = useIsMobile();
  const insightsMutation = useAnalyticsInsights();
  const [insightsOpen, setInsightsOpen] = useState(true);
  const chartHeight = isMobile ? 200 : 250;

  const handleFetchInsights = useCallback(async () => {
    try {
      await insightsMutation.mutateAsync();
      setInsightsOpen(true);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to fetch insights");
    }
  }, [insightsMutation]);

  const handleExportCSV = useCallback(() => {
    exportCSV([...COST_DATA], "3bi-ai-cost-savings");
    toast.success("CSV exported");
  }, []);

  const actionButtons = useMemo(() => isMobile ? (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm"><MoreHorizontal className="h-4 w-4" /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handleExportCSV}><Download className="h-4 w-4 mr-2" /> Export CSV</DropdownMenuItem>
        <DropdownMenuItem onClick={() => window.print()}><FileText className="h-4 w-4 mr-2" /> Export PDF</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ) : (
    <>
      <Button variant="outline" size="sm" onClick={handleExportCSV}><Download className="h-4 w-4 mr-1" /> CSV</Button>
      <Button variant="outline" size="sm" onClick={() => window.print()}><FileText className="h-4 w-4 mr-1" /> PDF</Button>
    </>
  ), [isMobile, handleExportCSV]);

  const insights = insightsMutation.data ?? [];

  return (
    <DashboardLayout>
      <div className="space-y-5 sm:space-y-6 print:space-y-4">
        <div className="print:hidden">
          <PageHeader
            title="Analytics & Reporting"
            subtitle="Track performance, costs, and sustainability"
            actions={
              <>
                {actionButtons}
                <Button size="sm" onClick={handleFetchInsights} disabled={insightsMutation.isPending}>
                  {insightsMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Sparkles className="h-4 w-4 mr-1" />}
                  <span className="hidden sm:inline">AI Insights</span>
                  <span className="sm:hidden">AI</span>
                </Button>
              </>
            }
          />
        </div>

        {insights.length > 0 && (
          <Collapsible open={insightsOpen} onOpenChange={setInsightsOpen}>
            <Card className="border-primary/30">
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer">
                  <CardTitle className="font-display text-lg flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" /> AI Insights
                    <ChevronDown className={`h-4 w-4 ml-auto transition-transform ${insightsOpen ? "rotate-180" : ""}`} />
                  </CardTitle>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="space-y-3 pt-0">
                  {insights.map((insight, i) => <InsightItem key={i} insight={insight} />)}
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>
        )}

        <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="flex gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-4 min-w-max sm:min-w-0">
            <KPICard title="Total Cost Savings" value="$21,850" icon={DollarSign} variant="success" trend={{ value: 18, isPositive: true }} />
            <KPICard title="Avg On-Time Rate" value="93.8%" icon={Clock} variant="primary" trend={{ value: 2.4, isPositive: true }} />
            <KPICard title="CO₂ Saved" value="14.2 tons" icon={Leaf} variant="success" trend={{ value: 22, isPositive: true }} />
            <KPICard title="Fleet Utilization" value="78%" icon={Truck} variant="warning" trend={{ value: 5, isPositive: true }} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle className="font-display text-base sm:text-lg">Cost Savings Trend</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={chartHeight}>
                <BarChart data={[...COST_DATA]}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} tickFormatter={(v) => `$${v}`} />
                  <Tooltip formatter={(v: number) => [`$${v}`, "Savings"]} />
                  <Bar dataKey="savings" fill="hsl(var(--secondary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="font-display text-base sm:text-lg">Delivery Performance</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={chartHeight}>
                <LineChart data={[...DELIVERY_PERFORMANCE_DATA]}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} tickFormatter={(v) => `${v}%`} />
                  <Tooltip formatter={(v: number, name: string) => [`${v}%`, name === "onTime" ? "On-Time" : "Late"]} />
                  <Line type="monotone" dataKey="onTime" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="late" stroke="hsl(var(--destructive))" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="font-display text-base sm:text-lg">Fleet Utilization</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={chartHeight}>
                <PieChart>
                  <Pie data={[...FLEET_UTILIZATION_DATA]} cx="50%" cy="50%" innerRadius={isMobile ? 45 : 60} outerRadius={isMobile ? 70 : 90} dataKey="value" label={isMobile ? false : ({ name, value }) => `${name} ${value}%`}>
                    {FLEET_UTILIZATION_DATA.map((_, i) => <Cell key={i} fill={CHART_COLORS[i]} />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => [`${v}%`]} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="font-display text-base sm:text-lg">Quick Stats</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {QUICK_STATS.map((stat, i) => (
                <div key={i} className={`flex justify-between items-center py-2 ${i < 3 ? "border-b" : ""}`}>
                  <span className="text-sm text-muted-foreground">{stat.label}</span>
                  <span className={`font-display font-bold ${stat.className || ""}`}>{stat.value}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="font-display text-base sm:text-lg flex items-center gap-2"><Share2 className="h-5 w-5" /> Share Results</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">Share your logistics performance with your network</p>
              <SocialShareButtons text="We saved $21,850 in logistics costs this quarter with AI-powered routing! 🚛📊" url={window.location.origin} />
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Analytics;

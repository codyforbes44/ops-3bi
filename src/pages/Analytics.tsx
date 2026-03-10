import { useState, useCallback, useMemo } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PageHeader from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { DollarSign, Clock, Truck, TrendingUp, Download, FileText, Sparkles, Loader2, ChevronDown, BarChart3, Calendar, Layers, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { toast } from "sonner";
import { exportCSV } from "@/lib/export-utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAnalyticsInsights } from "@/hooks/useSettings";
import { motion } from "framer-motion";
import { impactVariant } from "@/lib/constants";
import type { AnalyticsInsight } from "@/types";
import React from "react";

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

// Mock data
const volumeData = Array.from({ length: 30 }, (_, i) => ({
  day: `Day ${i + 1}`,
  deliveries: Math.floor(30 + Math.random() * 50),
  previous: Math.floor(25 + Math.random() * 40),
}));

const revenueCostData = [
  { month: "Jan", revenue: 42000, cost: 28000 },
  { month: "Feb", revenue: 48000, cost: 31000 },
  { month: "Mar", revenue: 45000, cost: 29000 },
  { month: "Apr", revenue: 53000, cost: 33000 },
  { month: "May", revenue: 58000, cost: 35000 },
  { month: "Jun", revenue: 62000, cost: 37000 },
];

const heatmapData = (() => {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const hours = ["6am", "9am", "12pm", "3pm", "6pm", "9pm"];
  return days.flatMap((day) =>
    hours.map((hour) => ({ day, hour, value: Math.floor(Math.random() * 50) + 5 }))
  );
})();

const topZones = [
  { zone: "Downtown", deliveries: 342 },
  { zone: "Airport District", deliveries: 287 },
  { zone: "Industrial Park", deliveries: 245 },
  { zone: "North Side", deliveries: 198 },
  { zone: "Business Center", deliveries: 176 },
  { zone: "University Area", deliveries: 154 },
  { zone: "Harbor", deliveries: 132 },
  { zone: "Tech Park", deliveries: 121 },
  { zone: "Suburbs West", deliveries: 98 },
  { zone: "Suburbs East", deliveries: 87 },
];

const forecastData = Array.from({ length: 7 }, (_, i) => ({
  day: `Day ${i + 1}`,
  forecast: Math.floor(40 + Math.random() * 30),
  upper: Math.floor(55 + Math.random() * 30),
  lower: Math.floor(25 + Math.random() * 20),
}));

const DATE_PRESETS = [
  { label: "Today", value: "today" },
  { label: "7 Days", value: "7d" },
  { label: "30 Days", value: "30d" },
  { label: "90 Days", value: "90d" },
];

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
  const [dateRange, setDateRange] = useState("30d");
  const [showComparison, setShowComparison] = useState(false);

  const handleFetchInsights = useCallback(async () => {
    try {
      await insightsMutation.mutateAsync();
      setInsightsOpen(true);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to fetch insights");
    }
  }, [insightsMutation]);

  const handleExportCSV = useCallback(() => {
    exportCSV([...revenueCostData], "analytics-report");
    toast.success("CSV exported");
  }, []);

  const insights = insightsMutation.data ?? [];
  const chartHeight = isMobile ? 200 : 260;

  return (
    <DashboardLayout>
      <div className="space-y-5 sm:space-y-6">
        <PageHeader
          title="Analytics & Reporting"
          subtitle="Comprehensive performance insights"
          actions={
            <div className="flex items-center gap-2 flex-wrap">
              <Button variant="outline" size="sm" onClick={handleExportCSV}><Download className="h-4 w-4 mr-1" /> CSV</Button>
              <Button variant="outline" size="sm" onClick={() => window.print()}><FileText className="h-4 w-4 mr-1" /> PDF</Button>
              <Button size="sm" onClick={handleFetchInsights} disabled={insightsMutation.isPending}>
                {insightsMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Sparkles className="h-4 w-4 mr-1" />}
                AI Insights
              </Button>
            </div>
          }
        />

        {/* Date Range + Comparison Toggle */}
        <Card className="border-border/50">
          <CardContent className="p-3 flex flex-wrap gap-3 items-center">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <div className="flex gap-1">
              {DATE_PRESETS.map((p) => (
                <Button key={p.value} variant={dateRange === p.value ? "default" : "ghost"} size="sm" onClick={() => setDateRange(p.value)} className="text-xs">
                  {p.label}
                </Button>
              ))}
            </div>
            <div className="ml-auto flex items-center gap-2">
              <Button variant={showComparison ? "default" : "outline"} size="sm" className="text-xs" onClick={() => setShowComparison(!showComparison)}>
                <Layers className="h-3 w-3 mr-1" /> Compare
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* KPI Summary Row */}
        <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: "Total Revenue", value: "$308K", prev: "$271K", change: 13.6, positive: true, icon: DollarSign, color: "text-emerald-500" },
            { label: "Total Deliveries", value: "2,847", prev: "2,401", change: 18.6, positive: true, icon: Truck, color: "text-primary" },
            { label: "Avg Delivery Time", value: "2.4 hrs", prev: "2.8 hrs", change: 14.3, positive: true, icon: Clock, color: "text-blue-500" },
            { label: "Customer Satisfaction", value: "4.6/5", prev: "4.3/5", change: 7.0, positive: true, icon: TrendingUp, color: "text-amber-500" },
          ].map((s) => (
            <motion.div key={s.label} variants={item}>
              <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">{s.label}</p>
                      <p className="text-2xl font-bold mt-1">{s.value}</p>
                      <div className="flex items-center gap-1 mt-1">
                        {s.positive ? <ArrowUpRight className="h-3 w-3 text-emerald-500" /> : <ArrowDownRight className="h-3 w-3 text-destructive" />}
                        <span className={`text-xs ${s.positive ? "text-emerald-500" : "text-destructive"}`}>{s.change}%</span>
                        <span className="text-xs text-muted-foreground">vs prev</span>
                      </div>
                    </div>
                    <s.icon className={`h-7 w-7 ${s.color} opacity-60`} />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* AI Insights */}
        {insights.length > 0 && (
          <Collapsible open={insightsOpen} onOpenChange={setInsightsOpen}>
            <Card className="border-primary/30">
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer">
                  <CardTitle className="text-lg font-display flex items-center gap-2">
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

        {/* Delivery Volume Area Chart */}
        <Card className="border-border/50">
          <CardHeader><CardTitle className="text-base font-display">Delivery Volume Over Time</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={chartHeight}>
              <AreaChart data={volumeData}>
                <defs>
                  <linearGradient id="colorDeliveries" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorPrevious" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--muted-foreground))" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="hsl(var(--muted-foreground))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" fontSize={10} stroke="hsl(var(--muted-foreground))" interval={isMobile ? 6 : 4} />
                <YAxis fontSize={10} stroke="hsl(var(--muted-foreground))" />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                {showComparison && <Area type="monotone" dataKey="previous" stroke="hsl(var(--muted-foreground))" fillOpacity={1} fill="url(#colorPrevious)" strokeDasharray="4 4" name="Previous Period" />}
                <Area type="monotone" dataKey="deliveries" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorDeliveries)" strokeWidth={2} name="Current" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Side-by-side: Revenue vs Cost + Success Rate Gauge */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="border-border/50">
            <CardHeader><CardTitle className="text-base font-display">Revenue vs Cost</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={chartHeight}>
                <LineChart data={revenueCostData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" fontSize={12} stroke="hsl(var(--muted-foreground))" />
                  <YAxis fontSize={12} stroke="hsl(var(--muted-foreground))" tickFormatter={(v) => `$${v / 1000}k`} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => [`$${v.toLocaleString()}`]} />
                  <Line type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3 }} name="Revenue" />
                  <Line type="monotone" dataKey="cost" stroke="hsl(var(--destructive))" strokeWidth={2} dot={{ r: 3 }} name="Cost" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader><CardTitle className="text-base font-display">Delivery Success Rate</CardTitle></CardHeader>
            <CardContent className="flex flex-col items-center justify-center" style={{ minHeight: chartHeight }}>
              <div className="relative h-40 w-40">
                <svg viewBox="0 0 36 36" className="h-40 w-40 -rotate-90">
                  <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="hsl(var(--muted))" strokeWidth="2.5" />
                  <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="hsl(var(--primary))" strokeWidth="2.5" strokeDasharray="93.8, 100" strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold">93.8%</span>
                  <span className="text-xs text-muted-foreground">On-Time Rate</span>
                </div>
              </div>
              <div className="flex items-center gap-1 mt-3">
                <ArrowUpRight className="h-3 w-3 text-emerald-500" />
                <span className="text-sm text-emerald-500">+2.4% vs last period</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Heatmap + Top Zones */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="border-border/50">
            <CardHeader><CardTitle className="text-base font-display">Deliveries by Day & Hour</CardTitle></CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className="text-xs text-muted-foreground text-left p-1"></th>
                      {["6am", "9am", "12pm", "3pm", "6pm", "9pm"].map((h) => <th key={h} className="text-xs text-muted-foreground p-1 text-center">{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                      <tr key={day}>
                        <td className="text-xs text-muted-foreground p-1">{day}</td>
                        {heatmapData.filter((d) => d.day === day).map((cell, i) => {
                          const opacity = Math.min(1, cell.value / 50);
                          return (
                            <td key={i} className="p-1">
                              <div
                                className="w-full aspect-square rounded-sm flex items-center justify-center text-[10px] font-medium min-w-[28px]"
                                style={{ backgroundColor: `hsl(var(--primary) / ${opacity * 0.7 + 0.1})`, color: opacity > 0.4 ? "hsl(var(--primary-foreground))" : "hsl(var(--foreground))" }}
                              >
                                {cell.value}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader><CardTitle className="text-base font-display">Top Delivery Zones</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {topZones.map((z, i) => (
                <div key={z.zone} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-5">{i + 1}.</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-sm font-medium">{z.zone}</span>
                      <span className="text-xs text-muted-foreground">{z.deliveries}</span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: `${(z.deliveries / topZones[0].deliveries) * 100}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* AI Forecast */}
        <Card className="border-border/50 border-primary/20">
          <CardHeader>
            <CardTitle className="text-base font-display flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" /> AI Demand Forecast (Next 7 Days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={chartHeight}>
              <AreaChart data={forecastData}>
                <defs>
                  <linearGradient id="bandGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" fontSize={12} stroke="hsl(var(--muted-foreground))" />
                <YAxis fontSize={12} stroke="hsl(var(--muted-foreground))" />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="upper" stroke="none" fill="url(#bandGradient)" name="Upper Bound" />
                <Area type="monotone" dataKey="lower" stroke="none" fill="hsl(var(--background))" name="Lower Bound" />
                <Line type="monotone" dataKey="forecast" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 4, fill: "hsl(var(--primary))" }} name="Forecast" />
              </AreaChart>
            </ResponsiveContainer>
            <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-1"><div className="w-3 h-0.5 bg-primary rounded" /> Forecast</div>
              <div className="flex items-center gap-1"><div className="w-3 h-3 bg-primary/15 rounded-sm" /> Confidence Band</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Analytics;

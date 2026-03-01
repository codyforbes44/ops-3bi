import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import KPICard from "@/components/dashboard/KPICard";
import PageHeader from "@/components/layout/PageHeader";
import { supabase } from "@/integrations/supabase/client";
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

const costData = [
  { month: "Jan", savings: 2400 }, { month: "Feb", savings: 3100 }, { month: "Mar", savings: 2800 },
  { month: "Apr", savings: 4200 }, { month: "May", savings: 3800 }, { month: "Jun", savings: 5100 },
];

const deliveryPerformance = [
  { month: "Jan", onTime: 91, late: 9 }, { month: "Feb", onTime: 93, late: 7 }, { month: "Mar", onTime: 89, late: 11 },
  { month: "Apr", onTime: 94, late: 6 }, { month: "May", onTime: 96, late: 4 }, { month: "Jun", onTime: 94, late: 6 },
];

const fleetUtil = [
  { name: "Active", value: 65 }, { name: "Idle", value: 20 }, { name: "Maintenance", value: 15 },
];
const COLORS = ["hsl(var(--primary))", "hsl(var(--muted-foreground))", "hsl(var(--warning))"];

type Insight = { title: string; description: string; category: string; impact: string };

const Analytics = () => {
  const isMobile = useIsMobile();
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [insightsOpen, setInsightsOpen] = useState(true);
  const chartHeight = isMobile ? 200 : 250;

  const fetchInsights = async () => {
    setLoadingInsights(true);
    try {
      const { data, error } = await supabase.functions.invoke("analytics-insights");
      if (error) throw error;
      if (data?.error) { toast.error(data.error); return; }
      setInsights(data.insights || []);
      setInsightsOpen(true);
    } catch (e: any) {
      toast.error(e.message || "Failed to fetch insights");
    } finally {
      setLoadingInsights(false);
    }
  };

  const handleExportCSV = () => { exportCSV(costData, "routeflow-cost-savings"); toast.success("CSV exported"); };
  const handleExportPDF = () => { window.print(); };

  const impactColor = (impact: string) => {
    switch (impact) { case "high": return "destructive"; case "medium": return "default"; default: return "secondary"; }
  };

  const actionButtons = isMobile ? (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm"><MoreHorizontal className="h-4 w-4" /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handleExportCSV}><Download className="h-4 w-4 mr-2" /> Export CSV</DropdownMenuItem>
        <DropdownMenuItem onClick={handleExportPDF}><FileText className="h-4 w-4 mr-2" /> Export PDF</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ) : (
    <>
      <Button variant="outline" size="sm" onClick={handleExportCSV}><Download className="h-4 w-4 mr-1" /> CSV</Button>
      <Button variant="outline" size="sm" onClick={handleExportPDF}><FileText className="h-4 w-4 mr-1" /> PDF</Button>
    </>
  );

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
                <Button size="sm" onClick={fetchInsights} disabled={loadingInsights}>
                  {loadingInsights ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Sparkles className="h-4 w-4 mr-1" />}
                  <span className="hidden sm:inline">AI Insights</span>
                  <span className="sm:hidden">AI</span>
                </Button>
              </>
            }
          />
        </div>

        {/* AI Insights */}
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
                  {insights.map((insight, i) => (
                    <div key={i} className="p-3 rounded-lg bg-muted/50 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium text-sm">{insight.title}</p>
                        <Badge variant={impactColor(insight.impact) as any} className="text-xs">{insight.impact}</Badge>
                        <Badge variant="outline" className="text-xs">{insight.category}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{insight.description}</p>
                    </div>
                  ))}
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>
        )}

        {/* KPIs */}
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
                <BarChart data={costData}>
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
                <LineChart data={deliveryPerformance}>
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
                  <Pie data={fleetUtil} cx="50%" cy="50%" innerRadius={isMobile ? 45 : 60} outerRadius={isMobile ? 70 : 90} dataKey="value" label={isMobile ? false : ({ name, value }) => `${name} ${value}%`}>
                    {fleetUtil.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => [`${v}%`]} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="font-display text-base sm:text-lg">Quick Stats</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: "Avg Delivery Time", value: "2.4 hrs" },
                { label: "Deliveries/Day", value: "47" },
                { label: "Cost/Delivery", value: "$18.40" },
                { label: "Green Score", value: "A+", className: "text-secondary" },
              ].map((stat, i) => (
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
              <SocialShareButtons text="We saved $21,850 in logistics costs this quarter with RouteFlow AI routing! 🚛📊" url={window.location.origin} />
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Analytics;

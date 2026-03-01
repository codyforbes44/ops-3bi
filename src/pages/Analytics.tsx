import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import KPICard from "@/components/dashboard/KPICard";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { DollarSign, Clock, Leaf, Truck, Download, FileText, Sparkles, Loader2, ChevronDown, Share2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import { toast } from "sonner";
import { exportCSV } from "@/lib/export-utils";
import SocialShareButtons from "@/components/growth/SocialShareButtons";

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
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [insightsOpen, setInsightsOpen] = useState(true);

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

  const handleExportCSV = () => {
    exportCSV(costData, "routeflow-cost-savings");
    toast.success("CSV exported");
  };

  const handleExportPDF = () => {
    window.print();
  };

  const impactColor = (impact: string) => {
    switch (impact) {
      case "high": return "destructive";
      case "medium": return "default";
      default: return "secondary";
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 print:space-y-4">
        <div className="flex items-center justify-between print:hidden">
          <div>
            <h1 className="font-display text-2xl font-bold">Analytics & Reporting</h1>
            <p className="text-muted-foreground">Track performance, costs, and sustainability</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleExportCSV}>
              <Download className="h-4 w-4 mr-1" /> CSV
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportPDF}>
              <FileText className="h-4 w-4 mr-1" /> PDF
            </Button>
            <Button size="sm" onClick={fetchInsights} disabled={loadingInsights}>
              {loadingInsights ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Sparkles className="h-4 w-4 mr-1" />}
              AI Insights
            </Button>
          </div>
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
                      <div className="flex items-center gap-2">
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KPICard title="Total Cost Savings" value="$21,850" icon={DollarSign} variant="success" trend={{ value: 18, isPositive: true }} />
          <KPICard title="Avg On-Time Rate" value="93.8%" icon={Clock} variant="primary" trend={{ value: 2.4, isPositive: true }} />
          <KPICard title="CO₂ Saved" value="14.2 tons" icon={Leaf} variant="success" trend={{ value: 22, isPositive: true }} />
          <KPICard title="Fleet Utilization" value="78%" icon={Truck} variant="warning" trend={{ value: 5, isPositive: true }} />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle className="font-display text-lg">Cost Savings Trend</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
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
            <CardHeader><CardTitle className="font-display text-lg">Delivery Performance</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={deliveryPerformance}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} tickFormatter={(v) => `${v}%`} />
                  <Tooltip formatter={(v: number, name: string) => [`${v}%`, name === "onTime" ? "On-Time" : "Late"]} />
                  <Line type="monotone" dataKey="onTime" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="late" stroke="hsl(var(--destructive))" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="font-display text-lg">Fleet Utilization</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={fleetUtil} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" label={({ name, value }) => `${name} ${value}%`}>
                    {fleetUtil.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => [`${v}%`]} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="font-display text-lg">Quick Stats</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm text-muted-foreground">Avg Delivery Time</span>
                <span className="font-display font-bold">2.4 hrs</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm text-muted-foreground">Deliveries/Day</span>
                <span className="font-display font-bold">47</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm text-muted-foreground">Cost/Delivery</span>
                <span className="font-display font-bold">$18.40</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sm text-muted-foreground">Green Score</span>
                <span className="font-display font-bold text-secondary">A+</span>
              </div>
            </CardContent>
          </Card>

          {/* Share Results */}
          <Card>
            <CardHeader><CardTitle className="font-display text-lg flex items-center gap-2"><Share2 className="h-5 w-5" /> Share Results</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">Share your logistics performance with your network</p>
              <SocialShareButtons
                text="We saved $21,850 in logistics costs this quarter with RouteFlow AI routing! 🚛📊"
                url={window.location.origin}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Analytics;

import DashboardLayout from "@/components/layout/DashboardLayout";
import KPICard from "@/components/dashboard/KPICard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, Clock, Leaf, TrendingUp, Truck, Package } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";

// Mock analytics data for demo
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
const COLORS = ["hsl(210, 80%, 42%)", "hsl(215, 15%, 47%)", "hsl(38, 92%, 50%)"];

const Analytics = () => {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Analytics & Reporting</h1>
          <p className="text-muted-foreground">Track performance, costs, and sustainability</p>
        </div>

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
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 20%, 88%)" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} tickFormatter={(v) => `$${v}`} />
                  <Tooltip formatter={(v: number) => [`$${v}`, "Savings"]} />
                  <Bar dataKey="savings" fill="hsl(160, 45%, 40%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="font-display text-lg">Delivery Performance</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={deliveryPerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 20%, 88%)" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} tickFormatter={(v) => `${v}%`} />
                  <Tooltip formatter={(v: number, name: string) => [`${v}%`, name === "onTime" ? "On-Time" : "Late"]} />
                  <Line type="monotone" dataKey="onTime" stroke="hsl(210, 80%, 42%)" strokeWidth={2} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="late" stroke="hsl(0, 72%, 51%)" strokeWidth={2} dot={{ r: 4 }} />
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
                <span className="font-display font-bold text-success">A+</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Analytics;

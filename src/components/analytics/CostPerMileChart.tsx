import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { useIsMobile } from "@/hooks/use-mobile";

const data = [
  { month: "Jan", fuel: 0.42, maintenance: 0.15, driver: 0.28, insurance: 0.08, overhead: 0.05 },
  { month: "Feb", fuel: 0.39, maintenance: 0.18, driver: 0.28, insurance: 0.08, overhead: 0.05 },
  { month: "Mar", fuel: 0.44, maintenance: 0.12, driver: 0.29, insurance: 0.08, overhead: 0.05 },
  { month: "Apr", fuel: 0.38, maintenance: 0.20, driver: 0.27, insurance: 0.08, overhead: 0.05 },
  { month: "May", fuel: 0.35, maintenance: 0.14, driver: 0.28, insurance: 0.08, overhead: 0.05 },
  { month: "Jun", fuel: 0.37, maintenance: 0.16, driver: 0.27, insurance: 0.08, overhead: 0.05 },
];

const CostPerMileChart = () => {
  const isMobile = useIsMobile();
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-display">Cost Per Mile Breakdown</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={isMobile ? 200 : 260}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="month" fontSize={11} stroke="hsl(var(--muted-foreground))" />
            <YAxis fontSize={11} stroke="hsl(var(--muted-foreground))" tickFormatter={(v) => `$${v}`} />
            <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => [`$${v.toFixed(2)}`]} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="fuel" stackId="a" fill="hsl(var(--primary))" name="Fuel" radius={[0, 0, 0, 0]} />
            <Bar dataKey="maintenance" stackId="a" fill="hsl(var(--warning))" name="Maintenance" />
            <Bar dataKey="driver" stackId="a" fill="hsl(var(--info))" name="Driver" />
            <Bar dataKey="insurance" stackId="a" fill="hsl(var(--secondary))" name="Insurance" />
            <Bar dataKey="overhead" stackId="a" fill="hsl(var(--muted-foreground))" name="Overhead" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export default CostPerMileChart;

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Sparkles } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

const forecastData = [
  { day: "Mon", downtown: 42, airport: 28, industrial: 35 },
  { day: "Tue", downtown: 48, airport: 32, industrial: 38 },
  { day: "Wed", downtown: 45, airport: 30, industrial: 42 },
  { day: "Thu", downtown: 52, airport: 35, industrial: 40 },
  { day: "Fri", downtown: 58, airport: 40, industrial: 45 },
  { day: "Sat", downtown: 35, airport: 22, industrial: 20 },
  { day: "Sun", downtown: 28, airport: 18, industrial: 15 },
];

const DemandForecastChart = () => {
  const isMobile = useIsMobile();
  return (
    <Card className="border-primary/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" /> AI Demand Forecast (Next 7 Days)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={isMobile ? 180 : 220}>
          <AreaChart data={forecastData}>
            <defs>
              <linearGradient id="gDowntown" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gAirport" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--info))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--info))" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gIndustrial" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--warning))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--warning))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="day" fontSize={11} stroke="hsl(var(--muted-foreground))" />
            <YAxis fontSize={11} stroke="hsl(var(--muted-foreground))" />
            <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
            <Area type="monotone" dataKey="downtown" stroke="hsl(var(--primary))" fill="url(#gDowntown)" strokeWidth={2} name="Downtown" />
            <Area type="monotone" dataKey="airport" stroke="hsl(var(--info))" fill="url(#gAirport)" strokeWidth={2} name="Airport" />
            <Area type="monotone" dataKey="industrial" stroke="hsl(var(--warning))" fill="url(#gIndustrial)" strokeWidth={2} name="Industrial" />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export default DemandForecastChart;

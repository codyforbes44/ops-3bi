import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, TrendingDown, Clock, Fuel, DollarSign, Leaf } from "lucide-react";
import { cn } from "@/lib/utils";

interface RouteMetrics {
  distance: number;
  duration: number;
  fuelCost: number;
  co2: number;
}

const before: RouteMetrics = { distance: 142.5, duration: 285, fuelCost: 67.30, co2: 48.2 };
const after: RouteMetrics = { distance: 98.3, duration: 195, fuelCost: 42.15, co2: 31.5 };

const MetricRow = ({ label, icon: Icon, beforeVal, afterVal, unit, format }: {
  label: string; icon: React.ElementType; beforeVal: number; afterVal: number; unit: string;
  format?: (v: number) => string;
}) => {
  const saved = beforeVal - afterVal;
  const pct = Math.round((saved / beforeVal) * 100);
  const fmt = format || ((v: number) => v.toFixed(1));

  return (
    <div className="flex items-center gap-3 py-2">
      <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
      <span className="text-xs text-muted-foreground w-16 shrink-0">{label}</span>
      <span className="text-sm font-mono w-20 text-right">{fmt(beforeVal)} {unit}</span>
      <ArrowRight className="h-3 w-3 text-muted-foreground shrink-0" />
      <span className="text-sm font-mono w-20 text-right font-medium">{fmt(afterVal)} {unit}</span>
      <Badge variant="secondary" className={cn("text-[10px] ml-auto", saved > 0 ? "text-success bg-success/10" : "text-destructive bg-destructive/10")}>
        <TrendingDown className="h-3 w-3 mr-0.5" /> {pct}%
      </Badge>
    </div>
  );
};

const RouteComparison = () => {
  const totalSaved = before.fuelCost - after.fuelCost;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">Route Comparison</CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
          <span className="flex-1 text-center">Before</span>
          <span className="w-3" />
          <span className="flex-1 text-center font-medium text-foreground">After Optimization</span>
          <span className="w-16" />
        </div>
        <div className="divide-y divide-border/50">
          <MetricRow label="Distance" icon={Clock} beforeVal={before.distance} afterVal={after.distance} unit="km" />
          <MetricRow label="Duration" icon={Clock} beforeVal={before.duration} afterVal={after.duration} unit="min" format={(v) => String(Math.round(v))} />
          <MetricRow label="Fuel Cost" icon={Fuel} beforeVal={before.fuelCost} afterVal={after.fuelCost} unit="$" format={(v) => v.toFixed(2)} />
          <MetricRow label="CO₂" icon={Leaf} beforeVal={before.co2} afterVal={after.co2} unit="kg" />
        </div>
        <div className="mt-3 p-3 rounded-lg bg-success/10 border border-success/20 text-center">
          <p className="text-xs text-muted-foreground">Estimated Savings</p>
          <p className="text-lg font-bold text-success">${totalSaved.toFixed(2)} <span className="text-xs font-normal">per trip</span></p>
        </div>
      </CardContent>
    </Card>
  );
};

export default RouteComparison;

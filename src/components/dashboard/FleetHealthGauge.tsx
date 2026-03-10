import { useMemo } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Activity } from "lucide-react";
import { cn } from "@/lib/utils";

interface FleetHealthGaugeProps {
  vehicles: { status: string; fuel_level?: number | null; last_maintenance_date?: string | null }[];
}

const FleetHealthGauge = ({ vehicles }: FleetHealthGaugeProps) => {
  const score = useMemo(() => {
    if (vehicles.length === 0) return 0;
    let total = 0;
    vehicles.forEach((v) => {
      let s = 0;
      // Status score (0-30)
      if (v.status === "available" || v.status === "en_route") s += 30;
      else if (v.status === "maintenance") s += 10;
      else s += 5;
      // Fuel score (0-35)
      const fuel = v.fuel_level ?? 80;
      s += Math.min(35, (fuel / 100) * 35);
      // Maintenance recency score (0-35)
      if (v.last_maintenance_date) {
        const days = Math.floor((Date.now() - new Date(v.last_maintenance_date).getTime()) / 86400000);
        s += days < 30 ? 35 : days < 60 ? 25 : days < 90 ? 15 : 5;
      } else {
        s += 15;
      }
      total += s;
    });
    return Math.round(total / vehicles.length);
  }, [vehicles]);

  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? "hsl(var(--success))" : score >= 60 ? "hsl(var(--warning))" : "hsl(var(--destructive))";
  const label = score >= 80 ? "Excellent" : score >= 60 ? "Good" : score >= 40 ? "Fair" : "Critical";

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4 sm:p-5 flex items-center gap-5">
        <div className="relative h-24 w-24 shrink-0">
          <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
            <circle
              cx="50" cy="50" r="45"
              fill="none"
              stroke="hsl(var(--muted))"
              strokeWidth="8"
            />
            <motion.circle
              cx="50" cy="50" r="45"
              fill="none"
              stroke={color}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1.2, ease: "easeOut" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.span
              className="text-kpi-value font-display font-bold"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              {score}
            </motion.span>
          </div>
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Activity className="h-4 w-4 text-primary" />
            <h3 className="font-display font-bold text-sm">Fleet Health</h3>
          </div>
          <p className={cn(
            "text-sm font-semibold",
            score >= 80 ? "text-success" : score >= 60 ? "text-warning" : "text-destructive"
          )}>
            {label}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {vehicles.length} vehicles monitored
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default FleetHealthGauge;

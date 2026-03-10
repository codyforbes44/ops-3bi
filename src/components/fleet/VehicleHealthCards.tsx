import React, { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import {
  Cpu, CircleDot, Droplets, BatteryMedium,
} from "lucide-react";
import type { Vehicle } from "@/types";

const mockDiag = (v: Vehicle) => {
  const seed = v.id.charCodeAt(0) + v.id.charCodeAt(1);
  return {
    engineScore: 60 + (seed % 40),
    tirePressure: seed % 3 === 0 ? "low" : seed % 3 === 1 ? "optimal" : "warning",
    oilLife: 20 + (seed % 80),
    batteryVoltage: 11.5 + (seed % 15) / 10,
  };
};

const tireColors: Record<string, string> = {
  optimal: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  low: "bg-destructive text-destructive-foreground",
};

interface Props { vehicles: Vehicle[] }

const VehicleHealthCards = ({ vehicles }: Props) => {
  const items = useMemo(() => vehicles.slice(0, 6).map((v) => ({ vehicle: v, diag: mockDiag(v) })), [vehicles]);

  if (items.length === 0) return null;

  return (
    <div>
      <h3 className="font-display font-bold text-section-title mb-3 flex items-center gap-2">
        <Cpu className="h-4 w-4 text-primary" /> Vehicle Health Monitoring
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {items.map(({ vehicle: v, diag }) => (
          <motion.div key={v.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <Card>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-sm truncate">{v.name}</p>
                  <span className="text-[10px] font-mono text-muted-foreground">{v.license_plate}</span>
                </div>

                {/* Engine Diagnostics */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1 text-muted-foreground"><Cpu className="h-3 w-3" /> Engine</span>
                    <span className={cn("font-semibold", diag.engineScore >= 80 ? "text-success" : diag.engineScore >= 50 ? "text-warning" : "text-destructive")}>{diag.engineScore}%</span>
                  </div>
                  <Progress value={diag.engineScore} className="h-1.5" />
                </div>

                {/* Tire Pressure */}
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1 text-muted-foreground"><CircleDot className="h-3 w-3" /> Tires</span>
                  <Badge className={cn("text-[10px] h-5", tireColors[diag.tirePressure])}>
                    {diag.tirePressure}
                  </Badge>
                </div>

                {/* Oil Life */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1 text-muted-foreground"><Droplets className="h-3 w-3" /> Oil Life</span>
                    <span className={cn("font-semibold", diag.oilLife >= 50 ? "text-success" : diag.oilLife >= 25 ? "text-warning" : "text-destructive")}>{diag.oilLife}%</span>
                  </div>
                  <Progress value={diag.oilLife} className="h-1.5" />
                </div>

                {/* Battery */}
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1 text-muted-foreground"><BatteryMedium className="h-3 w-3" /> Battery</span>
                  <span className={cn("font-semibold", diag.batteryVoltage >= 12.4 ? "text-success" : diag.batteryVoltage >= 12.0 ? "text-warning" : "text-destructive")}>
                    {diag.batteryVoltage.toFixed(1)}V
                  </span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default VehicleHealthCards;

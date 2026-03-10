import React, { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import {
  ShieldCheck, AlertTriangle, Gauge, Clock4, Zap,
} from "lucide-react";
import type { Driver } from "@/types";

const mockSafetyMetrics = (d: Driver) => {
  const seed = d.id.charCodeAt(0) + d.id.charCodeAt(2);
  return {
    safetyScore: 55 + (seed % 45),
    harshBraking: seed % 8,
    speeding: seed % 6,
    idleMinutes: 10 + (seed % 50),
    hosCompliant: seed % 5 !== 0,
  };
};

interface Props { drivers: Driver[] }

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } };

const DriverScorecards = ({ drivers }: Props) => {
  const cards = useMemo(() => drivers.slice(0, 6).map((d) => ({ driver: d, metrics: mockSafetyMetrics(d) })), [drivers]);

  if (cards.length === 0) return null;

  return (
    <div>
      <h3 className="font-display font-bold text-section-title mb-3 flex items-center gap-2">
        <ShieldCheck className="h-4 w-4 text-primary" /> Driver Safety Scorecards
      </h3>
      <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {cards.map(({ driver: d, metrics: m }) => (
          <motion.div key={d.id} variants={item}>
            <Card>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-sm truncate">{d.full_name}</p>
                  <div className={cn(
                    "text-xs font-bold px-2 py-0.5 rounded-full",
                    m.safetyScore >= 85 ? "bg-success/10 text-success" :
                    m.safetyScore >= 70 ? "bg-warning/10 text-warning" :
                    "bg-destructive/10 text-destructive"
                  )}>
                    {m.safetyScore}/100
                  </div>
                </div>

                <Progress value={m.safetyScore} className="h-2" />

                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center gap-1.5 text-xs p-2 rounded-lg bg-muted/50">
                    <Zap className="h-3 w-3 text-warning shrink-0" />
                    <div>
                      <p className="font-semibold">{m.harshBraking}</p>
                      <p className="text-[9px] text-muted-foreground">Hard Brakes</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs p-2 rounded-lg bg-muted/50">
                    <Gauge className="h-3 w-3 text-destructive shrink-0" />
                    <div>
                      <p className="font-semibold">{m.speeding}</p>
                      <p className="text-[9px] text-muted-foreground">Speeding</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs p-2 rounded-lg bg-muted/50">
                    <Clock4 className="h-3 w-3 text-muted-foreground shrink-0" />
                    <div>
                      <p className="font-semibold">{m.idleMinutes}m</p>
                      <p className="text-[9px] text-muted-foreground">Idle Time</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs p-2 rounded-lg bg-muted/50">
                    <ShieldCheck className={cn("h-3 w-3 shrink-0", m.hosCompliant ? "text-success" : "text-destructive")} />
                    <div>
                      <p className="font-semibold">{m.hosCompliant ? "Yes" : "No"}</p>
                      <p className="text-[9px] text-muted-foreground">HOS</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export default DriverScorecards;

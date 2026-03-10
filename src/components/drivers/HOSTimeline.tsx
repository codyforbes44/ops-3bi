import React, { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Clock } from "lucide-react";
import type { Driver } from "@/types";

const statusColors: Record<string, string> = {
  driving: "bg-success",
  "on-duty": "bg-info",
  sleeper: "bg-purple-500",
  "off-duty": "bg-muted-foreground/30",
};

const statusLabels: Record<string, string> = {
  driving: "Driving",
  "on-duty": "On Duty",
  sleeper: "Sleeper",
  "off-duty": "Off Duty",
};

const mockHOS = (d: Driver) => {
  const seed = d.id.charCodeAt(0);
  const blocks: { status: string; hours: number }[] = [];
  let remaining = 24;
  const statuses = ["off-duty", "driving", "on-duty", "driving", "sleeper", "off-duty"];
  statuses.forEach((s, i) => {
    const h = i === 0 ? 6 + (seed % 3) : i === statuses.length - 1 ? remaining : Math.min(remaining, 1 + (seed + i) % 4);
    if (remaining <= 0) return;
    const actual = Math.min(h, remaining);
    blocks.push({ status: s, hours: actual });
    remaining -= actual;
  });
  if (remaining > 0) blocks.push({ status: "off-duty", hours: remaining });

  const drivingUsed = blocks.filter((b) => b.status === "driving").reduce((s, b) => s + b.hours, 0);
  return { blocks, drivingRemaining: Math.max(0, 11 - drivingUsed) };
};

interface Props { drivers: Driver[] }

const HOSTimeline = ({ drivers }: Props) => {
  const items = useMemo(() => drivers.slice(0, 6).map((d) => ({ driver: d, hos: mockHOS(d) })), [drivers]);

  if (items.length === 0) return null;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary" /> Hours of Service
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Legend */}
        <div className="flex items-center gap-3 flex-wrap">
          {Object.entries(statusLabels).map(([key, label]) => (
            <div key={key} className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <div className={cn("h-2.5 w-2.5 rounded-sm", statusColors[key])} />
              {label}
            </div>
          ))}
        </div>

        {items.map(({ driver: d, hos }) => (
          <div key={d.id} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium truncate">{d.full_name}</span>
              <span className={cn(
                "font-semibold",
                hos.drivingRemaining > 2 ? "text-success" : hos.drivingRemaining > 0 ? "text-warning" : "text-destructive"
              )}>
                {hos.drivingRemaining.toFixed(1)}h remaining
              </span>
            </div>
            <div className="flex h-5 rounded-md overflow-hidden">
              {hos.blocks.map((b, i) => (
                <div
                  key={i}
                  className={cn("relative group", statusColors[b.status])}
                  style={{ width: `${(b.hours / 24) * 100}%` }}
                  title={`${statusLabels[b.status]}: ${b.hours}h`}
                >
                  {b.hours >= 2 && (
                    <span className="absolute inset-0 flex items-center justify-center text-[9px] text-white font-semibold">
                      {b.hours}h
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default HOSTimeline;

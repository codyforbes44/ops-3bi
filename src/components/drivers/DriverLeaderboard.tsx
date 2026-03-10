import React, { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Trophy, Medal, Star } from "lucide-react";
import type { Driver } from "@/types";

const mockLeaderboardMetrics = (d: Driver) => {
  const seed = d.id.charCodeAt(0) + d.id.charCodeAt(2);
  return {
    safetyScore: 55 + (seed % 45),
    deliveries: 30 + (seed % 250),
    onTime: 75 + (seed % 25),
  };
};

const rankBadge = (rank: number) => {
  if (rank === 0) return { icon: Trophy, color: "bg-yellow-500 text-white", label: "Gold" };
  if (rank === 1) return { icon: Medal, color: "bg-gray-400 text-white", label: "Silver" };
  if (rank === 2) return { icon: Medal, color: "bg-amber-700 text-white", label: "Bronze" };
  return null;
};

interface Props { drivers: Driver[] }

const DriverLeaderboard = ({ drivers }: Props) => {
  const ranked = useMemo(() => {
    return drivers
      .map((d) => ({ ...d, ...mockLeaderboardMetrics(d) }))
      .sort((a, b) => b.safetyScore - a.safetyScore)
      .slice(0, 10);
  }, [drivers]);

  if (ranked.length === 0) return null;

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Trophy className="h-4 w-4 text-warning" /> Safety Leaderboard
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[400px] px-4 pb-4">
          <div className="space-y-1.5">
            {ranked.map((d, i) => {
              const badge = rankBadge(i);
              return (
                <div key={d.id} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-colors">
                  <div className={cn(
                    "h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0",
                    badge ? badge.color : "bg-muted text-muted-foreground"
                  )}>
                    {badge ? <badge.icon className="h-3.5 w-3.5" /> : i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{d.full_name}</p>
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                      <span>{d.deliveries} deliveries</span>
                      <span>·</span>
                      <span>{d.onTime}% on-time</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={cn(
                      "text-sm font-bold",
                      d.safetyScore >= 85 ? "text-success" : d.safetyScore >= 70 ? "text-foreground" : "text-warning"
                    )}>
                      {d.safetyScore}
                    </p>
                    <p className="text-[9px] text-muted-foreground">safety</p>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default DriverLeaderboard;

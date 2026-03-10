import { useMemo, useState } from "react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, addMonths, subMonths, isSameDay, isSameMonth, isToday, isPast } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ChevronLeft, ChevronRight, Wrench, AlertTriangle, Calendar as CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import type { Vehicle } from "@/types";

interface MaintenanceCalendarProps {
  vehicles: Vehicle[];
}

interface MaintenanceEvent {
  vehicle: Vehicle;
  date: Date;
  type: "next" | "last";
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function MaintenanceCalendar({ vehicles }: MaintenanceCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const events = useMemo(() => {
    const result: MaintenanceEvent[] = [];
    for (const v of vehicles) {
      if (v.next_maintenance_date) {
        result.push({ vehicle: v, date: new Date(v.next_maintenance_date), type: "next" });
      }
      if (v.last_maintenance_date) {
        result.push({ vehicle: v, date: new Date(v.last_maintenance_date), type: "last" });
      }
    }
    return result;
  }, [vehicles]);

  const days = useMemo(() => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const startPadding = getDay(days[0]);

  const getEventsForDay = (day: Date) => events.filter((e) => isSameDay(e.date, day));

  const upcomingEvents = useMemo(() => {
    const now = new Date();
    return events
      .filter((e) => e.type === "next" && e.date >= now)
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .slice(0, 5);
  }, [events]);

  const overdueEvents = useMemo(() => {
    const now = new Date();
    return events
      .filter((e) => e.type === "next" && e.date < now)
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [events]);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-primary" />
              Maintenance Calendar
            </CardTitle>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setCurrentMonth((m) => subMonths(m, 1))}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm font-medium min-w-[120px] text-center">
                {format(currentMonth, "MMMM yyyy")}
              </span>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setCurrentMonth((m) => addMonths(m, 1))}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-px bg-border rounded-lg overflow-hidden">
            {WEEKDAYS.map((wd) => (
              <div key={wd} className="bg-muted/50 text-center text-[10px] font-semibold text-muted-foreground py-1.5">
                {wd}
              </div>
            ))}
            {Array.from({ length: startPadding }).map((_, i) => (
              <div key={`pad-${i}`} className="bg-background h-16" />
            ))}
            {days.map((day) => {
              const dayEvents = getEventsForDay(day);
              const hasOverdue = dayEvents.some((e) => e.type === "next" && isPast(e.date) && !isToday(e.date));
              const hasUpcoming = dayEvents.some((e) => e.type === "next" && !isPast(e.date));
              const hasLast = dayEvents.some((e) => e.type === "last");

              return (
                <Tooltip key={day.toISOString()}>
                  <TooltipTrigger asChild>
                    <div
                      className={cn(
                        "bg-background h-16 p-1 relative transition-colors",
                        !isSameMonth(day, currentMonth) && "opacity-30",
                        isToday(day) && "ring-1 ring-primary ring-inset",
                        dayEvents.length > 0 && "cursor-pointer hover:bg-muted/50",
                      )}
                    >
                      <span className={cn(
                        "text-[11px] font-medium",
                        isToday(day) && "text-primary font-bold",
                      )}>
                        {format(day, "d")}
                      </span>
                      {dayEvents.length > 0 && (
                        <div className="absolute bottom-1 left-1 right-1 flex gap-0.5 flex-wrap">
                          {hasOverdue && <div className="h-1.5 w-1.5 rounded-full bg-destructive" />}
                          {hasUpcoming && <div className="h-1.5 w-1.5 rounded-full bg-primary" />}
                          {hasLast && <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40" />}
                          {dayEvents.length > 1 && (
                            <span className="text-[8px] text-muted-foreground ml-auto">+{dayEvents.length}</span>
                          )}
                        </div>
                      )}
                    </div>
                  </TooltipTrigger>
                  {dayEvents.length > 0 && (
                    <TooltipContent side="bottom" className="max-w-[200px] space-y-1">
                      {dayEvents.map((e, i) => (
                        <div key={i} className="text-xs">
                          <span className="font-medium">{e.vehicle.name}</span>
                          <span className="text-muted-foreground ml-1">
                            {e.type === "next" ? (isPast(e.date) ? "— overdue" : "— scheduled") : "— last service"}
                          </span>
                        </div>
                      ))}
                    </TooltipContent>
                  )}
                </Tooltip>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 text-[10px] text-muted-foreground">
            <div className="flex items-center gap-1"><div className="h-2 w-2 rounded-full bg-primary" />Scheduled</div>
            <div className="flex items-center gap-1"><div className="h-2 w-2 rounded-full bg-destructive" />Overdue</div>
            <div className="flex items-center gap-1"><div className="h-2 w-2 rounded-full bg-muted-foreground/40" />Past service</div>
          </div>

          {/* Sidebar lists */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Overdue */}
            {overdueEvents.length > 0 && (
              <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 space-y-2">
                <p className="text-xs font-semibold text-destructive flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5" /> Overdue ({overdueEvents.length})
                </p>
                {overdueEvents.map((e, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <span className="font-medium">{e.vehicle.name}</span>
                    <Badge variant="destructive" className="text-[9px] h-4">{format(e.date, "MMM d")}</Badge>
                  </div>
                ))}
              </div>
            )}

            {/* Upcoming */}
            {upcomingEvents.length > 0 && (
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 space-y-2">
                <p className="text-xs font-semibold text-primary flex items-center gap-1.5">
                  <Wrench className="h-3.5 w-3.5" /> Upcoming ({upcomingEvents.length})
                </p>
                {upcomingEvents.map((e, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <span className="font-medium">{e.vehicle.name}</span>
                    <Badge variant="outline" className="text-[9px] h-4">{format(e.date, "MMM d")}</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

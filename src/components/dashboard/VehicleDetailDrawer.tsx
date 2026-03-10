import { format, differenceInDays } from "date-fns";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Truck, Navigation, Pause, StopCircle, Fuel, Gauge, Wrench,
  MapPin, Compass, Calendar, AlertTriangle, Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { TrackedVehicle } from "@/hooks/useVehicleTracking";

interface VehicleDetailDrawerProps {
  vehicle: TrackedVehicle | null;
  open: boolean;
  onClose: () => void;
  trailPoints?: [number, number][];
}

const statusConfig = {
  moving: { label: "In Transit", icon: Navigation, variant: "default" as const, className: "bg-primary text-primary-foreground" },
  idle: { label: "Idle", icon: Pause, variant: "secondary" as const, className: "bg-warning/15 text-warning border-warning/30" },
  stopped: { label: "Stopped", icon: StopCircle, variant: "outline" as const, className: "" },
};

function MetricRow({ icon: Icon, label, value, alert }: { icon: React.ElementType; label: string; value: React.ReactNode; alert?: boolean }) {
  return (
    <div className={cn("flex items-center gap-3 py-2.5 px-1", alert && "text-destructive")}>
      <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
      <span className="text-sm text-muted-foreground flex-1">{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}

export default function VehicleDetailDrawer({ vehicle, open, onClose, trailPoints = [] }: VehicleDetailDrawerProps) {
  if (!vehicle) return null;

  const cfg = statusConfig[vehicle.status];
  const StatusIcon = cfg.icon;
  const fuelLevel = vehicle.fuel_level ?? 0;
  const isLowFuel = fuelLevel < 25;
  const fuelColor = isLowFuel ? "text-destructive" : fuelLevel < 60 ? "text-warning" : "text-emerald-500";

  const maintenanceDaysAgo = vehicle.last_maintenance_date
    ? differenceInDays(new Date(), new Date(vehicle.last_maintenance_date))
    : null;
  const isOverdue = maintenanceDaysAgo != null && maintenanceDaysAgo > 90;

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-[380px] sm:w-[420px] p-0 flex flex-col">
        <SheetHeader className="px-6 pt-6 pb-4 border-b border-border/50">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Truck className="h-5 w-5 text-primary" />
              </div>
              <div>
                <SheetTitle className="text-base font-display">{vehicle.name}</SheetTitle>
                {vehicle.driver && (
                  <p className="text-sm text-muted-foreground mt-0.5">{vehicle.driver}</p>
                )}
              </div>
            </div>
            <Badge className={cn("shrink-0 gap-1", cfg.className)}>
              <StatusIcon className="h-3 w-3" />
              {cfg.label}
            </Badge>
          </div>
        </SheetHeader>

        <ScrollArea className="flex-1">
          <div className="px-6 py-5 space-y-6">
            {/* Alerts */}
            {(isLowFuel || isOverdue) && (
              <div className="space-y-2">
                {isLowFuel && (
                  <div className="flex items-center gap-2 rounded-lg bg-destructive/10 border border-destructive/20 px-3 py-2.5 text-sm text-destructive">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>Low fuel — {Math.round(fuelLevel)}% remaining</span>
                  </div>
                )}
                {isOverdue && (
                  <div className="flex items-center gap-2 rounded-lg bg-warning/10 border border-warning/20 px-3 py-2.5 text-sm text-warning">
                    <Wrench className="h-4 w-4 shrink-0" />
                    <span>Maintenance overdue — {maintenanceDaysAgo} days since last service</span>
                  </div>
                )}
              </div>
            )}

            {/* Live Metrics */}
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Live Metrics
              </h3>
              <div className="rounded-lg border border-border/50 divide-y divide-border/50">
                <MetricRow
                  icon={Navigation}
                  label="Speed"
                  value={vehicle.speed_kmh > 0 ? `${Math.round(vehicle.speed_kmh)} km/h` : "Stationary"}
                />
                <MetricRow
                  icon={Compass}
                  label="Heading"
                  value={`${Math.round(vehicle.heading)}°`}
                />
                <MetricRow
                  icon={MapPin}
                  label="Position"
                  value={
                    <span className="font-mono text-xs">
                      {vehicle.lat.toFixed(5)}, {vehicle.lng.toFixed(5)}
                    </span>
                  }
                />
              </div>
            </section>

            {/* Fuel */}
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Fuel Level
              </h3>
              <div className="rounded-lg border border-border/50 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Fuel className={cn("h-4 w-4", fuelColor)} />
                    <span className={cn("text-2xl font-display font-bold", fuelColor)}>
                      {vehicle.fuel_level != null ? `${Math.round(vehicle.fuel_level)}%` : "—"}
                    </span>
                  </div>
                  {isLowFuel && (
                    <Badge variant="destructive" className="text-[10px]">Refuel Needed</Badge>
                  )}
                </div>
                <Progress
                  value={fuelLevel}
                  className="h-2"
                />
              </div>
            </section>

            {/* Vehicle Stats */}
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Vehicle Stats
              </h3>
              <div className="rounded-lg border border-border/50 divide-y divide-border/50">
                <MetricRow
                  icon={Gauge}
                  label="Mileage"
                  value={vehicle.mileage_km != null ? `${vehicle.mileage_km.toLocaleString()} km` : "—"}
                />
                <MetricRow
                  icon={Calendar}
                  label="Last Maintenance"
                  value={
                    vehicle.last_maintenance_date
                      ? format(new Date(vehicle.last_maintenance_date), "MMM d, yyyy")
                      : "—"
                  }
                  alert={isOverdue}
                />
                {maintenanceDaysAgo != null && (
                  <MetricRow
                    icon={Wrench}
                    label="Days Since Service"
                    value={`${maintenanceDaysAgo} days`}
                    alert={isOverdue}
                  />
                )}
              </div>
            </section>

            {/* Trail History */}
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Trail History
              </h3>
              {trailPoints.length > 1 ? (
                <div className="rounded-lg border border-border/50 p-3 space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Activity className="h-4 w-4 text-primary" />
                    <span>{trailPoints.length} recorded positions</span>
                  </div>
                  <div className="max-h-32 overflow-y-auto space-y-1">
                    {trailPoints.slice(-10).reverse().map((pt, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 text-xs text-muted-foreground font-mono"
                      >
                        <div className={cn(
                          "h-1.5 w-1.5 rounded-full shrink-0",
                          i === 0 ? "bg-primary" : "bg-muted-foreground/30"
                        )} />
                        <span>{pt[1].toFixed(5)}, {pt[0].toFixed(5)}</span>
                        {i === 0 && (
                          <Badge variant="outline" className="text-[9px] ml-auto h-4">Latest</Badge>
                        )}
                      </div>
                    ))}
                  </div>
                  {trailPoints.length > 10 && (
                    <p className="text-[10px] text-muted-foreground text-center">
                      Showing last 10 of {trailPoints.length} positions
                    </p>
                  )}
                </div>
              ) : (
                <div className="rounded-lg border border-border/50 p-4 text-center">
                  <Activity className="h-5 w-5 text-muted-foreground mx-auto mb-1" />
                  <p className="text-xs text-muted-foreground">No trail data recorded yet</p>
                </div>
              )}
            </section>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}

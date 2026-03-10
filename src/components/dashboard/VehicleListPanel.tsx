import { cn } from "@/lib/utils";
import { Truck, Navigation, Pause, StopCircle, Fuel, Gauge, Wrench, AlertTriangle, ExternalLink } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";
import { Progress } from "@/components/ui/progress";
import { useDistanceUnit } from "@/hooks/useDistanceUnit";
import type { TrackedVehicle } from "@/hooks/useVehicleTracking";

interface VehicleListPanelProps {
  vehicles: TrackedVehicle[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onOpenDetail?: (id: string) => void;
}

const statusConfig = {
  moving: { label: "In Transit", icon: Navigation, dotClass: "bg-primary", textClass: "text-primary" },
  idle: { label: "Idle", icon: Pause, dotClass: "bg-warning", textClass: "text-warning" },
  stopped: { label: "Stopped", icon: StopCircle, dotClass: "bg-muted-foreground", textClass: "text-muted-foreground" },
} as const;

const LOW_FUEL_THRESHOLD = 25;
const MAINTENANCE_OVERDUE_DAYS = 0; // 0 = past date means overdue

function getAlerts(v: TrackedVehicle): { lowFuel: boolean; overdueMaintenance: boolean; maintenanceSoon: boolean } {
  const lowFuel = v.fuel_level != null && v.fuel_level < LOW_FUEL_THRESHOLD;
  const overdueMaintenance = v.last_maintenance_date != null &&
    new Date(v.last_maintenance_date).getTime() < Date.now() - 90 * 24 * 60 * 60 * 1000;
  const maintenanceSoon = v.next_maintenance_date != null &&
    new Date(v.next_maintenance_date).getTime() <= Date.now() + 7 * 24 * 60 * 60 * 1000;
  return { lowFuel, overdueMaintenance, maintenanceSoon };
}

export default function VehicleListPanel({ vehicles, selectedId, onSelect, onOpenDetail }: VehicleListPanelProps) {
  const { formatDistanceShort, formatSpeed } = useDistanceUnit();
  const moving = vehicles.filter((v) => v.status === "moving");
  const other = vehicles.filter((v) => v.status !== "moving");
  const selected = selectedId ? vehicles.find((v) => v.id === selectedId) : null;
  const alertCount = vehicles.filter((v) => { const a = getAlerts(v); return a.lowFuel || a.overdueMaintenance; }).length;

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2.5 border-b border-border/50 flex items-center gap-2">
        <Truck className="h-4 w-4 text-primary" />
        <span className="text-sm font-semibold font-display">Fleet</span>
        {alertCount > 0 && (
          <span className="text-[10px] font-medium text-destructive bg-destructive/10 rounded-full px-2 py-0.5 flex items-center gap-1">
            <AlertTriangle className="h-3 w-3" />
            {alertCount}
          </span>
        )}
        <span className="ml-auto text-[10px] text-muted-foreground bg-muted rounded-full px-2 py-0.5">
          {vehicles.length}
        </span>
      </div>

      {/* Detail card for selected vehicle */}
      {selected && (
        <div className="px-2.5 py-2 border-b border-border/50 bg-primary/5 space-y-1.5">
          <p className="text-[10px] font-semibold text-primary truncate">{selected.name}</p>
          <div className="flex items-center gap-1.5">
            <Fuel className="h-3 w-3 text-muted-foreground flex-shrink-0" />
            <Progress
              value={selected.fuel_level ?? 0}
              className="h-1.5 flex-1"
            />
            <span className="text-[9px] text-muted-foreground w-7 text-right">
              {selected.fuel_level != null ? `${Math.round(selected.fuel_level)}%` : "—"}
            </span>
          </div>
          <div className="flex gap-3 text-[9px] text-muted-foreground">
            <span className="flex items-center gap-0.5">
              <Gauge className="h-2.5 w-2.5" />
              {formatDistanceShort(selected.mileage_km)}
            </span>
            <span className="flex items-center gap-0.5">
              <Wrench className="h-2.5 w-2.5" />
              {selected.last_maintenance_date
                ? new Date(selected.last_maintenance_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                : "—"}
            </span>
          </div>
        </div>
      )}

      <ScrollArea className="flex-1">
        <div className="p-1.5 space-y-0.5">
          {moving.length > 0 && (
            <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-2 pt-1 pb-0.5">
              Active ({moving.length})
            </p>
          )}
          {moving.map((v) => (
            <VehicleRow key={v.id} vehicle={v} selected={selectedId === v.id} onSelect={onSelect} onOpenDetail={onOpenDetail} />
          ))}

          {other.length > 0 && (
            <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-2 pt-2 pb-0.5">
              Other ({other.length})
            </p>
          )}
          {other.map((v) => (
            <VehicleRow key={v.id} vehicle={v} selected={selectedId === v.id} onSelect={onSelect} onOpenDetail={onOpenDetail} />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

function VehicleRow({
  vehicle,
  selected,
  onSelect,
  onOpenDetail,
}: {
  vehicle: TrackedVehicle;
  selected: boolean;
  onSelect: (id: string) => void;
  onOpenDetail?: (id: string) => void;
}) {
  const { formatSpeed, formatDistanceShort } = useDistanceUnit();
  const cfg = statusConfig[vehicle.status];
  const alerts = getAlerts(vehicle);
  const hasAlert = alerts.lowFuel || alerts.overdueMaintenance || alerts.maintenanceSoon;

  return (
    <TooltipProvider delayDuration={300}>
      <button
        onClick={() => onSelect(vehicle.id)}
        className={cn(
          "w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors",
          "hover:bg-accent/10",
          selected && "bg-primary/10 ring-1 ring-primary/30",
          hasAlert && !selected && "bg-destructive/5"
        )}
      >
        <div
          className={cn(
            "flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center relative",
            selected ? "bg-primary text-primary-foreground" : "bg-muted"
          )}
        >
          <Truck className="h-3.5 w-3.5" />
          {hasAlert && (
            <div className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-destructive flex items-center justify-center">
              <AlertTriangle className="h-2 w-2 text-destructive-foreground" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className={cn("text-xs font-semibold truncate", selected && "text-primary")}>
            {vehicle.name}
          </p>
          {vehicle.driver && (
            <p className="text-[10px] text-muted-foreground truncate">{vehicle.driver}</p>
          )}
          {hasAlert && (
            <div className="flex gap-1.5 mt-0.5">
              {alerts.lowFuel && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="inline-flex items-center gap-0.5 text-[9px] font-medium text-destructive bg-destructive/10 rounded px-1 py-px">
                      <Fuel className="h-2.5 w-2.5" />
                      {Math.round(vehicle.fuel_level ?? 0)}%
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="text-xs">Low fuel – refuel needed</TooltipContent>
                </Tooltip>
              )}
              {alerts.overdueMaintenance && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="inline-flex items-center gap-0.5 text-[9px] font-medium text-warning bg-warning/10 rounded px-1 py-px">
                      <Wrench className="h-2.5 w-2.5" />
                      Overdue
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="text-xs">Maintenance overdue (&gt;90 days)</TooltipContent>
                </Tooltip>
              )}
              {alerts.maintenanceSoon && !alerts.overdueMaintenance && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="inline-flex items-center gap-0.5 text-[9px] font-medium text-primary bg-primary/10 rounded px-1 py-px">
                      <Wrench className="h-2.5 w-2.5" />
                      Soon
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="text-xs">Maintenance due within 7 days</TooltipContent>
                </Tooltip>
              )}
            </div>
          )}
        </div>

        <div className="flex-shrink-0 flex flex-col items-end gap-0.5">
          <div className="flex items-center gap-1">
            <div className={cn("h-1.5 w-1.5 rounded-full", cfg.dotClass)} />
            <span className={cn("text-[10px] font-medium", cfg.textClass)}>{cfg.label}</span>
          </div>
          {vehicle.speed_kmh > 0 && (
            <span className="text-[10px] text-muted-foreground">{formatSpeed(vehicle.speed_kmh)}</span>
          )}
          {onOpenDetail && selected && (
            <button
              onClick={(e) => { e.stopPropagation(); onOpenDetail(vehicle.id); }}
              className="text-[10px] text-primary hover:underline flex items-center gap-0.5 mt-0.5"
            >
              <ExternalLink className="h-2.5 w-2.5" /> Details
            </button>
          )}
        </div>
      </button>
    </TooltipProvider>
  );
}

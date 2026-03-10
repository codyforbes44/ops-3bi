import { cn } from "@/lib/utils";
import { Truck, Navigation, Pause, StopCircle } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { TrackedVehicle } from "@/hooks/useVehicleTracking";

interface VehicleListPanelProps {
  vehicles: TrackedVehicle[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const statusConfig = {
  moving: { label: "In Transit", icon: Navigation, dotClass: "bg-primary", textClass: "text-primary" },
  idle: { label: "Idle", icon: Pause, dotClass: "bg-warning", textClass: "text-warning" },
  stopped: { label: "Stopped", icon: StopCircle, dotClass: "bg-muted-foreground", textClass: "text-muted-foreground" },
} as const;

export default function VehicleListPanel({ vehicles, selectedId, onSelect }: VehicleListPanelProps) {
  const moving = vehicles.filter((v) => v.status === "moving");
  const other = vehicles.filter((v) => v.status !== "moving");

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2.5 border-b border-border/50 flex items-center gap-2">
        <Truck className="h-4 w-4 text-primary" />
        <span className="text-sm font-semibold font-display">Fleet</span>
        <span className="ml-auto text-[10px] text-muted-foreground bg-muted rounded-full px-2 py-0.5">
          {vehicles.length}
        </span>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-1.5 space-y-0.5">
          {moving.length > 0 && (
            <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-2 pt-1 pb-0.5">
              Active ({moving.length})
            </p>
          )}
          {moving.map((v) => (
            <VehicleRow key={v.id} vehicle={v} selected={selectedId === v.id} onSelect={onSelect} />
          ))}

          {other.length > 0 && (
            <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-2 pt-2 pb-0.5">
              Other ({other.length})
            </p>
          )}
          {other.map((v) => (
            <VehicleRow key={v.id} vehicle={v} selected={selectedId === v.id} onSelect={onSelect} />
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
}: {
  vehicle: TrackedVehicle;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const cfg = statusConfig[vehicle.status];
  const StatusIcon = cfg.icon;

  return (
    <button
      onClick={() => onSelect(vehicle.id)}
      className={cn(
        "w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors",
        "hover:bg-accent/10",
        selected && "bg-primary/10 ring-1 ring-primary/30"
      )}
    >
      <div
        className={cn(
          "flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center",
          selected ? "bg-primary text-primary-foreground" : "bg-muted"
        )}
      >
        <Truck className="h-3.5 w-3.5" />
      </div>

      <div className="flex-1 min-w-0">
        <p className={cn("text-xs font-semibold truncate", selected && "text-primary")}>
          {vehicle.name}
        </p>
        {vehicle.driver && (
          <p className="text-[10px] text-muted-foreground truncate">{vehicle.driver}</p>
        )}
      </div>

      <div className="flex-shrink-0 flex flex-col items-end gap-0.5">
        <div className="flex items-center gap-1">
          <div className={cn("h-1.5 w-1.5 rounded-full", cfg.dotClass)} />
          <span className={cn("text-[10px] font-medium", cfg.textClass)}>{cfg.label}</span>
        </div>
        {vehicle.speed_kmh > 0 && (
          <span className="text-[10px] text-muted-foreground">{Math.round(vehicle.speed_kmh)} km/h</span>
        )}
      </div>
    </button>
  );
}

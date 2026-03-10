import { useState, useEffect } from "react";
import { format, differenceInDays, isBefore, addDays } from "date-fns";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Truck, Navigation, Pause, StopCircle, Fuel, Gauge, Wrench,
  MapPin, Compass, Calendar as CalendarIcon, AlertTriangle, Activity, CalendarPlus, Check, UserRound, Pencil, X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { useDrivers } from "@/hooks/useDrivers";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import { VEHICLE_TYPES } from "@/lib/constants";
import { useDistanceUnit } from "@/hooks/useDistanceUnit";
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
  const [saving, setSaving] = useState(false);
  const [assigningDriver, setAssigningDriver] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", license_plate: "", type: "" });
  const [savingEdit, setSavingEdit] = useState(false);
  const { data: drivers = [] } = useDrivers();
  const queryClient = useQueryClient();
  const { formatSpeed, formatDistanceShort } = useDistanceUnit();

  // Reset edit state when vehicle changes
  useEffect(() => {
    if (vehicle) {
      setEditForm({ name: vehicle.name, license_plate: "", type: "" });
      setEditing(false);
    }
  }, [vehicle?.id]);

  if (!vehicle) return null;

  const assignedDriverId = drivers.find((d) => d.vehicle_id === vehicle.id)?.id ?? null;

  const handleSaveEdit = async () => {
    if (vehicle.id.startsWith("demo-")) {
      toast({ title: "Demo mode", description: "Editing is disabled for demo vehicles.", variant: "destructive" });
      return;
    }
    if (!editForm.name.trim()) {
      toast({ title: "Validation", description: "Vehicle name is required.", variant: "destructive" });
      return;
    }
    setSavingEdit(true);
    const updates: Record<string, string> = { name: editForm.name.trim() };
    if (editForm.license_plate.trim()) updates.license_plate = editForm.license_plate.trim();
    if (editForm.type) updates.type = editForm.type;

    const { error } = await supabase.from("vehicles").update(updates).eq("id", vehicle.id);
    setSavingEdit(false);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Vehicle updated", description: `${editForm.name} saved successfully.` });
      queryClient.invalidateQueries({ queryKey: queryKeys.vehicles });
      setEditing(false);
    }
  };

  const cfg = statusConfig[vehicle.status];
  const StatusIcon = cfg.icon;
  const fuelLevel = vehicle.fuel_level ?? 0;
  const isLowFuel = fuelLevel < 25;
  const fuelColor = isLowFuel ? "text-destructive" : fuelLevel < 60 ? "text-warning" : "text-emerald-500";

  const maintenanceDaysAgo = vehicle.last_maintenance_date
    ? differenceInDays(new Date(), new Date(vehicle.last_maintenance_date))
    : null;
  const isOverdue = maintenanceDaysAgo != null && maintenanceDaysAgo > 90;

  const nextMaintDate = vehicle.next_maintenance_date ? new Date(vehicle.next_maintenance_date) : null;
  const daysUntilNext = nextMaintDate ? differenceInDays(nextMaintDate, new Date()) : null;
  const isUpcoming = daysUntilNext != null && daysUntilNext >= 0 && daysUntilNext <= 7;
  const isPastDue = daysUntilNext != null && daysUntilNext < 0;

  const handleSaveDate = async () => {
    if (!selectedDate || vehicle.id.startsWith("demo-")) {
      toast({ title: "Demo mode", description: "Scheduling is disabled for demo vehicles.", variant: "destructive" });
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from("vehicles")
      .update({ next_maintenance_date: format(selectedDate, "yyyy-MM-dd") })
      .eq("id", vehicle.id);
    setSaving(false);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Maintenance scheduled", description: `${vehicle.name} scheduled for ${format(selectedDate, "MMM d, yyyy")}` });
      setDatePickerOpen(false);
      setSelectedDate(undefined);
    }
  };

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
            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => {
                  if (!editing) {
                    setEditForm({ name: vehicle.name, license_plate: "", type: "" });
                  }
                  setEditing(!editing);
                }}
              >
                {editing ? <X className="h-3.5 w-3.5" /> : <Pencil className="h-3.5 w-3.5" />}
              </Button>
              <Badge className={cn("gap-1", cfg.className)}>
                <StatusIcon className="h-3 w-3" />
                {cfg.label}
              </Badge>
            </div>
          </div>
        </SheetHeader>

        <ScrollArea className="flex-1">
          <div className="px-6 py-5 space-y-6">
            {/* Alerts */}
            {(isLowFuel || isOverdue || isPastDue) && (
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
                {isPastDue && (
                  <div className="flex items-center gap-2 rounded-lg bg-destructive/10 border border-destructive/20 px-3 py-2.5 text-sm text-destructive">
                    <CalendarIcon className="h-4 w-4 shrink-0" />
                    <span>Scheduled maintenance is {Math.abs(daysUntilNext!)} days past due</span>
                  </div>
                )}
              </div>
            )}

            {/* Edit Vehicle */}
            {editing && (
              <section className="rounded-lg border border-primary/20 bg-primary/5 p-4 space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">Edit Vehicle</h3>
                <div className="space-y-2">
                  <div className="space-y-1">
                    <Label className="text-xs">Name</Label>
                    <Input
                      value={editForm.name}
                      onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="Vehicle name"
                      className="h-8 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">License Plate</Label>
                    <Input
                      value={editForm.license_plate}
                      onChange={(e) => setEditForm((f) => ({ ...f, license_plate: e.target.value }))}
                      placeholder="Leave blank to keep current"
                      className="h-8 text-sm font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Type</Label>
                    <Select value={editForm.type || undefined} onValueChange={(v) => setEditForm((f) => ({ ...f, type: v }))}>
                      <SelectTrigger className="h-8 text-sm">
                        <SelectValue placeholder="Keep current" />
                      </SelectTrigger>
                      <SelectContent>
                        {VEHICLE_TYPES.map((t) => (
                          <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" className="flex-1 gap-1" onClick={handleSaveEdit} disabled={savingEdit}>
                    <Check className="h-3.5 w-3.5" />
                    {savingEdit ? "Saving…" : "Save Changes"}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
                </div>
              </section>
            )}
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Live Metrics
              </h3>
              <div className="rounded-lg border border-border/50 divide-y divide-border/50">
                <MetricRow icon={Navigation} label="Speed" value={vehicle.speed_kmh > 0 ? `${Math.round(vehicle.speed_kmh)} km/h` : "Stationary"} />
                <MetricRow icon={Compass} label="Heading" value={`${Math.round(vehicle.heading)}°`} />
                <MetricRow icon={MapPin} label="Position" value={<span className="font-mono text-xs">{vehicle.lat.toFixed(5)}, {vehicle.lng.toFixed(5)}</span>} />
              </div>
            </section>

            {/* Fuel */}
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Fuel Level</h3>
              <div className="rounded-lg border border-border/50 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Fuel className={cn("h-4 w-4", fuelColor)} />
                    <span className={cn("text-2xl font-display font-bold", fuelColor)}>
                      {vehicle.fuel_level != null ? `${Math.round(vehicle.fuel_level)}%` : "—"}
                    </span>
                  </div>
                  {isLowFuel && <Badge variant="destructive" className="text-[10px]">Refuel Needed</Badge>}
                </div>
                <Progress value={fuelLevel} className="h-2" />
              </div>
            </section>

            {/* Maintenance Scheduling */}
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Maintenance Schedule
              </h3>
              <div className="rounded-lg border border-border/50 divide-y divide-border/50">
                <MetricRow
                  icon={CalendarIcon}
                  label="Last Maintenance"
                  value={vehicle.last_maintenance_date ? format(new Date(vehicle.last_maintenance_date), "MMM d, yyyy") : "—"}
                  alert={isOverdue}
                />
                {maintenanceDaysAgo != null && (
                  <MetricRow icon={Wrench} label="Days Since Service" value={`${maintenanceDaysAgo} days`} alert={isOverdue} />
                )}
                <div className="flex items-center gap-3 py-2.5 px-1">
                  <CalendarPlus className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="text-sm text-muted-foreground flex-1">Next Scheduled</span>
                  <span className={cn(
                    "text-sm font-medium",
                    isPastDue && "text-destructive",
                    isUpcoming && "text-warning",
                  )}>
                    {nextMaintDate ? format(nextMaintDate, "MMM d, yyyy") : "Not set"}
                  </span>
                </div>
                {daysUntilNext != null && daysUntilNext >= 0 && (
                  <MetricRow
                    icon={CalendarIcon}
                    label="Days Until Service"
                    value={
                      <Badge variant={isUpcoming ? "secondary" : "outline"} className={cn("text-xs", isUpcoming && "bg-warning/15 text-warning border-warning/30")}>
                        {daysUntilNext} day{daysUntilNext !== 1 ? "s" : ""}
                      </Badge>
                    }
                  />
                )}
              </div>

              {/* Schedule / Reschedule button */}
              <div className="mt-3">
                <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" size="sm" className="w-full gap-2">
                      <CalendarPlus className="h-4 w-4" />
                      {nextMaintDate ? "Reschedule Maintenance" : "Schedule Maintenance"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="center">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      disabled={(date) => isBefore(date, addDays(new Date(), -1))}
                      initialFocus
                      className={cn("p-3 pointer-events-auto")}
                    />
                    {selectedDate && (
                      <div className="px-3 pb-3 flex gap-2">
                        <Button size="sm" className="flex-1 gap-1" onClick={handleSaveDate} disabled={saving}>
                          <Check className="h-3.5 w-3.5" />
                          {saving ? "Saving…" : `Schedule ${format(selectedDate, "MMM d")}`}
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => { setSelectedDate(undefined); setDatePickerOpen(false); }}>
                          Cancel
                        </Button>
                      </div>
                    )}
                  </PopoverContent>
                </Popover>
              </div>
            </section>

            {/* Driver Assignment */}
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Driver Assignment</h3>
              <div className="rounded-lg border border-border/50 p-3 space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <UserRound className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Assigned:</span>
                  <span className="font-medium">{vehicle.driver || "Unassigned"}</span>
                </div>
                <Select
                  value={assignedDriverId ?? "unassigned"}
                  onValueChange={async (val) => {
                    if (vehicle.id.startsWith("demo-")) {
                      toast({ title: "Demo mode", description: "Driver assignment is disabled for demo vehicles.", variant: "destructive" });
                      return;
                    }
                    setAssigningDriver(true);
                    await supabase.from("drivers").update({ vehicle_id: null }).eq("vehicle_id", vehicle.id);
                    if (val !== "unassigned") {
                      const { error } = await supabase.from("drivers").update({ vehicle_id: vehicle.id }).eq("id", val);
                      if (error) {
                        toast({ title: "Error", description: error.message, variant: "destructive" });
                      } else {
                        const d = drivers.find((dr) => dr.id === val);
                        toast({ title: "Driver assigned", description: `${d?.full_name} assigned to ${vehicle.name}` });
                      }
                    } else {
                      toast({ title: "Driver unassigned", description: `${vehicle.name} is now unassigned` });
                    }
                    setAssigningDriver(false);
                  }}
                  disabled={assigningDriver}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a driver" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unassigned">Unassigned</SelectItem>
                    {drivers.map((d) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.full_name} {d.status !== "offline" ? `(${d.status})` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </section>

            {/* Vehicle Stats */}
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Vehicle Stats</h3>
              <div className="rounded-lg border border-border/50 divide-y divide-border/50">
                <MetricRow icon={Gauge} label="Mileage" value={vehicle.mileage_km != null ? `${vehicle.mileage_km.toLocaleString()} km` : "—"} />
              </div>
            </section>

            {/* Trail History */}
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Trail History</h3>
              {trailPoints.length > 1 ? (
                <div className="rounded-lg border border-border/50 p-3 space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Activity className="h-4 w-4 text-primary" />
                    <span>{trailPoints.length} recorded positions</span>
                  </div>
                  <div className="max-h-32 overflow-y-auto space-y-1">
                    {trailPoints.slice(-10).reverse().map((pt, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
                        <div className={cn("h-1.5 w-1.5 rounded-full shrink-0", i === 0 ? "bg-primary" : "bg-muted-foreground/30")} />
                        <span>{pt[1].toFixed(5)}, {pt[0].toFixed(5)}</span>
                        {i === 0 && <Badge variant="outline" className="text-[9px] ml-auto h-4">Latest</Badge>}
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

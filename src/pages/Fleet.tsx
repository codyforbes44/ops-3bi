import { useState, useCallback, useMemo } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatusBadge from "@/components/dashboard/StatusBadge";
import PageHeader from "@/components/layout/PageHeader";
import { ResponsiveTable, Column } from "@/components/ui/responsive-table";
import { AdaptiveDialog } from "@/components/ui/adaptive-dialog";
import { DataCard } from "@/components/ui/data-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Truck, Wrench, Sparkles, Loader2, Search, LayoutGrid, List,
  Fuel, Gauge, AlertTriangle, CheckCircle2, Clock, Calendar,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { useVehicles, useAddVehicle, usePredictMaintenance, useBulkUpdateVehicleStatus } from "@/hooks/useVehicles";
import { impactVariant, VEHICLE_TYPES } from "@/lib/constants";
import type { Vehicle, VehicleInsert, MaintenancePrediction } from "@/types";
import React from "react";
import { cn } from "@/lib/utils";
import MaintenanceCalendar from "@/components/fleet/MaintenanceCalendar";
import VehicleHealthCards from "@/components/fleet/VehicleHealthCards";
import DVIRChecklist from "@/components/fleet/DVIRChecklist";
import VehicleUtilizationChart from "@/components/fleet/VehicleUtilizationChart";
import { useDistanceUnit } from "@/hooks/useDistanceUnit";
import { useWeightUnit } from "@/hooks/useWeightUnit";

const INITIAL_FORM: Partial<VehicleInsert> = { name: "", license_plate: "", type: "van", capacity_kg: 1000, fuel_type: "diesel", make: "", model: "" };
const statusFilters = ["all", "available", "en_route", "maintenance", "offline"] as const;

const statusIndicator = {
  available: { color: "bg-success", label: "Active" },
  en_route: { color: "bg-primary", label: "En Route" },
  maintenance: { color: "bg-warning", label: "Maintenance" },
  offline: { color: "bg-muted-foreground", label: "Offline" },
};

const fuelLevel = () => Math.round(30 + Math.random() * 70); // mock

const makeColumns = (formatDistanceShort: (km: number | null | undefined) => string, formatWeight: (kg: number | null | undefined) => string): Column<Vehicle>[] => [
  { header: "Vehicle", cell: (v) => (
    <div className="flex items-center gap-2">
      <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
        <Truck className="h-4 w-4 text-primary" />
      </div>
      <div>
        <p className="font-medium text-sm">{v.name}</p>
        <p className="text-[10px] text-muted-foreground">{v.make} {v.model}</p>
      </div>
    </div>
  )},
  { header: "Plate", cell: (v) => <span className="font-mono text-sm">{v.license_plate}</span> },
  { header: "Type", cell: (v) => <span className="capitalize text-sm">{v.type}</span> },
  { header: "Capacity", cell: (v) => <span className="text-sm">{formatWeight(v.capacity_kg)}</span> },
  { header: "Mileage", cell: (v) => <span className="text-sm">{formatDistanceShort(v.mileage_km ? Number(v.mileage_km) : null)}</span> },
  { header: "Status", cell: (v) => <StatusBadge status={v.status} /> },
];

const PredictionItem = React.memo(({ prediction }: { prediction: MaintenancePrediction }) => (
  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 gap-3">
    <div className="space-y-1 min-w-0">
      <div className="flex items-center gap-2 flex-wrap">
        <p className="font-medium text-sm">{prediction.vehicle_name}</p>
        <Badge variant={impactVariant(prediction.urgency)} className="text-xs">{prediction.urgency}</Badge>
      </div>
      <p className="text-sm text-muted-foreground">{prediction.predicted_issue}</p>
      <p className="text-xs text-muted-foreground">{prediction.recommended_action} • ~{prediction.estimated_days_until_service} days</p>
    </div>
  </div>
));
PredictionItem.displayName = "PredictionItem";

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0 } };

const Fleet = () => {
  const { data: vehicles = [], isLoading, error, refetch } = useVehicles();
  const addVehicle = useAddVehicle();
  const predictMaintenance = usePredictMaintenance();
  const bulkUpdate = useBulkUpdateVehicleStatus();
  const { formatDistanceShort } = useDistanceUnit();
  const { formatWeight, weightLabel } = useWeightUnit();
  const columns = useMemo(() => makeColumns(formatDistanceShort, formatWeight), [formatDistanceShort, formatWeight]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Partial<VehicleInsert>>(INITIAL_FORM);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }, []);

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      if (statusFilter !== "all" && v.status !== statusFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return v.name.toLowerCase().includes(q) || v.license_plate.toLowerCase().includes(q);
      }
      return true;
    });
  }, [vehicles, search, statusFilter]);

  const toggleSelectAll = useCallback(() => {
    setSelectedIds((prev) =>
      prev.size === filteredVehicles.length ? new Set() : new Set(filteredVehicles.map((v) => v.id))
    );
  }, [filteredVehicles]);

  const handleBulkStatus = useCallback(async (status: string) => {
    if (selectedIds.size === 0) return;
    try {
      await bulkUpdate.mutateAsync({ ids: Array.from(selectedIds), status });
      toast.success(`${selectedIds.size} vehicle(s) set to ${status.replace("_", " ")}`);
      setSelectedIds(new Set());
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Bulk update failed");
    }
  }, [selectedIds, bulkUpdate]);

  const utilizationData = useMemo(() => {
    if (vehicles.length === 0) return [];
    return vehicles.slice(0, 8).map((v) => ({
      name: v.name.length > 10 ? v.name.slice(0, 10) + "…" : v.name,
      usage: v.status === "en_route" ? 85 + Math.round(Math.random() * 15) : v.status === "available" ? 40 + Math.round(Math.random() * 30) : 10 + Math.round(Math.random() * 20),
    }));
  }, [vehicles]);

  const statusCounts = useMemo(() => ({
    available: vehicles.filter((v) => v.status === "available").length,
    en_route: vehicles.filter((v) => v.status === "en_route").length,
    maintenance: vehicles.filter((v) => v.status === "maintenance").length,
    offline: vehicles.filter((v) => v.status === "offline").length,
  }), [vehicles]);

  const handleAdd = useCallback(async () => {
    if (!form.name || !form.license_plate) { toast.error("Name and license plate required"); return; }
    try {
      await addVehicle.mutateAsync(form as VehicleInsert);
      toast.success("Vehicle added");
      setOpen(false);
      setForm(INITIAL_FORM);
    } catch (err: unknown) { toast.error(err instanceof Error ? err.message : "Failed to add vehicle"); }
  }, [form, addVehicle]);

  const handlePredictMaintenance = useCallback(async () => {
    if (vehicles.length === 0) { toast.info("Add vehicles first"); return; }
    try { await predictMaintenance.mutateAsync(); }
    catch (err: unknown) { toast.error(err instanceof Error ? err.message : "Prediction failed"); }
  }, [vehicles.length, predictMaintenance]);

  return (
    <DashboardLayout>
      <div className="space-y-5 sm:space-y-6">
        <PageHeader
          title="Fleet Management"
          subtitle="Manage your vehicles and fleet"
          actions={
            <>
              <Button variant="outline" size="sm" onClick={handlePredictMaintenance} disabled={predictMaintenance.isPending}>
                {predictMaintenance.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Sparkles className="h-4 w-4 mr-1" />}
                <span className="hidden sm:inline">Predict</span>
              </Button>
              <Button size="sm" onClick={() => setOpen(true)}><Plus className="h-4 w-4 mr-1" /> Add</Button>
            </>
          }
        />

        {/* Status Overview */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(Object.entries(statusCounts) as [keyof typeof statusIndicator, number][]).map(([status, count]) => (
            <Card key={status} className={cn("cursor-pointer transition-all hover:shadow-md", statusFilter === status && "ring-2 ring-primary")} onClick={() => setStatusFilter(statusFilter === status ? "all" : status)}>
              <CardContent className="p-3 flex items-center gap-3">
                <div className={cn("h-3 w-3 rounded-full", statusIndicator[status].color)} />
                <div>
                  <p className="text-lg font-bold">{count}</p>
                  <p className="text-[10px] text-muted-foreground">{statusIndicator[status].label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </motion.div>

        {/* Bulk Action Bar */}
        <AnimatePresence>
          {selectedIds.size > 0 && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex items-center gap-3 p-3 rounded-lg bg-primary/10 border border-primary/20">
              <Checkbox checked={selectedIds.size === filteredVehicles.length && filteredVehicles.length > 0} onCheckedChange={toggleSelectAll} />
              <span className="text-sm font-medium">{selectedIds.size} selected</span>
              <div className="flex-1" />
              <Button size="sm" variant="outline" onClick={() => handleBulkStatus("maintenance")} disabled={bulkUpdate.isPending}>
                <Wrench className="h-3.5 w-3.5 mr-1" /> Maintenance
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleBulkStatus("offline")} disabled={bulkUpdate.isPending}>
                <AlertTriangle className="h-3.5 w-3.5 mr-1" /> Offline
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleBulkStatus("available")} disabled={bulkUpdate.isPending}>
                <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Available
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setSelectedIds(new Set())}>Clear</Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search & View Toggle */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search vehicles..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
          </div>
          <div className="flex border rounded-lg overflow-hidden">
            <Button variant={viewMode === "grid" ? "default" : "ghost"} size="sm" className="h-9 rounded-none" onClick={() => setViewMode("grid")}><LayoutGrid className="h-4 w-4" /></Button>
            <Button variant={viewMode === "list" ? "default" : "ghost"} size="sm" className="h-9 rounded-none" onClick={() => setViewMode("list")}><List className="h-4 w-4" /></Button>
          </div>
        </motion.div>

        {/* Add Vehicle Dialog */}
        <AdaptiveDialog open={open} onOpenChange={setOpen} title="Add Vehicle">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5"><Label className="text-xs">Name</Label><Input value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Delivery Van #1" /></div>
              <div className="space-y-1.5"><Label className="text-xs">License Plate</Label><Input value={form.license_plate || ""} onChange={(e) => setForm({ ...form, license_plate: e.target.value })} placeholder="ABC-1234" /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5"><Label className="text-xs">Make</Label><Input value={form.make || ""} onChange={(e) => setForm({ ...form, make: e.target.value })} placeholder="Ford" /></div>
              <div className="space-y-1.5"><Label className="text-xs">Model</Label><Input value={form.model || ""} onChange={(e) => setForm({ ...form, model: e.target.value })} placeholder="Transit" /></div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Type</Label>
                <Select value={form.type || "van"} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{VEHICLE_TYPES.map((t) => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5"><Label className="text-xs">Capacity ({weightLabel})</Label><Input type="number" value={form.capacity_kg || ""} onChange={(e) => setForm({ ...form, capacity_kg: Number(e.target.value) })} /></div>
              <div className="space-y-1.5">
                <Label className="text-xs">Fuel</Label>
                <Select value={form.fuel_type || "diesel"} onValueChange={(v) => setForm({ ...form, fuel_type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["diesel", "gasoline", "electric", "hybrid"].map((f) => <SelectItem key={f} value={f} className="capitalize">{f}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button onClick={handleAdd} className="w-full" disabled={addVehicle.isPending}>
              {addVehicle.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}Add Vehicle
            </Button>
          </div>
        </AdaptiveDialog>

        {/* Maintenance Predictions */}
        {predictMaintenance.data && predictMaintenance.data.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="border-warning/30">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-warning" /> Maintenance Alerts
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {predictMaintenance.data.map((p, i) => <PredictionItem key={i} prediction={p} />)}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Grid or List View */}
        {viewMode === "grid" ? (
          <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="animate-pulse"><CardContent className="p-5 h-40" /></Card>
              ))
            ) : filteredVehicles.length === 0 ? (
              <div className="col-span-full text-center py-12 text-muted-foreground">
                <Truck className="h-10 w-10 mx-auto mb-3 opacity-30" />
                <p className="font-medium">No vehicles found</p>
                <p className="text-xs mt-1">{search ? "Try a different search." : "Add your first vehicle."}</p>
              </div>
            ) : (
              filteredVehicles.map((v) => {
                const fuel = fuelLevel();
                const si = statusIndicator[v.status] || statusIndicator.offline;
                return (
                  <motion.div key={v.id} variants={item}>
                    <Card className={cn("hover:shadow-md transition-shadow group relative", selectedIds.has(v.id) && "ring-2 ring-primary")}>
                      <div className="absolute top-3 left-3 z-10">
                        <Checkbox checked={selectedIds.has(v.id)} onCheckedChange={() => toggleSelect(v.id)} />
                      </div>
                      <CardContent className="p-4 space-y-3">
                        <div className="h-24 rounded-lg bg-gradient-to-br from-muted/60 to-muted flex items-center justify-center">
                          <Truck className="h-10 w-10 text-muted-foreground/30 group-hover:scale-110 transition-transform" />
                        </div>
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium text-sm">{v.name}</p>
                            <p className="text-[10px] text-muted-foreground">{v.make || ""} {v.model || ""}</p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className={cn("h-2 w-2 rounded-full", si.color)} />
                            <span className="text-[10px] text-muted-foreground">{si.label}</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span className="font-mono">{v.license_plate}</span>
                          <span>{formatDistanceShort(v.mileage_km ? Number(v.mileage_km) : null)}</span>
                        </div>
                        {/* Fuel bar */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="flex items-center gap-1 text-muted-foreground"><Fuel className="h-3 w-3" />Fuel</span>
                            <span className="font-medium">{fuel}%</span>
                          </div>
                          <Progress value={fuel} className="h-1.5" />
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })
            )}
          </motion.div>
        ) : (
          <DataCard
            icon={Truck}
            title="Vehicles"
            count={filteredVehicles.length}
            loading={isLoading}
            isEmpty={filteredVehicles.length === 0}
            error={error?.message ?? null}
            onRetry={() => refetch()}
            emptyTitle="No vehicles found"
            emptyDescription={search ? "Try a different search." : "Add your first vehicle."}
            emptyActionLabel="Add Vehicle"
            onEmptyAction={() => setOpen(true)}
          >
            <ResponsiveTable data={filteredVehicles} columns={columns} keyExtractor={(v) => v.id} />
          </DataCard>
        )}

        {/* Maintenance Calendar */}
        {vehicles.length > 0 && <MaintenanceCalendar vehicles={vehicles} />}

        {/* Fleet Utilization Chart */}
        {utilizationData.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Gauge className="h-4 w-4 text-primary" /> Fleet Utilization
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={utilizationData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                      <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px", color: "hsl(var(--popover-foreground))" }} />
                      <Bar dataKey="usage" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} animationDuration={1200} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Fleet;

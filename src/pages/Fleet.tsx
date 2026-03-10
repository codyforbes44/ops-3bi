import { useState, useCallback, useMemo } from "react";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, Truck, Wrench, Sparkles, Loader2 } from "lucide-react";
import { useVehicles, useAddVehicle, usePredictMaintenance } from "@/hooks/useVehicles";
import { impactVariant, VEHICLE_TYPES } from "@/lib/constants";
import type { Vehicle, VehicleInsert, MaintenancePrediction } from "@/types";
import React from "react";

const INITIAL_FORM: Partial<VehicleInsert> = { name: "", license_plate: "", type: "van", capacity_kg: 1000 };

const columns: Column<Vehicle>[] = [
  { header: "Name", cell: (v) => <span className="font-medium">{v.name}</span> },
  { header: "Plate", cell: (v) => <span className="font-mono text-sm">{v.license_plate}</span> },
  { header: "Type", cell: (v) => <span className="capitalize">{v.type}</span> },
  { header: "Capacity", cell: (v) => `${v.capacity_kg} kg` },
  { header: "Mileage", cell: (v) => v.mileage_km ? `${v.mileage_km} km` : "—" },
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

const Fleet = () => {
  const { data: vehicles = [], isLoading, error, refetch } = useVehicles();
  const addVehicle = useAddVehicle();
  const predictMaintenance = usePredictMaintenance();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Partial<VehicleInsert>>(INITIAL_FORM);

  const handleAdd = useCallback(async () => {
    if (!form.name || !form.license_plate) { toast.error("Name and license plate required"); return; }
    try {
      await addVehicle.mutateAsync(form as VehicleInsert);
      toast.success("Vehicle added");
      setOpen(false);
      setForm(INITIAL_FORM);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to add vehicle");
    }
  }, [form, addVehicle]);

  const handlePredictMaintenance = useCallback(async () => {
    if (vehicles.length === 0) { toast.info("Add vehicles first"); return; }
    try {
      await predictMaintenance.mutateAsync();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Prediction failed");
    }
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
                {predictMaintenance.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2" />}
                <span className="hidden sm:inline">Predict Maintenance</span>
                <span className="sm:hidden">Predict</span>
              </Button>
              <Button size="sm" onClick={() => setOpen(true)}><Plus className="h-4 w-4 mr-2" /> Add Vehicle</Button>
            </>
          }
        />

        <AdaptiveDialog open={open} onOpenChange={setOpen} title="Add Vehicle">
          <div className="space-y-4">
            <div className="space-y-2"><Label>Name</Label><Input value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Delivery Van #1" /></div>
            <div className="space-y-2"><Label>License Plate</Label><Input value={form.license_plate || ""} onChange={(e) => setForm({ ...form, license_plate: e.target.value })} placeholder="ABC-1234" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={form.type || "van"} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {VEHICLE_TYPES.map((t) => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Capacity (kg)</Label><Input type="number" value={form.capacity_kg || ""} onChange={(e) => setForm({ ...form, capacity_kg: Number(e.target.value) })} /></div>
            </div>
            <Button onClick={handleAdd} className="w-full" disabled={addVehicle.isPending}>Add Vehicle</Button>
          </div>
        </AdaptiveDialog>

        {predictMaintenance.data && predictMaintenance.data.length > 0 && (
          <Card className="border-primary/30">
            <CardHeader>
              <CardTitle className="font-display text-lg flex items-center gap-2">
                <Wrench className="h-5 w-5 text-primary" /> Predictive Maintenance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {predictMaintenance.data.map((p, i) => <PredictionItem key={i} prediction={p} />)}
            </CardContent>
          </Card>
        )}

        <DataCard
          icon={Truck}
          title="Vehicles"
          count={vehicles.length}
          loading={isLoading}
          isEmpty={vehicles.length === 0}
          error={error?.message ?? null}
          onRetry={() => refetch()}
          emptyTitle="No vehicles yet"
          emptyDescription="Add your first vehicle to start managing your fleet."
          emptyActionLabel="Add Vehicle"
          onEmptyAction={() => setOpen(true)}
        >
          <ResponsiveTable data={vehicles} columns={columns} keyExtractor={(v) => v.id} />
        </DataCard>
      </div>
    </DashboardLayout>
  );
};

export default Fleet;

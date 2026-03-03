import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatusBadge from "@/components/dashboard/StatusBadge";
import PageHeader from "@/components/layout/PageHeader";
import { ResponsiveTable, Column } from "@/components/ui/responsive-table";
import { AdaptiveDialog } from "@/components/ui/adaptive-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, Truck, Wrench, Sparkles, Loader2 } from "lucide-react";
import type { Tables, TablesInsert } from "@/integrations/supabase/types";

const Fleet = () => {
  const [vehicles, setVehicles] = useState<Tables<"vehicles">[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Partial<TablesInsert<"vehicles">>>({ name: "", license_plate: "", type: "van", capacity_kg: 1000 });
  const [predictions, setPredictions] = useState<any[]>([]);
  const [loadingPredictions, setLoadingPredictions] = useState(false);

  const fetchVehicles = async () => {
    const { data } = await supabase.from("vehicles").select("*").order("created_at", { ascending: false });
    if (data) setVehicles(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchVehicles();
    const channel = supabase.channel("fleet-realtime").on("postgres_changes", { event: "*", schema: "public", table: "vehicles" }, () => fetchVehicles()).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const handleAdd = async () => {
    if (!form.name || !form.license_plate) { toast.error("Name and license plate required"); return; }
    const { error } = await supabase.from("vehicles").insert(form as TablesInsert<"vehicles">);
    if (error) toast.error(error.message);
    else { toast.success("Vehicle added"); setOpen(false); setForm({ name: "", license_plate: "", type: "van", capacity_kg: 1000 }); fetchVehicles(); }
  };

  const handlePredictMaintenance = async () => {
    if (vehicles.length === 0) { toast.info("Add vehicles first"); return; }
    setLoadingPredictions(true);
    try {
      const { data, error } = await supabase.functions.invoke("predict-maintenance");
      if (error) throw error;
      if (data?.error) { toast.error(data.error); return; }
      setPredictions(data.predictions || []);
    } catch (e: any) {
      toast.error(e.message || "Prediction failed");
    } finally {
      setLoadingPredictions(false);
    }
  };

  const urgencyColor = (u: string) => {
    switch (u) { case "critical": return "destructive"; case "warning": return "default"; default: return "secondary"; }
  };

  const columns: Column<Tables<"vehicles">>[] = [
    { header: "Name", cell: (v) => <span className="font-medium">{v.name}</span> },
    { header: "Plate", cell: (v) => <span className="font-mono text-sm">{v.license_plate}</span> },
    { header: "Type", cell: (v) => <span className="capitalize">{v.type}</span> },
    { header: "Capacity", cell: (v) => `${v.capacity_kg} kg` },
    { header: "Mileage", cell: (v) => v.mileage_km ? `${v.mileage_km} km` : "—" },
    { header: "Status", cell: (v) => <StatusBadge status={v.status} /> },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-5 sm:space-y-6">
        <PageHeader
          title="Fleet Management"
          subtitle="Manage your vehicles and fleet"
          actions={
            <>
              <Button variant="outline" size="sm" onClick={handlePredictMaintenance} disabled={loadingPredictions}>
                {loadingPredictions ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2" />}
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
                    <SelectItem value="van">Van</SelectItem>
                    <SelectItem value="truck">Truck</SelectItem>
                    <SelectItem value="motorcycle">Motorcycle</SelectItem>
                    <SelectItem value="car">Car</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Capacity (kg)</Label><Input type="number" value={form.capacity_kg || ""} onChange={(e) => setForm({ ...form, capacity_kg: Number(e.target.value) })} /></div>
            </div>
            <Button onClick={handleAdd} className="w-full">Add Vehicle</Button>
          </div>
        </AdaptiveDialog>

        {/* Predictive Maintenance Alerts */}
        {predictions.length > 0 && (
          <Card className="border-primary/30">
            <CardHeader>
              <CardTitle className="font-display text-lg flex items-center gap-2">
                <Wrench className="h-5 w-5 text-primary" /> Predictive Maintenance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {predictions.map((p, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-sm">{p.vehicle_name}</p>
                      <Badge variant={urgencyColor(p.urgency) as any} className="text-xs">{p.urgency}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{p.predicted_issue}</p>
                    <p className="text-xs text-muted-foreground">{p.recommended_action} • ~{p.estimated_days_until_service} days</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader><CardTitle className="font-display text-lg flex items-center gap-2"><Truck className="h-5 w-5" /> Vehicles {!loading && `(${vehicles.length})`}</CardTitle></CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3" role="status" aria-label="Loading vehicles">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : vehicles.length === 0 ? (
              <EmptyState
                icon={Truck}
                title="No vehicles yet"
                description="Add your first vehicle to start managing your fleet."
                actionLabel="Add Vehicle"
                onAction={() => setOpen(true)}
              />
            ) : (
              <ResponsiveTable data={vehicles} columns={columns} keyExtractor={(v) => v.id} />
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Fleet;

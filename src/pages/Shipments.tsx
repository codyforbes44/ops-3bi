import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatusBadge from "@/components/dashboard/StatusBadge";
import PageHeader from "@/components/layout/PageHeader";
import { ResponsiveTable, Column } from "@/components/ui/responsive-table";
import { AdaptiveDialog } from "@/components/ui/adaptive-dialog";
import { DataCard } from "@/components/ui/data-card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Package } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";

const Shipments = () => {
  const { user } = useAuth();
  const [shipments, setShipments] = useState<Tables<"shipments">[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    origin_address: "", destination_address: "", cargo_type: "general", weight_kg: "", priority: "normal", notes: "",
  });

  const fetchData = async () => {
    setLoading(true);
    setFetchError(null);
    const { data, error } = await supabase.from("shipments").select("*").order("created_at", { ascending: false });
    if (error) { setFetchError(error.message); }
    else if (data) { setShipments(data); }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleAdd = async () => {
    if (!form.origin_address || !form.destination_address) { toast.error("Origin and destination required"); return; }
    const { error } = await supabase.from("shipments").insert({
      origin_address: form.origin_address,
      destination_address: form.destination_address,
      cargo_type: form.cargo_type,
      weight_kg: form.weight_kg ? Number(form.weight_kg) : null,
      priority: form.priority,
      notes: form.notes || null,
      created_by: user?.id,
    });
    if (error) toast.error(error.message);
    else { toast.success("Shipment created"); setOpen(false); setForm({ origin_address: "", destination_address: "", cargo_type: "general", weight_kg: "", priority: "normal", notes: "" }); fetchData(); }
  };

  const columns: Column<Tables<"shipments">>[] = [
    { header: "Reference", cell: (s) => <span className="font-mono text-sm">{s.reference_number}</span> },
    { header: "Origin", cell: (s) => <span className="max-w-[150px] truncate block">{s.origin_address}</span> },
    { header: "Destination", cell: (s) => <span className="max-w-[150px] truncate block">{s.destination_address}</span> },
    { header: "Cargo", cell: (s) => <span className="capitalize">{s.cargo_type}</span> },
    { header: "Weight", cell: (s) => s.weight_kg ? `${s.weight_kg} kg` : "—" },
    { header: "Status", cell: (s) => <StatusBadge status={s.status} /> },
    { header: "Priority", cell: (s) => <StatusBadge status={s.priority} /> },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-5 sm:space-y-6">
        <PageHeader
          title="Shipments"
          subtitle="Manage and track all shipments"
          actions={
            <Button onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4 mr-2" /> New Shipment
            </Button>
          }
        />

        <AdaptiveDialog open={open} onOpenChange={setOpen} title="Create Shipment" className="max-w-lg">
          <div className="space-y-4">
            <div className="space-y-2"><Label>Origin Address</Label><Input value={form.origin_address} onChange={(e) => setForm({ ...form, origin_address: e.target.value })} placeholder="123 Warehouse St, City" /></div>
            <div className="space-y-2"><Label>Destination Address</Label><Input value={form.destination_address} onChange={(e) => setForm({ ...form, destination_address: e.target.value })} placeholder="456 Client Ave, Town" /></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Cargo Type</Label>
                <Select value={form.cargo_type} onValueChange={(v) => setForm({ ...form, cargo_type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="fragile">Fragile</SelectItem>
                    <SelectItem value="perishable">Perishable</SelectItem>
                    <SelectItem value="hazardous">Hazardous</SelectItem>
                    <SelectItem value="oversized">Oversized</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Weight (kg)</Label><Input type="number" value={form.weight_kg} onChange={(e) => setForm({ ...form, weight_kg: e.target.value })} placeholder="500" /></div>
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Notes</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Special handling instructions..." /></div>
            <Button onClick={handleAdd} className="w-full">Create Shipment</Button>
          </div>
        </AdaptiveDialog>

        <DataCard
          icon={Package}
          title="All Shipments"
          count={shipments.length}
          loading={loading}
          isEmpty={shipments.length === 0}
          error={fetchError}
          onRetry={fetchData}
          emptyTitle="No shipments yet"
          emptyDescription="Create your first shipment to get started."
          emptyActionLabel="New Shipment"
          onEmptyAction={() => setOpen(true)}
        >
          <ResponsiveTable data={shipments} columns={columns} keyExtractor={(s) => s.id} />
        </DataCard>
      </div>
    </DashboardLayout>
  );
};

export default Shipments;

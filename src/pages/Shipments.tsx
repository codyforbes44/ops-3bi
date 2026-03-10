import { useState, useCallback } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatusBadge from "@/components/dashboard/StatusBadge";
import PageHeader from "@/components/layout/PageHeader";
import { ResponsiveTable, Column } from "@/components/ui/responsive-table";
import { AdaptiveDialog } from "@/components/ui/adaptive-dialog";
import { DataCard } from "@/components/ui/data-card";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Package } from "lucide-react";
import { useShipments, useAddShipment } from "@/hooks/useShipments";
import { CARGO_TYPES, PRIORITIES } from "@/lib/constants";
import type { Shipment } from "@/types";

const INITIAL_FORM = { origin_address: "", destination_address: "", cargo_type: "general", weight_kg: "", priority: "normal", notes: "" };

const columns: Column<Shipment>[] = [
  { header: "Reference", cell: (s) => <span className="font-mono text-sm">{s.reference_number}</span> },
  { header: "Origin", cell: (s) => <span className="max-w-[150px] truncate block">{s.origin_address}</span> },
  { header: "Destination", cell: (s) => <span className="max-w-[150px] truncate block">{s.destination_address}</span> },
  { header: "Cargo", cell: (s) => <span className="capitalize">{s.cargo_type}</span> },
  { header: "Weight", cell: (s) => s.weight_kg ? `${s.weight_kg} kg` : "—" },
  { header: "Status", cell: (s) => <StatusBadge status={s.status} /> },
  { header: "Priority", cell: (s) => <StatusBadge status={s.priority} /> },
];

const Shipments = () => {
  const { user } = useAuth();
  const { data: shipments = [], isLoading, error, refetch } = useShipments();
  const addShipment = useAddShipment();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);

  const handleAdd = useCallback(async () => {
    if (!form.origin_address || !form.destination_address) { toast.error("Origin and destination required"); return; }
    try {
      await addShipment.mutateAsync({
        origin_address: form.origin_address,
        destination_address: form.destination_address,
        cargo_type: form.cargo_type,
        weight_kg: form.weight_kg ? Number(form.weight_kg) : null,
        priority: form.priority,
        notes: form.notes || null,
        created_by: user?.id,
      });
      toast.success("Shipment created");
      setOpen(false);
      setForm(INITIAL_FORM);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to create shipment");
    }
  }, [form, user?.id, addShipment]);

  return (
    <DashboardLayout>
      <div className="space-y-5 sm:space-y-6">
        <PageHeader
          title="Shipments"
          subtitle="Manage and track all shipments"
          actions={<Button onClick={() => setOpen(true)}><Plus className="h-4 w-4 mr-2" /> New Shipment</Button>}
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
                    {CARGO_TYPES.map((t) => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}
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
                  {PRIORITIES.map((p) => <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Notes</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Special handling instructions..." /></div>
            <Button onClick={handleAdd} className="w-full" disabled={addShipment.isPending}>Create Shipment</Button>
          </div>
        </AdaptiveDialog>

        <DataCard
          icon={Package}
          title="All Shipments"
          count={shipments.length}
          loading={isLoading}
          isEmpty={shipments.length === 0}
          error={error?.message ?? null}
          onRetry={() => refetch()}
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

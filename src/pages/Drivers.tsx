import { useState, useCallback } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatusBadge from "@/components/dashboard/StatusBadge";
import PageHeader from "@/components/layout/PageHeader";
import { ResponsiveTable, Column } from "@/components/ui/responsive-table";
import { AdaptiveDialog } from "@/components/ui/adaptive-dialog";
import { DataCard } from "@/components/ui/data-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Plus, Users } from "lucide-react";
import { useDrivers, useAddDriver } from "@/hooks/useDrivers";
import type { Driver, DriverInsert } from "@/types";

const INITIAL_FORM: Partial<DriverInsert> = { full_name: "", phone: "", email: "", license_number: "" };

const columns: Column<Driver>[] = [
  { header: "Name", cell: (d) => <span className="font-medium">{d.full_name}</span> },
  { header: "Email", cell: (d) => d.email || "—" },
  { header: "Phone", cell: (d) => d.phone || "—" },
  { header: "License", cell: (d) => <span className="font-mono text-sm">{d.license_number || "—"}</span> },
  { header: "Status", cell: (d) => <StatusBadge status={d.status} /> },
];

const Drivers = () => {
  const { data: drivers = [], isLoading, error, refetch } = useDrivers();
  const addDriver = useAddDriver();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Partial<DriverInsert>>(INITIAL_FORM);

  const handleAdd = useCallback(async () => {
    if (!form.full_name) { toast.error("Name is required"); return; }
    try {
      await addDriver.mutateAsync(form as DriverInsert);
      toast.success("Driver added");
      setOpen(false);
      setForm(INITIAL_FORM);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to add driver");
    }
  }, [form, addDriver]);

  return (
    <DashboardLayout>
      <div className="space-y-5 sm:space-y-6">
        <PageHeader
          title="Driver Management"
          subtitle="Manage your drivers and assignments"
          actions={<Button onClick={() => setOpen(true)}><Plus className="h-4 w-4 mr-2" /> Add Driver</Button>}
        />

        <AdaptiveDialog open={open} onOpenChange={setOpen} title="Add Driver">
          <div className="space-y-4">
            <div className="space-y-2"><Label>Full Name</Label><Input value={form.full_name || ""} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="John Doe" /></div>
            <div className="space-y-2"><Label>Email</Label><Input type="email" value={form.email || ""} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="john@company.com" /></div>
            <div className="space-y-2"><Label>Phone</Label><Input value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 555-0123" /></div>
            <div className="space-y-2"><Label>License Number</Label><Input value={form.license_number || ""} onChange={(e) => setForm({ ...form, license_number: e.target.value })} placeholder="DL-123456" /></div>
            <Button onClick={handleAdd} className="w-full" disabled={addDriver.isPending}>Add Driver</Button>
          </div>
        </AdaptiveDialog>

        <DataCard
          icon={Users}
          title="Drivers"
          count={drivers.length}
          loading={isLoading}
          isEmpty={drivers.length === 0}
          error={error?.message ?? null}
          onRetry={() => refetch()}
          emptyTitle="No drivers yet"
          emptyDescription="Add your first driver to start managing assignments."
          emptyActionLabel="Add Driver"
          onEmptyAction={() => setOpen(true)}
        >
          <ResponsiveTable data={drivers} columns={columns} keyExtractor={(d) => d.id} />
        </DataCard>
      </div>
    </DashboardLayout>
  );
};

export default Drivers;

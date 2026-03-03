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
import { toast } from "sonner";
import { Plus, Users } from "lucide-react";
import type { Tables, TablesInsert } from "@/integrations/supabase/types";

const Drivers = () => {
  const [drivers, setDrivers] = useState<Tables<"drivers">[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Partial<TablesInsert<"drivers">>>({ full_name: "", phone: "", email: "", license_number: "" });

  const fetchData = async () => {
    const { data } = await supabase.from("drivers").select("*").order("created_at", { ascending: false });
    if (data) setDrivers(data);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleAdd = async () => {
    if (!form.full_name) { toast.error("Name is required"); return; }
    const { error } = await supabase.from("drivers").insert(form as TablesInsert<"drivers">);
    if (error) toast.error(error.message);
    else { toast.success("Driver added"); setOpen(false); setForm({ full_name: "", phone: "", email: "", license_number: "" }); fetchData(); }
  };

  const columns: Column<Tables<"drivers">>[] = [
    { header: "Name", cell: (d) => <span className="font-medium">{d.full_name}</span> },
    { header: "Email", cell: (d) => d.email || "—" },
    { header: "Phone", cell: (d) => d.phone || "—" },
    { header: "License", cell: (d) => <span className="font-mono text-sm">{d.license_number || "—"}</span> },
    { header: "Status", cell: (d) => <StatusBadge status={d.status} /> },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-5 sm:space-y-6">
        <PageHeader
          title="Driver Management"
          subtitle="Manage your drivers and assignments"
          actions={
            <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4 mr-2" /> Add Driver</Button>
          }
        />

        <AdaptiveDialog open={open} onOpenChange={setOpen} title="Add Driver">
          <div className="space-y-4">
            <div className="space-y-2"><Label>Full Name</Label><Input value={form.full_name || ""} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="John Doe" /></div>
            <div className="space-y-2"><Label>Email</Label><Input type="email" value={form.email || ""} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="john@company.com" /></div>
            <div className="space-y-2"><Label>Phone</Label><Input value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 555-0123" /></div>
            <div className="space-y-2"><Label>License Number</Label><Input value={form.license_number || ""} onChange={(e) => setForm({ ...form, license_number: e.target.value })} placeholder="DL-123456" /></div>
            <Button onClick={handleAdd} className="w-full">Add Driver</Button>
          </div>
        </AdaptiveDialog>

        <Card>
          <CardHeader><CardTitle className="font-display text-lg flex items-center gap-2"><Users className="h-5 w-5" /> Drivers {!loading && `(${drivers.length})`}</CardTitle></CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3" role="status" aria-label="Loading drivers">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : drivers.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No drivers yet"
                description="Add your first driver to start managing assignments."
                actionLabel="Add Driver"
                onAction={() => setOpen(true)}
              />
            ) : (
              <ResponsiveTable data={drivers} columns={columns} keyExtractor={(d) => d.id} />
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Drivers;

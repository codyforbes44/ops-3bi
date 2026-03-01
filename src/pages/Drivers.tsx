import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Users } from "lucide-react";
import type { Tables, TablesInsert } from "@/integrations/supabase/types";

const Drivers = () => {
  const [drivers, setDrivers] = useState<Tables<"drivers">[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Partial<TablesInsert<"drivers">>>({ full_name: "", phone: "", email: "", license_number: "" });

  const fetch = async () => {
    const { data } = await supabase.from("drivers").select("*").order("created_at", { ascending: false });
    if (data) setDrivers(data);
  };

  useEffect(() => { fetch(); }, []);

  const handleAdd = async () => {
    if (!form.full_name) { toast.error("Name is required"); return; }
    const { error } = await supabase.from("drivers").insert(form as TablesInsert<"drivers">);
    if (error) toast.error(error.message);
    else { toast.success("Driver added"); setOpen(false); setForm({ full_name: "", phone: "", email: "", license_number: "" }); fetch(); }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold">Driver Management</h1>
            <p className="text-muted-foreground">Manage your drivers and assignments</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" /> Add Driver</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle className="font-display">Add Driver</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2"><Label>Full Name</Label><Input value={form.full_name || ""} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="John Doe" /></div>
                <div className="space-y-2"><Label>Email</Label><Input type="email" value={form.email || ""} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="john@company.com" /></div>
                <div className="space-y-2"><Label>Phone</Label><Input value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 555-0123" /></div>
                <div className="space-y-2"><Label>License Number</Label><Input value={form.license_number || ""} onChange={(e) => setForm({ ...form, license_number: e.target.value })} placeholder="DL-123456" /></div>
                <Button onClick={handleAdd} className="w-full">Add Driver</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader><CardTitle className="font-display text-lg flex items-center gap-2"><Users className="h-5 w-5" /> Drivers ({drivers.length})</CardTitle></CardHeader>
          <CardContent>
            {drivers.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No drivers yet. Add your first driver to get started.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>License</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {drivers.map((d) => (
                    <TableRow key={d.id}>
                      <TableCell className="font-medium">{d.full_name}</TableCell>
                      <TableCell>{d.email || "—"}</TableCell>
                      <TableCell>{d.phone || "—"}</TableCell>
                      <TableCell className="font-mono">{d.license_number || "—"}</TableCell>
                      <TableCell><StatusBadge status={d.status} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Drivers;

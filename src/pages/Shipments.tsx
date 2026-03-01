import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Package } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";

const Shipments = () => {
  const { user } = useAuth();
  const [shipments, setShipments] = useState<Tables<"shipments">[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    origin_address: "", destination_address: "", cargo_type: "general", weight_kg: "", priority: "normal", notes: "",
  });

  const fetch = async () => {
    const { data } = await supabase.from("shipments").select("*").order("created_at", { ascending: false });
    if (data) setShipments(data);
  };

  useEffect(() => { fetch(); }, []);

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
    else { toast.success("Shipment created"); setOpen(false); setForm({ origin_address: "", destination_address: "", cargo_type: "general", weight_kg: "", priority: "normal", notes: "" }); fetch(); }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold">Shipments</h1>
            <p className="text-muted-foreground">Manage and track all shipments</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" /> New Shipment</Button></DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle className="font-display">Create Shipment</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2"><Label>Origin Address</Label><Input value={form.origin_address} onChange={(e) => setForm({ ...form, origin_address: e.target.value })} placeholder="123 Warehouse St, City" /></div>
                <div className="space-y-2"><Label>Destination Address</Label><Input value={form.destination_address} onChange={(e) => setForm({ ...form, destination_address: e.target.value })} placeholder="456 Client Ave, Town" /></div>
                <div className="grid grid-cols-2 gap-4">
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
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader><CardTitle className="font-display text-lg flex items-center gap-2"><Package className="h-5 w-5" /> All Shipments ({shipments.length})</CardTitle></CardHeader>
          <CardContent>
            {shipments.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No shipments yet. Create your first shipment to get started.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Reference</TableHead>
                    <TableHead>Origin</TableHead>
                    <TableHead>Destination</TableHead>
                    <TableHead>Cargo</TableHead>
                    <TableHead>Weight</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shipments.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell className="font-mono text-sm">{s.reference_number}</TableCell>
                      <TableCell className="max-w-[150px] truncate">{s.origin_address}</TableCell>
                      <TableCell className="max-w-[150px] truncate">{s.destination_address}</TableCell>
                      <TableCell className="capitalize">{s.cargo_type}</TableCell>
                      <TableCell>{s.weight_kg ? `${s.weight_kg} kg` : "—"}</TableCell>
                      <TableCell><StatusBadge status={s.status} /></TableCell>
                      <TableCell><StatusBadge status={s.priority} /></TableCell>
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

export default Shipments;

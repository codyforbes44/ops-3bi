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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Truck } from "lucide-react";
import type { Tables, TablesInsert } from "@/integrations/supabase/types";

const Fleet = () => {
  const [vehicles, setVehicles] = useState<Tables<"vehicles">[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Partial<TablesInsert<"vehicles">>>({ name: "", license_plate: "", type: "van", capacity_kg: 1000 });

  const fetchVehicles = async () => {
    const { data } = await supabase.from("vehicles").select("*").order("created_at", { ascending: false });
    if (data) setVehicles(data);
  };

  useEffect(() => { fetchVehicles(); }, []);

  const handleAdd = async () => {
    if (!form.name || !form.license_plate) { toast.error("Name and license plate required"); return; }
    const { error } = await supabase.from("vehicles").insert(form as TablesInsert<"vehicles">);
    if (error) toast.error(error.message);
    else { toast.success("Vehicle added"); setOpen(false); setForm({ name: "", license_plate: "", type: "van", capacity_kg: 1000 }); fetchVehicles(); }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold">Fleet Management</h1>
            <p className="text-muted-foreground">Manage your vehicles and fleet</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" /> Add Vehicle</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle className="font-display">Add Vehicle</DialogTitle></DialogHeader>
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
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader><CardTitle className="font-display text-lg flex items-center gap-2"><Truck className="h-5 w-5" /> Vehicles ({vehicles.length})</CardTitle></CardHeader>
          <CardContent>
            {vehicles.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No vehicles yet. Add your first vehicle to get started.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>License Plate</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Capacity</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vehicles.map((v) => (
                    <TableRow key={v.id}>
                      <TableCell className="font-medium">{v.name}</TableCell>
                      <TableCell className="font-mono">{v.license_plate}</TableCell>
                      <TableCell className="capitalize">{v.type}</TableCell>
                      <TableCell>{v.capacity_kg} kg</TableCell>
                      <TableCell><StatusBadge status={v.status} /></TableCell>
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

export default Fleet;

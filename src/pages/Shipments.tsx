import { useState, useCallback, useMemo } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatusBadge from "@/components/dashboard/StatusBadge";
import PageHeader from "@/components/layout/PageHeader";
import { AdaptiveDialog } from "@/components/ui/adaptive-dialog";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Package, Search, Filter, Download, Upload, TrendingUp, Clock, Truck, CheckCircle2, AlertTriangle, ArrowRight, MapPin, Weight, Calendar } from "lucide-react";
import { useShipments, useAddShipment } from "@/hooks/useShipments";
import { useWeightUnit } from "@/hooks/useWeightUnit";
import { CARGO_TYPES, PRIORITIES } from "@/lib/constants";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import type { Shipment } from "@/types";

const INITIAL_FORM = { origin_address: "", destination_address: "", cargo_type: "general", weight_kg: "", priority: "normal", notes: "" };

const KANBAN_COLUMNS = [
  { key: "pending", label: "Preparing", icon: Clock, color: "text-amber-500" },
  { key: "confirmed", label: "Confirmed", icon: CheckCircle2, color: "text-blue-500" },
  { key: "in_transit", label: "In Transit", icon: Truck, color: "text-primary" },
  { key: "delivered", label: "Delivered", icon: CheckCircle2, color: "text-emerald-500" },
  { key: "cancelled", label: "Exception", icon: AlertTriangle, color: "text-destructive" },
] as const;

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

const Shipments = () => {
  const { user } = useAuth();
  const { data: shipments = [], isLoading } = useShipments();
  const addShipment = useAddShipment();
  const { formatWeight, weightLabel } = useWeightUnit();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);

  const filtered = useMemo(() => {
    return shipments.filter((s) => {
      if (search && !s.reference_number.toLowerCase().includes(search.toLowerCase()) && !s.destination_address.toLowerCase().includes(search.toLowerCase()) && !s.origin_address.toLowerCase().includes(search.toLowerCase())) return false;
      if (filterStatus !== "all" && s.status !== filterStatus) return false;
      if (filterPriority !== "all" && s.priority !== filterPriority) return false;
      return true;
    });
  }, [shipments, search, filterStatus, filterPriority]);

  const grouped = useMemo(() => {
    const map: Record<string, Shipment[]> = {};
    KANBAN_COLUMNS.forEach((c) => (map[c.key] = []));
    filtered.forEach((s) => { if (map[s.status]) map[s.status].push(s); });
    return map;
  }, [filtered]);

  const stats = useMemo(() => ({
    total: shipments.length,
    inTransit: shipments.filter((s) => s.status === "in_transit").length,
    delivered: shipments.filter((s) => s.status === "delivered").length,
    pending: shipments.filter((s) => s.status === "pending").length,
  }), [shipments]);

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

  const timelineSteps = [
    { label: "Created", status: "pending" },
    { label: "Confirmed", status: "confirmed" },
    { label: "In Transit", status: "in_transit" },
    { label: "Delivered", status: "delivered" },
  ];

  const getStepIndex = (status: string) => {
    const idx = timelineSteps.findIndex((s) => s.status === status);
    return idx === -1 ? 0 : idx;
  };

  return (
    <DashboardLayout>
      <div className="space-y-5 sm:space-y-6">
        <PageHeader
          title="Shipments"
          subtitle="Track and manage all shipments"
          actions={
            <div className="flex gap-2">
              <Button variant="outline" size="sm"><Upload className="h-4 w-4 mr-1" /> Import</Button>
              <Button variant="outline" size="sm"><Download className="h-4 w-4 mr-1" /> Export</Button>
              <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4 mr-1" /> New Shipment</Button>
            </div>
          }
        />

        {/* Stats Cards */}
        <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: "Total Shipments", value: stats.total, icon: Package, color: "text-primary" },
            { label: "In Transit", value: stats.inTransit, icon: Truck, color: "text-blue-500" },
            { label: "Delivered", value: stats.delivered, icon: CheckCircle2, color: "text-emerald-500" },
            { label: "Pending", value: stats.pending, icon: Clock, color: "text-amber-500" },
          ].map((s) => (
            <motion.div key={s.label} variants={item}>
              <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">{s.label}</p>
                      <p className="text-2xl font-bold mt-1">{isLoading ? "—" : s.value}</p>
                    </div>
                    <s.icon className={`h-8 w-8 ${s.color} opacity-60`} />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Filter Bar */}
        <Card className="border-border/50">
          <CardContent className="p-3 flex flex-wrap gap-3 items-center">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search by reference, origin, destination..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[140px]"><Filter className="h-3 w-3 mr-1" /><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="in_transit">In Transit</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterPriority} onValueChange={setFilterPriority}>
              <SelectTrigger className="w-[130px]"><SelectValue placeholder="Priority" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priority</SelectItem>
                {PRIORITIES.map((p) => <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>)}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Kanban Board */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {KANBAN_COLUMNS.map((col) => (
            <div key={col.key} className="space-y-2">
              <div className="flex items-center gap-2 px-1 mb-2">
                <col.icon className={`h-4 w-4 ${col.color}`} />
                <span className="text-sm font-medium">{col.label}</span>
                <Badge variant="secondary" className="ml-auto text-xs">{grouped[col.key]?.length ?? 0}</Badge>
              </div>
              <div className="space-y-2 min-h-[100px]">
                <AnimatePresence>
                  {(grouped[col.key] ?? []).map((s) => (
                    <motion.div key={s.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                      <Card className="cursor-pointer hover:border-primary/40 transition-colors border-border/50 bg-card/80 backdrop-blur-sm" onClick={() => setSelectedShipment(s)}>
                        <CardContent className="p-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-medium">{s.reference_number}</span>
                            <StatusBadge status={s.priority} />
                          </div>
                          <div className="text-xs text-muted-foreground space-y-1">
                            <div className="flex items-center gap-1"><MapPin className="h-3 w-3" /> <span className="truncate">{s.origin_address}</span></div>
                            <div className="flex items-center gap-1 pl-1"><ArrowRight className="h-2 w-2" /></div>
                            <div className="flex items-center gap-1"><MapPin className="h-3 w-3 text-primary" /> <span className="truncate">{s.destination_address}</span></div>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            {s.weight_kg && <span className="flex items-center gap-1"><Weight className="h-3 w-3" />{formatWeight(Number(s.weight_kg))}</span>}
                            <span className="capitalize">{s.cargo_type}</span>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          ))}
        </div>

        {/* Shipment Detail Panel */}
        <AdaptiveDialog open={!!selectedShipment} onOpenChange={(o) => !o && setSelectedShipment(null)} title="Shipment Details" className="max-w-lg">
          {selectedShipment && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-lg font-bold">{selectedShipment.reference_number}</span>
                <StatusBadge status={selectedShipment.status} />
              </div>

              {/* Timeline Stepper */}
              <div className="space-y-1">
                <p className="text-sm font-medium mb-3">Tracking Timeline</p>
                <div className="relative">
                  {timelineSteps.map((step, i) => {
                    const current = getStepIndex(selectedShipment.status);
                    const completed = i <= current;
                    return (
                      <div key={step.status} className="flex items-start gap-3 pb-4 last:pb-0">
                        <div className="flex flex-col items-center">
                          <div className={`w-3 h-3 rounded-full border-2 ${completed ? "bg-primary border-primary" : "bg-background border-muted-foreground/30"}`} />
                          {i < timelineSteps.length - 1 && <div className={`w-0.5 h-6 ${i < current ? "bg-primary" : "bg-muted-foreground/20"}`} />}
                        </div>
                        <div>
                          <p className={`text-sm ${completed ? "font-medium" : "text-muted-foreground"}`}>{step.label}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">Origin</span><p className="font-medium mt-0.5">{selectedShipment.origin_address}</p></div>
                <div><span className="text-muted-foreground">Destination</span><p className="font-medium mt-0.5">{selectedShipment.destination_address}</p></div>
                <div><span className="text-muted-foreground">Cargo</span><p className="font-medium mt-0.5 capitalize">{selectedShipment.cargo_type}</p></div>
                <div><span className="text-muted-foreground">Weight</span><p className="font-medium mt-0.5">{formatWeight(selectedShipment.weight_kg ? Number(selectedShipment.weight_kg) : null)}</p></div>
                <div><span className="text-muted-foreground">Priority</span><p className="mt-0.5"><StatusBadge status={selectedShipment.priority} /></p></div>
                <div><span className="text-muted-foreground">Created</span><p className="font-medium mt-0.5">{format(new Date(selectedShipment.created_at), "MMM d, yyyy")}</p></div>
              </div>
              {selectedShipment.notes && (
                <div className="text-sm"><span className="text-muted-foreground">Notes</span><p className="mt-0.5">{selectedShipment.notes}</p></div>
              )}
            </div>
          )}
        </AdaptiveDialog>

        {/* Create Form */}
        <AdaptiveDialog open={open} onOpenChange={setOpen} title="Create Shipment" className="max-w-lg">
          <div className="space-y-4">
            <div className="space-y-2"><Label>Origin Address</Label><Input value={form.origin_address} onChange={(e) => setForm({ ...form, origin_address: e.target.value })} placeholder="123 Warehouse St, City" /></div>
            <div className="space-y-2"><Label>Destination Address</Label><Input value={form.destination_address} onChange={(e) => setForm({ ...form, destination_address: e.target.value })} placeholder="456 Client Ave, Town" /></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Cargo Type</Label>
                <Select value={form.cargo_type} onValueChange={(v) => setForm({ ...form, cargo_type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{CARGO_TYPES.map((t) => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Weight ({weightLabel})</Label><Input type="number" value={form.weight_kg} onChange={(e) => setForm({ ...form, weight_kg: e.target.value })} placeholder="500" /></div>
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{PRIORITIES.map((p) => <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Notes</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Special handling instructions..." /></div>
            <Button onClick={handleAdd} className="w-full" disabled={addShipment.isPending}>{addShipment.isPending ? "Creating..." : "Create Shipment"}</Button>
          </div>
        </AdaptiveDialog>
      </div>
    </DashboardLayout>
  );
};

export default Shipments;

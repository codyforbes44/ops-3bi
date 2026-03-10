import { useState, useMemo } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatusBadge from "@/components/dashboard/StatusBadge";
import PageHeader from "@/components/layout/PageHeader";
import { ResponsiveTable, Column } from "@/components/ui/responsive-table";
import { AdaptiveDialog } from "@/components/ui/adaptive-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Package, Search, CheckCircle2, XCircle, Clock, Truck, TrendingUp, Image, PenTool, Star, RefreshCw, UserPlus, List, CalendarDays } from "lucide-react";
import { useDeliveries } from "@/hooks/useDeliveries";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import type { Delivery } from "@/types";

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

const statusProgress: Record<string, number> = { assigned: 15, picked_up: 40, in_transit: 70, delivered: 100, failed: 0 };

const failedReasons = [
  { name: "No one home", value: 35, color: "hsl(var(--primary))" },
  { name: "Wrong address", value: 25, color: "hsl(var(--destructive))" },
  { name: "Refused", value: 20, color: "hsl(var(--muted-foreground))" },
  { name: "Damaged", value: 12, color: "hsl(var(--accent-foreground))" },
  { name: "Other", value: 8, color: "hsl(var(--secondary-foreground))" },
];

const columns: Column<Delivery>[] = [
  { header: "ID", cell: (d) => <span className="font-mono text-xs">{d.id.slice(0, 8)}</span> },
  { header: "Status", cell: (d) => <StatusBadge status={d.status} /> },
  { header: "Progress", cell: (d) => (
    <div className="w-20">
      <Progress value={statusProgress[d.status] ?? 0} className="h-1.5" />
    </div>
  )},
  { header: "Picked Up", cell: (d) => d.picked_up_at ? format(new Date(d.picked_up_at), "MMM d, HH:mm") : "—" },
  { header: "Delivered", cell: (d) => d.delivered_at ? format(new Date(d.delivered_at), "MMM d, HH:mm") : "—" },
  { header: "Recipient", cell: (d) => d.recipient_name || "—" },
  { header: "Proof", cell: (d) => d.proof_of_delivery_url ? <Badge variant="default" className="text-xs"><Image className="h-3 w-3 mr-1" />Photo</Badge> : <span className="text-muted-foreground">—</span> },
  { header: "Actions", cell: (d) => (
    <div className="flex gap-1">
      <Button variant="ghost" size="icon" className="h-7 w-7"><RefreshCw className="h-3 w-3" /></Button>
      <Button variant="ghost" size="icon" className="h-7 w-7"><UserPlus className="h-3 w-3" /></Button>
    </div>
  )},
];

const Deliveries = () => {
  const { data: deliveries = [], isLoading, error, refetch } = useDeliveries();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);

  const filtered = useMemo(() => {
    return deliveries.filter((d) => {
      if (search && !d.id.includes(search) && !(d.recipient_name ?? "").toLowerCase().includes(search.toLowerCase())) return false;
      if (filterStatus !== "all" && d.status !== filterStatus) return false;
      return true;
    });
  }, [deliveries, search, filterStatus]);

  const stats = useMemo(() => {
    const total = deliveries.length;
    const delivered = deliveries.filter((d) => d.status === "delivered").length;
    const failed = deliveries.filter((d) => d.status === "failed").length;
    const inTransit = deliveries.filter((d) => d.status === "in_transit").length;
    return {
      total, delivered, failed, inTransit,
      successRate: total > 0 ? Math.round((delivered / total) * 100) : 0,
    };
  }, [deliveries]);

  // Calendar: group by date
  const calendarDays = useMemo(() => {
    const map: Record<string, Delivery[]> = {};
    deliveries.forEach((d) => {
      const day = format(new Date(d.created_at), "yyyy-MM-dd");
      if (!map[day]) map[day] = [];
      map[day].push(d);
    });
    return Object.entries(map).sort(([a], [b]) => b.localeCompare(a)).slice(0, 14);
  }, [deliveries]);

  return (
    <DashboardLayout>
      <div className="space-y-5 sm:space-y-6">
        <PageHeader title="Deliveries" subtitle="Track and manage all deliveries" />

        {/* KPI Cards */}
        <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            { label: "Total", value: stats.total, icon: Package, color: "text-primary" },
            { label: "Delivered", value: stats.delivered, icon: CheckCircle2, color: "text-emerald-500" },
            { label: "In Transit", value: stats.inTransit, icon: Truck, color: "text-blue-500" },
            { label: "Failed", value: stats.failed, icon: XCircle, color: "text-destructive" },
            { label: "Success Rate", value: `${stats.successRate}%`, icon: TrendingUp, color: "text-primary" },
          ].map((s) => (
            <motion.div key={s.label} variants={item}>
              <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">{s.label}</p>
                      <p className="text-2xl font-bold mt-1">{isLoading ? "—" : s.value}</p>
                    </div>
                    <s.icon className={`h-7 w-7 ${s.color} opacity-60`} />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Filter + View Toggle */}
        <Card className="border-border/50">
          <CardContent className="p-3 flex flex-wrap gap-3 items-center">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search deliveries..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="assigned">Assigned</SelectItem>
                <SelectItem value="picked_up">Picked Up</SelectItem>
                <SelectItem value="in_transit">In Transit</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex rounded-md border border-border overflow-hidden">
              <Button variant={viewMode === "list" ? "default" : "ghost"} size="sm" className="rounded-none" onClick={() => setViewMode("list")}><List className="h-4 w-4" /></Button>
              <Button variant={viewMode === "calendar" ? "default" : "ghost"} size="sm" className="rounded-none" onClick={() => setViewMode("calendar")}><CalendarDays className="h-4 w-4" /></Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {viewMode === "list" ? (
              <Card className="border-border/50">
                <CardHeader><CardTitle className="text-lg font-display">All Deliveries</CardTitle></CardHeader>
                <CardContent>
                  {isLoading ? <p className="text-muted-foreground text-sm">Loading...</p> :
                    error ? <p className="text-destructive text-sm">{error.message} <Button variant="link" size="sm" onClick={() => refetch()}>Retry</Button></p> :
                    filtered.length === 0 ? <p className="text-muted-foreground text-sm py-8 text-center">No deliveries found</p> :
                    <ResponsiveTable data={filtered} columns={columns} keyExtractor={(d) => d.id} />
                  }
                </CardContent>
              </Card>
            ) : (
              <Card className="border-border/50">
                <CardHeader><CardTitle className="text-lg font-display">Delivery Calendar</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {calendarDays.length === 0 ? <p className="text-muted-foreground text-sm py-8 text-center">No deliveries</p> :
                    calendarDays.map(([day, dels]) => (
                      <div key={day} className="space-y-2">
                        <p className="text-sm font-medium text-muted-foreground">{format(new Date(day), "EEEE, MMM d, yyyy")}</p>
                        <div className="space-y-1.5">
                          {dels.map((d) => (
                            <div key={d.id} className="flex items-center gap-3 p-2 rounded-md border border-border/50 bg-card/60 cursor-pointer hover:border-primary/40 transition-colors" onClick={() => setSelectedDelivery(d)}>
                              <div className={`w-2 h-2 rounded-full ${d.status === "delivered" ? "bg-emerald-500" : d.status === "failed" ? "bg-destructive" : d.status === "in_transit" ? "bg-blue-500" : "bg-amber-500"}`} />
                              <span className="font-mono text-xs">{d.id.slice(0, 8)}</span>
                              <span className="text-sm flex-1 truncate">{d.recipient_name || "Unknown"}</span>
                              <StatusBadge status={d.status} />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  }
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar Charts */}
          <div className="space-y-4">
            <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
              <CardHeader><CardTitle className="text-sm font-display">Success Rate</CardTitle></CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <div className="relative h-20 w-20">
                    <svg viewBox="0 0 36 36" className="h-20 w-20 -rotate-90">
                      <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="hsl(var(--muted))" strokeWidth="3" />
                      <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="hsl(var(--primary))" strokeWidth="3" strokeDasharray={`${stats.successRate}, 100`} />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-lg font-bold">{stats.successRate}%</span>
                  </div>
                  <div className="text-sm">
                    <p className="font-medium">Delivery Success</p>
                    <p className="text-muted-foreground text-xs">{stats.delivered} of {stats.total} completed</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
              <CardHeader><CardTitle className="text-sm font-display">Failed Delivery Reasons</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={140}>
                  <PieChart>
                    <Pie data={failedReasons} dataKey="value" cx="50%" cy="50%" innerRadius={30} outerRadius={55} strokeWidth={0}>
                      {failedReasons.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-2 gap-1 mt-2">
                  {failedReasons.map((r) => (
                    <div key={r.name} className="flex items-center gap-1.5 text-xs">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: r.color }} />
                      <span className="text-muted-foreground">{r.name}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Delivery Detail Modal */}
        <AdaptiveDialog open={!!selectedDelivery} onOpenChange={(o) => !o && setSelectedDelivery(null)} title="Delivery Details" className="max-w-lg">
          {selectedDelivery && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm">{selectedDelivery.id.slice(0, 12)}...</span>
                <StatusBadge status={selectedDelivery.status} />
              </div>

              {/* Progress Bar */}
              <div>
                <p className="text-sm font-medium mb-2">Delivery Progress</p>
                <Progress value={statusProgress[selectedDelivery.status] ?? 0} className="h-2" />
                <p className="text-xs text-muted-foreground mt-1 capitalize">{selectedDelivery.status.replace("_", " ")}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">Recipient</span><p className="font-medium mt-0.5">{selectedDelivery.recipient_name || "—"}</p></div>
                <div><span className="text-muted-foreground">Created</span><p className="font-medium mt-0.5">{format(new Date(selectedDelivery.created_at), "MMM d, yyyy")}</p></div>
                <div><span className="text-muted-foreground">Picked Up</span><p className="font-medium mt-0.5">{selectedDelivery.picked_up_at ? format(new Date(selectedDelivery.picked_up_at), "MMM d, HH:mm") : "—"}</p></div>
                <div><span className="text-muted-foreground">Delivered</span><p className="font-medium mt-0.5">{selectedDelivery.delivered_at ? format(new Date(selectedDelivery.delivered_at), "MMM d, HH:mm") : "—"}</p></div>
              </div>

              {/* Proof Placeholders */}
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-md border border-border/50 bg-muted/30">
                  <PenTool className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Signature</p>
                    <p className="text-xs text-muted-foreground">{selectedDelivery.signature_url ? "Captured" : "Not yet captured"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-md border border-border/50 bg-muted/30">
                  <Image className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Photo Proof</p>
                    <p className="text-xs text-muted-foreground">{selectedDelivery.proof_of_delivery_url ? "Uploaded" : "Not uploaded"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-md border border-border/50 bg-muted/30">
                  <Star className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Customer Rating</p>
                    <p className="text-xs text-muted-foreground">Pending</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1"><RefreshCw className="h-4 w-4 mr-1" /> Re-schedule</Button>
                <Button variant="outline" className="flex-1"><UserPlus className="h-4 w-4 mr-1" /> Re-assign</Button>
              </div>
            </div>
          )}
        </AdaptiveDialog>
      </div>
    </DashboardLayout>
  );
};

export default Deliveries;

import { useState, useCallback, useMemo } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatusBadge from "@/components/dashboard/StatusBadge";
import PageHeader from "@/components/layout/PageHeader";
import { AdaptiveDialog } from "@/components/ui/adaptive-dialog";
import { DataCard } from "@/components/ui/data-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
  Plus, Users, Search, Star, Trophy, UserPlus, Phone, Mail,
  MapPin, TrendingUp, Clock, CheckCircle2, AlertCircle,
} from "lucide-react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { useDrivers, useAddDriver } from "@/hooks/useDrivers";
import DriverScorecards from "@/components/drivers/DriverScorecards";
import HOSTimeline from "@/components/drivers/HOSTimeline";
import DriverCertifications from "@/components/drivers/DriverCertifications";
import DriverLeaderboard from "@/components/drivers/DriverLeaderboard";
import type { Driver, DriverInsert } from "@/types";
import { cn } from "@/lib/utils";

const INITIAL_FORM: Partial<DriverInsert> = { full_name: "", phone: "", email: "", license_number: "" };
const statusFilters = ["all", "available", "en_route", "on_break", "offline"] as const;

const statusIndicator = {
  available: { color: "bg-success", label: "Available" },
  en_route: { color: "bg-primary", label: "On Route" },
  on_break: { color: "bg-warning", label: "On Break" },
  offline: { color: "bg-muted-foreground", label: "Offline" },
};

// Mock data generators
const mockRating = () => (3.5 + Math.random() * 1.5);
const mockDeliveries = () => Math.round(50 + Math.random() * 300);
const mockOnTime = () => Math.round(80 + Math.random() * 19);
const mockSparkData = () => Array.from({ length: 8 }, () => Math.round(60 + Math.random() * 40));

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0 } };

const Drivers = () => {
  const { data: drivers = [], isLoading, error, refetch } = useDrivers();
  const addDriver = useAddDriver();
  const [open, setOpen] = useState(false);
  const [detailDriver, setDetailDriver] = useState<Driver | null>(null);
  const [form, setForm] = useState<Partial<DriverInsert>>(INITIAL_FORM);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredDrivers = useMemo(() => {
    return drivers.filter((d) => {
      if (statusFilter !== "all" && d.status !== statusFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return d.full_name.toLowerCase().includes(q) || (d.email?.toLowerCase().includes(q));
      }
      return true;
    });
  }, [drivers, search, statusFilter]);

  // Leaderboard data with stable mock values
  const leaderboard = useMemo(() => {
    return drivers.map((d) => ({
      ...d,
      rating: mockRating(),
      deliveries: mockDeliveries(),
      onTime: mockOnTime(),
    })).sort((a, b) => b.onTime - a.onTime).slice(0, 10);
  }, [drivers]);

  const handleAdd = useCallback(async () => {
    if (!form.full_name) { toast.error("Name is required"); return; }
    try {
      await addDriver.mutateAsync(form as DriverInsert);
      toast.success("Driver added");
      setOpen(false);
      setForm(INITIAL_FORM);
    } catch (err: unknown) { toast.error(err instanceof Error ? err.message : "Failed to add driver"); }
  }, [form, addDriver]);

  const statusCounts = useMemo(() => ({
    available: drivers.filter((d) => d.status === "available").length,
    en_route: drivers.filter((d) => d.status === "en_route").length,
    on_break: drivers.filter((d) => d.status === "on_break").length,
    offline: drivers.filter((d) => d.status === "offline").length,
  }), [drivers]);

  return (
    <DashboardLayout>
      <div className="space-y-5 sm:space-y-6">
        <PageHeader
          title="Driver Management"
          subtitle="Manage your drivers and assignments"
          actions={
            <Button size="sm" onClick={() => setOpen(true)}><Plus className="h-4 w-4 mr-1" /> Add Driver</Button>
          }
        />

        {/* Status Overview */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(Object.entries(statusCounts) as [keyof typeof statusIndicator, number][]).map(([status, count]) => (
            <Card key={status} className={cn("cursor-pointer transition-all hover:shadow-md", statusFilter === status && "ring-2 ring-primary")} onClick={() => setStatusFilter(statusFilter === status ? "all" : status)}>
              <CardContent className="p-3 flex items-center gap-3">
                <div className={cn("h-3 w-3 rounded-full", statusIndicator[status].color)} />
                <div>
                  <p className="text-lg font-bold">{count}</p>
                  <p className="text-[10px] text-muted-foreground">{statusIndicator[status].label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </motion.div>

        {/* Search */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search drivers..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
          </div>
          <div className="flex gap-1.5 overflow-x-auto">
            {statusFilters.map((s) => (
              <Button key={s} variant={statusFilter === s ? "default" : "outline"} size="sm" className="h-9 capitalize text-xs shrink-0" onClick={() => setStatusFilter(s)}>
                {s === "all" ? "All" : statusIndicator[s as keyof typeof statusIndicator]?.label || s}
              </Button>
            ))}
          </div>
        </motion.div>

        {/* Add Driver Dialog */}
        <AdaptiveDialog open={open} onOpenChange={setOpen} title="Add Driver">
          <div className="space-y-4">
            <div className="space-y-1.5"><Label className="text-xs">Full Name</Label><Input value={form.full_name || ""} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="John Doe" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5"><Label className="text-xs">Email</Label><Input type="email" value={form.email || ""} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="john@co.com" /></div>
              <div className="space-y-1.5"><Label className="text-xs">Phone</Label><Input value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 555-0123" /></div>
            </div>
            <div className="space-y-1.5"><Label className="text-xs">License Number</Label><Input value={form.license_number || ""} onChange={(e) => setForm({ ...form, license_number: e.target.value })} placeholder="DL-123456" /></div>
            <Button onClick={handleAdd} className="w-full" disabled={addDriver.isPending}>Add Driver</Button>
          </div>
        </AdaptiveDialog>

        {/* Driver Detail Modal */}
        <AdaptiveDialog open={!!detailDriver} onOpenChange={(v) => !v && setDetailDriver(null)} title={detailDriver?.full_name || "Driver Details"}>
          {detailDriver && (
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="h-7 w-7 text-primary" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg">{detailDriver.full_name}</h3>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <StatusBadge status={detailDriver.status} />
                    {detailDriver.email && <span>· {detailDriver.email}</span>}
                  </div>
                </div>
              </div>
              {/* Performance chart mock */}
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">Performance Trend (last 8 weeks)</p>
                <div className="h-24">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={mockSparkData().map((v, i) => ({ x: i, y: v }))}>
                      <defs>
                        <linearGradient id="detailGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                          <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <Area type="monotone" dataKey="y" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#detailGrad)" dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Deliveries", value: mockDeliveries() },
                  { label: "On-Time", value: `${mockOnTime()}%` },
                  { label: "Rating", value: mockRating().toFixed(1) },
                ].map((s) => (
                  <div key={s.label} className="text-center p-3 rounded-lg bg-muted/50">
                    <p className="text-lg font-bold">{s.value}</p>
                    <p className="text-[10px] text-muted-foreground">{s.label}</p>
                  </div>
                ))}
              </div>
              <Button className="w-full" variant="outline" onClick={() => { setDetailDriver(null); toast.info("Assign driver feature coming soon"); }}>
                <UserPlus className="h-4 w-4 mr-2" /> Assign to Route
              </Button>
            </div>
          )}
        </AdaptiveDialog>

        {/* Main Content: Cards + Leaderboard */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Driver Cards */}
          <div className="lg:col-span-2">
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Card key={i} className="animate-pulse"><CardContent className="p-5 h-48" /></Card>
                ))}
              </div>
            ) : filteredDrivers.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <Users className="h-10 w-10 mx-auto mb-3 opacity-30" />
                  <p className="font-medium">No drivers found</p>
                  <p className="text-xs mt-1">{search ? "Try a different search." : "Add your first driver."}</p>
                  {!search && <Button size="sm" className="mt-3" onClick={() => setOpen(true)}>Add Driver</Button>}
                </CardContent>
              </Card>
            ) : (
              <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredDrivers.map((d) => {
                  const rating = mockRating();
                  const deliveries = mockDeliveries();
                  const sparkData = mockSparkData();
                  const si = statusIndicator[d.status] || statusIndicator.offline;
                  return (
                    <motion.div key={d.id} variants={item}>
                      <Card className="hover:shadow-md transition-shadow cursor-pointer group" onClick={() => setDetailDriver(d)}>
                        <CardContent className="p-4 space-y-3">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                                <Users className="h-5 w-5 text-primary" />
                              </div>
                              <div>
                                <p className="font-medium text-sm">{d.full_name}</p>
                                <div className="flex items-center gap-1 mt-0.5">
                                  {Array.from({ length: 5 }).map((_, i) => (
                                    <Star key={i} className={cn("h-3 w-3", i < Math.round(rating) ? "fill-warning text-warning" : "text-muted")} />
                                  ))}
                                  <span className="text-[10px] text-muted-foreground ml-1">{rating.toFixed(1)}</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <div className={cn("h-2 w-2 rounded-full", si.color)} />
                              <span className="text-[10px] text-muted-foreground">{si.label}</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-center">
                            <div className="p-2 rounded-lg bg-muted/50">
                              <p className="text-sm font-bold">{deliveries}</p>
                              <p className="text-[9px] text-muted-foreground">Deliveries</p>
                            </div>
                            <div className="p-2 rounded-lg bg-muted/50">
                              <p className="text-sm font-bold">{mockOnTime()}%</p>
                              <p className="text-[9px] text-muted-foreground">On-Time</p>
                            </div>
                          </div>

                          {/* Sparkline */}
                          <div className="h-8 -mx-1">
                            <ResponsiveContainer width="100%" height="100%">
                              <AreaChart data={sparkData.map((v, i) => ({ x: i, y: v }))}>
                                <defs>
                                  <linearGradient id={`spark-${d.id}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.2} />
                                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                                  </linearGradient>
                                </defs>
                                <Area type="monotone" dataKey="y" stroke="hsl(var(--primary))" strokeWidth={1.5} fill={`url(#spark-${d.id})`} dot={false} />
                              </AreaChart>
                            </ResponsiveContainer>
                          </div>

                          <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                            {d.email && <span className="flex items-center gap-0.5 truncate"><Mail className="h-3 w-3 shrink-0" />{d.email}</span>}
                            {d.phone && <span className="flex items-center gap-0.5"><Phone className="h-3 w-3 shrink-0" />{d.phone}</span>}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </div>

          {/* Leaderboard */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
            <Card className="h-full">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-warning" /> Performance Leaderboard
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[400px] px-4 pb-4">
                  <div className="space-y-1.5">
                    {leaderboard.length === 0 ? (
                      <p className="text-center text-sm text-muted-foreground py-6">No drivers yet</p>
                    ) : (
                      leaderboard.map((d, i) => (
                        <div key={d.id} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-colors">
                          <span className={cn(
                            "h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0",
                            i === 0 ? "bg-warning text-warning-foreground" : i === 1 ? "bg-muted text-foreground" : i === 2 ? "bg-warning/20 text-warning" : "bg-muted text-muted-foreground"
                          )}>
                            {i + 1}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium truncate">{d.full_name}</p>
                            <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                              <span>{d.deliveries} deliveries</span>
                              <span>·</span>
                              <span className="flex items-center gap-0.5">
                                <Star className="h-2.5 w-2.5 fill-warning text-warning" />
                                {d.rating.toFixed(1)}
                              </span>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <p className={cn("text-xs font-bold", d.onTime >= 95 ? "text-success" : d.onTime >= 85 ? "text-foreground" : "text-warning")}>
                              {d.onTime}%
                            </p>
                            <p className="text-[9px] text-muted-foreground">on-time</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Drivers;

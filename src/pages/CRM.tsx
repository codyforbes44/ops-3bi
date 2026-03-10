import { useState, useCallback, useMemo } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PageHeader from "@/components/layout/PageHeader";
import { ResponsiveTable, Column } from "@/components/ui/responsive-table";
import { AdaptiveDialog } from "@/components/ui/adaptive-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Link2, Search, Mail, Phone, ShoppingCart, Users, TrendingUp, DollarSign, Star, BarChart3, MessageSquare } from "lucide-react";
import CRMSetupWizard from "@/components/crm/CRMSetupWizard";
import CRMConnectionCard from "@/components/crm/CRMConnectionCard";
import CRMSyncLogs from "@/components/crm/CRMSyncLogs";
import { useCRMConnections, useCRMContacts, useCRMOrders } from "@/hooks/useCRM";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import type { CRMContact, CRMOrder } from "@/types";

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

const segmentColors = ["hsl(var(--primary))", "hsl(var(--destructive))", "hsl(var(--muted-foreground))", "hsl(var(--accent-foreground))"];

const CRM = () => {
  const { data: connections = [], refetch: refetchAll } = useCRMConnections();
  const { data: contacts = [] } = useCRMContacts();
  const { data: orders = [] } = useCRMOrders();
  const [wizardOpen, setWizardOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filterPriority, setFilterPriority] = useState("all");
  const [selectedContact, setSelectedContact] = useState<CRMContact | null>(null);

  const handleCreated = useCallback(() => { refetchAll(); }, [refetchAll]);

  const filtered = useMemo(() => {
    return contacts.filter((c) => {
      if (search && !c.name.toLowerCase().includes(search.toLowerCase()) && !(c.email ?? "").toLowerCase().includes(search.toLowerCase()) && !(c.company ?? "").toLowerCase().includes(search.toLowerCase())) return false;
      if (filterPriority !== "all" && c.priority_level !== filterPriority) return false;
      return true;
    });
  }, [contacts, search, filterPriority]);

  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const totalValue = orders.reduce((sum, o) => sum + (Number(o.total_value) || 0), 0);
    return { totalContacts: contacts.length, totalOrders, totalValue };
  }, [contacts, orders]);

  const segments = useMemo(() => {
    const map: Record<string, number> = {};
    contacts.forEach((c) => { map[c.priority_level] = (map[c.priority_level] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [contacts]);

  const contactOrders = useMemo(() => {
    if (!selectedContact) return [];
    return orders.filter((o) => o.contact_id === selectedContact.id);
  }, [selectedContact, orders]);

  const contactColumns: Column<CRMContact>[] = [
    { header: "Customer", cell: (c) => (
      <div className="flex items-center gap-3 cursor-pointer" onClick={() => setSelectedContact(c)}>
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">{c.name.charAt(0)}</div>
        <div>
          <p className="font-medium text-sm">{c.name}</p>
          <p className="text-xs text-muted-foreground">{c.email || "—"}</p>
        </div>
      </div>
    )},
    { header: "Company", cell: (c) => c.company || "—" },
    { header: "Priority", cell: (c) => <Badge variant={c.priority_level === "vip" ? "default" : c.priority_level === "enterprise" ? "destructive" : "secondary"}>{c.priority_level}</Badge> },
    { header: "Phone", cell: (c) => c.phone || "—" },
    { header: "Synced", cell: (c) => <span className="text-xs text-muted-foreground">{new Date(c.synced_at).toLocaleDateString()}</span> },
    { header: "Actions", cell: (c) => (
      <div className="flex gap-1">
        <Button variant="ghost" size="icon" className="h-7 w-7"><Mail className="h-3 w-3" /></Button>
        <Button variant="ghost" size="icon" className="h-7 w-7"><Phone className="h-3 w-3" /></Button>
        <Button variant="ghost" size="icon" className="h-7 w-7"><ShoppingCart className="h-3 w-3" /></Button>
      </div>
    )},
  ];

  return (
    <DashboardLayout>
      <div className="space-y-5 sm:space-y-6">
        <PageHeader
          title="CRM"
          subtitle="Manage customers, orders, and relationships"
          actions={<Button onClick={() => setWizardOpen(true)}><Plus className="h-4 w-4 mr-1" /> Add Connection</Button>}
        />
        <CRMSetupWizard open={wizardOpen} onClose={() => setWizardOpen(false)} onCreated={handleCreated} />

        {/* Stats Row */}
        <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: "Total Customers", value: stats.totalContacts, icon: Users, color: "text-primary" },
            { label: "Total Orders", value: stats.totalOrders, icon: ShoppingCart, color: "text-blue-500" },
            { label: "Lifetime Value", value: `$${stats.totalValue.toLocaleString()}`, icon: DollarSign, color: "text-emerald-500" },
            { label: "Satisfaction", value: "4.6/5", icon: Star, color: "text-amber-500" },
          ].map((s) => (
            <motion.div key={s.label} variants={item}>
              <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">{s.label}</p>
                      <p className="text-2xl font-bold mt-1">{s.value}</p>
                    </div>
                    <s.icon className={`h-7 w-7 ${s.color} opacity-60`} />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Connections */}
        {connections.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Link2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-display text-lg font-medium mb-2">No CRM Connections</h3>
              <p className="text-muted-foreground text-sm mb-4">Connect Salesforce, HubSpot, Zoho, or any CRM via webhooks</p>
              <Button onClick={() => setWizardOpen(true)}><Plus className="h-4 w-4 mr-1" /> Add Your First Connection</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {connections.map((conn) => <CRMConnectionCard key={conn.id} connection={conn} onRefresh={handleCreated} />)}
          </div>
        )}

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-4">
            {/* Search + Filter */}
            <Card className="border-border/50">
              <CardContent className="p-3 flex flex-wrap gap-3 items-center">
                <div className="relative flex-1 min-w-[180px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search by name, email, company..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
                <Select value={filterPriority} onValueChange={setFilterPriority}>
                  <SelectTrigger className="w-[130px]"><SelectValue placeholder="Priority" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Tiers</SelectItem>
                    <SelectItem value="vip">VIP</SelectItem>
                    <SelectItem value="enterprise">Enterprise</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            {/* Customer Table */}
            <Card className="border-border/50">
              <CardHeader><CardTitle className="text-lg font-display">Customers ({filtered.length})</CardTitle></CardHeader>
              <CardContent>
                {filtered.length > 0 ? <ResponsiveTable data={filtered} columns={contactColumns} keyExtractor={(c) => c.id} /> : <p className="text-muted-foreground text-sm text-center py-8">No customers found</p>}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
              <CardHeader><CardTitle className="text-sm font-display">Customer Segments</CardTitle></CardHeader>
              <CardContent>
                {segments.length > 0 ? (
                  <>
                    <ResponsiveContainer width="100%" height={140}>
                      <PieChart>
                        <Pie data={segments} dataKey="value" cx="50%" cy="50%" innerRadius={30} outerRadius={55} strokeWidth={0}>
                          {segments.map((_, i) => <Cell key={i} fill={segmentColors[i % segmentColors.length]} />)}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-1 mt-2">
                      {segments.map((s, i) => (
                        <div key={s.name} className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: segmentColors[i % segmentColors.length] }} />
                            <span className="capitalize">{s.name}</span>
                          </div>
                          <span className="text-muted-foreground">{s.value}</span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : <p className="text-muted-foreground text-xs text-center py-4">No data</p>}
              </CardContent>
            </Card>

            <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
              <CardHeader><CardTitle className="text-sm font-display">Satisfaction Trend</CardTitle></CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div className="flex gap-0.5">
                    {[1,2,3,4,5].map((s) => <Star key={s} className={`h-5 w-5 ${s <= 4 ? "text-amber-500 fill-amber-500" : "text-muted-foreground/30"}`} />)}
                  </div>
                  <div>
                    <p className="text-lg font-bold">4.6</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1"><TrendingUp className="h-3 w-3 text-emerald-500" /> +0.3 this month</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <CRMSyncLogs />

        {/* Contact Detail Modal */}
        <AdaptiveDialog open={!!selectedContact} onOpenChange={(o) => !o && setSelectedContact(null)} title="Customer Details" className="max-w-lg">
          {selectedContact && (
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-xl font-bold text-primary">{selectedContact.name.charAt(0)}</div>
                <div>
                  <h3 className="font-bold text-lg">{selectedContact.name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedContact.company || "No company"}</p>
                  <Badge variant={selectedContact.priority_level === "vip" ? "default" : "secondary"} className="mt-1">{selectedContact.priority_level}</Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">Email</span><p className="font-medium mt-0.5">{selectedContact.email || "—"}</p></div>
                <div><span className="text-muted-foreground">Phone</span><p className="font-medium mt-0.5">{selectedContact.phone || "—"}</p></div>
                <div className="col-span-2"><span className="text-muted-foreground">Address</span><p className="font-medium mt-0.5">{selectedContact.address || "—"}</p></div>
              </div>

              {/* Order History */}
              <div>
                <p className="text-sm font-medium mb-2">Order History ({contactOrders.length})</p>
                {contactOrders.length > 0 ? (
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {contactOrders.map((o) => (
                      <div key={o.id} className="flex items-center justify-between p-2 rounded-md border border-border/50 bg-muted/30 text-sm">
                        <span className="font-mono text-xs">{o.order_number || o.external_id || o.id.slice(0, 8)}</span>
                        <Badge variant="outline">{o.status}</Badge>
                        <span>${Number(o.total_value).toFixed(0)}</span>
                      </div>
                    ))}
                  </div>
                ) : <p className="text-xs text-muted-foreground">No orders</p>}
              </div>

              {/* Quick Actions */}
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" size="sm"><Mail className="h-4 w-4 mr-1" /> Email</Button>
                <Button variant="outline" className="flex-1" size="sm"><Phone className="h-4 w-4 mr-1" /> Call</Button>
                <Button className="flex-1" size="sm"><ShoppingCart className="h-4 w-4 mr-1" /> New Order</Button>
              </div>
            </div>
          )}
        </AdaptiveDialog>
      </div>
    </DashboardLayout>
  );
};

export default CRM;

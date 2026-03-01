import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PageHeader from "@/components/layout/PageHeader";
import { ResponsiveTable, Column } from "@/components/ui/responsive-table";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Link2 } from "lucide-react";
import CRMSetupWizard from "@/components/crm/CRMSetupWizard";
import CRMConnectionCard from "@/components/crm/CRMConnectionCard";
import CRMSyncLogs from "@/components/crm/CRMSyncLogs";

const CRM = () => {
  const { user } = useAuth();
  const [connections, setConnections] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [wizardOpen, setWizardOpen] = useState(false);

  const fetchAll = () => {
    if (!user) return;
    supabase.from("crm_connections").select("*").order("created_at", { ascending: false }).then(({ data }) => { if (data) setConnections(data); });
    supabase.from("crm_contacts").select("*").order("synced_at", { ascending: false }).limit(20).then(({ data }) => { if (data) setContacts(data); });
    supabase.from("crm_orders").select("*").order("synced_at", { ascending: false }).limit(20).then(({ data }) => { if (data) setOrders(data); });
  };

  useEffect(() => { fetchAll(); }, [user]);

  const contactColumns: Column<any>[] = [
    { header: "Name", cell: (c) => <span className="font-medium">{c.name}</span> },
    { header: "Email", cell: (c) => c.email || "—" },
    { header: "Company", cell: (c) => c.company || "—" },
    { header: "Priority", cell: (c) => <Badge variant={c.priority_level === "vip" ? "default" : c.priority_level === "enterprise" ? "destructive" : "secondary"}>{c.priority_level}</Badge> },
    { header: "Synced", cell: (c) => <span className="text-muted-foreground text-sm">{new Date(c.synced_at).toLocaleString()}</span> },
  ];

  const orderColumns: Column<any>[] = [
    { header: "Order #", cell: (o) => <span className="font-mono text-sm">{o.order_number || o.external_id || "—"}</span> },
    { header: "Status", cell: (o) => <Badge variant="outline">{o.status}</Badge> },
    { header: "Value", cell: (o) => o.total_value ? `$${o.total_value}` : "—" },
    { header: "Priority", cell: (o) => <Badge variant="secondary">{o.priority}</Badge> },
    { header: "Synced", cell: (o) => <span className="text-muted-foreground text-sm">{new Date(o.synced_at).toLocaleString()}</span> },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-5 sm:space-y-6">
        <PageHeader
          title="CRM Integration"
          subtitle="Connect your CRM to sync contacts and orders"
          actions={
            <Button onClick={() => setWizardOpen(true)}><Plus className="h-4 w-4 mr-1" /> Add Connection</Button>
          }
        />

        <CRMSetupWizard open={wizardOpen} onClose={() => setWizardOpen(false)} onCreated={fetchAll} />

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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {connections.map((conn) => <CRMConnectionCard key={conn.id} connection={conn} onRefresh={fetchAll} />)}
          </div>
        )}

        {contacts.length > 0 && (
          <Card>
            <CardHeader><CardTitle className="font-display text-lg">Synced Contacts</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveTable data={contacts} columns={contactColumns} keyExtractor={(c) => c.id} />
            </CardContent>
          </Card>
        )}

        {orders.length > 0 && (
          <Card>
            <CardHeader><CardTitle className="font-display text-lg">Synced Orders</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveTable data={orders} columns={orderColumns} keyExtractor={(o) => o.id} />
            </CardContent>
          </Card>
        )}

        <CRMSyncLogs />
      </div>
    </DashboardLayout>
  );
};

export default CRM;

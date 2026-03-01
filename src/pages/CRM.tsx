import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold">CRM Integration</h1>
            <p className="text-muted-foreground">Connect your CRM to sync contacts and orders</p>
          </div>
          <Button onClick={() => setWizardOpen(true)}>
            <Plus className="h-4 w-4 mr-1" /> Add Connection
          </Button>
        </div>

        <CRMSetupWizard open={wizardOpen} onClose={() => setWizardOpen(false)} onCreated={fetchAll} />

        {/* Connections */}
        {connections.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Link2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-display text-lg font-medium mb-2">No CRM Connections</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Connect Salesforce, HubSpot, Zoho, or any CRM via webhooks
              </p>
              <Button onClick={() => setWizardOpen(true)}>
                <Plus className="h-4 w-4 mr-1" /> Add Your First Connection
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {connections.map((conn) => (
              <CRMConnectionCard key={conn.id} connection={conn} onRefresh={fetchAll} />
            ))}
          </div>
        )}

        {/* Synced Contacts */}
        {contacts.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="font-display text-lg">Synced Contacts</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Synced</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {contacts.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="font-medium">{c.name}</TableCell>
                      <TableCell className="text-sm">{c.email || "—"}</TableCell>
                      <TableCell className="text-sm">{c.company || "—"}</TableCell>
                      <TableCell>
                        <Badge variant={c.priority_level === "vip" ? "default" : c.priority_level === "enterprise" ? "destructive" : "secondary"}>
                          {c.priority_level}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{new Date(c.synced_at).toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Synced Orders */}
        {orders.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="font-display text-lg">Synced Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order #</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Synced</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((o) => (
                    <TableRow key={o.id}>
                      <TableCell className="font-mono text-sm">{o.order_number || o.external_id || "—"}</TableCell>
                      <TableCell><Badge variant="outline">{o.status}</Badge></TableCell>
                      <TableCell className="text-sm">{o.total_value ? `$${o.total_value}` : "—"}</TableCell>
                      <TableCell><Badge variant="secondary">{o.priority}</Badge></TableCell>
                      <TableCell className="text-sm text-muted-foreground">{new Date(o.synced_at).toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Sync Logs */}
        <CRMSyncLogs />
      </div>
    </DashboardLayout>
  );
};

export default CRM;

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PageHeader from "@/components/layout/PageHeader";
import { ResponsiveTable, Column } from "@/components/ui/responsive-table";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Settings as SettingsIcon, Key, ScrollText } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import ReferralCard from "@/components/growth/ReferralCard";

const Settings = () => {
  const { user, profile } = useAuth();
  const [name, setName] = useState(profile?.full_name || "");
  const [company, setCompany] = useState(profile?.company || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [saving, setSaving] = useState(false);
  const [mapsApiKey, setMapsApiKey] = useState("");
  const [webhookUrl, setWebhookUrl] = useState("");
  const [savingIntegrations, setSavingIntegrations] = useState(false);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      supabase.from("user_settings").select("setting_key, setting_value").eq("user_id", user.id).then(({ data }) => {
        data?.forEach((s) => {
          if (s.setting_key === "google_maps_api_key") setMapsApiKey(s.setting_value || "");
          if (s.setting_key === "webhook_url") setWebhookUrl(s.setting_value || "");
        });
      });
      supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(20).then(({ data }) => {
        if (data) setAuditLogs(data);
      });
    }
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    if (!name.trim()) { toast.error("Name cannot be empty"); return; }
    setSaving(true);
    const { error } = await supabase.from("profiles").update({ full_name: name, company, phone }).eq("id", user.id);
    if (error) toast.error(error.message);
    else toast.success("Profile updated ✓");
    setSaving(false);
  };

  const handleSaveIntegrations = async () => {
    if (!user) return;
    setSavingIntegrations(true);
    const settings = [
      { user_id: user.id, setting_key: "google_maps_api_key", setting_value: mapsApiKey },
      { user_id: user.id, setting_key: "webhook_url", setting_value: webhookUrl },
    ];
    for (const s of settings) {
      await supabase.from("user_settings").upsert(s, { onConflict: "user_id,setting_key" });
    }
    toast.success("Integration settings saved");
    setSavingIntegrations(false);
  };

  const auditColumns: Column<any>[] = [
    { header: "Action", cell: (l) => <span className="font-mono text-xs">{l.action}</span> },
    { header: "Table", accessorKey: "table_name" },
    { header: "Time", cell: (l) => <span className="text-muted-foreground">{new Date(l.created_at).toLocaleString()}</span> },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-5 sm:space-y-6 max-w-2xl">
        <PageHeader title="Settings" subtitle="Manage your account and preferences" />

        <Card>
          <CardHeader>
            <CardTitle className="font-display text-lg flex items-center gap-2"><SettingsIcon className="h-5 w-5" /> Profile Settings</CardTitle>
            <CardDescription>Update your personal information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2"><Label>Email</Label><Input value={user?.email || ""} disabled className="h-10" /></div>
            <div className="space-y-2"><Label>Full Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} className="h-10" /></div>
            <div className="space-y-2"><Label>Company</Label><Input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Your company name" className="h-10" /></div>
            <div className="space-y-2"><Label>Phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 555-0123" className="h-10" /></div>
            <Button onClick={handleSave} disabled={saving}>{saving ? "Saving..." : "Save Changes"}</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display text-lg">Appearance</CardTitle>
            <CardDescription>Customize the look and feel</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Dark Mode</p>
                <p className="text-sm text-muted-foreground">Toggle between light and dark theme</p>
              </div>
              <ThemeToggle />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display text-lg flex items-center gap-2"><Key className="h-5 w-5" /> Integrations</CardTitle>
            <CardDescription>Connect external services and API keys</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Google Maps API Key</Label>
              <Input type="password" value={mapsApiKey} onChange={(e) => setMapsApiKey(e.target.value)} placeholder="AIza..." className="h-10" />
              <p className="text-xs text-muted-foreground">Used for map visualizations in route optimization</p>
            </div>
            <div className="space-y-2">
              <Label>Webhook URL</Label>
              <Input value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} placeholder="https://your-service.com/webhook" className="h-10" />
              <p className="text-xs text-muted-foreground">Receive real-time delivery status updates</p>
            </div>
            <Button onClick={handleSaveIntegrations} disabled={savingIntegrations}>
              {savingIntegrations ? "Saving..." : "Save Integration Settings"}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display text-lg">Subscription</CardTitle>
            <CardDescription>Manage your subscription plan</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 bg-muted rounded-lg">
              <div>
                <p className="font-medium">Free Plan</p>
                <p className="text-sm text-muted-foreground">50 optimizations/month, basic dashboard</p>
              </div>
              <Button variant="outline" className="w-full sm:w-auto" onClick={() => toast.info("Pro plans coming soon! Stay tuned.")}>Upgrade</Button>
            </div>
          </CardContent>
        </Card>

        <ReferralCard />

        {auditLogs.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="font-display text-lg flex items-center gap-2"><ScrollText className="h-5 w-5" /> Audit Log</CardTitle>
              <CardDescription>Recent changes for compliance tracking</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveTable data={auditLogs} columns={auditColumns} keyExtractor={(l) => l.id} />
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Settings;

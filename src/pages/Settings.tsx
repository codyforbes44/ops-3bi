import { useState, useCallback, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PageHeader from "@/components/layout/PageHeader";
import { ResponsiveTable, Column } from "@/components/ui/responsive-table";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Settings as SettingsIcon, Key, ScrollText } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import ReferralCard from "@/components/growth/ReferralCard";
import { useUserSettings, useSaveProfile, useSaveSettings, useAuditLogs } from "@/hooks/useSettings";
import type { AuditLog } from "@/types";

const auditColumns: Column<AuditLog>[] = [
  { header: "Action", cell: (l) => <span className="font-mono text-xs">{l.action}</span> },
  { header: "Table", accessorKey: "table_name" },
  { header: "Time", cell: (l) => <span className="text-muted-foreground">{new Date(l.created_at).toLocaleString()}</span> },
];

const Settings = () => {
  const { user, profile } = useAuth();
  const { data: settings = [] } = useUserSettings(user?.id);
  const { data: auditLogs = [] } = useAuditLogs();
  const saveProfile = useSaveProfile();
  const saveSettings = useSaveSettings();

  const [name, setName] = useState(profile?.full_name || "");
  const [company, setCompany] = useState(profile?.company || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [mapsApiKey, setMapsApiKey] = useState("");
  const [webhookUrl, setWebhookUrl] = useState("");

  useEffect(() => {
    settings.forEach((s) => {
      if (s.setting_key === "google_maps_api_key") setMapsApiKey(s.setting_value || "");
      if (s.setting_key === "webhook_url") setWebhookUrl(s.setting_value || "");
    });
  }, [settings]);

  const handleSave = useCallback(async () => {
    if (!user) return;
    if (!name.trim()) { toast.error("Name cannot be empty"); return; }
    try {
      await saveProfile.mutateAsync({ userId: user.id, updates: { full_name: name, company, phone } });
      toast.success("Profile updated ✓");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    }
  }, [user, name, company, phone, saveProfile]);

  const handleSaveIntegrations = useCallback(async () => {
    if (!user) return;
    try {
      await saveSettings.mutateAsync({
        userId: user.id,
        settings: [
          { key: "google_maps_api_key", value: mapsApiKey },
          { key: "webhook_url", value: webhookUrl },
        ],
      });
      toast.success("Integration settings saved");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    }
  }, [user, mapsApiKey, webhookUrl, saveSettings]);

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
            <Button onClick={handleSave} disabled={saveProfile.isPending}>{saveProfile.isPending ? "Saving..." : "Save Changes"}</Button>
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
            <Button onClick={handleSaveIntegrations} disabled={saveSettings.isPending}>
              {saveSettings.isPending ? "Saving..." : "Save Integration Settings"}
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

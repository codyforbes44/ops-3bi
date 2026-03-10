import { useState, useCallback, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PageHeader from "@/components/layout/PageHeader";
import { ResponsiveTable, Column } from "@/components/ui/responsive-table";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { User, Bell, Link2, CreditCard, Shield, Key, Copy, Trash2, Plus, Check, Mail, MessageSquare, Smartphone, Globe } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import ReferralCard from "@/components/growth/ReferralCard";
import { useUserSettings, useSaveProfile, useSaveSettings, useAuditLogs } from "@/hooks/useSettings";
import { useDistanceUnit } from "@/hooks/useDistanceUnit";
import { useWeightUnit } from "@/hooks/useWeightUnit";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { AuditLog } from "@/types";

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

const mockApiKeys = [
  { id: "1", name: "Production Key", key: "lp_prod_xxxx...xxxx", created: "2025-12-01", lastUsed: "2 hours ago" },
  { id: "2", name: "Staging Key", key: "lp_stag_xxxx...xxxx", created: "2025-11-15", lastUsed: "5 days ago" },
];

const mockInvoices = [
  { id: "INV-001", date: "2026-03-01", amount: "$99.00", status: "Paid" },
  { id: "INV-002", date: "2026-02-01", amount: "$99.00", status: "Paid" },
  { id: "INV-003", date: "2026-01-01", amount: "$99.00", status: "Paid" },
];

const notificationTypes = [
  { key: "delivery_complete", label: "Delivery Completed", desc: "When a delivery is marked as completed" },
  { key: "route_optimized", label: "Route Optimized", desc: "When a route has been optimized by AI" },
  { key: "maintenance_alert", label: "Maintenance Alert", desc: "Vehicle maintenance reminders" },
  { key: "low_stock", label: "Low Stock Alert", desc: "When inventory drops below reorder level" },
  { key: "new_order", label: "New Order", desc: "When a new CRM/ERP order is synced" },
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
  const [timezone, setTimezone] = useState("America/New_York");
  const { unit: distanceUnit, setUnit: setDistanceUnit } = useDistanceUnit();
  const { unit: weightUnit, setUnit: setWeightUnit } = useWeightUnit();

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
      toast.success("Profile updated");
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
      <div className="space-y-5 sm:space-y-6 max-w-3xl">
        <PageHeader title="Settings" subtitle="Manage your account, preferences, and integrations" />

        <Tabs defaultValue="profile" className="space-y-4">
          <TabsList className="w-full sm:w-auto flex-wrap h-auto gap-1">
            <TabsTrigger value="profile"><User className="h-3 w-3 mr-1" /> Profile</TabsTrigger>
            <TabsTrigger value="notifications"><Bell className="h-3 w-3 mr-1" /> Notifications</TabsTrigger>
            <TabsTrigger value="integrations"><Link2 className="h-3 w-3 mr-1" /> Integrations</TabsTrigger>
            <TabsTrigger value="billing"><CreditCard className="h-3 w-3 mr-1" /> Billing</TabsTrigger>
            <TabsTrigger value="security"><Shield className="h-3 w-3 mr-1" /> Security</TabsTrigger>
            <TabsTrigger value="apikeys"><Key className="h-3 w-3 mr-1" /> API Keys</TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile">
            <motion.div variants={container} initial="hidden" animate="show" className="space-y-4">
              <motion.div variants={item}>
                <Card className="border-border/50">
                  <CardHeader>
                    <CardTitle className="text-lg font-display">Profile Information</CardTitle>
                    <CardDescription>Update your personal details</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Avatar */}
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-xl font-bold text-primary">
                        {(name || "U").charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <Button variant="outline" size="sm">Upload Photo</Button>
                        <p className="text-xs text-muted-foreground mt-1">JPG, PNG. Max 2MB.</p>
                      </div>
                    </div>
                    <div className="space-y-2"><Label>Email</Label><Input value={user?.email || ""} disabled /></div>
                    <div className="space-y-2"><Label>Full Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2"><Label>Company</Label><Input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Your company" /></div>
                      <div className="space-y-2"><Label>Phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 555-0123" /></div>
                    </div>
                    <div className="space-y-2">
                      <Label>Timezone</Label>
                      <Select value={timezone} onValueChange={setTimezone}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="America/New_York">Eastern (ET)</SelectItem>
                          <SelectItem value="America/Chicago">Central (CT)</SelectItem>
                          <SelectItem value="America/Denver">Mountain (MT)</SelectItem>
                          <SelectItem value="America/Los_Angeles">Pacific (PT)</SelectItem>
                          <SelectItem value="Europe/London">London (GMT)</SelectItem>
                          <SelectItem value="Europe/Berlin">Berlin (CET)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button onClick={handleSave} disabled={saveProfile.isPending}>{saveProfile.isPending ? "Saving..." : "Save Profile"}</Button>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div variants={item}>
                <Card className="border-border/50">
                  <CardHeader>
                    <CardTitle className="text-lg font-display">Appearance & Units</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm">Dark Mode</p>
                        <p className="text-xs text-muted-foreground">Toggle between light and dark theme</p>
                      </div>
                      <ThemeToggle />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm">Distance Unit</p>
                        <p className="text-xs text-muted-foreground">Display distances in kilometers or miles</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={cn("text-xs font-medium", distanceUnit === "km" ? "text-primary" : "text-muted-foreground")}>KM</span>
                        <Switch checked={distanceUnit === "mi"} onCheckedChange={(checked) => setDistanceUnit(checked ? "mi" : "km")} />
                        <span className={cn("text-xs font-medium", distanceUnit === "mi" ? "text-primary" : "text-muted-foreground")}>Miles</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm">Weight Unit</p>
                        <p className="text-xs text-muted-foreground">Display weights in kilograms or pounds</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={cn("text-xs font-medium", weightUnit === "kg" ? "text-primary" : "text-muted-foreground")}>KG</span>
                        <Switch checked={weightUnit === "lbs"} onCheckedChange={(checked) => setWeightUnit(checked ? "lbs" : "kg")} />
                        <span className={cn("text-xs font-medium", weightUnit === "lbs" ? "text-primary" : "text-muted-foreground")}>LBS</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications">
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-lg font-display">Notification Preferences</CardTitle>
                <CardDescription>Choose how you want to be notified</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-sm text-left py-2 font-medium">Event</th>
                        <th className="text-sm text-center py-2 font-medium"><Mail className="h-3 w-3 mx-auto" /></th>
                        <th className="text-sm text-center py-2 font-medium"><Smartphone className="h-3 w-3 mx-auto" /></th>
                        <th className="text-sm text-center py-2 font-medium"><Globe className="h-3 w-3 mx-auto" /></th>
                      </tr>
                    </thead>
                    <tbody>
                      {notificationTypes.map((n) => (
                        <tr key={n.key} className="border-b border-border/50">
                          <td className="py-3">
                            <p className="text-sm font-medium">{n.label}</p>
                            <p className="text-xs text-muted-foreground">{n.desc}</p>
                          </td>
                          <td className="text-center"><Switch defaultChecked /></td>
                          <td className="text-center"><Switch /></td>
                          <td className="text-center"><Switch defaultChecked /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Integrations Tab */}
          <TabsContent value="integrations">
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-lg font-display">External Integrations</CardTitle>
                <CardDescription>Connect APIs and services</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Google Maps API Key</Label>
                    <Badge variant={mapsApiKey ? "default" : "secondary"} className="text-xs">{mapsApiKey ? "Connected" : "Not set"}</Badge>
                  </div>
                  <Input type="password" value={mapsApiKey} onChange={(e) => setMapsApiKey(e.target.value)} placeholder="AIza..." />
                  <p className="text-xs text-muted-foreground">Used for map visualizations</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Webhook URL</Label>
                    <Badge variant={webhookUrl ? "default" : "secondary"} className="text-xs">{webhookUrl ? "Active" : "Not set"}</Badge>
                  </div>
                  <Input value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} placeholder="https://..." />
                  <p className="text-xs text-muted-foreground">Receive real-time delivery updates</p>
                </div>
                <Button onClick={handleSaveIntegrations} disabled={saveSettings.isPending}>
                  {saveSettings.isPending ? "Saving..." : "Save Integration Settings"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Billing Tab */}
          <TabsContent value="billing">
            <motion.div variants={container} initial="hidden" animate="show" className="space-y-4">
              <motion.div variants={item}>
                <Card className="border-border/50">
                  <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div>
                        <Badge className="mb-2">Free Plan</Badge>
                        <h3 className="text-lg font-bold">$0/month</h3>
                        <p className="text-sm text-muted-foreground">50 optimizations/month, basic dashboard</p>
                      </div>
                      <Button onClick={() => toast.info("Pro plans coming soon!")}>Upgrade to Pro</Button>
                    </div>
                    <div className="mt-4 space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Usage this month</span>
                        <span className="font-medium">12 / 50 optimizations</span>
                      </div>
                      <Progress value={24} className="h-2" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div variants={item}>
                <Card className="border-border/50">
                  <CardHeader><CardTitle className="text-lg font-display">Invoice History</CardTitle></CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {mockInvoices.map((inv) => (
                        <div key={inv.id} className="flex items-center justify-between p-3 rounded-md border border-border/50 bg-muted/30">
                          <div>
                            <p className="text-sm font-medium font-mono">{inv.id}</p>
                            <p className="text-xs text-muted-foreground">{inv.date}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium">{inv.amount}</p>
                            <Badge variant="secondary" className="text-xs">{inv.status}</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div variants={item}><ReferralCard /></motion.div>
            </motion.div>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security">
            <motion.div variants={container} initial="hidden" animate="show" className="space-y-4">
              <motion.div variants={item}>
                <Card className="border-border/50">
                  <CardHeader>
                    <CardTitle className="text-lg font-display">Two-Factor Authentication</CardTitle>
                    <CardDescription>Add an extra layer of security</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">2FA Status</p>
                        <p className="text-xs text-muted-foreground">Protect your account with TOTP</p>
                      </div>
                      <Switch />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div variants={item}>
                <Card className="border-border/50">
                  <CardHeader>
                    <CardTitle className="text-lg font-display">Change Password</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2"><Label>Current Password</Label><Input type="password" placeholder="••••••••" /></div>
                    <div className="space-y-2"><Label>New Password</Label><Input type="password" placeholder="••••••••" /></div>
                    <div className="space-y-2"><Label>Confirm New Password</Label><Input type="password" placeholder="••••••••" /></div>
                    <Button onClick={() => toast.info("Password change coming soon")}>Update Password</Button>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div variants={item}>
                <Card className="border-border/50">
                  <CardHeader>
                    <CardTitle className="text-lg font-display">Active Sessions</CardTitle>
                    <CardDescription>Manage your active sessions</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between p-3 rounded-md border border-border/50 bg-muted/30">
                      <div>
                        <p className="text-sm font-medium">Current Session</p>
                        <p className="text-xs text-muted-foreground">Chrome • {new Date().toLocaleDateString()}</p>
                      </div>
                      <Badge variant="default" className="text-xs"><Check className="h-3 w-3 mr-1" /> Active</Badge>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {auditLogs.length > 0 && (
                <motion.div variants={item}>
                  <Card className="border-border/50">
                    <CardHeader>
                      <CardTitle className="text-lg font-display">Audit Log</CardTitle>
                      <CardDescription>Recent account activity</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveTable
                        data={auditLogs.slice(0, 10)}
                        columns={[
                          { header: "Action", cell: (l: AuditLog) => <span className="font-mono text-xs">{l.action}</span> },
                          { header: "Table", accessorKey: "table_name" as keyof AuditLog },
                          { header: "Time", cell: (l: AuditLog) => <span className="text-muted-foreground text-xs">{new Date(l.created_at).toLocaleString()}</span> },
                        ]}
                        keyExtractor={(l: AuditLog) => l.id}
                      />
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </motion.div>
          </TabsContent>

          {/* API Keys Tab */}
          <TabsContent value="apikeys">
            <Card className="border-border/50">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg font-display">API Keys</CardTitle>
                    <CardDescription>Manage API access tokens</CardDescription>
                  </div>
                  <Button size="sm" onClick={() => toast.info("API key generation coming soon")}><Plus className="h-4 w-4 mr-1" /> Generate Key</Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {mockApiKeys.map((k) => (
                  <div key={k.id} className="flex items-center justify-between p-3 rounded-md border border-border/50 bg-muted/30">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{k.name}</p>
                      <p className="text-xs font-mono text-muted-foreground">{k.key}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Created {k.created} • Last used {k.lastUsed}</p>
                    </div>
                    <div className="flex gap-1 ml-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { navigator.clipboard.writeText(k.key); toast.success("Copied"); }}><Copy className="h-3 w-3" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive"><Trash2 className="h-3 w-3" /></Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default Settings;

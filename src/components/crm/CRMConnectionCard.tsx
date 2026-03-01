import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Copy, Check, Trash2, ExternalLink } from "lucide-react";
import { toast } from "sonner";

interface CRMConnectionCardProps {
  connection: any;
  onRefresh: () => void;
}

const PROVIDER_ICONS: Record<string, string> = {
  salesforce: "🟦",
  hubspot: "🟠",
  zoho: "🟡",
  other: "⚡",
};

const CRMConnectionCard = ({ connection, onRefresh }: CRMConnectionCardProps) => {
  const [copied, setCopied] = useState(false);
  const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
  const inboundUrl = `https://${projectId}.supabase.co/functions/v1/crm-webhook-inbound?api_key=${connection.api_key_ref}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(inboundUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Webhook URL copied!");
  };

  const toggleActive = async () => {
    await supabase.from("crm_connections").update({ is_active: !connection.is_active }).eq("id", connection.id);
    onRefresh();
  };

  const toggleTestMode = async () => {
    await supabase.from("crm_connections").update({ is_test_mode: !connection.is_test_mode }).eq("id", connection.id);
    onRefresh();
  };

  const handleDelete = async () => {
    if (!confirm("Delete this CRM connection? All synced data will be removed.")) return;
    await supabase.from("crm_connections").delete().eq("id", connection.id);
    toast.success("Connection deleted");
    onRefresh();
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="font-display text-base flex items-center gap-2">
            <span className="text-xl">{PROVIDER_ICONS[connection.provider] || "⚡"}</span>
            {connection.display_name || connection.provider}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant={connection.is_active ? "default" : "secondary"}>
              {connection.is_active ? "Active" : "Inactive"}
            </Badge>
            {connection.is_test_mode && <Badge variant="outline">Test Mode</Badge>}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono truncate flex-1 bg-muted px-2 py-1 rounded">{inboundUrl}</span>
          <Button size="icon" variant="ghost" onClick={handleCopy} className="shrink-0">
            {copied ? <Check className="h-3 w-3 text-primary" /> : <Copy className="h-3 w-3" />}
          </Button>
        </div>

        {connection.webhook_url_outbound && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ExternalLink className="h-3 w-3" />
            <span className="truncate">{connection.webhook_url_outbound}</span>
          </div>
        )}

        {connection.last_sync_at && (
          <p className="text-xs text-muted-foreground">
            Last sync: {new Date(connection.last_sync_at).toLocaleString()}
          </p>
        )}

        <div className="flex items-center justify-between pt-2 border-t">
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-sm">
              <Switch checked={connection.is_active} onCheckedChange={toggleActive} />
              Active
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Switch checked={connection.is_test_mode} onCheckedChange={toggleTestMode} />
              Test Mode
            </label>
          </div>
          <Button size="icon" variant="ghost" onClick={handleDelete} className="text-destructive hover:text-destructive">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default CRMConnectionCard;

import { useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Copy, Check, Trash2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { useUpdateCRMConnection, useDeleteCRMConnection } from "@/hooks/useCRM";
import { CRM_PROVIDER_ICONS } from "@/lib/constants";
import type { CRMConnection } from "@/types";

interface CRMConnectionCardProps {
  connection: CRMConnection;
  onRefresh: () => void;
}

const CRMConnectionCard = ({ connection, onRefresh }: CRMConnectionCardProps) => {
  const [copied, setCopied] = useState(false);
  const updateConn = useUpdateCRMConnection();
  const deleteConn = useDeleteCRMConnection();
  const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
  const inboundUrl = `https://${projectId}.supabase.co/functions/v1/crm-webhook-inbound?api_key=${connection.api_key_ref}`;

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(inboundUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Webhook URL copied!");
  }, [inboundUrl]);

  const toggleActive = useCallback(async () => {
    await updateConn.mutateAsync({ id: connection.id, updates: { is_active: !connection.is_active } });
    onRefresh();
  }, [connection, updateConn, onRefresh]);

  const toggleTestMode = useCallback(async () => {
    await updateConn.mutateAsync({ id: connection.id, updates: { is_test_mode: !connection.is_test_mode } });
    onRefresh();
  }, [connection, updateConn, onRefresh]);

  const handleDelete = useCallback(async () => {
    if (!confirm("Delete this CRM connection? All synced data will be removed.")) return;
    await deleteConn.mutateAsync(connection.id);
    toast.success("Connection deleted");
    onRefresh();
  }, [connection.id, deleteConn, onRefresh]);

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="font-display text-base flex items-center gap-2">
            <span className="text-xl">{CRM_PROVIDER_ICONS[connection.provider] || "⚡"}</span>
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
          <p className="text-xs text-muted-foreground">Last sync: {new Date(connection.last_sync_at).toLocaleString()}</p>
        )}
        <div className="flex items-center justify-between pt-2 border-t">
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-sm">
              <Switch checked={connection.is_active} onCheckedChange={toggleActive} /> Active
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Switch checked={connection.is_test_mode} onCheckedChange={toggleTestMode} /> Test Mode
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

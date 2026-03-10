import { useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Copy, Trash2, TestTube } from "lucide-react";
import { useUpdateERPConnection, useDeleteERPConnection } from "@/hooks/useERP";
import { ERP_PROVIDER_LABELS } from "@/lib/constants";
import type { ERPConnection } from "@/types";

interface Props {
  connection: ERPConnection;
  onRefresh: () => void;
}

const ERPConnectionCard = ({ connection, onRefresh }: Props) => {
  const updateConn = useUpdateERPConnection();
  const deleteConn = useDeleteERPConnection();
  const inboundUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/erp-webhook-inbound?api_key=${connection.api_key_ref}`;

  const toggleActive = useCallback(async () => {
    await updateConn.mutateAsync({ id: connection.id, updates: { is_active: !connection.is_active } });
    onRefresh();
  }, [connection, updateConn, onRefresh]);

  const toggleTestMode = useCallback(async () => {
    await updateConn.mutateAsync({ id: connection.id, updates: { is_test_mode: !connection.is_test_mode } });
    toast.success(connection.is_test_mode ? "Live mode enabled" : "Test mode enabled");
    onRefresh();
  }, [connection, updateConn, onRefresh]);

  const handleDelete = useCallback(async () => {
    if (!confirm("Delete this ERP connection?")) return;
    await deleteConn.mutateAsync(connection.id);
    toast.success("Connection deleted");
    onRefresh();
  }, [connection.id, deleteConn, onRefresh]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(inboundUrl);
    toast.success("Webhook URL copied!");
  }, [inboundUrl]);

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-display">
            {connection.display_name || ERP_PROVIDER_LABELS[connection.provider] || connection.provider}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant={connection.is_active ? "default" : "secondary"}>
              {connection.is_active ? "Active" : "Inactive"}
            </Badge>
            {connection.is_test_mode && (
              <Badge variant="outline" className="gap-1"><TestTube className="h-3 w-3" /> Test</Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Provider</span>
          <span>{ERP_PROVIDER_LABELS[connection.provider] || connection.provider}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Last Sync</span>
          <span>{connection.last_sync_at ? new Date(connection.last_sync_at).toLocaleString() : "Never"}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Active</span>
          <Switch checked={connection.is_active} onCheckedChange={toggleActive} />
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Test Mode</span>
          <Switch checked={connection.is_test_mode} onCheckedChange={toggleTestMode} />
        </div>
        <div className="flex gap-2 pt-2">
          <Button size="sm" variant="outline" className="flex-1" onClick={handleCopy}>
            <Copy className="h-3 w-3 mr-1" /> Copy URL
          </Button>
          <Button size="sm" variant="destructive" onClick={handleDelete}>
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ERPConnectionCard;

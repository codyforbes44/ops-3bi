import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Copy, Trash2, TestTube } from "lucide-react";

interface Connection {
  id: string;
  provider: string;
  display_name: string;
  is_active: boolean;
  is_test_mode: boolean;
  api_key_ref: string;
  last_sync_at: string | null;
  created_at: string;
}

interface Props {
  connection: Connection;
  onRefresh: () => void;
}

const PROVIDER_LABELS: Record<string, string> = {
  sap: "SAP",
  oracle: "Oracle",
  dynamics: "Microsoft Dynamics",
  netsuite: "NetSuite",
  other: "Custom ERP",
};

const ERPConnectionCard = ({ connection, onRefresh }: Props) => {
  const inboundUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/erp-webhook-inbound?api_key=${connection.api_key_ref}`;

  const toggleActive = async () => {
    await supabase.from("erp_connections").update({ is_active: !connection.is_active }).eq("id", connection.id);
    onRefresh();
  };

  const toggleTestMode = async () => {
    await supabase.from("erp_connections").update({ is_test_mode: !connection.is_test_mode }).eq("id", connection.id);
    toast.success(connection.is_test_mode ? "Live mode enabled" : "Test mode enabled");
    onRefresh();
  };

  const handleDelete = async () => {
    if (!confirm("Delete this ERP connection?")) return;
    await supabase.from("erp_connections").delete().eq("id", connection.id);
    toast.success("Connection deleted");
    onRefresh();
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-display">
            {connection.display_name || PROVIDER_LABELS[connection.provider] || connection.provider}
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
          <span>{PROVIDER_LABELS[connection.provider] || connection.provider}</span>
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
          <Button size="sm" variant="outline" className="flex-1" onClick={() => { navigator.clipboard.writeText(inboundUrl); toast.success("Webhook URL copied!"); }}>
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

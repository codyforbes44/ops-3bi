import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Activity } from "lucide-react";

const ERPSyncLogs = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState<any[]>([]);

  const fetchLogs = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("erp_sync_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    if (data) setLogs(data);
  };

  useEffect(() => { fetchLogs(); }, [user]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-display text-lg flex items-center gap-2">
          <Activity className="h-5 w-5" /> ERP Sync Logs
        </CardTitle>
      </CardHeader>
      <CardContent>
        {logs.length === 0 ? (
          <p className="text-center text-muted-foreground py-4 text-sm">No sync activity yet</p>
        ) : (
          <ScrollArea className="h-[300px]">
            <div className="space-y-2">
              {logs.map((log) => (
                <div key={log.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 text-sm">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Badge variant={log.direction === "inbound" ? "default" : "secondary"} className="text-xs">
                        {log.direction}
                      </Badge>
                      <span className="font-medium truncate">{log.event_type}</span>
                    </div>
                    {log.error_message && <p className="text-xs text-destructive">{log.error_message}</p>}
                    <p className="text-xs text-muted-foreground">{new Date(log.created_at).toLocaleString()}</p>
                  </div>
                  <Badge variant={log.status === "success" ? "default" : "destructive"}>{log.status}</Badge>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
};

export default ERPSyncLogs;

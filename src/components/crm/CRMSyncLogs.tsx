import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ScrollText } from "lucide-react";
import { useCRMSyncLogs } from "@/hooks/useCRM";
import type { CRMSyncLog } from "@/types";
import React from "react";

const LogRow = React.memo(({ log }: { log: CRMSyncLog }) => (
  <TableRow>
    <TableCell><Badge variant="outline">{log.direction}</Badge></TableCell>
    <TableCell className="font-mono text-xs">{log.event_type}</TableCell>
    <TableCell><Badge variant={log.status === "success" ? "default" : "destructive"}>{log.status}</Badge></TableCell>
    <TableCell className="text-sm text-muted-foreground">{new Date(log.created_at).toLocaleString()}</TableCell>
  </TableRow>
));
LogRow.displayName = "LogRow";

const CRMSyncLogs = () => {
  const { data: logs = [] } = useCRMSyncLogs();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-display text-lg flex items-center gap-2">
          <ScrollText className="h-5 w-5" /> Sync Logs
        </CardTitle>
      </CardHeader>
      <CardContent>
        {logs.length === 0 ? (
          <p className="text-center text-muted-foreground py-4 text-sm">No sync activity yet</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Direction</TableHead>
                <TableHead>Event</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => <LogRow key={log.id} log={log} />)}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};

export default CRMSyncLogs;

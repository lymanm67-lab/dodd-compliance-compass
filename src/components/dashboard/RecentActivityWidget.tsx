import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";
import { format, parseISO } from "date-fns";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { LogEntry } from "@/complianceModels";

export function RecentActivityWidget() {
  const [logs] = useLocalStorage<LogEntry[]>("complianceLogs", []);

  const recentLogs = useMemo(() => {
    return [...logs]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 3);
  }, [logs]);

  return (
    <Card className="mb-8" data-tour="command-activity">
      <CardHeader>
        <CardTitle className="text-lg">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        {recentLogs.length > 0 ? (
          <div className="space-y-3">
            {recentLogs.map((log) => (
              <div key={log.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <FileText className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="secondary">{log.type}</Badge>
                    <span className="text-sm text-muted-foreground">{log.location}</span>
                  </div>
                  <p className="text-sm text-foreground mt-1 truncate">{log.notes}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {format(parseISO(log.date), "MMM d, yyyy")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No logs yet</p>
            <Link to="/logs">
              <Button variant="outline" size="sm" className="mt-3">
                Add Your First Log
              </Button>
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

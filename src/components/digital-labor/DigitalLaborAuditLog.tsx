import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { DEMO_AUDIT_LOG } from "@/data/demoDigitalLaborData";
import { format } from "date-fns";

interface AuditEntry {
  id: string;
  action: string;
  details: any;
  source: string | null;
  ai_confidence: number | null;
  source_used: string | null;
  created_at: string;
}

export function DigitalLaborAuditLog() {
  const { isDemoMode } = useDemo();
  const { user } = useAuth();
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isDemoMode) {
      setEntries(DEMO_AUDIT_LOG as AuditEntry[]);
      setLoading(false);
      return;
    }
    if (!user) return;
    (async () => {
      setLoading(true);
      const { data } = await supabase
        .from("digital_labor_audit_log")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50);
      setEntries((data as AuditEntry[]) || []);
      setLoading(false);
    })();
  }, [user, isDemoMode]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Shield className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground">No audit log entries yet. Actions will be recorded here.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <Shield className="h-4 w-4 text-primary" />
          Audit Trail ({entries.length} entries)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {entries.map((entry) => (
            <div key={entry.id} className="flex items-start gap-3 p-3 rounded-lg border text-sm">
              <Badge variant="outline" className="shrink-0 text-xs capitalize">{entry.action.replace("_", " ")}</Badge>
              <div className="flex-1 min-w-0">
                {entry.source && <Badge variant="secondary" className="text-xs mr-2">{entry.source}</Badge>}
                {entry.source_used && (
                  <span className="text-xs text-muted-foreground">Ref: {entry.source_used}</span>
                )}
                {entry.ai_confidence != null && (
                  <span className="text-xs text-muted-foreground ml-2">
                    Confidence: {Math.round(Number(entry.ai_confidence) * 100)}%
                  </span>
                )}
              </div>
              <span className="text-xs text-muted-foreground shrink-0">
                {format(new Date(entry.created_at), "MMM d, h:mm a")}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

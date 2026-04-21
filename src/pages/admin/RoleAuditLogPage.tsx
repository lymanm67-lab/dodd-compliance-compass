import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ProtectedAdminRoute } from "@/components/ProtectedAdminRoute";
import { History, Shield, ShieldOff, Loader2 } from "lucide-react";
import { ROLE_LABELS } from "@/components/RoleGate";
import type { AppRole } from "@/hooks/useAuth";

interface RoleAuditEntry {
  id: string;
  target_user_id: string;
  role: AppRole;
  action: "granted" | "revoked";
  actor_user_id: string | null;
  created_at: string;
}

function RoleAuditLogContent() {
  const { data: entries = [], isLoading } = useQuery({
    queryKey: ["role-audit-log"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("role_audit_log")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return data as RoleAuditEntry[];
    },
  });

  return (
    <div className="container mx-auto p-4 md:p-6 max-w-6xl space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight flex items-center gap-2">
          <History className="h-8 w-8 text-primary" />
          Role Audit Log
        </h1>
        <p className="text-muted-foreground">
          Immutable record of every role grant or revocation. Captured automatically by a database trigger.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent changes</CardTitle>
          <CardDescription>
            Showing the last {entries.length} entries (max 500). Newest first.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading audit log…
            </div>
          ) : entries.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">
              No role changes recorded yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>When</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Target user</TableHead>
                    <TableHead>Changed by</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {entries.map((e) => (
                    <TableRow key={e.id}>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(e.created_at).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        {e.action === "granted" ? (
                          <Badge className="bg-emerald-600 hover:bg-emerald-600">
                            <Shield className="h-3 w-3 mr-1" /> Granted
                          </Badge>
                        ) : (
                          <Badge variant="destructive">
                            <ShieldOff className="h-3 w-3 mr-1" /> Revoked
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {ROLE_LABELS[e.role] ?? e.role} ({e.role})
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {e.target_user_id}
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {e.actor_user_id ?? (
                          <span className="text-muted-foreground italic">system / migration</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function RoleAuditLogPage() {
  return (
    <ProtectedAdminRoute>
      <RoleAuditLogContent />
    </ProtectedAdminRoute>
  );
}

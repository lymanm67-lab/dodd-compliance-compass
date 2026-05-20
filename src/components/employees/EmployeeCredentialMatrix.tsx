import { useMemo } from "react";
import { useEmployeeCredentials, CREDENTIAL_TYPES } from "@/hooks/useEmployeeCredentials";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { InlineLoadingState } from "@/components/AuthLoadingState";
import { CheckCircle2, AlertTriangle, XCircle, Minus } from "lucide-react";

// Core required-training types for Ohio DODD/HCBS providers
const REQUIRED_TRAINING_TYPES = [
  "cpr", "first_aid", "bci", "fbi", "abuser_registry",
  "tb_test", "dsp_certification", "medication_admin",
];

type CellState = "current" | "expiring" | "expired" | "missing";

function cellState(exp: string | null | undefined, status: string): CellState {
  if (!exp) return status === "active" ? "current" : "missing";
  const days = Math.ceil((new Date(exp).getTime() - Date.now()) / 86400000);
  if (status === "expired" || days < 0) return "expired";
  if (days <= 30) return "expiring";
  return "current";
}

function CellBadge({ state, exp }: { state: CellState | "none"; exp?: string | null }) {
  if (state === "none") return <Minus className="h-4 w-4 text-muted-foreground/40 mx-auto" />;
  const days = exp ? Math.ceil((new Date(exp).getTime() - Date.now()) / 86400000) : null;
  const config = {
    current:  { icon: CheckCircle2, cls: "bg-emerald-100 text-emerald-800 border-emerald-200", label: days !== null ? `${days}d` : "OK" },
    expiring: { icon: AlertTriangle, cls: "bg-amber-100 text-amber-800 border-amber-200",     label: `${days}d` },
    expired:  { icon: XCircle,       cls: "bg-red-100 text-red-800 border-red-200",           label: days !== null ? `${Math.abs(days!)}d ago` : "Expired" },
    missing:  { icon: Minus,         cls: "bg-slate-100 text-slate-700 border-slate-200",     label: "Missing" },
  }[state];
  const Icon = config.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-xs font-medium ${config.cls}`}>
      <Icon className="h-3 w-3" />{config.label}
    </span>
  );
}

export function EmployeeCredentialMatrix() {
  const { user } = useAuth();
  const { credentials, isLoading: credsLoading } = useEmployeeCredentials();

  const profilesQuery = useQuery({
    queryKey: ["employee-profiles-matrix", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("employee_profiles")
        .select("id, display_name, job_title, department")
        .eq("user_id", user.id)
        .order("display_name");
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });

  const matrix = useMemo(() => {
    const profiles = profilesQuery.data || [];
    return profiles.map(p => {
      const cells: Record<string, { state: CellState; exp: string | null } | null> = {};
      for (const t of REQUIRED_TRAINING_TYPES) {
        const c = credentials.find(cr => cr.employee_profile_id === p.id && cr.credential_type === t);
        cells[t] = c ? { state: cellState(c.expiration_date, c.status), exp: c.expiration_date } : null;
      }
      const stateCount = { current: 0, expiring: 0, expired: 0, missing: 0 };
      for (const t of REQUIRED_TRAINING_TYPES) {
        const cell = cells[t];
        if (!cell) stateCount.missing++;
        else stateCount[cell.state]++;
      }
      return { profile: p, cells, stateCount };
    });
  }, [profilesQuery.data, credentials]);

  const isLoading = credsLoading || profilesQuery.isLoading;

  const trainingLabels = REQUIRED_TRAINING_TYPES.map(id => ({
    id, label: CREDENTIAL_TYPES.find(t => t.id === id)?.label || id,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Employee Training Matrix</CardTitle>
        <CardDescription>
          Live status across required HCBS / DODD trainings — based on per-employee credentials
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <InlineLoadingState message="Loading training matrix..." />
        ) : matrix.length === 0 ? (
          <div className="text-center py-8 text-sm text-muted-foreground">
            No employee profiles yet. Add employees in the Employee Portal to see the matrix.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 px-2 font-medium sticky left-0 bg-background">Employee</th>
                  {trainingLabels.map(t => (
                    <th key={t.id} className="text-center py-2 px-2 font-medium text-xs">{t.label}</th>
                  ))}
                  <th className="text-center py-2 px-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {matrix.map(row => {
                  const score = row.stateCount.current + row.stateCount.expiring;
                  const total = REQUIRED_TRAINING_TYPES.length;
                  const hasIssues = row.stateCount.expired > 0 || row.stateCount.missing > 0;
                  return (
                    <tr key={row.profile.id} className="border-b hover:bg-muted/30">
                      <td className="py-2 px-2 sticky left-0 bg-background">
                        <div className="font-medium">{row.profile.display_name || "—"}</div>
                        <div className="text-xs text-muted-foreground">{row.profile.job_title || ""}</div>
                      </td>
                      {trainingLabels.map(t => (
                        <td key={t.id} className="text-center py-2 px-2">
                          <CellBadge state={row.cells[t.id]?.state || "missing"} exp={row.cells[t.id]?.exp} />
                        </td>
                      ))}
                      <td className="text-center py-2 px-2">
                        <Badge variant={hasIssues ? "destructive" : "outline"}>
                          {score}/{total}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Shield, AlertTriangle, Scan, FileWarning, Gavel } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { TabTTSGuidance } from "./TabTTSGuidance";
import { metro2ScannerTTS } from "@/data/capitalTabTTSScripts";

interface Metro2Flag {
  type: string;
  severity: "high" | "medium" | "low";
  description: string;
  principle: string;
  action: string;
}

interface Metro2RiskScannerProps {
  onNavigate?: (tab: string) => void;
}

const METRO2_CHECKS: { type: string; check: (acc: any) => boolean; severity: "high" | "medium" | "low"; description: string; principle: string; action: string }[] = [
  {
    type: "incorrect_dofd",
    check: (acc) => acc.account_status === "collection" && !acc.date_first_delinquency,
    severity: "high",
    description: "Collection account missing Date of First Delinquency",
    principle: "Metro2 §6.14 — DOFD must be reported for all derogatory accounts",
    action: "Dispute missing DOFD with bureau citing Metro2 §6.14",
  },
  {
    type: "chargeoff_open",
    check: (acc) => acc.account_status === "charge-off" && acc.remarks_codes?.includes("open"),
    severity: "high",
    description: "Charge-off reported as open account",
    principle: "Metro2 §8.1 — Charge-offs must show closed status",
    action: "Request correction of account status code",
  },
  {
    type: "balance_inconsistency",
    check: (acc) => acc.account_status === "paid" && Number(acc.balance) > 0,
    severity: "medium",
    description: "Paid account showing remaining balance",
    principle: "Metro2 §6.4 — Balance must reflect zero for paid accounts",
    action: "Dispute balance inconsistency with data furnisher",
  },
  {
    type: "duplicate_reporting",
    check: (acc) => acc.remarks_codes?.includes("transferred") && Number(acc.balance) > 0,
    severity: "high",
    description: "Transferred account still reporting balance (possible duplicate)",
    principle: "Metro2 §8.8 — Original creditor must zero balance on transfer",
    action: "Request original creditor update per Metro2 transfer protocol",
  },
  {
    type: "late_after_close",
    check: (acc) => {
      const history = acc.payment_history as any[];
      if (!Array.isArray(history)) return false;
      return history.some((h: any) => h.status === "late" && h.after_close);
    },
    severity: "high",
    description: "Late payment reported after account closure date",
    principle: "Metro2 §6.2 — No payment status changes after closure",
    action: "Dispute post-closure payment reporting",
  },
  {
    type: "missing_dispute_code",
    check: (acc) => acc.account_status === "disputed" && !acc.remarks_codes?.includes("XB"),
    severity: "medium",
    description: "Account in dispute without proper dispute remark code",
    principle: "Metro2 §10.1 — Must include compliance condition code XB",
    action: "Request addition of dispute notation per FCRA §611",
  },
  {
    type: "reaged_account",
    check: (acc) => {
      if (!acc.date_first_delinquency || !acc.date_opened) return false;
      const dofd = new Date(acc.date_first_delinquency);
      const opened = new Date(acc.date_opened);
      return dofd < opened;
    },
    severity: "high",
    description: "Date of First Delinquency predates account opening (possible re-aging)",
    principle: "Metro2 §6.14 — Re-aging violates FCRA §605(c)",
    action: "Dispute re-aged DOFD as FCRA violation",
  },
];

export function Metro2RiskScanner({ onNavigate }: Metro2RiskScannerProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [scanning, setScanning] = useState(false);
  const [creatingDispute, setCreatingDispute] = useState<string | null>(null);
  const [bulkCreating, setBulkCreating] = useState(false);

  const { data: accounts = [] } = useQuery({
    queryKey: ["credit-accounts", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("credit_accounts")
        .select("*")
        .eq("user_id", user.id);
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });

  const flags: (Metro2Flag & { accountName: string; accountId: string; bureau?: string })[] = [];

  accounts.forEach((acc: any) => {
    METRO2_CHECKS.forEach((check) => {
      if (check.check(acc)) {
        flags.push({
          accountName: acc.account_name,
          accountId: acc.id,
          bureau: acc.bureau,
          type: check.type,
          severity: check.severity,
          description: check.description,
          principle: check.principle,
          action: check.action,
        });
      }
    });
  });

  const highCount = flags.filter((f) => f.severity === "high").length;
  const medCount = flags.filter((f) => f.severity === "medium").length;
  const lowCount = flags.filter((f) => f.severity === "low").length;
  const criticalHighFlags = flags.filter((f) => f.severity === "high");

  const severityColor = (s: string) => {
    switch (s) {
      case "high": return "destructive";
      case "medium": return "secondary";
      default: return "outline";
    }
  };

  const createDisputeFromFlag = async (flag: typeof flags[0]) => {
    if (!user?.id) {
      toast.error("Please sign in to create disputes");
      return;
    }
    const bureau = flag.bureau || "equifax";
    const { error } = await supabase.from("credit_disputes").insert({
      user_id: user.id,
      bureau,
      dispute_reason: `${flag.description} — Account: ${flag.accountName}`,
      metro2_violation: flag.principle,
      explanation: `Metro2 Scanner finding: ${flag.description}\n\nRecommended Action: ${flag.action}\n\nMetro2 Principle: ${flag.principle}`,
      status: "draft",
    });
    if (error) throw error;
  };

  const handleCreateSingleDispute = async (flag: typeof flags[0], index: number) => {
    const key = `${flag.accountId}-${flag.type}-${index}`;
    setCreatingDispute(key);
    try {
      await createDisputeFromFlag(flag);
      queryClient.invalidateQueries({ queryKey: ["credit-disputes"] });
      toast.success(`Draft dispute created for ${flag.accountName}`);
      onNavigate?.("disputes");
    } catch (err: any) {
      toast.error(err.message || "Failed to create dispute");
    } finally {
      setCreatingDispute(null);
    }
  };

  const handleBulkDisputeAll = async () => {
    if (!user?.id || criticalHighFlags.length === 0) return;
    setBulkCreating(true);
    try {
      const inserts = criticalHighFlags.map((flag) => ({
        user_id: user.id,
        bureau: flag.bureau || "equifax",
        dispute_reason: `${flag.description} — Account: ${flag.accountName}`,
        metro2_violation: flag.principle,
        explanation: `Metro2 Scanner finding: ${flag.description}\n\nRecommended Action: ${flag.action}\n\nMetro2 Principle: ${flag.principle}`,
        status: "draft" as const,
      }));
      const { error } = await supabase.from("credit_disputes").insert(inserts);
      if (error) throw error;
      queryClient.invalidateQueries({ queryKey: ["credit-disputes"] });
      toast.success(`${criticalHighFlags.length} draft disputes created`);
      onNavigate?.("disputes");
    } catch (err: any) {
      toast.error(err.message || "Failed to create bulk disputes");
    } finally {
      setBulkCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <TabTTSGuidance config={metro2ScannerTTS} accentColor="red" />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 to-green-500/10">
          <CardContent className="pt-6 text-center">
            <div className="flex h-10 w-10 mx-auto items-center justify-center rounded-xl bg-emerald-500/20 mb-2">
              <Shield className="h-5 w-5 text-emerald-400" />
            </div>
            <div className="text-2xl font-bold">{accounts.length}</div>
            <div className="text-xs text-muted-foreground">Accounts Scanned</div>
          </CardContent>
        </Card>
        <Card className="border-red-500/20 bg-gradient-to-br from-red-500/10 to-rose-500/10">
          <CardContent className="pt-6 text-center">
            <div className="text-2xl font-bold text-red-400">{highCount}</div>
            <div className="text-xs text-muted-foreground">High Severity</div>
          </CardContent>
        </Card>
        <Card className="border-amber-500/20 bg-gradient-to-br from-amber-500/10 to-yellow-500/10">
          <CardContent className="pt-6 text-center">
            <div className="text-2xl font-bold text-amber-400">{medCount}</div>
            <div className="text-xs text-muted-foreground">Medium Severity</div>
          </CardContent>
        </Card>
        <Card className="border-green-500/20 bg-gradient-to-br from-green-500/10 to-emerald-500/10">
          <CardContent className="pt-6 text-center">
            <div className="text-2xl font-bold text-green-400">{lowCount}</div>
            <div className="text-xs text-muted-foreground">Low Severity</div>
          </CardContent>
        </Card>
      </div>

      {flags.length > 0 ? (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-400" />
                Flagged Issues ({flags.length})
              </CardTitle>
              {criticalHighFlags.length > 0 && (
                <Button
                  size="sm"
                  variant="destructive"
                  className="gap-1.5"
                  disabled={bulkCreating}
                  onClick={handleBulkDisputeAll}
                >
                  <Gavel className="h-3.5 w-3.5" />
                  {bulkCreating ? "Creating..." : `Dispute All High Issues (${criticalHighFlags.length})`}
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Account</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Issue</TableHead>
                  <TableHead>Metro2 Principle</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {flags.map((flag, i) => {
                  const key = `${flag.accountId}-${flag.type}-${i}`;
                  return (
                    <TableRow key={i}>
                      <TableCell className="font-medium text-xs">{flag.accountName}</TableCell>
                      <TableCell>
                        <Badge variant={severityColor(flag.severity) as any} className="text-xs capitalize">
                          {flag.severity}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs">{flag.description}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{flag.principle}</TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-xs h-7 gap-1"
                          disabled={creatingDispute === key}
                          onClick={() => handleCreateSingleDispute(flag, i)}
                        >
                          <FileWarning className="h-3 w-3" />
                          {creatingDispute === key ? "Creating..." : "Create Dispute"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <Scan className="h-12 w-12 mx-auto mb-4 opacity-30" />
            <p>No Metro2 issues detected. Import credit accounts to run analysis.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

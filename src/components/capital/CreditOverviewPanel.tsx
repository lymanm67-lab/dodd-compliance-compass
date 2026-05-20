import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CreditCard, AlertCircle, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { CreditReportImporter } from "./CreditReportImporter";
import { CreditRepairPathway } from "./CreditRepairPathway";
import { TabTTSGuidance } from "./TabTTSGuidance";
import { creditOverviewTTS } from "@/data/capitalTabTTSScripts";

const STATUS_COLORS: Record<string, string> = {
  current: "hsl(142, 71%, 45%)",
  collection: "hsl(0, 84%, 60%)",
  "charge-off": "hsl(0, 72%, 51%)",
  late: "hsl(38, 92%, 50%)",
  paid: "hsl(210, 40%, 60%)",
  closed: "hsl(215, 16%, 47%)",
  open: "hsl(173, 58%, 39%)",
};

interface CreditOverviewPanelProps {
  onNavigate?: (tab: string) => void;
}

export function CreditOverviewPanel({ onNavigate }: CreditOverviewPanelProps) {
  const { user } = useAuth();

  const { data: accounts = [], isLoading } = useQuery({
    queryKey: ["credit-accounts", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("credit_accounts")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });

  const totalBalance = accounts.reduce((sum: number, a: any) => sum + Number(a.balance || 0), 0);
  const totalMonthly = accounts.reduce((sum: number, a: any) => sum + Number(a.monthly_payment || 0), 0);
  const negativeAccounts = accounts.filter((a: any) =>
    ["collection", "charge-off", "late"].includes(a.account_status?.toLowerCase() || "")
  ).length;

  const statusCounts = accounts.reduce((acc: Record<string, number>, a: any) => {
    const status = (a.account_status || "unknown").toLowerCase();
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {});
  const pieData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

  const typeCounts = accounts.reduce((acc: Record<string, number>, a: any) => {
    const type = a.account_type || "Other";
    acc[type] = (acc[type] || 0) + Number(a.balance || 0);
    return acc;
  }, {});
  const barData = Object.entries(typeCounts).map(([name, balance]) => ({ name, balance }));

  const handleNavigate = (tab: string) => {
    if (tab === "credit") {
      document.getElementById("credit-importer")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    onNavigate?.(tab);
  };

  return (
    <div className="space-y-6">
      <TabTTSGuidance config={creditOverviewTTS} accentColor="emerald" />

      {/* Import Section */}
      <div id="credit-importer">
        <CreditReportImporter />
      </div>

      <CreditRepairPathway onNavigate={handleNavigate} />


      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 to-green-500/10">
          <CardContent className="pt-6 text-center">
            <div className="flex h-10 w-10 mx-auto items-center justify-center rounded-xl bg-emerald-500/20 mb-2">
              <CreditCard className="h-5 w-5 text-emerald-400" />
            </div>
            <div className="text-2xl font-bold">{accounts.length}</div>
            <div className="text-xs text-muted-foreground">Total Accounts</div>
          </CardContent>
        </Card>
        <Card className="border-blue-500/20 bg-gradient-to-br from-blue-500/10 to-indigo-500/10">
          <CardContent className="pt-6 text-center">
            <div className="text-2xl font-bold">${totalBalance.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground">Total Balance</div>
          </CardContent>
        </Card>
        <Card className="border-cyan-500/20 bg-gradient-to-br from-cyan-500/10 to-teal-500/10">
          <CardContent className="pt-6 text-center">
            <div className="flex h-10 w-10 mx-auto items-center justify-center rounded-xl bg-cyan-500/20 mb-2">
              <TrendingUp className="h-5 w-5 text-cyan-400" />
            </div>
            <div className="text-2xl font-bold">${totalMonthly.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground">Monthly Payments</div>
          </CardContent>
        </Card>
        <Card className={`border-${negativeAccounts > 0 ? "red" : "emerald"}-500/20 bg-gradient-to-br ${negativeAccounts > 0 ? "from-red-500/10 to-rose-500/10" : "from-emerald-500/10 to-green-500/10"}`}>
          <CardContent className="pt-6 text-center">
            <div className={`flex h-10 w-10 mx-auto items-center justify-center rounded-xl ${negativeAccounts > 0 ? "bg-red-500/20" : "bg-emerald-500/20"} mb-2`}>
              <AlertCircle className={`h-5 w-5 ${negativeAccounts > 0 ? "text-red-400" : "text-emerald-400"}`} />
            </div>
            <div className="text-2xl font-bold">{negativeAccounts}</div>
            <div className="text-xs text-muted-foreground">Negative Accounts</div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      {accounts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle className="text-sm">Account Status Distribution</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name} (${value})`}>
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={STATUS_COLORS[entry.name] || `hsl(${i * 60}, 60%, 50%)`} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm">Balance by Account Type</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip />
                  <Bar dataKey="balance" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Accounts Table */}
      {accounts.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-sm">Account Details</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Account</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Balance</TableHead>
                  <TableHead>Monthly Payment</TableHead>
                  <TableHead>Bureau</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {accounts.map((acc: any) => (
                  <TableRow key={acc.id}>
                    <TableCell className="font-medium text-sm">{acc.account_name}</TableCell>
                    <TableCell className="text-xs">{acc.account_type || "—"}</TableCell>
                    <TableCell>
                      <Badge variant={acc.account_status === "current" ? "default" : "destructive"} className="text-xs">
                        {acc.account_status || "Unknown"}
                      </Badge>
                    </TableCell>
                    <TableCell>${Number(acc.balance || 0).toLocaleString()}</TableCell>
                    <TableCell>${Number(acc.monthly_payment || 0).toLocaleString()}</TableCell>
                    <TableCell className="text-xs">{acc.bureau || "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {accounts.length === 0 && !isLoading && (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <CreditCard className="h-12 w-12 mx-auto mb-4 opacity-30" />
            <p>No credit accounts imported yet. Upload a credit report or add accounts manually above.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

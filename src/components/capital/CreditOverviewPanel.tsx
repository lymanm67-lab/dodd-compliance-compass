import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Upload, CreditCard, AlertCircle, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

const STATUS_COLORS: Record<string, string> = {
  current: "hsl(142, 71%, 45%)",
  collection: "hsl(0, 84%, 60%)",
  "charge-off": "hsl(0, 72%, 51%)",
  late: "hsl(38, 92%, 50%)",
  paid: "hsl(210, 40%, 60%)",
  closed: "hsl(215, 16%, 47%)",
  open: "hsl(173, 58%, 39%)",
};

export function CreditOverviewPanel() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedBureau, setSelectedBureau] = useState<string>("equifax");
  const [uploading, setUploading] = useState(false);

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

  const { data: reports = [] } = useQuery({
    queryKey: ["credit-reports", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("credit_reports")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user?.id) return;

    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!["pdf", "csv", "json"].includes(ext || "")) {
      toast.error("Supported formats: PDF, CSV, JSON");
      return;
    }

    setUploading(true);
    try {
      const path = `credit-reports/${user.id}/${Date.now()}_${file.name}`;
      const { error: storageError } = await supabase.storage
        .from("documents")
        .upload(path, file);
      if (storageError) throw storageError;

      const { data: reportData, error: insertError } = await supabase
        .from("credit_reports")
        .insert({
          user_id: user.id,
          bureau: selectedBureau,
          file_name: file.name,
          file_path: path,
          status: "uploaded",
        })
        .select("id")
        .single();
      if (insertError) throw insertError;

      toast.success("Credit report uploaded! Starting AI parsing...");
      queryClient.invalidateQueries({ queryKey: ["credit-reports"] });

      // Read file content for AI parsing (CSV/JSON only for now)
      if (ext === "csv" || ext === "json") {
        const fileContent = await file.text();
        const { data: parseResult, error: parseError } = await supabase.functions.invoke("parse-credit-report", {
          body: { report_id: reportData?.id, file_content: fileContent, file_type: ext, bureau: selectedBureau },
        });
        if (parseError) {
          toast.error("AI parsing failed — you can still manually review the report");
        } else {
          toast.success(`AI parsed ${parseResult?.accounts_parsed || 0} accounts from your report`);
          queryClient.invalidateQueries({ queryKey: ["credit-accounts"] });
        }
      } else {
        toast.info("PDF parsing requires manual review. Upload CSV or JSON for automatic AI parsing.");
      }
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const totalBalance = accounts.reduce((sum: number, a: any) => sum + Number(a.balance || 0), 0);
  const totalMonthly = accounts.reduce((sum: number, a: any) => sum + Number(a.monthly_payment || 0), 0);
  const negativeAccounts = accounts.filter((a: any) =>
    ["collection", "charge-off", "late"].includes(a.account_status?.toLowerCase() || "")
  ).length;

  // Charts data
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

  return (
    <div className="space-y-6">
      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Upload className="h-5 w-5 text-emerald-400" />
            Import Credit Report
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Bureau</Label>
              <Select value={selectedBureau} onValueChange={setSelectedBureau}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="equifax">Equifax</SelectItem>
                  <SelectItem value="experian">Experian</SelectItem>
                  <SelectItem value="transunion">TransUnion</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Report File (PDF, CSV, JSON)</Label>
              <Input type="file" accept=".pdf,.csv,.json" onChange={handleFileUpload} disabled={uploading} />
            </div>
          </div>
          {reports.length > 0 && (
            <div className="text-xs text-muted-foreground">{reports.length} report(s) uploaded</div>
          )}
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6 text-center">
            <CreditCard className="h-8 w-8 mx-auto text-emerald-400 mb-2" />
            <div className="text-2xl font-bold">{accounts.length}</div>
            <div className="text-xs text-muted-foreground">Total Accounts</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-2xl font-bold">${totalBalance.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground">Total Balance</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <TrendingUp className="h-8 w-8 mx-auto text-cyan-400 mb-2" />
            <div className="text-2xl font-bold">${totalMonthly.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground">Monthly Payments</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <AlertCircle className={`h-8 w-8 mx-auto mb-2 ${negativeAccounts > 0 ? "text-red-400" : "text-green-400"}`} />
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
            <p>No credit accounts imported yet. Upload a credit report to get started.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

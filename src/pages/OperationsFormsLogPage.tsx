import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ArrowLeft, Search, FileText, Mail, FileSignature, ArrowUpDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { InlineLoadingState } from "@/components/AuthLoadingState";
import { FORM_CATEGORIES } from "@/config/operationsFormsRegistry";

type Period = "today" | "week" | "month" | "quarter" | "year" | "all";

interface SubmissionRow {
  id: string;
  form_key: string;
  form_title: string;
  category: string;
  citation: string | null;
  submitted_by_name: string;
  supervisor_email: string | null;
  individual_served: string | null;
  payload: Record<string, any>;
  signature_data_url: string | null;
  email_status: string | null;
  submitted_at: string;
}

function startOfPeriod(p: Period): Date | null {
  const now = new Date();
  const d = new Date(now);
  switch (p) {
    case "today":
      d.setHours(0, 0, 0, 0);
      return d;
    case "week": {
      const day = d.getDay();
      d.setDate(d.getDate() - day);
      d.setHours(0, 0, 0, 0);
      return d;
    }
    case "month":
      return new Date(now.getFullYear(), now.getMonth(), 1);
    case "quarter": {
      const q = Math.floor(now.getMonth() / 3);
      return new Date(now.getFullYear(), q * 3, 1);
    }
    case "year":
      return new Date(now.getFullYear(), 0, 1);
    case "all":
    default:
      return null;
  }
}

export default function OperationsFormsLogPage() {
  const { user } = useAuth();
  const [rows, setRows] = useState<SubmissionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<Period>("week");
  const [category, setCategory] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [sortAsc, setSortAsc] = useState(false);
  const [viewing, setViewing] = useState<SubmissionRow | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);

      // Detect admin role for visibility banner (RLS still enforces actual scope)
      let admin = false;
      if (user) {
        const { data: roleData } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", user.id)
          .eq("role", "admin")
          .maybeSingle();
        admin = !!roleData;
      }
      if (mounted) setIsAdmin(admin);

      const { data, error } = await supabase
        .from("form_submissions")
        .select("*")
        .order("submitted_at", { ascending: false })
        .limit(500);
      if (!mounted) return;
      if (error) {
        console.error("Failed to load submissions:", error);
        setRows([]);
      } else {
        setRows((data as SubmissionRow[]) || []);
      }
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [user]);

  const filtered = useMemo(() => {
    const start = startOfPeriod(period);
    const q = search.trim().toLowerCase();
    return rows
      .filter((r) => (start ? new Date(r.submitted_at) >= start : true))
      .filter((r) => (category === "all" ? true : r.category === category))
      .filter((r) => {
        if (!q) return true;
        return (
          r.form_title.toLowerCase().includes(q) ||
          r.submitted_by_name?.toLowerCase().includes(q) ||
          (r.individual_served || "").toLowerCase().includes(q) ||
          (r.supervisor_email || "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const av = new Date(a.submitted_at).getTime();
        const bv = new Date(b.submitted_at).getTime();
        return sortAsc ? av - bv : bv - av;
      });
  }, [rows, period, category, search, sortAsc]);

  const stats = useMemo(() => {
    const total = filtered.length;
    const emailed = filtered.filter((r) => r.email_status && r.email_status !== "skipped").length;
    const signed = filtered.filter((r) => !!r.signature_data_url).length;
    return { total, emailed, signed };
  }, [filtered]);

  return (
    <div className="min-h-screen bg-background">
      <main className="container px-4 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2 mb-4">
          <Button asChild variant="ghost" size="sm">
            <Link to="/operations/forms">
              <ArrowLeft className="h-4 w-4 mr-1" /> Forms Hub
            </Link>
          </Button>
        </div>

        <section className="mb-6">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <Badge variant="outline" className="gap-1">
              <FileText className="h-3 w-3" /> Audit Log
            </Badge>
            <Badge
              variant="outline"
              className={
                isAdmin
                  ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                  : "bg-blue-50 text-blue-700 border-blue-300"
              }
            >
              {isAdmin ? "Admin view — all staff submissions" : "Your submissions only"}
            </Badge>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-foreground">
            Forms Submission Log
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-2 max-w-3xl">
            Every electronic submission, immutable and timestamped.{" "}
            {isAdmin
              ? "You're viewing all staff submissions across your agency."
              : "Staff see their own; QA Lead and Admin roles see all."}
          </p>
        </section>

        <div className="grid grid-cols-3 gap-3 mb-4">
          <Card><CardContent className="p-3"><p className="text-[11px] text-muted-foreground">Submissions</p><p className="text-2xl font-bold">{stats.total}</p></CardContent></Card>
          <Card><CardContent className="p-3"><p className="text-[11px] text-muted-foreground">Supervisor emails</p><p className="text-2xl font-bold">{stats.emailed}</p></CardContent></Card>
          <Card><CardContent className="p-3"><p className="text-[11px] text-muted-foreground">E-signed</p><p className="text-2xl font-bold">{stats.signed}</p></CardContent></Card>
        </div>

        <Card className="mb-4">
          <CardContent className="p-3 space-y-3">
            <Tabs value={period} onValueChange={(v) => setPeriod(v as Period)}>
              <div className="overflow-x-auto">
                <TabsList className="grid grid-cols-6 min-w-[480px]">
                  <TabsTrigger value="today">Today</TabsTrigger>
                  <TabsTrigger value="week">Week</TabsTrigger>
                  <TabsTrigger value="month">Month</TabsTrigger>
                  <TabsTrigger value="quarter">Quarter</TabsTrigger>
                  <TabsTrigger value="year">Year</TabsTrigger>
                  <TabsTrigger value="all">All</TabsTrigger>
                </TabsList>
              </div>
            </Tabs>

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search form, staff, individual served, or supervisor"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8"
                />
              </div>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="sm:w-[260px]">
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  {FORM_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-6"><InlineLoadingState message="Loading submissions" /></div>
            ) : filtered.length === 0 ? (
              <div className="p-8 text-center">
                <FileText className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No submissions match your filters</p>
                <Button asChild variant="outline" size="sm" className="mt-3">
                  <Link to="/operations/forms">Submit your first form</Link>
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>
                        <button
                          onClick={() => setSortAsc((s) => !s)}
                          className="inline-flex items-center gap-1 hover:text-foreground"
                        >
                          Submitted <ArrowUpDown className="h-3 w-3" />
                        </button>
                      </TableHead>
                      <TableHead>Form</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Staff</TableHead>
                      <TableHead>Individual</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((r) => (
                      <motion.tr
                        key={r.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="border-b hover:bg-muted/30"
                      >
                        <TableCell className="text-xs whitespace-nowrap">
                          {new Date(r.submitted_at).toLocaleString()}
                        </TableCell>
                        <TableCell className="text-sm font-medium">
                          <div className="flex items-center gap-1">
                            {r.form_title}
                            {r.signature_data_url && (
                              <FileSignature className="h-3 w-3 text-emerald-600" />
                            )}
                          </div>
                          {r.citation && (
                            <p className="text-[10px] text-muted-foreground">{r.citation}</p>
                          )}
                        </TableCell>
                        <TableCell><Badge variant="outline" className="text-[10px]">{r.category}</Badge></TableCell>
                        <TableCell className="text-xs">{r.submitted_by_name}</TableCell>
                        <TableCell className="text-xs">{r.individual_served || "—"}</TableCell>
                        <TableCell className="text-xs">
                          {r.supervisor_email ? (
                            <Badge variant="secondary" className="gap-1 text-[10px]">
                              <Mail className="h-2.5 w-2.5" /> Sent
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Button size="sm" variant="ghost" onClick={() => setViewing(r)}>
                            View
                          </Button>
                        </TableCell>
                      </motion.tr>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      <Dialog open={!!viewing} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline" className="text-[10px]">{viewing?.category}</Badge>
              {viewing?.citation && (
                <Badge variant="outline" className="text-[10px] bg-primary/5">📜 {viewing.citation}</Badge>
              )}
            </div>
            <DialogTitle>{viewing?.form_title}</DialogTitle>
            <p className="text-xs text-muted-foreground">
              By {viewing?.submitted_by_name} ·{" "}
              {viewing && new Date(viewing.submitted_at).toLocaleString()}
            </p>
          </DialogHeader>
          {viewing && (
            <div className="space-y-2">
              {Object.entries(viewing.payload || {}).map(([k, v]) => (
                <div key={k} className="border-b py-1.5">
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{k.replace(/_/g, " ")}</p>
                  <p className="text-sm">{typeof v === "boolean" ? (v ? "Yes" : "No") : String(v ?? "—")}</p>
                </div>
              ))}
              {viewing.signature_data_url && (
                <div className="border-t pt-3 mt-3">
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground mb-1">Signature</p>
                  <img src={viewing.signature_data_url} alt="Signature" className="border rounded max-h-32" />
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

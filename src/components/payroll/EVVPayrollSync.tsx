import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  AlertTriangle,
  RefreshCw,
  Send,
  FileText,
  Zap,
  Filter,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { format, subDays } from "date-fns";
import { useDemo } from "@/contexts/DemoContext";

interface TimesheetEntry {
  id: string;
  staffName: string;
  clientName: string;
  date: string;
  clockIn: string;
  clockOut: string;
  totalHours: number;
  serviceCode: string;
  status: "pending" | "approved" | "synced" | "error" | "flagged";
  gpsVerified: boolean;
  signatureCaptured: boolean;
}

const DEMO_TIMESHEETS: TimesheetEntry[] = [
  { id: "ts-1", staffName: "Maria Johnson", clientName: "James W.", date: format(new Date(), "yyyy-MM-dd"), clockIn: "07:02", clockOut: "15:01", totalHours: 7.98, serviceCode: "T2021", status: "approved", gpsVerified: true, signatureCaptured: true },
  { id: "ts-2", staffName: "David Chen", clientName: "Sarah M.", date: format(new Date(), "yyyy-MM-dd"), clockIn: "15:05", clockOut: "23:00", totalHours: 7.92, serviceCode: "T2021", status: "approved", gpsVerified: true, signatureCaptured: true },
  { id: "ts-3", staffName: "Lisa Brown", clientName: "Tom K.", date: format(subDays(new Date(), 1), "yyyy-MM-dd"), clockIn: "09:00", clockOut: "17:02", totalHours: 8.03, serviceCode: "H2015", status: "pending", gpsVerified: true, signatureCaptured: false },
  { id: "ts-4", staffName: "Robert Taylor", clientName: "Emily R.", date: format(subDays(new Date(), 1), "yyyy-MM-dd"), clockIn: "07:00", clockOut: "15:00", totalHours: 8.0, serviceCode: "T2021", status: "flagged", gpsVerified: false, signatureCaptured: true },
  { id: "ts-5", staffName: "Angela White", clientName: "Michael S.", date: format(subDays(new Date(), 2), "yyyy-MM-dd"), clockIn: "08:00", clockOut: "16:00", totalHours: 8.0, serviceCode: "H2015", status: "synced", gpsVerified: true, signatureCaptured: true },
  { id: "ts-6", staffName: "Maria Johnson", clientName: "James W.", date: format(subDays(new Date(), 2), "yyyy-MM-dd"), clockIn: "07:00", clockOut: "15:00", totalHours: 8.0, serviceCode: "T2021", status: "synced", gpsVerified: true, signatureCaptured: true },
];

const statusConfig: Record<string, { color: string; icon: React.ReactNode }> = {
  pending: { color: "bg-amber-500/10 text-amber-700 dark:text-amber-400", icon: <Clock className="h-3 w-3" /> },
  approved: { color: "bg-blue-500/10 text-blue-700 dark:text-blue-400", icon: <CheckCircle2 className="h-3 w-3" /> },
  synced: { color: "bg-green-500/10 text-green-700 dark:text-green-400", icon: <CheckCircle2 className="h-3 w-3" /> },
  error: { color: "bg-destructive/10 text-destructive", icon: <AlertTriangle className="h-3 w-3" /> },
  flagged: { color: "bg-orange-500/10 text-orange-700 dark:text-orange-400", icon: <AlertTriangle className="h-3 w-3" /> },
};

export default function EVVPayrollSync() {
  const { user } = useAuth();
  const { isDemoMode } = useDemo();
  const [timesheets, setTimesheets] = useState<TimesheetEntry[]>(DEMO_TIMESHEETS);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [payPeriod, setPayPeriod] = useState("current");

  const filtered = timesheets.filter(t => filterStatus === "all" || t.status === filterStatus);
  const approvedCount = timesheets.filter(t => t.status === "approved").length;
  const syncedCount = timesheets.filter(t => t.status === "synced").length;
  const flaggedCount = timesheets.filter(t => t.status === "flagged").length;
  const totalHours = timesheets.reduce((sum, t) => sum + t.totalHours, 0);

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelectedIds(next);
  };

  const selectAllApproved = () => {
    const approvedIds = timesheets.filter(t => t.status === "approved").map(t => t.id);
    setSelectedIds(new Set(approvedIds));
  };

  const handleBulkApprove = () => {
    setTimesheets(prev => prev.map(t =>
      selectedIds.has(t.id) && t.status === "pending"
        ? { ...t, status: "approved" }
        : t
    ));
    setSelectedIds(new Set());
    toast.success("Selected timesheets approved");
  };

  const handleSyncToPayroll = async () => {
    const toSync = timesheets.filter(t => selectedIds.has(t.id) && t.status === "approved");
    if (toSync.length === 0) {
      toast.error("Select approved timesheets to sync");
      return;
    }

    setIsSyncing(true);
    setSyncProgress(0);

    for (let i = 0; i < toSync.length; i++) {
      await new Promise(r => setTimeout(r, 500));
      setTimesheets(prev => prev.map(t =>
        t.id === toSync[i].id ? { ...t, status: "synced" } : t
      ));
      setSyncProgress(((i + 1) / toSync.length) * 100);
    }

    setIsSyncing(false);
    setSelectedIds(new Set());
    toast.success(`${toSync.length} timesheets synced to payroll`);
  };

  return (
    <div className="space-y-6">
      {/* Pipeline Summary */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Card>
          <CardContent className="pt-4 pb-3 text-center">
            <p className="text-2xl font-bold">{timesheets.length}</p>
            <p className="text-xs text-muted-foreground">Total Entries</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3 text-center">
            <p className="text-2xl font-bold text-amber-600">{timesheets.filter(t => t.status === "pending").length}</p>
            <p className="text-xs text-muted-foreground">Pending Review</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3 text-center">
            <p className="text-2xl font-bold text-blue-600">{approvedCount}</p>
            <p className="text-xs text-muted-foreground">Ready to Sync</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3 text-center">
            <p className="text-2xl font-bold text-green-600">{syncedCount}</p>
            <p className="text-xs text-muted-foreground">Synced</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3 text-center">
            <p className="text-2xl font-bold">{totalHours.toFixed(1)}h</p>
            <p className="text-xs text-muted-foreground">Total Hours</p>
          </CardContent>
        </Card>
      </div>

      {/* Sync Progress */}
      {isSyncing && (
        <Card className="border-primary/30">
          <CardContent className="pt-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <RefreshCw className="h-4 w-4 animate-spin text-primary" />
              Syncing timesheets to payroll provider...
            </div>
            <Progress value={syncProgress} />
          </CardContent>
        </Card>
      )}

      {/* Visual Pipeline */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">EVV → Payroll Pipeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between text-xs">
            {["EVV Clock-In", "GPS Verify", "Supervisor Approve", "Payroll Sync", "Payment"].map((step, i) => (
              <div key={step} className="flex items-center gap-1">
                <div className={`flex items-center gap-1 px-3 py-1.5 rounded-full font-medium ${
                  i < 3 ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                }`}>
                  {i < 2 ? <CheckCircle2 className="h-3 w-3" /> : <Zap className="h-3 w-3" />}
                  {step}
                </div>
                {i < 4 && <ArrowRight className="h-3 w-3 text-muted-foreground mx-1" />}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Actions + Filters */}
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <div className="flex gap-2">
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[140px]">
              <Filter className="h-3 w-3 mr-1" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="synced">Synced</SelectItem>
              <SelectItem value="flagged">Flagged</SelectItem>
            </SelectContent>
          </Select>
          {flaggedCount > 0 && (
            <Badge variant="outline" className="text-orange-600 border-orange-300">
              <AlertTriangle className="h-3 w-3 mr-1" />{flaggedCount} flagged
            </Badge>
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={selectAllApproved} disabled={approvedCount === 0}>
            Select Approved ({approvedCount})
          </Button>
          <Button variant="outline" size="sm" onClick={handleBulkApprove} disabled={selectedIds.size === 0}>
            <CheckCircle2 className="h-3 w-3 mr-1" />Approve
          </Button>
          <Button size="sm" onClick={handleSyncToPayroll} disabled={isSyncing || selectedIds.size === 0}>
            <Send className="h-3 w-3 mr-1" />Sync to Payroll
          </Button>
        </div>
      </div>

      {/* Timesheet Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10"></TableHead>
                <TableHead>Staff</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>In/Out</TableHead>
                <TableHead>Hours</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>GPS</TableHead>
                <TableHead>Sig</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(entry => {
                const cfg = statusConfig[entry.status];
                return (
                  <TableRow key={entry.id} className={entry.status === "flagged" ? "bg-orange-50/50 dark:bg-orange-900/5" : ""}>
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.has(entry.id)}
                        onCheckedChange={() => toggleSelect(entry.id)}
                        disabled={entry.status === "synced"}
                      />
                    </TableCell>
                    <TableCell className="font-medium text-sm">{entry.staffName}</TableCell>
                    <TableCell className="text-sm">{entry.clientName}</TableCell>
                    <TableCell className="text-sm">{entry.date}</TableCell>
                    <TableCell className="text-sm">{entry.clockIn}–{entry.clockOut}</TableCell>
                    <TableCell className="text-sm font-medium">{entry.totalHours.toFixed(2)}</TableCell>
                    <TableCell><Badge variant="outline" className="text-[10px]">{entry.serviceCode}</Badge></TableCell>
                    <TableCell>{entry.gpsVerified ? <CheckCircle2 className="h-4 w-4 text-green-500" /> : <AlertTriangle className="h-4 w-4 text-orange-500" />}</TableCell>
                    <TableCell>{entry.signatureCaptured ? <CheckCircle2 className="h-4 w-4 text-green-500" /> : <Clock className="h-4 w-4 text-muted-foreground" />}</TableCell>
                    <TableCell>
                      <Badge className={`${cfg.color} text-[10px] gap-1`}>
                        {cfg.icon}{entry.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

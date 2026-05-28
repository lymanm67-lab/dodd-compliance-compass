import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarDays, Clock, CheckCircle, XCircle, Plus, TrendingUp, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { LiveDemoToggle, useLiveMode } from "@/components/LiveDemoToggle";

interface PTORequest {
  id: string;
  employee: string;
  type: "vacation" | "sick" | "personal" | "bereavement";
  startDate: string;
  endDate: string;
  hours: number;
  status: "pending" | "approved" | "denied";
  reason: string;
}

interface PTOBalance {
  employee: string;
  vacation: { accrued: number; used: number; available: number };
  sick: { accrued: number; used: number; available: number };
  personal: { accrued: number; used: number; available: number };
}

const sampleRequests: PTORequest[] = [
  { id: "1", employee: "Maria Gonzalez", type: "vacation", startDate: "2026-04-21", endDate: "2026-04-25", hours: 40, status: "pending", reason: "Family vacation" },
  { id: "2", employee: "James Williams", type: "sick", startDate: "2026-04-10", endDate: "2026-04-10", hours: 8, status: "approved", reason: "Doctor appointment" },
  { id: "3", employee: "Aisha Patel", type: "personal", startDate: "2026-04-15", endDate: "2026-04-15", hours: 8, status: "approved", reason: "Personal errand" },
  { id: "4", employee: "David Chen", type: "vacation", startDate: "2026-05-01", endDate: "2026-05-05", hours: 40, status: "pending", reason: "Spring break" },
];

const sampleBalances: PTOBalance[] = [
  { employee: "Maria Gonzalez", vacation: { accrued: 80, used: 16, available: 64 }, sick: { accrued: 40, used: 8, available: 32 }, personal: { accrued: 24, used: 0, available: 24 } },
  { employee: "James Williams", vacation: { accrued: 60, used: 24, available: 36 }, sick: { accrued: 40, used: 16, available: 24 }, personal: { accrued: 24, used: 8, available: 16 } },
  { employee: "Aisha Patel", vacation: { accrued: 120, used: 40, available: 80 }, sick: { accrued: 40, used: 0, available: 40 }, personal: { accrued: 24, used: 8, available: 16 } },
];

const statusColors: Record<string, string> = {
  pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  approved: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  denied: "bg-red-500/10 text-red-400 border-red-500/20",
};

const typeColors: Record<string, string> = {
  vacation: "bg-sky-500/10 text-sky-400 border-sky-500/20",
  sick: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  personal: "bg-violet-500/10 text-violet-400 border-violet-500/20",
  bereavement: "bg-slate-500/10 text-slate-400 border-slate-500/20",
};

export default function PTOManagementPage() {
  const { liveMode, setLiveMode } = useLiveMode("livedemo:pto-management");
  const [showRequestDialog, setShowRequestDialog] = useState(false);
  const requests = liveMode ? [] : sampleRequests;
  const balances = liveMode ? [] : sampleBalances;
  const pendingCount = requests.filter(r => r.status === "pending").length;

  return (
    <AppLayout>
      {!liveMode && <DemoDataBadge className="mb-4" />}
      <div className="container mx-auto p-4 md:p-6 space-y-6 max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground flex items-center gap-2">
              <CalendarDays className="h-7 w-7 text-sky-400" />
              PTO & Leave Management
            </h1>
            <p className="text-muted-foreground mt-1">Accrual policies, approval workflows & balance tracking</p>
          </div>
          <div className="flex items-center gap-3">
            <LiveDemoToggle storageKey="livedemo:pto-management" value={liveMode} onChange={setLiveMode} />
          <Dialog open={showRequestDialog} onOpenChange={setShowRequestDialog}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" />Request Time Off</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Request Time Off</DialogTitle>
                <DialogDescription>Submit a PTO request for approval</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div><Label>Leave Type</Label>
                  <Select><SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="vacation">Vacation</SelectItem>
                      <SelectItem value="sick">Sick Leave</SelectItem>
                      <SelectItem value="personal">Personal Day</SelectItem>
                      <SelectItem value="bereavement">Bereavement</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Start Date</Label><Input type="date" /></div>
                  <div><Label>End Date</Label><Input type="date" /></div>
                </div>
                <div><Label>Reason</Label><Input placeholder="Brief reason for time off" /></div>
                <Button onClick={() => { setShowRequestDialog(false); toast.success("PTO request submitted"); }}>Submit Request</Button>
              </div>
            </DialogContent>
          </Dialog>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Pending Requests", value: pendingCount, icon: Clock, color: "text-amber-400" },
            { label: "Approved (Month)", value: 2, icon: CheckCircle, color: "text-emerald-400" },
            { label: "Avg Balance (hrs)", value: 60, icon: TrendingUp, color: "text-sky-400" },
            { label: "Low Balance Alerts", value: 1, icon: AlertTriangle, color: "text-rose-400" },
          ].map(s => (
            <Card key={s.label} className="bg-card border-border">
              <CardContent className="p-4 flex items-center gap-3">
                <s.icon className={`h-8 w-8 ${s.color}`} />
                <div>
                  <p className="text-sm text-foreground">{s.label}</p>
                  <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="requests">
          <TabsList>
            <TabsTrigger value="requests">Requests {pendingCount > 0 && <Badge variant="secondary" className="ml-1">{pendingCount}</Badge>}</TabsTrigger>
            <TabsTrigger value="balances">Balances</TabsTrigger>
            <TabsTrigger value="policies">Accrual Policies</TabsTrigger>
          </TabsList>

          <TabsContent value="requests" className="mt-4">
            <Card className="bg-card border-border">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Dates</TableHead>
                      <TableHead>Hours</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {requests.map(req => (
                      <TableRow key={req.id}>
                        <TableCell className="font-medium text-foreground">{req.employee}</TableCell>
                        <TableCell><Badge variant="outline" className={typeColors[req.type]}>{req.type}</Badge></TableCell>
                        <TableCell className="text-muted-foreground">{req.startDate} → {req.endDate}</TableCell>
                        <TableCell className="text-muted-foreground">{req.hours}h</TableCell>
                        <TableCell><Badge variant="outline" className={statusColors[req.status]}>{req.status}</Badge></TableCell>
                        <TableCell className="text-right">
                          {req.status === "pending" && (
                            <div className="flex gap-1 justify-end">
                              <Button size="sm" variant="ghost" onClick={() => toast.success("Request approved")}><CheckCircle className="h-4 w-4 text-emerald-400" /></Button>
                              <Button size="sm" variant="ghost" onClick={() => toast.error("Request denied")}><XCircle className="h-4 w-4 text-red-400" /></Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="balances" className="mt-4">
            <Card className="bg-card border-border">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Vacation (hrs)</TableHead>
                      <TableHead>Sick (hrs)</TableHead>
                      <TableHead>Personal (hrs)</TableHead>
                      <TableHead>Total Available</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {balances.map(bal => (
                      <TableRow key={bal.employee}>
                        <TableCell className="font-medium text-foreground">{bal.employee}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <span className="text-emerald-400 font-medium">{bal.vacation.available}</span>
                            <span className="text-muted-foreground"> / {bal.vacation.accrued}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <span className="text-emerald-400 font-medium">{bal.sick.available}</span>
                            <span className="text-muted-foreground"> / {bal.sick.accrued}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <span className="text-emerald-400 font-medium">{bal.personal.available}</span>
                            <span className="text-muted-foreground"> / {bal.personal.accrued}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="font-bold text-primary">{bal.vacation.available + bal.sick.available + bal.personal.available}h</span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="policies" className="mt-4">
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { type: "Vacation", accrual: "6.67 hrs/month", max: "160 hrs/year", carryover: "40 hrs max", color: "text-sky-400" },
                { type: "Sick Leave", accrual: "3.33 hrs/month", max: "40 hrs/year", carryover: "Unlimited", color: "text-rose-400" },
                { type: "Personal Days", accrual: "2 hrs/month", max: "24 hrs/year", carryover: "None", color: "text-violet-400" },
              ].map(policy => (
                <Card key={policy.type} className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className={`text-lg ${policy.color}`}>{policy.type}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">Accrual Rate</span><span className="text-foreground">{policy.accrual}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">Annual Max</span><span className="text-foreground">{policy.max}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">Carryover</span><span className="text-foreground">{policy.carryover}</span></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}

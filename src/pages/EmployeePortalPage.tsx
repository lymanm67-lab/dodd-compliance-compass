import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import {
  User, FileText, CalendarDays, Heart, Clock, Download,
  Send, CheckCircle, XCircle, Eye, DollarSign, Shield
} from "lucide-react";
import { DemoDataBadge } from "@/components/DemoDataBadge";

const PAY_STUBS = [
  { id: "1", period: "Apr 1–15, 2026", grossPay: 1591, netPay: 1041, payDate: "Apr 18, 2026", status: "paid" },
  { id: "2", period: "Mar 16–31, 2026", grossPay: 1480, netPay: 968.88, payDate: "Apr 4, 2026", status: "paid" },
  { id: "3", period: "Mar 1–15, 2026", grossPay: 1554, netPay: 1017, payDate: "Mar 21, 2026", status: "paid" },
  { id: "4", period: "Feb 16–28, 2026", grossPay: 1480, netPay: 968.88, payDate: "Mar 7, 2026", status: "paid" },
];

const PTO_REQUESTS = [
  { id: "1", type: "Vacation", startDate: "May 5, 2026", endDate: "May 9, 2026", hours: 40, status: "approved", approver: "Sarah Thompson" },
  { id: "2", type: "Sick", startDate: "Apr 2, 2026", endDate: "Apr 2, 2026", hours: 8, status: "approved", approver: "Sarah Thompson" },
  { id: "3", type: "Personal", startDate: "Jun 20, 2026", endDate: "Jun 20, 2026", hours: 8, status: "pending", approver: null },
];

const BENEFITS = [
  { name: "Medical — Blue Cross PPO", enrolled: true, monthlyCost: 125, coverage: "Employee Only", effective: "Jan 1, 2026" },
  { name: "Dental — Delta Dental", enrolled: true, monthlyCost: 28, coverage: "Employee Only", effective: "Jan 1, 2026" },
  { name: "Vision — VSP", enrolled: false, monthlyCost: 12, coverage: "—", effective: "—" },
  { name: "401(k) Retirement", enrolled: true, monthlyCost: 0, coverage: "3% match", effective: "Jan 1, 2026" },
  { name: "Life Insurance — $50,000", enrolled: true, monthlyCost: 8, coverage: "Basic", effective: "Jan 1, 2026" },
];

const fmt = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;

export default function EmployeePortalPage() {
  const [activeTab, setActiveTab] = useState("paystubs");

  return (
    <div className="container mx-auto py-6 px-4 space-y-6 max-w-6xl">
      <DemoDataBadge className="mb-4" />
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
          <User className="h-7 w-7 text-sky-400" /> Employee Self-Service
        </h1>
        <p className="text-muted-foreground mt-1">View pay stubs, request time off, manage benefits & personal info</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "YTD Earnings", value: "$14,328", icon: DollarSign, color: "text-emerald-400" },
          { label: "PTO Balance", value: "72 hrs", icon: CalendarDays, color: "text-sky-400" },
          { label: "Next Pay Date", value: "Apr 30", icon: Clock, color: "text-amber-400" },
          { label: "Benefits Cost", value: "$161/mo", icon: Heart, color: "text-rose-400" },
        ].map(c => (
          <Card key={c.label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-sm text-foreground mb-1">
                <c.icon className={`h-4 w-4 ${c.color}`} /> {c.label}
              </div>
              <div className="text-xl font-bold">{c.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="paystubs">Pay Stubs</TabsTrigger>
          <TabsTrigger value="pto">Time Off</TabsTrigger>
          <TabsTrigger value="benefits">Benefits</TabsTrigger>
          <TabsTrigger value="profile">Personal Info</TabsTrigger>
        </TabsList>

        {/* PAY STUBS */}
        <TabsContent value="paystubs" className="space-y-4">
          {PAY_STUBS.map(stub => (
            <Card key={stub.id}>
              <CardContent className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <p className="font-medium">{stub.period}</p>
                  <p className="text-sm text-foreground">Paid: {stub.payDate}</p>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Gross</p>
                    <p className="font-medium">{fmt(stub.grossPay)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Net</p>
                    <p className="font-semibold text-emerald-400">{fmt(stub.netPay)}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="gap-1"><Eye className="h-3 w-3" /> View</Button>
                    <Button variant="outline" size="sm" className="gap-1"><Download className="h-3 w-3" /> PDF</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Tax Documents</p>
                  <p className="text-sm text-foreground">W-2 (2025), W-4 on file</p>
                </div>
                <div className="ml-auto flex gap-2">
                  <Button variant="outline" size="sm">Download W-2</Button>
                  <Button variant="outline" size="sm">Update W-4</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* PTO */}
        <TabsContent value="pto" className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "Vacation", available: 48, used: 16, total: 80 },
              { label: "Sick", available: 16, used: 8, total: 24 },
              { label: "Personal", available: 8, used: 0, total: 16 },
            ].map(b => (
              <Card key={b.label}>
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-foreground">{b.label}</p>
                  <p className="text-2xl font-bold text-sky-400">{b.available} hrs</p>
                  <p className="text-xs text-muted-foreground">{b.used} used of {b.total}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Request Time Off</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select defaultValue="vacation">
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="vacation">Vacation</SelectItem>
                      <SelectItem value="sick">Sick</SelectItem>
                      <SelectItem value="personal">Personal</SelectItem>
                      <SelectItem value="bereavement">Bereavement</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label>Start Date</Label><Input type="date" /></div>
                <div className="space-y-2"><Label>End Date</Label><Input type="date" /></div>
                <div className="space-y-2"><Label>Hours</Label><Input type="number" defaultValue="8" /></div>
              </div>
              <div className="space-y-2"><Label>Notes (optional)</Label><Textarea placeholder="Reason for time off..." /></div>
              <Button className="gap-1"><Send className="h-4 w-4" /> Submit Request</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-lg">Request History</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {PTO_REQUESTS.map(req => (
                  <div key={req.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                    <div>
                      <p className="font-medium">{req.type} — {req.startDate}{req.startDate !== req.endDate ? ` to ${req.endDate}` : ""}</p>
                      <p className="text-sm text-foreground">{req.hours} hours{req.approver ? ` · Approved by ${req.approver}` : ""}</p>
                    </div>
                    <Badge className={req.status === "approved" ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400"}>
                      {req.status === "approved" ? <CheckCircle className="h-3 w-3 mr-1" /> : <Clock className="h-3 w-3 mr-1" />}
                      {req.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* BENEFITS */}
        <TabsContent value="benefits" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Heart className="h-5 w-5 text-rose-400" /> Current Benefits</CardTitle>
              <CardDescription>Open enrollment period: Nov 1–30, 2026</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {BENEFITS.map(b => (
                  <div key={b.name} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                    <div className="flex items-center gap-3">
                      {b.enrolled ? <CheckCircle className="h-4 w-4 text-emerald-400" /> : <XCircle className="h-4 w-4 text-muted-foreground" />}
                      <div>
                        <p className="font-medium">{b.name}</p>
                        <p className="text-sm text-foreground">{b.coverage} · Effective {b.effective}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      {b.monthlyCost > 0 && <p className="font-medium">{fmt(b.monthlyCost)}/mo</p>}
                      <Button variant="link" size="sm" className="h-auto p-0 text-xs">
                        {b.enrolled ? "View Details" : "Enroll"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* PERSONAL INFO */}
        <TabsContent value="profile" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5 text-sky-400" /> Personal Information</CardTitle>
              <CardDescription>Update your contact info and emergency contacts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Full Name</Label><Input defaultValue="Maria Johnson" /></div>
                <div className="space-y-2"><Label>Email</Label><Input defaultValue="maria.j@provider.com" /></div>
                <div className="space-y-2"><Label>Phone</Label><Input defaultValue="(614) 555-0123" /></div>
                <div className="space-y-2"><Label>Address</Label><Input defaultValue="1234 Oak St, Columbus, OH 43215" /></div>
                <div className="space-y-2"><Label>Emergency Contact</Label><Input defaultValue="John Johnson — (614) 555-0456" /></div>
                <div className="space-y-2"><Label>Hire Date</Label><Input defaultValue="2024-03-15" disabled /></div>
              </div>
              <Button onClick={() => toast.success("Profile updated")}>Save Changes</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

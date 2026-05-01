import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  UserPlus, CheckCircle, Clock, FileText, ClipboardList,
  AlertTriangle, Users, Plus, Send, Shield, Calendar
} from "lucide-react";
import { DemoDataBadge } from "@/components/DemoDataBadge";

interface NewHire {
  id: string;
  name: string;
  role: string;
  startDate: string;
  manager: string;
  progress: number;
  completedTasks: number;
  totalTasks: number;
  status: "in_progress" | "completed" | "overdue";
}

const NEW_HIRES: NewHire[] = [
  { id: "1", name: "Angela Martinez", role: "DSP", startDate: "Apr 14, 2026", manager: "Sarah Thompson", progress: 85, completedTasks: 17, totalTasks: 20, status: "in_progress" },
  { id: "2", name: "David Chen", role: "DSP", startDate: "Apr 21, 2026", manager: "Sarah Thompson", progress: 40, completedTasks: 8, totalTasks: 20, status: "in_progress" },
  { id: "3", name: "Lisa Washington", role: "QA Lead", startDate: "May 1, 2026", manager: "Admin", progress: 0, completedTasks: 0, totalTasks: 22, status: "in_progress" },
];

const ONBOARDING_CHECKLIST = [
  { category: "Pre-Employment", items: [
    { id: "1", label: "Background check (BCI/FBI)", required: true, completed: true },
    { id: "2", label: "Drug screening", required: true, completed: true },
    { id: "3", label: "Reference checks (3 required)", required: true, completed: true },
    { id: "4", label: "Offer letter signed (e-signature)", required: true, completed: true },
  ]},
  { category: "Tax & Legal Documents", items: [
    { id: "5", label: "W-4 Federal Tax Withholding", required: true, completed: true },
    { id: "6", label: "I-9 Employment Eligibility Verification", required: true, completed: true },
    { id: "7", label: "Ohio IT-4 State Tax Withholding", required: true, completed: true },
    { id: "8", label: "Direct Deposit Authorization", required: true, completed: false },
  ]},
  { category: "Compliance Training", items: [
    { id: "9", label: "HIPAA Privacy & Security Training", required: true, completed: true },
    { id: "10", label: "DODD Rights & Dignity Training", required: true, completed: true },
    { id: "11", label: "CPR/First Aid Certification", required: true, completed: false },
    { id: "12", label: "Medication Administration (if applicable)", required: false, completed: false },
    { id: "13", label: "Person-Centered Thinking Training", required: true, completed: true },
  ]},
  { category: "Company Policies", items: [
    { id: "14", label: "Employee Handbook Acknowledgment", required: true, completed: true },
    { id: "15", label: "Code of Conduct", required: true, completed: true },
    { id: "16", label: "Confidentiality Agreement", required: true, completed: true },
    { id: "17", label: "Non-Compete Agreement", required: false, completed: false },
  ]},
  { category: "Orientation & Setup", items: [
    { id: "18", label: "FocusOS platform account created", required: true, completed: true },
    { id: "19", label: "EVV app installed & configured", required: true, completed: true },
    { id: "20", label: "Client assignment & introduction", required: true, completed: false },
  ]},
];

export default function OnboardingWorkflowsPage() {
  const [activeTab, setActiveTab] = useState("hires");
  const [checklist, setChecklist] = useState(ONBOARDING_CHECKLIST);

  const toggleItem = (catIdx: number, itemIdx: number) => {
    const updated = [...checklist];
    updated[catIdx].items[itemIdx].completed = !updated[catIdx].items[itemIdx].completed;
    setChecklist(updated);
  };

  return (
    <div className="container mx-auto py-6 px-4 space-y-6 max-w-6xl">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
            <UserPlus className="h-7 w-7 text-emerald-400" /> Employee Onboarding
          </h1>
          <p className="text-gray-300 mt-1">Task checklists, I-9/W-4 collection, new hire progress tracking</p>
        </div>
        <Button className="gap-2"><Plus className="h-4 w-4" /> Start New Onboarding</Button>
      </div>

      <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
        <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-amber-400" />
        <span><strong>Demo data:</strong> The new hires shown below (Angela Martinez, David Chen, Lisa Washington) are sample records for preview purposes only. Click "Start New Onboarding" to add real employees.</span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Active Onboardings", value: "3", icon: Users, color: "text-sky-400" },
          { label: "Completed This Month", value: "2", icon: CheckCircle, color: "text-emerald-400" },
          { label: "Pending Documents", value: "6", icon: FileText, color: "text-amber-400" },
          { label: "Overdue Items", value: "1", icon: AlertTriangle, color: "text-rose-400" },
        ].map(c => (
          <Card key={c.label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-sm text-gray-300 mb-1">
                <c.icon className={`h-4 w-4 ${c.color}`} /> {c.label}
              </div>
              <div className="text-xl font-bold">{c.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="hires">New Hires</TabsTrigger>
          <TabsTrigger value="checklist">Checklist</TabsTrigger>
          <TabsTrigger value="documents">Document Collection</TabsTrigger>
        </TabsList>

        <TabsContent value="hires" className="space-y-4">
          {NEW_HIRES.map(hire => (
            <Card key={hire.id}>
              <CardContent className="p-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-lg">{hire.name}</span>
                      <Badge variant="secondary">{hire.role}</Badge>
                    </div>
                    <p className="text-sm text-gray-300">Start: {hire.startDate} · Manager: {hire.manager}</p>
                  </div>
                  <div className="text-right space-y-1 min-w-[180px]">
                    <div className="flex items-center gap-2">
                      <Progress value={hire.progress} className="flex-1 h-2" />
                      <span className="text-sm font-medium">{hire.progress}%</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{hire.completedTasks}/{hire.totalTasks} tasks complete</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="checklist" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><ClipboardList className="h-5 w-5 text-violet-400" /> Onboarding Checklist — Angela Martinez</CardTitle>
              <CardDescription>DSP role · Started Apr 14, 2026</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {checklist.map((cat, catIdx) => (
                <div key={cat.category}>
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Shield className="h-4 w-4 text-muted-foreground" />
                    {cat.category}
                    <Badge variant="secondary" className="text-xs">
                      {cat.items.filter(i => i.completed).length}/{cat.items.length}
                    </Badge>
                  </h3>
                  <div className="space-y-2 ml-6">
                    {cat.items.map((item, itemIdx) => (
                      <div key={item.id} className="flex items-center gap-3">
                        <Checkbox checked={item.completed} onCheckedChange={() => toggleItem(catIdx, itemIdx)} />
                        <span className={`text-sm ${item.completed ? "line-through text-muted-foreground" : ""}`}>
                          {item.label}
                        </span>
                        {item.required && !item.completed && (
                          <Badge variant="destructive" className="text-xs">Required</Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>I-9 / W-4 Document Collection</CardTitle>
              <CardDescription>Track and collect required employment documents</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { doc: "Form I-9 Employment Eligibility", status: "collected", date: "Apr 14, 2026" },
                { doc: "Form W-4 Federal Tax Withholding", status: "collected", date: "Apr 14, 2026" },
                { doc: "Ohio IT-4 State Withholding", status: "collected", date: "Apr 14, 2026" },
                { doc: "Direct Deposit Authorization", status: "pending", date: "—" },
                { doc: "BCI/FBI Background Check", status: "collected", date: "Apr 7, 2026" },
                { doc: "CPR/First Aid Certificate", status: "missing", date: "Due by Apr 28" },
              ].map(d => (
                <div key={d.doc} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                  <div className="flex items-center gap-3">
                    {d.status === "collected" ? <CheckCircle className="h-4 w-4 text-emerald-400" /> :
                     d.status === "pending" ? <Clock className="h-4 w-4 text-amber-400" /> :
                     <AlertTriangle className="h-4 w-4 text-rose-400" />}
                    <div>
                      <p className="text-sm font-medium">{d.doc}</p>
                      <p className="text-xs text-muted-foreground">{d.date}</p>
                    </div>
                  </div>
                  <Badge className={
                    d.status === "collected" ? "bg-emerald-500/20 text-emerald-400" :
                    d.status === "pending" ? "bg-amber-500/20 text-amber-400" :
                    "bg-rose-500/20 text-rose-400"
                  }>{d.status}</Badge>
                </div>
              ))}
              <Button variant="outline" className="gap-1 mt-2">
                <Send className="h-4 w-4" /> Send Document Request to Employee
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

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
  FileSignature, Send, CheckCircle, Clock, AlertTriangle, FileText,
  Plus, Eye, Download, Users, History, Shield
} from "lucide-react";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { LiveDemoToggle, useLiveMode } from "@/components/LiveDemoToggle";


const DOCUMENTS = [
  { id: "1", title: "DSP Offer Letter — Angela Martinez", template: "Offer Letter", status: "completed", signedBy: "Angela Martinez", signedAt: "Apr 8, 2026 3:42 PM", sentBy: "Sarah Thompson" },
  { id: "2", title: "HIPAA Confidentiality Agreement — All Staff", template: "Policy Acknowledgment", status: "completed", signedBy: "24/24 employees", signedAt: "Mar 15, 2026", sentBy: "Admin" },
  { id: "3", title: "Employee Handbook Acknowledgment — Q2 2026", template: "Policy Acknowledgment", status: "pending", signedBy: "18/24 employees", signedAt: "—", sentBy: "Sarah Thompson" },
  { id: "4", title: "Non-Compete Agreement — Robert Davis", template: "Legal Agreement", status: "pending", signedBy: "—", signedAt: "—", sentBy: "Sarah Thompson" },
  { id: "5", title: "I-9 Employment Verification — New Hire", template: "Onboarding", status: "draft", signedBy: "—", signedAt: "—", sentBy: "—" },
];

const TEMPLATES = [
  { id: "1", name: "Offer Letter", category: "HR", fields: 8, lastUsed: "Apr 8, 2026" },
  { id: "2", name: "HIPAA Confidentiality Agreement", category: "Compliance", fields: 3, lastUsed: "Mar 15, 2026" },
  { id: "3", name: "Employee Handbook Acknowledgment", category: "HR", fields: 2, lastUsed: "Mar 10, 2026" },
  { id: "4", name: "Non-Compete / Non-Solicitation", category: "Legal", fields: 5, lastUsed: "Feb 20, 2026" },
  { id: "5", name: "W-4 Tax Withholding", category: "Payroll", fields: 12, lastUsed: "Mar 1, 2026" },
  { id: "6", name: "Direct Deposit Authorization", category: "Payroll", fields: 6, lastUsed: "Mar 1, 2026" },
  { id: "7", name: "ISP Authorization (DODD)", category: "Compliance", fields: 4, lastUsed: "Apr 1, 2026" },
  { id: "8", name: "Incident Report Acknowledgment", category: "Compliance", fields: 3, lastUsed: "Mar 28, 2026" },
];

const AUDIT_LOG = [
  { timestamp: "Apr 8, 2026 3:42 PM", action: "Document signed", document: "DSP Offer Letter", user: "Angela Martinez", ip: "192.168.1.45" },
  { timestamp: "Apr 8, 2026 10:15 AM", action: "Document sent", document: "DSP Offer Letter", user: "Sarah Thompson", ip: "192.168.1.12" },
  { timestamp: "Apr 7, 2026 4:30 PM", action: "Document created", document: "DSP Offer Letter", user: "Sarah Thompson", ip: "192.168.1.12" },
  { timestamp: "Mar 15, 2026 2:00 PM", action: "Bulk sign completed", document: "HIPAA Agreement (24 employees)", user: "System", ip: "—" },
];

export default function DocumentESignaturesPage() {
  const { liveMode } = useLiveMode("livedemo:document-esignatures");
  const [activeTab, setActiveTab] = useState("documents");

  return (
    <div className="container mx-auto py-6 px-4 space-y-6 max-w-7xl">
      <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
        {!liveMode ? <DemoDataBadge /> : <div />}
        <LiveDemoToggle storageKey="livedemo:document-esignatures" />
      </div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
            <FileSignature className="h-7 w-7 text-violet-400" /> Document E-Signatures
          </h1>
          <p className="text-muted-foreground mt-1">Send, sign, and track offer letters, policy acknowledgments & compliance docs</p>
        </div>
        <Button className="gap-2"><Plus className="h-4 w-4" /> New Document</Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Completed", value: "2", icon: CheckCircle, color: "text-emerald-400" },
          { label: "Pending", value: "2", icon: Clock, color: "text-amber-400" },
          { label: "Drafts", value: "1", icon: FileText, color: "text-muted-foreground" },
          { label: "Templates", value: "8", icon: FileSignature, color: "text-violet-400" },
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
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="send">Send for Signature</TabsTrigger>
          <TabsTrigger value="audit">Audit Trail</TabsTrigger>
        </TabsList>

        <TabsContent value="documents" className="space-y-3">
          {DOCUMENTS.map(doc => (
            <Card key={doc.id}>
              <CardContent className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <p className="font-medium">{doc.title}</p>
                  <p className="text-sm text-foreground">{doc.template} · Sent by {doc.sentBy}</p>
                </div>
                <div className="flex items-center gap-3">
                  {doc.status === "completed" && (
                    <div className="text-right text-sm">
                      <p className="text-emerald-400 font-medium">Signed: {doc.signedBy}</p>
                      <p className="text-muted-foreground text-xs">{doc.signedAt}</p>
                    </div>
                  )}
                  {doc.status === "pending" && (
                    <p className="text-amber-400 text-sm">{doc.signedBy}</p>
                  )}
                  <Badge className={
                    doc.status === "completed" ? "bg-emerald-500/20 text-emerald-400" :
                    doc.status === "pending" ? "bg-amber-500/20 text-amber-400" :
                    "bg-muted text-muted-foreground"
                  }>
                    {doc.status}
                  </Badge>
                  <Button variant="outline" size="sm"><Eye className="h-3 w-3" /></Button>
                  <Button variant="outline" size="sm"><Download className="h-3 w-3" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="templates" className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {TEMPLATES.map(t => (
              <Card key={t.id} className="hover:border-primary/40 transition-colors cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium">{t.name}</p>
                      <p className="text-sm text-foreground">{t.category} · {t.fields} fields</p>
                    </div>
                    <Badge variant="secondary">{t.category}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">Last used: {t.lastUsed}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="send" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Send className="h-5 w-5 text-sky-400" /> Send Document for Signature</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Template</Label>
                  <Select>
                    <SelectTrigger><SelectValue placeholder="Select template..." /></SelectTrigger>
                    <SelectContent>
                      {TEMPLATES.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Recipients</Label>
                  <Select>
                    <SelectTrigger><SelectValue placeholder="Select recipients..." /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="individual">Individual Employee</SelectItem>
                      <SelectItem value="all">All Employees (Bulk)</SelectItem>
                      <SelectItem value="new-hires">New Hires Only</SelectItem>
                      <SelectItem value="dsps">DSPs Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Message to Signer</Label>
                <Textarea placeholder="Please review and sign the attached document..." />
              </div>
              <div className="flex items-center gap-2">
                <Input type="date" className="w-48" />
                <Label className="text-sm text-foreground">Signature deadline</Label>
              </div>
              <Button className="gap-1" onClick={() => toast.success("Document sent for signature!")}>
                <Send className="h-4 w-4" /> Send for Signature
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit" className="space-y-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5 text-emerald-400" /> Signature Audit Trail</CardTitle>
              <CardDescription>Tamper-proof record of all document actions — HIPAA & DODD compliant</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {AUDIT_LOG.map((log, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                    <History className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">{log.action}</p>
                      <p className="text-xs text-muted-foreground">{log.document} · {log.user} · {log.timestamp}</p>
                      <p className="text-xs text-muted-foreground">IP: {log.ip}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

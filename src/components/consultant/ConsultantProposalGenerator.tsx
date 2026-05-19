import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  FileText,
  Send,
  Eye,
  Download,
  Plus,
  Trash2,
  DollarSign,
  Calendar,
  Building2,
  User,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { ProposalTemplateSelector } from "./ProposalTemplateSelector";
import { ProposalTemplate } from "@/lib/proposalTemplates";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import { PDF_BRANDING, getPDFHeader, getPDFFooter, getPDFHeaderStyles } from "@/lib/pdfBranding";

interface LineItem {
  id: string;
  service: string;
  description: string;
  price: number;
  type: "fixed" | "monthly" | "per-assessment";
}

interface ProposalData {
  clientName: string;
  clientCompany: string;
  clientEmail: string;
  projectTitle: string;
  engagementType: string;
  startDate: string;
  duration: string;
  executiveSummary: string;
  lineItems: LineItem[];
  includeToolkit: boolean;
  includeTraining: boolean;
  includeMonitoring: boolean;
  paymentTerms: string;
  notes: string;
}

const defaultLineItems: LineItem[] = [
  { id: "li-1", service: "Initial Compliance Readiness Assessment", description: "Comprehensive gap analysis scored by risk level", price: 2500, type: "fixed" },
  { id: "li-2", service: "Monthly Compliance Monitoring", description: "Ongoing oversight, documentation review, and staff support", price: 3500, type: "monthly" },
  { id: "li-3", service: "Audit Preparation Package", description: "Full audit simulation and corrective action support", price: 5000, type: "fixed" },
];

const serviceTemplates = [
  { label: "Readiness Assessment", price: 2500, type: "fixed" as const },
  { label: "Monthly Retainer", price: 3500, type: "monthly" as const },
  { label: "Audit Prep Package", price: 5000, type: "fixed" as const },
  { label: "Policy & Procedure Development", price: 4000, type: "fixed" as const },
  { label: "Staff Training Bundle", price: 2000, type: "fixed" as const },
  { label: "Emergency Review Support", price: 7500, type: "fixed" as const },
  { label: "Documentation Licensing", price: 1500, type: "monthly" as const },
  { label: "Per-Assessment Fee", price: 1500, type: "per-assessment" as const },
];

const defaultProposal: ProposalData = {
  clientName: "",
  clientCompany: "",
  clientEmail: "",
  projectTitle: "HCBS Compliance Consulting Engagement",
  engagementType: "full-service",
  startDate: "",
  duration: "12-months",
  executiveSummary: "",
  lineItems: [...defaultLineItems],
  includeToolkit: true,
  includeTraining: false,
  includeMonitoring: true,
  paymentTerms: "net-30",
  notes: "",
};

export function ConsultantProposalGenerator() {
  const [proposal, setProposal] = useState<ProposalData>(defaultProposal);
  const [showPreview, setShowPreview] = useState(false);
  const [step, setStep] = useState(0); // 0 = template picker, 1-3 = wizard steps
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const handleTemplateSelect = (template: ProposalTemplate) => {
    setProposal({
      ...defaultProposal,
      projectTitle: template.data.projectTitle,
      engagementType: template.data.engagementType,
      duration: template.data.duration,
      executiveSummary: template.data.executiveSummary,
      lineItems: [...template.data.lineItems],
      includeToolkit: template.data.includeToolkit,
      includeTraining: template.data.includeTraining,
      includeMonitoring: template.data.includeMonitoring,
      paymentTerms: template.data.paymentTerms,
    });
    setSelectedTemplate(template.id);
    setStep(1);
    toast.success(`"${template.name}" template loaded — customize the details below.`);
  };

  const update = <K extends keyof ProposalData>(key: K, val: ProposalData[K]) =>
    setProposal((prev) => ({ ...prev, [key]: val }));

  const addLineItem = (template?: typeof serviceTemplates[0]) => {
    const newItem: LineItem = {
      id: `li-${Date.now()}`,
      service: template?.label || "",
      description: "",
      price: template?.price || 0,
      type: template?.type || "fixed",
    };
    update("lineItems", [...proposal.lineItems, newItem]);
  };

  const removeLineItem = (id: string) => {
    update("lineItems", proposal.lineItems.filter((li) => li.id !== id));
  };

  const updateLineItem = (id: string, field: keyof LineItem, val: string | number) => {
    update(
      "lineItems",
      proposal.lineItems.map((li) => (li.id === id ? { ...li, [field]: val } : li))
    );
  };

  const totalFixed = proposal.lineItems
    .filter((li) => li.type === "fixed")
    .reduce((sum, li) => sum + li.price, 0);
  const totalMonthly = proposal.lineItems
    .filter((li) => li.type === "monthly")
    .reduce((sum, li) => sum + li.price, 0);
  const totalPerAssessment = proposal.lineItems
    .filter((li) => li.type === "per-assessment")
    .reduce((sum, li) => sum + li.price, 0);

  const handleGenerate = () => {
    toast.success("Proposal generated! Download or send to client.");
    setShowPreview(true);
  };

  const handleDownloadPDF = () => {
    const esc = (s: string) =>
      String(s ?? "").replace(/[&<>"']/g, (c) =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!)
      );
    const lineRows = proposal.lineItems
      .map(
        (li) => `
          <tr>
            <td>
              <div class="svc">${esc(li.service || "Unnamed Service")}</div>
              ${li.description ? `<div class="desc">${esc(li.description)}</div>` : ""}
            </td>
            <td class="type">${
              li.type === "monthly" ? "Monthly" : li.type === "per-assessment" ? "Per Use" : "One-time"
            }</td>
            <td class="price">$${Number(li.price || 0).toLocaleString()}</td>
          </tr>`
      )
      .join("");

    const html = `<!doctype html>
<html><head><meta charset="utf-8" />
<title>Proposal — ${esc(proposal.clientCompany || proposal.clientName || "Client")}</title>
<style>
  @page { size: Letter; margin: 0.6in; }
  body { font-family: -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif; color:#1a1a1a; font-size: 11pt; }
  h2 { color: ${PDF_BRANDING.primaryColor}; margin: 18px 0 6px; font-size: 13pt; }
  .meta { color:#555; font-size: 10pt; margin-bottom: 12px; }
  table { width:100%; border-collapse: collapse; margin: 6px 0 14px; }
  th, td { text-align:left; padding: 8px 10px; border-bottom: 1px solid #e5e7eb; vertical-align: top; }
  th { background:#f3f4f6; font-size: 9.5pt; text-transform: uppercase; letter-spacing: .03em; color:#374151; }
  td.price, th.price { text-align:right; white-space: nowrap; }
  td.type { white-space: nowrap; color:#374151; }
  .svc { font-weight: 600; }
  .desc { color:#555; font-size: 9.5pt; margin-top: 2px; }
  .totals { background:#f8fafc; border:1px solid #e5e7eb; border-radius: 6px; padding: 12px 14px; }
  .totals .row { display:flex; justify-content: space-between; padding: 3px 0; }
  .totals .grand { border-top: 1px solid #e5e7eb; margin-top: 6px; padding-top: 8px; font-weight: 700; color:${PDF_BRANDING.primaryColor}; }
  .terms { font-size: 10pt; color:#374151; margin-top: 10px; }
  .notes { white-space: pre-wrap; }
  ${getPDFHeaderStyles()}
  @media print { .no-print { display:none } }
</style></head>
<body onload="window.focus()">
  ${getPDFHeader("Consulting Proposal", proposal.projectTitle || "HCBS Compliance Consulting Engagement")}
  <div class="meta">
    <strong>Prepared for:</strong> ${esc(proposal.clientName || "[Client]")}${
      proposal.clientCompany ? ` &middot; ${esc(proposal.clientCompany)}` : ""
    }<br/>
    ${proposal.clientEmail ? `<strong>Email:</strong> ${esc(proposal.clientEmail)}<br/>` : ""}
    <strong>Start:</strong> ${esc(proposal.startDate || "TBD")} &nbsp; <strong>Duration:</strong> ${esc(
      proposal.duration.replace("-", " ")
    )}
  </div>

  ${
    proposal.executiveSummary
      ? `<h2>Executive Summary</h2><p>${esc(proposal.executiveSummary).replace(/\n/g, "<br/>")}</p>`
      : ""
  }

  <h2>Scope of Services</h2>
  <table>
    <thead><tr><th>Service</th><th>Type</th><th class="price">Price</th></tr></thead>
    <tbody>${lineRows}</tbody>
  </table>

  <h2>Investment Summary</h2>
  <div class="totals">
    <div class="row"><span>One-time Fees</span><span>$${totalFixed.toLocaleString()}</span></div>
    <div class="row"><span>Monthly Recurring</span><span>$${totalMonthly.toLocaleString()}/mo</span></div>
    ${
      totalPerAssessment > 0
        ? `<div class="row"><span>Per-Use Fees</span><span>$${totalPerAssessment.toLocaleString()}/each</span></div>`
        : ""
    }
    <div class="row grand"><span>12-Month Engagement Total</span><span>$${(
      totalFixed +
      totalMonthly * 12
    ).toLocaleString()}</span></div>
  </div>

  <h2>Terms</h2>
  <div class="terms">
    <div><strong>Payment Terms:</strong> ${esc(
      proposal.paymentTerms.replace("-", " ").replace("net", "Net")
    )}</div>
    ${proposal.notes ? `<div style="margin-top:6px"><strong>Notes:</strong> <span class="notes">${esc(proposal.notes)}</span></div>` : ""}
  </div>

  ${getPDFFooter()}
</body></html>`;

    openPrintableContent(html, {
      title: `Proposal - ${proposal.clientCompany || proposal.clientName || "Client"}`,
      onError: (e) => toast.error(e),
    });
    toast.success("Opening print dialog — choose 'Save as PDF'.");
  };

  const handleSendProposal = () => {
    if (!proposal.clientEmail) {
      toast.error("Please enter client email address");
      return;
    }
    toast.success(`Proposal ready to send to ${proposal.clientEmail}`);
  };

  return (
    <div className="space-y-4">
      {/* Template Selector (Step 0) */}
      {step === 0 && (
        <ProposalTemplateSelector
          onSelect={handleTemplateSelect}
          onSkip={() => setStep(1)}
        />
      )}

      {/* Step Indicator - only show when past template selection */}
      {step > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          <button
            onClick={() => setStep(0)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20 whitespace-nowrap"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Template</span>
          </button>
          {[
            { num: 1, label: "Client Info" },
            { num: 2, label: "Services" },
            { num: 3, label: "Terms" },
          ].map((s) => (
            <button
              key={s.num}
              onClick={() => setStep(s.num)}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap",
                step === s.num
                  ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                  : step > s.num
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                  : "bg-muted text-muted-foreground border border-border"
              )}
            >
              {step > s.num ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <span className="w-4 h-4 rounded-full bg-current/20 flex items-center justify-center text-[10px]">
                  {s.num}
                </span>
              )}
              <span className="hidden sm:inline">{s.label}</span>
            </button>
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* Step 1: Client Info */}
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
          >
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-cyan-400" />
                  Client & Engagement Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Client Name</Label>
                    <Input
                      placeholder="Maria Garcia"
                      value={proposal.clientName}
                      onChange={(e) => update("clientName", e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Company / Agency</Label>
                    <Input
                      placeholder="Sunrise Community Homes LLC"
                      value={proposal.clientCompany}
                      onChange={(e) => update("clientCompany", e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Client Email</Label>
                    <Input
                      type="email"
                      placeholder="maria@sunrisehomes.com"
                      value={proposal.clientEmail}
                      onChange={(e) => update("clientEmail", e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Project Title</Label>
                    <Input
                      value={proposal.projectTitle}
                      onChange={(e) => update("projectTitle", e.target.value)}
                    />
                  </div>
                </div>
                <div className="grid sm:grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Engagement Type</Label>
                    <Select value={proposal.engagementType} onValueChange={(v) => update("engagementType", v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="full-service">Full-Service Consulting</SelectItem>
                        <SelectItem value="audit-prep">Audit Prep Only</SelectItem>
                        <SelectItem value="assessment">Assessment Only</SelectItem>
                        <SelectItem value="retainer">Monthly Retainer</SelectItem>
                        <SelectItem value="emergency">Emergency Support</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Start Date</Label>
                    <Input
                      type="date"
                      value={proposal.startDate}
                      onChange={(e) => update("startDate", e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Duration</Label>
                    <Select value={proposal.duration} onValueChange={(v) => update("duration", v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="3-months">3 Months</SelectItem>
                        <SelectItem value="6-months">6 Months</SelectItem>
                        <SelectItem value="12-months">12 Months</SelectItem>
                        <SelectItem value="ongoing">Ongoing</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Executive Summary</Label>
                  <Textarea
                    placeholder="Describe the engagement objectives, client challenges, and your approach..."
                    value={proposal.executiveSummary}
                    onChange={(e) => update("executiveSummary", e.target.value)}
                    rows={4}
                  />
                </div>
                <div className="flex justify-end">
                  <Button onClick={() => setStep(2)} className="bg-cyan-600 hover:bg-cyan-700">
                    Next: Services
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Step 2: Services & Pricing */}
        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-4"
          >
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-emerald-400" />
                  Services & Pricing
                </CardTitle>
                <CardDescription>Build your service package</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Quick-add templates */}
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-2">Quick Add Service</p>
                  <div className="flex flex-wrap gap-1.5">
                    {serviceTemplates.map((tmpl) => (
                      <Button
                        key={tmpl.label}
                        variant="outline"
                        size="sm"
                        className="text-xs h-7"
                        onClick={() => addLineItem(tmpl)}
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        {tmpl.label}
                      </Button>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Line items */}
                <div className="space-y-3">
                  {proposal.lineItems.map((li) => (
                    <div key={li.id} className="border rounded-lg p-3 space-y-2">
                      <div className="flex items-start gap-2">
                        <div className="flex-1 space-y-2">
                          <Input
                            value={li.service}
                            onChange={(e) => updateLineItem(li.id, "service", e.target.value)}
                            placeholder="Service name"
                            className="h-8 text-sm font-medium"
                          />
                          <Input
                            value={li.description}
                            onChange={(e) => updateLineItem(li.id, "description", e.target.value)}
                            placeholder="Brief description"
                            className="h-8 text-xs"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="space-y-1">
                            <Input
                              type="number"
                              value={li.price}
                              onChange={(e) => updateLineItem(li.id, "price", Number(e.target.value))}
                              className="h-8 w-24 text-sm text-right"
                            />
                            <Select
                              value={li.type}
                              onValueChange={(v) => updateLineItem(li.id, "type", v)}
                            >
                              <SelectTrigger className="h-7 text-[10px] w-24">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="fixed">One-time</SelectItem>
                                <SelectItem value="monthly">Monthly</SelectItem>
                                <SelectItem value="per-assessment">Per Use</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-400 hover:text-red-500"
                            onClick={() => removeLineItem(li.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <Button variant="outline" size="sm" onClick={() => addLineItem()} className="w-full">
                  <Plus className="h-4 w-4 mr-1" /> Add Custom Service
                </Button>

                <Separator />

                {/* Totals */}
                <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>One-time Fees</span>
                    <span className="font-medium">${totalFixed.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Monthly Recurring</span>
                    <span className="font-medium">${totalMonthly.toLocaleString()}/mo</span>
                  </div>
                  {totalPerAssessment > 0 && (
                    <div className="flex justify-between text-sm">
                      <span>Per-Assessment Fees</span>
                      <span className="font-medium">${totalPerAssessment.toLocaleString()}/each</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between text-sm font-semibold">
                    <span>Engagement Total (12 mo)</span>
                    <span className="text-emerald-400">
                      ${(totalFixed + totalMonthly * 12).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between">
                  <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
                  <Button onClick={() => setStep(3)} className="bg-cyan-600 hover:bg-cyan-700">
                    Next: Terms
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Step 3: Terms & Generate */}
        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-4"
          >
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-purple-400" />
                  Terms & Add-ons
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Payment Terms</Label>
                  <Select value={proposal.paymentTerms} onValueChange={(v) => update("paymentTerms", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="due-on-receipt">Due on Receipt</SelectItem>
                      <SelectItem value="net-15">Net 15</SelectItem>
                      <SelectItem value="net-30">Net 30</SelectItem>
                      <SelectItem value="50-50">50% Upfront / 50% on Completion</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                <div className="space-y-3">
                  <p className="text-xs font-medium">Included Add-ons</p>
                  {[
                    { key: "includeToolkit" as const, label: "Professional Toolkit Access", desc: "32 templates, forms, and frameworks" },
                    { key: "includeTraining" as const, label: "Staff Training Package", desc: "Orientation, supervisor training, mock interviews" },
                    { key: "includeMonitoring" as const, label: "Quarterly Monitoring Reports", desc: "Compliance scorecards and executive summaries" },
                  ].map((addon) => (
                    <div key={addon.key} className="flex items-start gap-3 p-3 border rounded-lg">
                      <Checkbox
                        checked={proposal[addon.key]}
                        onCheckedChange={(v) => update(addon.key, !!v)}
                      />
                      <div>
                        <p className="text-sm font-medium">{addon.label}</p>
                        <p className="text-xs text-muted-foreground">{addon.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Additional Notes</Label>
                  <Textarea
                    placeholder="Any special conditions, exclusions, or additional terms..."
                    value={proposal.notes}
                    onChange={(e) => update("notes", e.target.value)}
                    rows={3}
                  />
                </div>

                <Separator />

                <div className="flex flex-col sm:flex-row gap-2">
                  <Button variant="outline" onClick={() => setStep(2)} className="flex-1">
                    Back
                  </Button>
                  <Button
                    onClick={() => setShowPreview(true)}
                    variant="outline"
                    className="flex-1 border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
                  >
                    <Eye className="h-4 w-4 mr-1.5" />
                    Preview
                  </Button>
                  <Button onClick={handleGenerate} className="flex-1 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700">
                    <Sparkles className="h-4 w-4 mr-1.5" />
                    Generate Proposal
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Preview Panel */}
            <AnimatePresence>
              {showPreview && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                >
                  <Card className="border-cyan-500/30">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base flex items-center gap-2">
                          <FileText className="h-5 w-5 text-cyan-400" />
                          Proposal Preview
                        </CardTitle>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={handleDownloadPDF}>
                            <Download className="h-3.5 w-3.5 mr-1" />
                            PDF
                          </Button>
                          <Button size="sm" onClick={handleSendProposal} className="bg-emerald-600 hover:bg-emerald-700">
                            <Send className="h-3.5 w-3.5 mr-1" />
                            Send
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-background border rounded-lg p-6 space-y-6 max-h-[500px] overflow-y-auto">
                        {/* Header */}
                        <div className="text-center space-y-1 border-b pb-4">
                          <h2 className="text-xl font-bold">Consulting Proposal</h2>
                          <p className="text-lg text-cyan-400">{proposal.projectTitle || "HCBS Compliance Consulting"}</p>
                          <p className="text-sm text-foreground">
                            Prepared for {proposal.clientName || "[Client Name]"} · {proposal.clientCompany || "[Agency]"}
                          </p>
                        </div>

                        {/* Executive Summary */}
                        {proposal.executiveSummary && (
                          <div>
                            <h3 className="font-semibold text-sm mb-1">Executive Summary</h3>
                            <p className="text-sm text-foreground leading-relaxed">{proposal.executiveSummary}</p>
                          </div>
                        )}

                        {/* Scope */}
                        <div>
                          <h3 className="font-semibold text-sm mb-2">Scope of Services</h3>
                          <div className="space-y-2">
                            {proposal.lineItems.map((li) => (
                              <div key={li.id} className="flex justify-between items-center p-2 bg-muted/30 rounded">
                                <div>
                                  <p className="text-sm font-medium">{li.service || "Unnamed Service"}</p>
                                  {li.description && (
                                    <p className="text-xs text-muted-foreground">{li.description}</p>
                                  )}
                                </div>
                                <div className="text-right">
                                  <p className="text-sm font-semibold">${li.price.toLocaleString()}</p>
                                  <Badge variant="outline" className="text-[10px]">
                                    {li.type === "monthly" ? "Monthly" : li.type === "per-assessment" ? "Per Use" : "One-time"}
                                  </Badge>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Investment */}
                        <div className="bg-cyan-500/5 border border-cyan-500/20 rounded-lg p-4">
                          <h3 className="font-semibold text-sm mb-2">Investment Summary</h3>
                          <div className="space-y-1 text-sm">
                            <div className="flex justify-between">
                              <span>One-time Fees</span>
                              <span>${totalFixed.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Monthly Recurring</span>
                              <span>${totalMonthly.toLocaleString()}/mo</span>
                            </div>
                            <Separator className="my-2" />
                            <div className="flex justify-between font-bold text-base">
                              <span>12-Month Total</span>
                              <span className="text-cyan-400">${(totalFixed + totalMonthly * 12).toLocaleString()}</span>
                            </div>
                          </div>
                        </div>

                        {/* Terms */}
                        <div className="text-xs text-muted-foreground space-y-1">
                          <p><strong>Payment Terms:</strong> {proposal.paymentTerms.replace("-", " ").replace("net", "Net")}</p>
                          <p><strong>Duration:</strong> {proposal.duration.replace("-", " ")}</p>
                          {proposal.notes && <p><strong>Notes:</strong> {proposal.notes}</p>}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

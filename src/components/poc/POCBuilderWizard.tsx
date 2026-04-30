import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  FileDown,
  FileText,
  Building2,
  Search,
  ListChecks,
  PenLine,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { SignaturePad } from "@/components/forms/SignaturePad";
import type { POCPlan, POCFinding } from "@/types/poc";
import { emptyFinding } from "@/types/poc";
import { exportPOCToPDF, exportPOCToDOCX } from "@/lib/pocExport";

interface Props {
  initial: POCPlan;
  onSave: (plan: POCPlan) => Promise<POCPlan | null>;
  onCancel?: () => void;
}

const STEPS = [
  { id: 0, label: "Provider", icon: Building2, desc: "Agency identity & contact" },
  { id: 1, label: "Audit", icon: Search, desc: "Survey details & scope" },
  { id: 2, label: "Findings", icon: ListChecks, desc: "DRIVEN™ + DODD per citation" },
  { id: 3, label: "Sign & Export", icon: PenLine, desc: "Certify, save, download" },
];

export function POCBuilderWizard({ initial, onSave, onCancel }: Props) {
  const [plan, setPlan] = useState<POCPlan>(initial);
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  const update = <K extends keyof POCPlan>(key: K, value: POCPlan[K]) =>
    setPlan((p) => ({ ...p, [key]: value }));

  const updateFinding = (idx: number, key: keyof POCFinding, value: string) =>
    setPlan((p) => ({
      ...p,
      findings: p.findings.map((f, i) => (i === idx ? { ...f, [key]: value } : f)),
    }));

  const addFinding = () =>
    setPlan((p) => ({ ...p, findings: [...p.findings, emptyFinding()] }));

  const removeFinding = (idx: number) =>
    setPlan((p) => ({
      ...p,
      findings: p.findings.length > 1 ? p.findings.filter((_, i) => i !== idx) : p.findings,
    }));

  const progress = ((step + 1) / STEPS.length) * 100;

  const handleSaveDraft = async () => {
    setSaving(true);
    const saved = await onSave({ ...plan, status: plan.status === "signed" ? "signed" : "draft" });
    setSaving(false);
    if (saved) {
      setPlan(saved);
      toast.success("POC saved as draft");
    }
  };

  const handleSignAndSave = async () => {
    if (!plan.provider_signature) {
      toast.error("Please add your signature first");
      return;
    }
    if (!plan.owner_name) {
      toast.error("Owner / Administrator name is required");
      return;
    }
    setSaving(true);
    const today = new Date().toISOString().split("T")[0];
    const saved = await onSave({
      ...plan,
      status: "signed",
      date_signed: plan.date_signed || today,
    });
    setSaving(false);
    if (saved) {
      setPlan(saved);
      toast.success("POC signed and saved");
    }
  };

  return (
    <div className="space-y-6">
      {/* Stepper */}
      <Card>
        <CardContent className="py-5">
          <div className="flex items-center justify-between mb-4">
            <Badge variant="secondary" className="gap-1">
              <FileText className="h-3 w-3" /> POC Builder
            </Badge>
            <span className="text-xs text-muted-foreground">
              Step {step + 1} of {STEPS.length}
            </span>
          </div>
          <Progress value={progress} className="h-1.5 mb-4" />
          <div className="grid grid-cols-4 gap-2">
            {STEPS.map((s) => {
              const Icon = s.icon;
              const isActive = s.id === step;
              const isDone = s.id < step;
              return (
                <button
                  type="button"
                  key={s.id}
                  onClick={() => setStep(s.id)}
                  className={`flex flex-col items-center gap-1 p-2 rounded-lg transition ${
                    isActive
                      ? "bg-primary/10 text-primary"
                      : isDone
                        ? "text-emerald-600 hover:bg-muted"
                        : "text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : isDone
                          ? "bg-emerald-500 text-white"
                          : "bg-muted"
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                  </div>
                  <span className="text-xs font-medium">{s.label}</span>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.2 }}
        >
          {/* STEP 0 — Provider */}
          {step === 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Provider Information</CardTitle>
                <CardDescription>Who is filing this Plan of Correction?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Agency Name *</Label>
                    <Input
                      value={plan.agency_name}
                      onChange={(e) => update("agency_name", e.target.value)}
                      placeholder="Bright Path Community Services LLC"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Owner / Administrator *</Label>
                    <Input
                      value={plan.owner_name}
                      onChange={(e) => update("owner_name", e.target.value)}
                      placeholder="Patricia Wells"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Title</Label>
                    <Input
                      value={plan.signer_title}
                      onChange={(e) => update("signer_title", e.target.value)}
                      placeholder="CEO / Administrator"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Contact Email</Label>
                    <Input
                      type="email"
                      value={plan.contact_email}
                      onChange={(e) => update("contact_email", e.target.value)}
                      placeholder="owner@agency.com"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* STEP 1 — Audit */}
          {step === 1 && (
            <Card>
              <CardHeader>
                <CardTitle>Audit / Survey Information</CardTitle>
                <CardDescription>Tie this POC to the specific survey or audit visit.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Audit Date *</Label>
                    <Input
                      type="date"
                      value={plan.audit_date}
                      onChange={(e) => update("audit_date", e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Surveyor Name</Label>
                    <Input
                      value={plan.surveyor_name}
                      onChange={(e) => update("surveyor_name", e.target.value)}
                      placeholder="Surveyor or coordinator name"
                    />
                  </div>
                  <div className="space-y-1.5 md:col-span-2">
                    <Label>Surveying Agency</Label>
                    <Input
                      value={plan.surveyor_agency}
                      onChange={(e) => update("surveyor_agency", e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Scope Summary</Label>
                  <Textarea
                    value={plan.scope_summary}
                    onChange={(e) => update("scope_summary", e.target.value)}
                    placeholder="Brief description of what was reviewed (sample size, time period, scope of survey)..."
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* STEP 2 — Findings */}
          {step === 2 && (
            <div className="space-y-4">
              <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900">
                <CardContent className="py-4">
                  <p className="text-sm text-foreground">
                    <strong>DRIVEN™ + Ohio DODD</strong> — add one finding per citation. Each finding gets its
                    own root cause, corrective action, responsible staff, target date, and verification plan.
                  </p>
                </CardContent>
              </Card>

              {plan.findings.map((f, idx) => (
                <Card key={f.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <CardTitle className="text-base">Finding {idx + 1}</CardTitle>
                        <CardDescription>One citation — full DRIVEN™ + DODD response</CardDescription>
                      </div>
                      {plan.findings.length > 1 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFinding(idx)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4 mr-1" /> Remove
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label>Citation / Tag *</Label>
                        <Input
                          value={f.citation}
                          onChange={(e) => updateFinding(idx, "citation", e.target.value)}
                          placeholder="e.g., OAC 5123-2-09 (B)(2)"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Scope &amp; Severity</Label>
                        <Input
                          value={f.scope_severity}
                          onChange={(e) => updateFinding(idx, "scope_severity", e.target.value)}
                          placeholder="e.g., Pattern / No Actual Harm"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Finding (Surveyor's exact wording) *</Label>
                      <Textarea
                        value={f.finding_text}
                        onChange={(e) => updateFinding(idx, "finding_text", e.target.value)}
                        placeholder="Quote the surveyor's finding verbatim..."
                        rows={3}
                      />
                    </div>

                    <Separator />
                    <div className="text-xs font-semibold uppercase text-muted-foreground tracking-wide">
                      DRIVEN™ — Diagnose
                    </div>
                    <div className="space-y-1.5">
                      <Label>Root Cause Analysis *</Label>
                      <Textarea
                        value={f.root_cause}
                        onChange={(e) => updateFinding(idx, "root_cause", e.target.value)}
                        placeholder="System-level cause — use 5 Whys. Avoid blaming individual staff."
                        rows={3}
                      />
                    </div>

                    <div className="text-xs font-semibold uppercase text-muted-foreground tracking-wide">
                      DRIVEN™ — Resolve &amp; Implement
                    </div>
                    <div className="space-y-1.5">
                      <Label>Corrective Actions *</Label>
                      <Textarea
                        value={f.corrective_actions}
                        onChange={(e) => updateFinding(idx, "corrective_actions", e.target.value)}
                        placeholder={`Numbered action steps with owner + deadline:\n1. Immediate fix...\n2. System change...\n3. Training...`}
                        rows={4}
                      />
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label>Responsible Staff *</Label>
                        <Input
                          value={f.responsible_staff}
                          onChange={(e) => updateFinding(idx, "responsible_staff", e.target.value)}
                          placeholder="Name + role of POC owner"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Target Completion Date *</Label>
                        <Input
                          type="date"
                          value={f.target_completion_date}
                          onChange={(e) => updateFinding(idx, "target_completion_date", e.target.value)}
                        />
                      </div>
                    </div>

                    <Separator />
                    <div className="text-xs font-semibold uppercase text-muted-foreground tracking-wide">
                      DRIVEN™ — Verify &amp; Nurture
                    </div>
                    <div className="space-y-1.5">
                      <Label>Verification Plan *</Label>
                      <Textarea
                        value={f.verification_plan}
                        onChange={(e) => updateFinding(idx, "verification_plan", e.target.value)}
                        placeholder="How will you prove the fix sticks? Specify audit frequency, sample size, reporting..."
                        rows={3}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Monitoring Frequency</Label>
                      <Input
                        value={f.monitoring_frequency}
                        onChange={(e) => updateFinding(idx, "monitoring_frequency", e.target.value)}
                        placeholder="e.g., Monthly dashboard review + quarterly file audit"
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}

              <Button variant="outline" onClick={addFinding} className="w-full gap-2">
                <Plus className="h-4 w-4" /> Add another finding
              </Button>
            </div>
          )}

          {/* STEP 3 — Sign & Export */}
          {step === 3 && (
            <Card>
              <CardHeader>
                <CardTitle>Provider Certification</CardTitle>
                <CardDescription>
                  Sign electronically, then save and download as PDF or Word.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="rounded-lg border bg-muted/40 p-4 text-sm leading-relaxed">
                  I certify that the information contained in this Plan of Correction is true and accurate to
                  the best of my knowledge, and that the corrective actions described will be implemented as
                  stated.
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Signed by (Owner / Administrator)</Label>
                    <Input value={plan.owner_name} readOnly className="bg-muted" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Date Signed</Label>
                    <Input
                      type="date"
                      value={plan.date_signed ?? ""}
                      onChange={(e) => update("date_signed", e.target.value || null)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label>Provider Signature *</Label>
                  <SignaturePad
                    value={plan.provider_signature}
                    onChange={(v) => update("provider_signature", v)}
                  />
                </div>

                <Separator />

                <div className="grid sm:grid-cols-2 gap-3">
                  <Button
                    variant="outline"
                    onClick={() => exportPOCToPDF(plan)}
                    className="gap-2"
                  >
                    <FileDown className="h-4 w-4" /> Download PDF
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => exportPOCToDOCX(plan)}
                    className="gap-2"
                  >
                    <FileDown className="h-4 w-4" /> Download Word (.docx)
                  </Button>
                </div>

                <Button
                  onClick={handleSignAndSave}
                  disabled={saving}
                  className="w-full gap-2 bg-gradient-to-r from-emerald-600 to-sky-600 hover:from-emerald-700 hover:to-sky-700"
                  size="lg"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                  Sign & Save POC
                </Button>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Footer nav */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-2">
          {onCancel && (
            <Button variant="ghost" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button variant="outline" onClick={handleSaveDraft} disabled={saving} className="gap-2">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save draft
          </Button>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>
            <ChevronLeft className="h-4 w-4 mr-1" /> Back
          </Button>
          {step < STEPS.length - 1 && (
            <Button onClick={() => setStep(Math.min(STEPS.length - 1, step + 1))} className="gap-1">
              Next <ChevronRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

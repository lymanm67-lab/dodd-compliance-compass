import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CheckCircle2, XCircle, MinusCircle, Loader2, Upload, Sparkles, FileText, ArrowLeft, ArrowRight, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { SOC2_CONTROLS, type SOC2Control } from "@/lib/soc2/controls";

interface SOC2WizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onComplete?: () => void;
}

type Status = "pass" | "fail" | "not_applicable" | "in_progress";

interface WizardEntry {
  status: Status | null;
  notes: string;
  files: File[];
  autoCheckResult?: { status: string; detail: string };
}

export function SOC2Wizard({ open, onOpenChange, onComplete }: SOC2WizardProps) {
  const [step, setStep] = useState(0);
  const [testerName, setTesterName] = useState("");
  const [entries, setEntries] = useState<Record<string, WizardEntry>>({});
  const [runningCheck, setRunningCheck] = useState(false);
  const [saving, setSaving] = useState(false);

  const total = SOC2_CONTROLS.length;
  const current: SOC2Control | undefined = SOC2_CONTROLS[step];
  const progress = total > 0 ? Math.round(((step + 1) / total) * 100) : 0;

  useEffect(() => {
    if (!open) {
      setStep(0);
      setEntries({});
    }
  }, [open]);

  const updateEntry = (id: string, patch: Partial<WizardEntry>) => {
    setEntries(prev => ({
      ...prev,
      [id]: { status: null, notes: "", files: [], ...prev[id], ...patch },
    }));
  };

  const runAutoCheck = async () => {
    if (!current?.autoCheck) return;
    setRunningCheck(true);
    try {
      const { data, error } = await supabase.functions.invoke("soc2-auto-check", {
        body: { checks: [current.autoCheck] },
      });
      if (error) throw error;
      const res = data?.results?.[0];
      if (res) {
        updateEntry(current.id, {
          autoCheckResult: { status: res.status, detail: res.detail },
          status: res.status === "pass" ? "pass" : res.status === "fail" ? "fail" : null,
        });
        toast.success(`Auto-check: ${res.status.toUpperCase()}`);
      }
    } catch (e: any) {
      toast.error(`Auto-check failed: ${e.message}`);
    } finally {
      setRunningCheck(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!current) return;
    const files = Array.from(e.target.files ?? []);
    const existing = entries[current.id]?.files ?? [];
    updateEntry(current.id, { files: [...existing, ...files].slice(0, 5) });
  };

  const removeFile = (idx: number) => {
    if (!current) return;
    const files = (entries[current.id]?.files ?? []).filter((_, i) => i !== idx);
    updateEntry(current.id, { files });
  };

  const saveCurrentEntry = async (): Promise<boolean> => {
    if (!current) return false;
    const entry = entries[current.id];
    if (!entry?.status) {
      toast.error("Pick a result (Pass / Fail / N-A) before continuing.");
      return false;
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error("Please sign in to save tests.");
      return false;
    }

    // Upload files
    const evidencePaths: string[] = [];
    for (const f of entry.files) {
      const path = `${user.id}/${current.id}/${Date.now()}-${f.name}`;
      const { error: upErr } = await supabase.storage
        .from("soc2-evidence")
        .upload(path, f, { upsert: false });
      if (upErr) {
        toast.error(`Upload failed for ${f.name}: ${upErr.message}`);
        return false;
      }
      evidencePaths.push(path);
    }

    const autoCheckPayload = entry.autoCheckResult && current.autoCheck
      ? { [current.autoCheck]: entry.autoCheckResult }
      : {};

    const { error } = await supabase.from("soc2_test_runs").insert({
      user_id: user.id,
      control_id: current.id,
      control_category: current.category,
      control_name: current.name,
      status: entry.status,
      notes: entry.notes || null,
      evidence_paths: evidencePaths,
      auto_check_results: autoCheckPayload,
      tested_by_name: testerName || null,
    });
    if (error) {
      toast.error(`Save failed: ${error.message}`);
      return false;
    }
    return true;
  };

  const handleNext = async () => {
    setSaving(true);
    const ok = await saveCurrentEntry();
    setSaving(false);
    if (!ok) return;
    if (step < total - 1) {
      setStep(step + 1);
    } else {
      toast.success("All controls tested! Generate your binder from the Security page.");
      onComplete?.();
      onOpenChange(false);
    }
  };

  const handleSkip = () => {
    if (step < total - 1) setStep(step + 1);
    else onOpenChange(false);
  };

  const entry = current ? entries[current.id] : undefined;
  const passedCount = useMemo(() => Object.values(entries).filter(e => e.status === "pass").length, [entries]);

  if (!current) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            SOC 2 Self-Test Wizard
          </DialogTitle>
          <DialogDescription>
            Step {step + 1} of {total} · {passedCount} passed so far
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Progress value={progress} className="h-2" />
        </div>

        <ScrollArea className="flex-1 pr-4">
          <div className="space-y-4">
            {step === 0 && (
              <div className="space-y-2 mb-4">
                <Label htmlFor="tester">Your name (recorded on each test)</Label>
                <Input
                  id="tester"
                  value={testerName}
                  onChange={e => setTesterName(e.target.value)}
                  placeholder="Jane Smith, QA Lead"
                />
              </div>
            )}

            <div className="flex items-start justify-between gap-3">
              <div>
                <Badge variant="outline" className="mb-1">{current.category}</Badge>
                <h3 className="text-lg font-bold">{current.id} — {current.name}</h3>
                <p className="text-sm text-muted-foreground mt-1">{current.description}</p>
              </div>
            </div>

            {/* Auto-check */}
            {current.autoCheck && (
              <Alert className="border-blue-200 bg-blue-50/50">
                <Sparkles className="h-4 w-4 text-blue-600" />
                <AlertTitle className="text-sm">Automated check available</AlertTitle>
                <AlertDescription className="space-y-2 mt-1">
                  <Button size="sm" onClick={runAutoCheck} disabled={runningCheck}>
                    {runningCheck ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Sparkles className="h-3 w-3 mr-1" />}
                    Run automated check
                  </Button>
                  {entry?.autoCheckResult && (
                    <div className="text-xs p-2 rounded bg-background border">
                      <strong>{entry.autoCheckResult.status.toUpperCase()}:</strong> {entry.autoCheckResult.detail}
                    </div>
                  )}
                </AlertDescription>
              </Alert>
            )}

            {/* Test steps */}
            <div className="rounded-lg border p-3">
              <p className="font-semibold text-sm mb-2 flex items-center gap-1">
                <FileText className="h-4 w-4" /> Test steps
              </p>
              <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                {current.testSteps.map((s, i) => <li key={i}>{s}</li>)}
              </ol>
            </div>

            {/* Evidence required */}
            <div className="rounded-lg border p-3">
              <p className="font-semibold text-sm mb-2">Evidence required</p>
              <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                {current.evidenceRequired.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>

            {/* Result */}
            <div className="space-y-2">
              <Label>Test result</Label>
              <div className="flex gap-2 flex-wrap">
                <Button
                  type="button"
                  variant={entry?.status === "pass" ? "default" : "outline"}
                  size="sm"
                  onClick={() => updateEntry(current.id, { status: "pass" })}
                  className={entry?.status === "pass" ? "bg-green-600 hover:bg-green-700" : ""}
                >
                  <CheckCircle2 className="h-4 w-4 mr-1" /> Pass
                </Button>
                <Button
                  type="button"
                  variant={entry?.status === "fail" ? "default" : "outline"}
                  size="sm"
                  onClick={() => updateEntry(current.id, { status: "fail" })}
                  className={entry?.status === "fail" ? "bg-red-600 hover:bg-red-700" : ""}
                >
                  <XCircle className="h-4 w-4 mr-1" /> Fail
                </Button>
                <Button
                  type="button"
                  variant={entry?.status === "not_applicable" ? "default" : "outline"}
                  size="sm"
                  onClick={() => updateEntry(current.id, { status: "not_applicable" })}
                >
                  <MinusCircle className="h-4 w-4 mr-1" /> N/A
                </Button>
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notes / observations</Label>
              <Textarea
                id="notes"
                value={entry?.notes ?? ""}
                onChange={e => updateEntry(current.id, { notes: e.target.value })}
                placeholder="What did you observe? Any caveats?"
                rows={3}
                maxLength={10000}
              />
            </div>

            {/* Evidence upload */}
            <div className="space-y-2">
              <Label>Evidence files (screenshots, PDFs, logs)</Label>
              <div className="flex items-center gap-2">
                <Button asChild variant="outline" size="sm">
                  <label className="cursor-pointer">
                    <Upload className="h-4 w-4 mr-1" />
                    Add file
                    <input
                      type="file"
                      multiple
                      accept="image/*,application/pdf,.txt,.log,.csv,.json"
                      className="hidden"
                      onChange={handleFileSelect}
                    />
                  </label>
                </Button>
                <span className="text-xs text-muted-foreground">Up to 5 files</span>
              </div>
              {entry?.files && entry.files.length > 0 && (
                <ul className="space-y-1">
                  {entry.files.map((f, i) => (
                    <li key={i} className="text-xs flex items-center justify-between rounded bg-muted/50 px-2 py-1">
                      <span className="truncate">{f.name} ({Math.round(f.size / 1024)} KB)</span>
                      <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => removeFile(i)}>
                        <X className="h-3 w-3" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="flex-row justify-between sm:justify-between gap-2">
          <Button variant="ghost" size="sm" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0 || saving}>
            <ArrowLeft className="h-4 w-4 mr-1" /> Back
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleSkip} disabled={saving}>
              Skip
            </Button>
            <Button size="sm" onClick={handleNext} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : null}
              {step === total - 1 ? "Save & Finish" : "Save & Next"}
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

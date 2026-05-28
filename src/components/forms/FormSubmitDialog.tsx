import { useState, useEffect, FormEvent } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, Send, FileSignature } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { OperationsFormDef } from "@/config/operationsFormsRegistry";
import { SignaturePad } from "@/components/forms/SignaturePad";
import { useFormSubmissionDefaults } from "@/hooks/useFormSubmissionDefaults";

interface Props {
  form: OperationsFormDef | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmitted?: () => void;
}

export function FormSubmitDialog({ form, open, onOpenChange, onSubmitted }: Props) {
  const { user } = useAuth();
  const defaults = useFormSubmissionDefaults();
  const [submitting, setSubmitting] = useState(false);
  const [values, setValues] = useState<Record<string, any>>({});
  const [supervisorEmail, setSupervisorEmail] = useState("");
  const [supervisorName, setSupervisorName] = useState("");
  const [submittedByName, setSubmittedByName] = useState("");
  const [agencyName, setAgencyName] = useState("");
  const [signature, setSignature] = useState<string | null>(null);

  // Auto-fill once defaults arrive AND when dialog opens (only if fields are blank)
  useEffect(() => {
    if (!defaults.loaded || !open) return;
    setSubmittedByName((prev) => prev || defaults.submitterName);
    setSupervisorName((prev) => prev || defaults.supervisorName);
    setSupervisorEmail((prev) => prev || defaults.supervisorEmail);
    setAgencyName((prev) => prev || defaults.agencyName);
    setValues((prev) => ({
      _submitted_date: prev._submitted_date || new Date().toISOString().slice(0, 10),
      ...prev,
    }));
  }, [defaults, open]);

  if (!form) return null;

  const setField = (name: string, value: any) =>
    setValues((prev) => ({ ...prev, [name]: value }));

  const reset = () => {
    setValues({});
    setSupervisorEmail("");
    setSupervisorName("");
    setSignature(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("You must be signed in to submit forms");
      return;
    }
    if (form.requiresSignature && !signature) {
      toast.error("This form requires a digital signature");
      return;
    }

    // Required field validation
    for (const f of form.fields) {
      if (f.required && (values[f.name] === undefined || values[f.name] === "" || values[f.name] === null)) {
        toast.error(`Please complete: ${f.label}`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const submissionId = crypto.randomUUID();
      const submittedAt = new Date().toISOString();

      // 1. Save submission row
      const { error: insertError } = await supabase.from("form_submissions").insert({
        id: submissionId,
        user_id: user.id,
        form_key: form.key,
        form_title: form.title,
        category: form.category,
        citation: form.citation,
        submitted_by_name: submittedByName,
        submitted_by_role: user.user_metadata?.role || null,
        supervisor_email: supervisorEmail || null,
        supervisor_name: supervisorName || null,
        individual_served: values.individual_served || null,
        payload: { ...values, _agency_name: agencyName || null },
        signature_data_url: signature,
        submitted_at: submittedAt,
        email_status: supervisorEmail ? "pending" : "skipped",
      });

      if (insertError) throw insertError;

      // 2. Resolve auto-CC recipients (personal + team-default settings)
      const ccSet = new Set<string>();
      try {
        // Personal CC for this user
        const { data: personal } = await supabase
          .from("agency_notification_settings")
          .select("owner_email, designee_email, cc_self")
          .eq("scope", "user")
          .eq("user_id", user.id)
          .maybeSingle();
        if (personal) {
          if (personal.owner_email) ccSet.add(personal.owner_email.toLowerCase());
          if (personal.designee_email) ccSet.add(personal.designee_email.toLowerCase());
          if (personal.cc_self && user.email) ccSet.add(user.email.toLowerCase());
        }
        // Team CC (any team the user is a member of)
        const { data: memberRows } = await supabase
          .from("team_members")
          .select("team_id")
          .eq("user_id", user.id);
        const teamIds = (memberRows ?? []).map((r: any) => r.team_id).filter(Boolean);
        if (teamIds.length) {
          const { data: teamSettings } = await supabase
            .from("agency_notification_settings")
            .select("owner_email, designee_email, cc_self")
            .eq("scope", "team")
            .in("team_id", teamIds);
          for (const t of teamSettings ?? []) {
            if (t.owner_email) ccSet.add(t.owner_email.toLowerCase());
            if (t.designee_email) ccSet.add(t.designee_email.toLowerCase());
            if (t.cc_self && user.email) ccSet.add(user.email.toLowerCase());
          }
        }
        // Don't duplicate the supervisor email
        if (supervisorEmail) ccSet.delete(supervisorEmail.toLowerCase());
      } catch (ccErr) {
        console.warn("Failed to resolve auto-CC recipients:", ccErr);
      }

      // 3. Build email template data once
      const fieldsSummary = form.fields
        .filter((f) => values[f.name] !== undefined && values[f.name] !== "" && values[f.name] !== null)
        .map((f) => ({
          label: f.label,
          value:
            typeof values[f.name] === "boolean"
              ? values[f.name]
                ? "Yes"
                : "No"
              : String(values[f.name]),
        }));

      const templateData = {
        supervisorName: supervisorName || undefined,
        staffName: submittedByName,
        formTitle: form.title,
        category: form.category,
        citation: form.citation,
        individualServed: values.individual_served || undefined,
        submittedAt: new Date(submittedAt).toLocaleString(),
        fieldsSummary,
      };

      // 4. Fire supervisor email (if provided)
      let supervisorOk = true;
      if (supervisorEmail) {
        const { error: emailError } = await supabase.functions.invoke(
          "send-transactional-email",
          {
            body: {
              templateName: "form-submission-supervisor",
              recipientEmail: supervisorEmail,
              idempotencyKey: `form-sub-${submissionId}`,
              templateData,
            },
          }
        );
        if (emailError) {
          supervisorOk = false;
          console.warn("Email send failed (submission still saved):", emailError);
        }
      }

      // 5. Fan-out auto-CC copies (best effort)
      const ccList = Array.from(ccSet);
      if (ccList.length) {
        await Promise.allSettled(
          ccList.map((addr, idx) =>
            supabase.functions.invoke("send-transactional-email", {
              body: {
                templateName: "form-submission-supervisor",
                recipientEmail: addr,
                idempotencyKey: `form-sub-${submissionId}-cc-${idx}`,
                templateData: { ...templateData, supervisorName: "Notification Recipient" },
              },
            })
          )
        );
      }

      // 6. Toast summary
      if (supervisorEmail && supervisorOk) {
        toast.success(
          ccList.length
            ? `Submitted! Sent to ${supervisorEmail} + ${ccList.length} CC`
            : `Submitted! Notification sent to ${supervisorEmail}`
        );
      } else if (supervisorEmail && !supervisorOk) {
        toast.success("Form submitted — supervisor email queued with warning");
      } else if (ccList.length) {
        toast.success(`Form submitted — ${ccList.length} auto-CC notification(s) sent`);
      } else {
        toast.success("Form submitted successfully");
      }

      window.dispatchEvent(new CustomEvent("focusos:formSubmitted", { detail: { formTitle: form?.title || form?.name || "Form", category: form?.category, individualServed: (typeof window !== "undefined" ? undefined : undefined) } }));
      reset();
      onOpenChange(false);
      onSubmitted?.();
    } catch (err: any) {
      console.error("Form submit error:", err);
      toast.error(err.message || "Failed to submit form");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className="text-[10px]">
              {form.category}
            </Badge>
            {form.badge && (
              <Badge
                variant={form.badge.includes("Deadline") ? "destructive" : "secondary"}
                className="text-[10px]"
              >
                {form.badge}
              </Badge>
            )}
            <Badge variant="outline" className="text-[10px] bg-primary/5">
              📜 {form.citation}
            </Badge>
          </div>
          <DialogTitle className="text-xl">{form.title}</DialogTitle>
          {form.citationDetail && (
            <DialogDescription className="text-xs">{form.citationDetail}</DialogDescription>
          )}
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {defaults.loaded && (defaults.agencyName || defaults.submitterName) && (
            <div className="text-[11px] text-muted-foreground bg-emerald-50 border border-emerald-200 rounded px-2 py-1">
              ✓ Auto-filled from your agency profile — edit any field as needed
            </div>
          )}
          {/* Submitter, agency & supervisor */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-muted/40 rounded-lg border"
          >
            <div>
              <Label htmlFor="_submitter" className="text-xs">Your Name *</Label>
              <Input
                id="_submitter"
                value={submittedByName}
                onChange={(e) => setSubmittedByName(e.target.value)}
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="_agency" className="text-xs">Agency</Label>
              <Input
                id="_agency"
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                placeholder="Your agency name"
                className="mt-1"
              />
            </div>
            <div>
              <Input
                id="_supervisor_name"
                value={supervisorName}
                onChange={(e) => setSupervisorName(e.target.value)}
                placeholder="Optional"
                className="mt-1"
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="_supervisor_email" className="text-xs">
                Supervisor Email <span className="text-muted-foreground">(receives notification)</span>
              </Label>
              <Input
                id="_supervisor_email"
                type="email"
                value={supervisorEmail}
                onChange={(e) => setSupervisorEmail(e.target.value)}
                placeholder="supervisor@youragency.com"
                className="mt-1"
              />
            </div>
          </motion.div>

          {/* Dynamic fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {form.fields.map((field) => {
              const fullWidth =
                field.type === "textarea" || field.name === "individual_served";
              return (
                <div key={field.name} className={fullWidth ? "sm:col-span-2" : ""}>
                  <Label htmlFor={field.name} className="text-xs">
                    {field.label} {field.required && <span className="text-destructive">*</span>}
                  </Label>
                  {field.type === "textarea" ? (
                    <Textarea
                      id={field.name}
                      value={values[field.name] || ""}
                      onChange={(e) => setField(field.name, e.target.value)}
                      placeholder={field.placeholder}
                      required={field.required}
                      className="mt-1"
                      rows={3}
                    />
                  ) : field.type === "select" ? (
                    <Select
                      value={values[field.name] || ""}
                      onValueChange={(v) => setField(field.name, v)}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select..." />
                      </SelectTrigger>
                      <SelectContent>
                        {field.options?.map((opt) => (
                          <SelectItem key={opt} value={opt}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : field.type === "checkbox" ? (
                    <div className="flex items-center gap-2 mt-2">
                      <Checkbox
                        id={field.name}
                        checked={!!values[field.name]}
                        onCheckedChange={(v) => setField(field.name, !!v)}
                      />
                      <Label htmlFor={field.name} className="text-sm cursor-pointer">
                        {field.placeholder || "Confirm"}
                      </Label>
                    </div>
                  ) : (
                    <Input
                      id={field.name}
                      type={field.type}
                      value={values[field.name] || ""}
                      onChange={(e) =>
                        setField(
                          field.name,
                          field.type === "number" ? Number(e.target.value) : e.target.value
                        )
                      }
                      placeholder={field.placeholder}
                      required={field.required}
                      className="mt-1"
                    />
                  )}
                  {field.helpText && (
                    <p className="text-[11px] text-muted-foreground mt-1">{field.helpText}</p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Signature */}
          {form.requiresSignature && (
            <div className="border rounded-lg p-3 bg-amber-50/50 dark:bg-amber-950/10">
              <Label className="text-xs flex items-center gap-1 mb-2">
                <FileSignature className="h-3.5 w-3.5" />
                Digital Signature <span className="text-destructive">*</span>
              </Label>
              <SignaturePad value={signature} onChange={setSignature} />
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Submitting...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" /> Submit Form
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

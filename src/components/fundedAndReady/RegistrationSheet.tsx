import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Loader2 } from "lucide-react";
import { AUDIENCE_TYPES } from "@/config/fundedAndReadySeries";
import type { WebinarSession } from "@/hooks/useWebinarSeries";

const schema = z.object({
  first_name: z.string().trim().min(1).max(100),
  last_name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(320),
  phone: z.string().trim().max(50).optional().or(z.literal("")),
  audience_type: z.string().min(1, "Tell us who you are"),
  sms_opt_in: z.boolean().optional(),
}).refine(
  (d) => !d.sms_opt_in || (d.phone && /^\+?[1-9]\d{7,14}$/.test(d.phone.replace(/[\s\-().]/g, ""))),
  { message: "Enter a valid mobile number to receive SMS reminders", path: ["phone"] },
);

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  seriesId: string;
  sessions: WebinarSession[];
  defaultSessionId?: string | null;
};

export function FundedReadyRegistrationSheet({
  open, onOpenChange, seriesId, sessions, defaultSessionId,
}: Props) {
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    first_name: "", last_name: "", email: "", phone: "",
    audience_type: "",
    sms_opt_in: false,
    website: "", // honeypot
  });
  const [registrationType, setRegistrationType] =
    useState<"single" | "full_series">(defaultSessionId ? "single" : "full_series");
  const [selectedSessions, setSelectedSessions] = useState<string[]>(
    defaultSessionId ? [defaultSessionId] : [],
  );

  const toggleSession = (id: string) =>
    setSelectedSessions((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.errors[0]?.message ?? "Please complete the form");
      return;
    }
    if (registrationType === "single" && selectedSessions.length === 0) {
      toast.error("Pick at least one session");
      return;
    }
    setSubmitting(true);
    try {
      const { error } = await supabase.functions.invoke("funded-and-ready-register", {
        body: {
          ...form,
          series_id: seriesId,
          registration_type: registrationType,
          session_ids: registrationType === "single" ? selectedSessions : [],
        },
      });
      if (error) throw error;
      toast.success("You're registered! Check your email for confirmation.");
      onOpenChange(false);
    } catch (err: any) {
      console.error(err);
      toast.error(err?.message ?? "Something went wrong. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto bg-white">
        <SheetHeader>
          <SheetTitle className="text-slate-900">Register for the Series</SheetTitle>
          <SheetDescription>
            Funded and Ready: The DODD Provider Pause Financing Series. Free to attend.
          </SheetDescription>
        </SheetHeader>
        <form onSubmit={submit} className="space-y-4 mt-4">
          <input
            type="text" value={form.website}
            onChange={(e) => set("website", e.target.value)}
            className="hidden" tabIndex={-1} autoComplete="off" aria-hidden
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>First name *</Label>
              <Input value={form.first_name} onChange={(e) => set("first_name", e.target.value)} required />
            </div>
            <div>
              <Label>Last name *</Label>
              <Input value={form.last_name} onChange={(e) => set("last_name", e.target.value)} required />
            </div>
          </div>
          <div>
            <Label>Email *</Label>
            <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} required />
          </div>
          <div>
            <Label>Mobile phone {form.sms_opt_in && <span className="text-red-600">*</span>}</Label>
            <Input
              type="tel"
              placeholder="+1 555 123 4567"
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
            />
            <label className="flex items-start gap-2 mt-2 text-xs text-slate-600">
              <Checkbox
                checked={form.sms_opt_in}
                onCheckedChange={(v) => set("sms_opt_in", v === true)}
              />
              <span>
                Text me reminders for this series (confirmation, 24-hour, and 1-hour-before SMS).
                Msg &amp; data rates may apply. Reply STOP to opt out, HELP for help.
              </span>
            </label>
          </div>
          <div>
            <Label>I am a *</Label>
            <Select value={form.audience_type} onValueChange={(v) => set("audience_type", v)}>
              <SelectTrigger><SelectValue placeholder="Select…" /></SelectTrigger>
              <SelectContent>
                {AUDIENCE_TYPES.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Registration</Label>
            <RadioGroup
              value={registrationType}
              onValueChange={(v) => setRegistrationType(v as any)}
              className="space-y-2"
            >
              <label className="flex items-center gap-2 text-sm">
                <RadioGroupItem value="full_series" /> Register for the full series (recommended)
              </label>
              <label className="flex items-center gap-2 text-sm">
                <RadioGroupItem value="single" /> Pick specific sessions
              </label>
            </RadioGroup>
          </div>

          {registrationType === "single" && (
            <div className="space-y-2 max-h-64 overflow-y-auto border rounded-md p-3">
              {sessions.map((s) => (
                <label key={s.id} className="flex items-start gap-2 text-sm">
                  <Checkbox
                    checked={selectedSessions.includes(s.id)}
                    onCheckedChange={() => toggleSession(s.id)}
                  />
                  <span>
                    <span className="font-medium">
                      {new Date(s.scheduled_at).toLocaleDateString(undefined, {
                        month: "short", day: "numeric", year: "numeric",
                      })}
                    </span>{" "}— {s.title}
                  </span>
                </label>
              ))}
            </div>
          )}

          <Button type="submit" disabled={submitting} className="w-full" size="lg">
            {submitting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Registering…</> : "Reserve My Spot"}
          </Button>
          <p className="text-xs text-slate-500 text-center">
            Free to attend. We respect your inbox.
          </p>
        </form>
      </SheetContent>
    </Sheet>
  );
}

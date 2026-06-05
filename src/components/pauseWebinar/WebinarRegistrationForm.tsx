import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  PROVIDER_TYPES, CURRENT_STATUS_OPTIONS, BIGGEST_CONCERNS,
} from "@/config/pauseWebinar";
import { Loader2 } from "lucide-react";

const schema = z.object({
  first_name: z.string().trim().min(1, "Required").max(100),
  last_name: z.string().trim().min(1, "Required").max(100),
  email: z.string().trim().email("Invalid email").max(320),
  phone: z.string().trim().max(50).optional().or(z.literal("")),
  provider_type: z.string().min(1, "Select a provider type"),
  current_status: z.string().min(1, "Select your status"),
  county: z.string().trim().max(100).optional().or(z.literal("")),
  biggest_concern: z.string().optional().or(z.literal("")),
});

export function WebinarRegistrationForm() {
  const nav = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    first_name: "", last_name: "", email: "", phone: "",
    provider_type: "", current_status: "", county: "",
    biggest_concern: "",
    currently_certified: false,
    planned_to_apply: false,
    wants_readiness_call: false,
    website: "", // honeypot
  });

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.errors[0]?.message ?? "Please complete the form");
      return;
    }
    setSubmitting(true);
    try {
      const { error } = await supabase.functions.invoke("webinar-pause-lead-capture", {
        body: form,
      });
      if (error) throw error;
      toast.success("Registered! Check your email for details.");
      nav("/webinars/dodd-pause-readiness/confirmation");
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const inp = "!bg-white !text-slate-900 !border-slate-300";

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <input
        type="text"
        name="website"
        value={form.website}
        onChange={(e) => set("website", e.target.value)}
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <Label className="text-slate-700">First name *</Label>
          <Input className={inp} value={form.first_name} onChange={(e) => set("first_name", e.target.value)} required />
        </div>
        <div>
          <Label className="text-slate-700">Last name *</Label>
          <Input className={inp} value={form.last_name} onChange={(e) => set("last_name", e.target.value)} required />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <Label className="text-slate-700">Email *</Label>
          <Input type="email" className={inp} value={form.email} onChange={(e) => set("email", e.target.value)} required />
        </div>
        <div>
          <Label className="text-slate-700">Phone</Label>
          <Input type="tel" className={inp} value={form.phone} onChange={(e) => set("phone", e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <Label className="text-slate-700">Provider type *</Label>
          <Select value={form.provider_type} onValueChange={(v) => set("provider_type", v)}>
            <SelectTrigger className={inp}><SelectValue placeholder="Select…" /></SelectTrigger>
            <SelectContent>
              {PROVIDER_TYPES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-slate-700">Current status *</Label>
          <Select value={form.current_status} onValueChange={(v) => set("current_status", v)}>
            <SelectTrigger className={inp}><SelectValue placeholder="Select…" /></SelectTrigger>
            <SelectContent>
              {CURRENT_STATUS_OPTIONS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <Label className="text-slate-700">County</Label>
          <Input className={inp} value={form.county} onChange={(e) => set("county", e.target.value)} placeholder="e.g., Franklin" />
        </div>
        <div>
          <Label className="text-slate-700">Biggest concern</Label>
          <Select value={form.biggest_concern} onValueChange={(v) => set("biggest_concern", v)}>
            <SelectTrigger className={inp}><SelectValue placeholder="Select…" /></SelectTrigger>
            <SelectContent>
              {BIGGEST_CONCERNS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2 pt-1">
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <Checkbox checked={form.currently_certified} onCheckedChange={(v) => set("currently_certified", !!v)} />
          I am currently a certified DODD provider
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <Checkbox checked={form.planned_to_apply} onCheckedChange={(v) => set("planned_to_apply", !!v)} />
          I was planning to apply as a DODD provider
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <Checkbox checked={form.wants_readiness_call} onCheckedChange={(v) => set("wants_readiness_call", !!v)} />
          Yes, I'd like a Provider Pause Readiness Call
        </label>
      </div>

      <Button type="submit" size="lg" disabled={submitting} className="w-full">
        {submitting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Registering…</> : "Register for the Webinar Series"}
      </Button>
      <p className="text-xs text-slate-500 text-center">
        Free to attend. We respect your inbox.
      </p>
    </form>
  );
}

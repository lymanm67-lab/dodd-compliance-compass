import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { SERVICE_LINES } from "@/config/pausePrep";
import { OHIO_COUNTIES } from "@/constants/ohioCounties";

interface AspiringLeadFormProps {
  refUserId?: string | null;
  utmSource?: string | null;
  utmCampaign?: string | null;
  onSuccess?: () => void;
  ctaLabel?: string;
}

export function AspiringLeadForm({
  refUserId,
  utmSource,
  utmCampaign,
  onSuccess,
  ctaLabel = "Start My 6-Month Prep Track",
}: AspiringLeadFormProps) {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [county, setCounty] = useState("");
  const [serviceLine, setServiceLine] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      toast.error("Name and email are required");
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("aspiring-lead-capture", {
        body: {
          full_name: fullName,
          email,
          county: county || null,
          service_line: serviceLine || null,
          referrer_user_id: refUserId || null,
          utm_source: utmSource || null,
          utm_campaign: utmCampaign || null,
          website,
        },
      });
      if (error || (data && (data as any).error)) {
        throw new Error((data as any)?.error || error?.message || "Could not submit");
      }
      toast.success("You're in! Check your email shortly for the roadmap.");
      onSuccess?.();
      // Hand off to signup with prefilled email
      setTimeout(() => navigate(`/agency-auth?email=${encodeURIComponent(email)}`), 800);
    } catch (err: any) {
      toast.error(err?.message || "Could not submit");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 [&_label]:text-slate-900 [&_input]:!bg-white [&_input]:!text-slate-900 [&_input]:!border-slate-300 [&_button[role=combobox]]:!bg-white [&_button[role=combobox]]:!text-slate-900 [&_button[role=combobox]]:!border-slate-300">

      {/* Honeypot */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />

      <div className="space-y-2">
        <Label htmlFor="ap_name">Full name *</Label>
        <Input id="ap_name" value={fullName} onChange={(e) => setFullName(e.target.value)} required maxLength={120} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="ap_email">Email *</Label>
        <Input id="ap_email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={255} />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="ap_county">Ohio county</Label>
          <Select value={county} onValueChange={setCounty}>
            <SelectTrigger id="ap_county"><SelectValue placeholder="Select county" /></SelectTrigger>
            <SelectContent className="max-h-64">
              {OHIO_COUNTIES.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="ap_svc">Service line</Label>
          <Select value={serviceLine} onValueChange={setServiceLine}>
            <SelectTrigger id="ap_svc"><SelectValue placeholder="What will you offer?" /></SelectTrigger>
            <SelectContent>
              {SERVICE_LINES.map((s) => (
                <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button type="submit" disabled={loading} className="w-full" size="lg">
        {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
        {ctaLabel}
      </Button>
      <p className="text-xs text-muted-foreground text-center">
        Free during the DODD pause. No credit card. Unsubscribe any time.
      </p>
    </form>
  );
}

import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, Users, Clock, ShieldCheck, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function EnterpriseTrialPage() {
  const [form, setForm] = useState({
    full_name: "", email: "", agency_name: "", phone: "", county: "", website: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("start-enterprise-trial", { body: form });
      if (error || (data as any)?.error) {
        toast.error((data as any)?.error ?? error?.message ?? "Could not start trial");
        return;
      }
      setSuccess(true);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Start your 15-day Enterprise trial — FocusOS™</title>
        <meta name="description" content="Test-drive FocusOS™ Enterprise free for 15 days. Full feature access, unlimited team seats, no credit card required." />
        <link rel="canonical" href="https://focusosapp.com/enterprise-trial" />
      </Helmet>

      <div className="force-light-theme min-h-screen bg-gradient-to-br from-teal-50 via-white to-blue-50 text-slate-900">
        <div className="max-w-5xl mx-auto px-4 py-12 md:py-20">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-100 text-teal-800 text-xs font-semibold mb-4">
              <Sparkles className="w-3.5 h-3.5" /> 15-day Enterprise trial · No credit card
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
              Test-drive FocusOS™ Enterprise free for 15 days
            </h1>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Full Enterprise access for you and your entire team. Invite unlimited employees during your trial. No payment info required.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <Card>
              <CardContent className="p-6 space-y-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <CheckCircle2 className="text-teal-600" /> What's included
                </h2>
                <ul className="space-y-3 text-sm text-slate-700">
                  <li className="flex gap-3"><Users className="w-5 h-5 text-teal-600 shrink-0" /><span><strong>Unlimited team seats</strong> — invite your whole agency, no per-seat fees during trial.</span></li>
                  <li className="flex gap-3"><Sparkles className="w-5 h-5 text-teal-600 shrink-0" /><span><strong>Full Enterprise features</strong> — EVV, billing, HR hub, compliance suite, all modules unlocked.</span></li>
                  <li className="flex gap-3"><Clock className="w-5 h-5 text-teal-600 shrink-0" /><span><strong>15 full days</strong> to evaluate with your real workflow.</span></li>
                  <li className="flex gap-3"><ShieldCheck className="w-5 h-5 text-teal-600 shrink-0" /><span><strong>HIPAA-ready</strong>. Your trial data is yours; export anytime.</span></li>
                </ul>
                <div className="border-t pt-4 text-xs text-slate-500">
                  Admin/owner-only tools (Command Center, billing config, role management) unlock when you convert to a paid Enterprise plan.
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                {success ? (
                  <div className="text-center space-y-3 py-8">
                    <CheckCircle2 className="w-12 h-12 text-teal-600 mx-auto" />
                    <h3 className="text-xl font-bold">Check your email</h3>
                    <p className="text-sm text-slate-600">
                      We sent a magic sign-in link to <strong>{form.email}</strong>. Click it to access your Enterprise trial workspace.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={submit} className="space-y-4">
                    <h2 className="text-xl font-bold mb-2">Start your trial</h2>
                    {/* honeypot */}
                    <input type="text" name="website" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} style={{ display: "none" }} tabIndex={-1} autoComplete="off" />
                    <div>
                      <Label>Your name *</Label>
                      <Input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
                    </div>
                    <div>
                      <Label>Work email *</Label>
                      <Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                    </div>
                    <div>
                      <Label>Agency name *</Label>
                      <Input required value={form.agency_name} onChange={(e) => setForm({ ...form, agency_name: e.target.value })} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>Phone</Label>
                        <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                      </div>
                      <div>
                        <Label>County</Label>
                        <Input value={form.county} onChange={(e) => setForm({ ...form, county: e.target.value })} />
                      </div>
                    </div>
                    <Button type="submit" disabled={submitting} size="lg" className="w-full">
                      {submitting ? "Starting..." : "Start 15-day Enterprise trial"}
                    </Button>
                    <p className="text-xs text-slate-500 text-center">
                      One trial per agency. By starting a trial you agree to our terms.
                    </p>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}

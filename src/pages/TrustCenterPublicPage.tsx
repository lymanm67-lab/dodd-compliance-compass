import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { ShieldCheck, Lock, FileCheck, Award, Mail, Globe, Phone, CheckCircle2, Loader2, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type TrustCenter = {
  id: string;
  user_id: string;
  slug: string;
  agency_name: string;
  tagline: string | null;
  logo_url: string | null;
  primary_color: string;
  contact_email: string | null;
  contact_phone: string | null;
  website_url: string | null;
  show_hipaa: boolean;
  show_soc2: boolean;
  show_baa: boolean;
  show_mui_stats: boolean;
  show_certifications: boolean;
  custom_intro: string | null;
};

type Section = {
  id: string;
  section_type: string;
  title: string;
  body: string | null;
  icon: string | null;
  is_gated: boolean;
  sort_order: number;
};

const CERTIFICATIONS = [
  { key: "show_hipaa", label: "HIPAA Compliant", icon: ShieldCheck, color: "bg-emerald-500" },
  { key: "show_soc2", label: "SOC 2 Type II", icon: Award, color: "bg-blue-500" },
  { key: "show_baa", label: "BAA Available", icon: FileCheck, color: "bg-violet-500" },
] as const;

export default function TrustCenterPublicPage() {
  const { slug } = useParams<{ slug: string }>();
  const [tc, setTc] = useState<TrustCenter | null>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);
  const [requestOpen, setRequestOpen] = useState(false);
  const [requestDoc, setRequestDoc] = useState("");
  const [form, setForm] = useState({ name: "", email: "", company: "", purpose: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!slug) return;
    (async () => {
      const { data: center, error } = await supabase
        .from("trust_centers")
        .select("*")
        .eq("slug", slug)
        .eq("is_published", true)
        .maybeSingle();
      if (error || !center) {
        setLoading(false);
        return;
      }
      setTc(center as TrustCenter);
      const { data: secs } = await supabase
        .from("trust_center_sections")
        .select("*")
        .eq("trust_center_id", center.id)
        .eq("is_visible", true)
        .order("sort_order");
      setSections((secs as Section[]) ?? []);
      setLoading(false);
    })();
  }, [slug]);

  const submitRequest = async () => {
    if (!tc) return;
    if (!form.name || !form.email || !requestDoc) {
      toast.error("Name, email, and document are required");
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from("trust_center_doc_requests").insert({
      trust_center_id: tc.id,
      owner_user_id: tc.user_id,
      requester_name: form.name,
      requester_email: form.email,
      requester_company: form.company || null,
      document_requested: requestDoc,
      purpose: form.purpose || null,
    });
    setSubmitting(false);
    if (error) {
      toast.error("Could not submit request");
      return;
    }
    toast.success("Request submitted — the team will follow up via email");
    setRequestOpen(false);
    setForm({ name: "", email: "", company: "", purpose: "" });
    setRequestDoc("");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!tc) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <Card className="max-w-md text-center">
          <CardContent className="p-8 space-y-3">
            <ShieldCheck className="h-10 w-10 mx-auto text-muted-foreground" />
            <h1 className="text-xl font-semibold">Trust Center not found</h1>
            <p className="text-sm text-muted-foreground">
              This page may be unpublished or the link is incorrect.
            </p>
            <Button asChild variant="outline">
              <Link to="/">Go home</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const activeCerts = CERTIFICATIONS.filter(c => (tc as any)[c.key]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
      <Helmet>
        <title>{tc.agency_name} — Trust Center</title>
        <meta name="description" content={tc.tagline ?? `Security, compliance, and certifications for ${tc.agency_name}.`} />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          "name": tc.agency_name,
          "url": tc.website_url ?? undefined,
          "email": tc.contact_email ?? undefined,
          "telephone": tc.contact_phone ?? undefined,
        })}</script>
      </Helmet>

      {/* Hero */}
      <header
        className="relative overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${tc.primary_color} 0%, ${tc.primary_color}dd 100%)` }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.15),transparent_50%)]" />
        <div className="relative max-w-5xl mx-auto px-6 py-16 md:py-24 text-white">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="flex items-center gap-4 mb-6">
              {tc.logo_url ? (
                <img src={tc.logo_url} alt={tc.agency_name} className="h-14 w-14 rounded-xl bg-white/10 p-2" />
              ) : (
                <div className="h-14 w-14 rounded-xl bg-white/10 flex items-center justify-center">
                  <ShieldCheck className="h-7 w-7" />
                </div>
              )}
              <Badge className="bg-white/15 text-white border-white/20 hover:bg-white/20">
                <Lock className="h-3 w-3 mr-1" /> Verified Trust Center
              </Badge>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-3">{tc.agency_name}</h1>
            {tc.tagline && <p className="text-lg md:text-xl text-white/85 max-w-2xl">{tc.tagline}</p>}
          </motion.div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12 space-y-10">
        {/* Intro */}
        {tc.custom_intro && (
          <Card>
            <CardContent className="p-6">
              <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{tc.custom_intro}</p>
            </CardContent>
          </Card>
        )}

        {/* Certifications */}
        {tc.show_certifications && activeCerts.length > 0 && (
          <section>
            <h2 className="text-2xl font-semibold text-slate-900 mb-4">Certifications & Compliance</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {activeCerts.map((cert, i) => (
                <motion.div
                  key={cert.key}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                >
                  <Card className="border-2 hover:shadow-lg transition-shadow">
                    <CardContent className="p-5 flex items-start gap-3">
                      <div className={`h-10 w-10 rounded-lg ${cert.color} flex items-center justify-center flex-shrink-0`}>
                        <cert.icon className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900">{cert.label}</div>
                        <div className="text-xs text-slate-600 flex items-center gap-1 mt-1">
                          <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Active
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* Custom Sections */}
        {sections.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-slate-900">Security & Operations</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sections.map(s => (
                <Card key={s.id}>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <FileText className="h-4 w-4 text-slate-500" />
                      {s.title}
                      {s.is_gated && <Badge variant="outline" className="ml-auto text-xs"><Lock className="h-3 w-3 mr-1" />Gated</Badge>}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {s.body && <p className="text-sm text-slate-700 whitespace-pre-wrap">{s.body}</p>}
                    {s.is_gated && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => { setRequestDoc(s.title); setRequestOpen(true); }}
                      >
                        Request Access
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Documents CTA */}
        <Card className="bg-gradient-to-br from-slate-900 to-slate-800 text-white border-0">
          <CardContent className="p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-semibold mb-1">Need policy documents or a BAA?</h3>
              <p className="text-slate-300 text-sm">Request controlled access to our compliance library.</p>
            </div>
            <Dialog open={requestOpen} onOpenChange={setRequestOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="bg-white text-slate-900 hover:bg-slate-100" onClick={() => setRequestDoc("General compliance package")}>
                  Request Documents
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Request Document Access</DialogTitle>
                  <DialogDescription>
                    {tc.agency_name} will review your request and follow up via email.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-3">
                  <div>
                    <Label>Document requested *</Label>
                    <Input value={requestDoc} onChange={e => setRequestDoc(e.target.value)} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Your name *</Label>
                      <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                    </div>
                    <div>
                      <Label>Work email *</Label>
                      <Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <Label>Company</Label>
                    <Input value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} />
                  </div>
                  <div>
                    <Label>Purpose</Label>
                    <Textarea rows={3} value={form.purpose} onChange={e => setForm({ ...form, purpose: e.target.value })} />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setRequestOpen(false)}>Cancel</Button>
                  <Button onClick={submitRequest} disabled={submitting}>
                    {submitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                    Submit Request
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>

        {/* Contact */}
        {(tc.contact_email || tc.contact_phone || tc.website_url) && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Contact</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-4 text-sm text-slate-700">
              {tc.contact_email && (
                <a className="flex items-center gap-2 hover:text-slate-900" href={`mailto:${tc.contact_email}`}>
                  <Mail className="h-4 w-4" /> {tc.contact_email}
                </a>
              )}
              {tc.contact_phone && (
                <a className="flex items-center gap-2 hover:text-slate-900" href={`tel:${tc.contact_phone}`}>
                  <Phone className="h-4 w-4" /> {tc.contact_phone}
                </a>
              )}
              {tc.website_url && (
                <a className="flex items-center gap-2 hover:text-slate-900" href={tc.website_url} target="_blank" rel="noreferrer">
                  <Globe className="h-4 w-4" /> {tc.website_url.replace(/^https?:\/\//, "")}
                </a>
              )}
            </CardContent>
          </Card>
        )}
      </main>

      <footer className="border-t bg-white">
        <div className="max-w-5xl mx-auto px-6 py-6 text-xs text-slate-500 flex items-center justify-between">
          <span>© {new Date().getFullYear()} {tc.agency_name}</span>
          <span className="flex items-center gap-1">
            Powered by <Link to="/" className="font-medium text-slate-700 hover:underline">FocusOS</Link>
          </span>
        </div>
      </footer>
    </div>
  );
}

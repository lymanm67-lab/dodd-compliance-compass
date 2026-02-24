import { useState } from "react";
import { useParams, Navigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Shield, ArrowRight, CheckCircle2, FileText, Wrench, GraduationCap } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type ResourceSlug = "workflow-kit" | "training" | "checklist";

const resourceContent: Record<ResourceSlug, {
  title: string;
  seoTitle: string;
  seoDesc: string;
  heroHeadline: string;
  heroSub: string;
  icon: typeof FileText;
  bullets: string[];
  ctaLabel: string;
  thankYouHeadline: string;
  thankYouBody: string;
}> = {
  "workflow-kit": {
    title: "Compliance Workflow Kit",
    seoTitle: "Free DODD Compliance Workflow Kit | FocusOS",
    seoDesc: "Download the compliance workflow kit for DODD agency admins. Tracking templates, audit prep checklists, and implementation workflows.",
    heroHeadline: "The Compliance Workflow Kit",
    heroSub: "Tracking templates, audit prep workflows, and implementation checklists built for DODD agency admins and managers.",
    icon: Wrench,
    bullets: [
      "Weekly compliance tracking spreadsheet",
      "Audit prep timeline and task list",
      "Staff documentation workflow template",
      "Incident reporting quick-reference guide",
    ],
    ctaLabel: "Send me the Workflow Kit",
    thankYouHeadline: "Check your inbox.",
    thankYouBody: "The Compliance Workflow Kit is on its way. Look for an email from FocusOS in the next few minutes.",
  },
  training: {
    title: "Staff Training Resources",
    seoTitle: "Free DODD Staff Training Resources | FocusOS",
    seoDesc: "Practical training resources for DSPs, QIDPs, and trainers. Documentation tips, shift checklists, and what to escalate.",
    heroHeadline: "Practical Training Resources",
    heroSub: "Documentation tips, shift checklists, and escalation guides built for DSPs, QIDPs, and frontline staff.",
    icon: GraduationCap,
    bullets: [
      "Shift documentation quick-start guide",
      "What to escalate (and how) cheat sheet",
      "Training log template for new hires",
      "Common compliance mistakes to avoid",
    ],
    ctaLabel: "Send me the Training Resources",
    thankYouHeadline: "You are all set.",
    thankYouBody: "The training resources are on their way to your inbox. Share them with your team.",
  },
  checklist: {
    title: "Fix It This Week Checklist",
    seoTitle: "Fix It This Week DODD Checklist | FocusOS",
    seoDesc: "The Fix It This Week checklist for DODD agency owners. Five high-impact compliance fixes you can complete before your next audit.",
    heroHeadline: "The Fix It This Week Checklist",
    heroSub: "Five high-impact compliance fixes you can complete this week — before your next audit surprises you.",
    icon: FileText,
    bullets: [
      "5 fixes ranked by audit risk impact",
      "Step-by-step instructions for each fix",
      "Evidence documentation templates",
      "Timeline to complete all five in one week",
    ],
    ctaLabel: "Send me the Checklist",
    thankYouHeadline: "It is on the way.",
    thankYouBody: "Check your inbox for the Fix It This Week checklist. Start with Fix #1 — it takes under 30 minutes.",
  },
};

const validSlugs: ResourceSlug[] = ["workflow-kit", "training", "checklist"];

export default function ResourceLeadMagnetPage() {
  const { slug } = useParams<{ slug: string }>();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!slug || !validSlugs.includes(slug as ResourceSlug)) {
    return <Navigate to="/role" replace />;
  }

  const resource = resourceContent[slug as ResourceSlug];
  const Icon = resource.icon;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      // Save to role_selections as a resource download lead
      const params = new URLSearchParams(window.location.search);
      await supabase.from("role_selections").insert({
        role: slug === "workflow-kit" ? "admin" : slug === "checklist" ? "owner" : "staff",
        email,
        utm_source: params.get("utm_source"),
        utm_medium: params.get("utm_medium"),
        utm_campaign: params.get("utm_campaign"),
        referrer: document.referrer || null,
        page_url: window.location.href,
        device_type: /Mobi/i.test(navigator.userAgent) ? "mobile" : "desktop",
      });

      setSubmitted(true);
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <>
        <Helmet>
          <title>{resource.seoTitle}</title>
          <meta name="description" content={resource.seoDesc} />
        </Helmet>
        <div className="min-h-screen bg-background flex items-center justify-center px-4 py-16">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md text-center"
          >
            <CheckCircle2 className="h-16 w-16 text-primary mx-auto mb-6" />
            <h1 className="text-3xl font-bold text-foreground mb-3">{resource.thankYouHeadline}</h1>
            <p className="text-muted-foreground text-lg mb-8">{resource.thankYouBody}</p>
            <Button asChild variant="outline" size="lg">
              <a href="/role">← Back to FocusOS</a>
            </Button>
          </motion.div>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>{resource.seoTitle}</title>
        <meta name="description" content={resource.seoDesc} />
      </Helmet>

      <div className="min-h-screen bg-background flex items-center justify-center px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-lg"
        >
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-medium mb-6">
              <Shield className="h-4 w-4" />
              FocusOS
            </div>

            <div className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Icon className="h-7 w-7 text-primary" />
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-3">
              {resource.heroHeadline}
            </h1>
            <p className="text-muted-foreground text-lg">
              {resource.heroSub}
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6 mb-6">
            <p className="text-sm font-semibold text-foreground mb-3">What you will get:</p>
            <ul className="space-y-2.5">
              {resource.bullets.map((b, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                  {b}
                </li>
              ))}
            </ul>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <Input
              type="email"
              placeholder="Your best email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12 text-base"
              required
            />
            <Button type="submit" size="xl" className="w-full" disabled={loading}>
              {resource.ctaLabel}
              <ArrowRight className="h-5 w-5" />
            </Button>
          </form>

          <p className="text-xs text-muted-foreground mt-8 text-center leading-relaxed">
            No spam. Unsubscribe anytime. This is not official guidance from DODD.
          </p>
        </motion.div>
      </div>
    </>
  );
}

import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Building2, ClipboardList, Users, X, ArrowRight, Loader2, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useRolePageConfig } from "@/hooks/useRolePageConfig";
import { useAnalytics } from "@/hooks/useAnalytics";
import { cn } from "@/lib/utils";

type Role = "owner" | "admin" | "staff";

function getDeviceType(): string {
  const w = window.innerWidth;
  if (w < 768) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

export default function RoleSelectorPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { data: config, isLoading: configLoading } = useRolePageConfig();
  const { track } = useAnalytics();

  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [submitting, setSubmitting] = useState(false);

  const utmSource = searchParams.get("utm_source");
  const utmMedium = searchParams.get("utm_medium");
  const utmCampaign = searchParams.get("utm_campaign");
  const utmContent = searchParams.get("utm_content");
  const utmTerm = searchParams.get("utm_term");
  const emailFromUrl = searchParams.get("email");

  const headline = config?.headline || "Quick question so I send you the right DODD resources";
  const subheadline = config?.subheadline || "Pick the option that best fits your role. This takes 5 seconds and helps me send you the right tools, invites, and updates.";

  const roles: {
    role: Role;
    icon: typeof Building2;
    titleKey: "owner_button_title" | "admin_button_title" | "staff_button_title";
    descKey: "owner_button_desc" | "admin_button_desc" | "staff_button_desc";
    defaultTitle: string;
    defaultDesc: string;
    gradient: string;
  }[] = [
    {
      role: "owner",
      icon: Building2,
      titleKey: "owner_button_title",
      descKey: "owner_button_desc",
      defaultTitle: "I own or run a DODD agency",
      defaultDesc: "Get the Audit Ready Clinic invite and the Fix It This Week checklist.",
      gradient: "from-primary to-blue-700",
    },
    {
      role: "admin",
      icon: ClipboardList,
      titleKey: "admin_button_title",
      descKey: "admin_button_desc",
      defaultTitle: "I am an admin or manager",
      defaultDesc: "Get workflows, tracking tools, and implementation tips that keep you ready year round.",
      gradient: "from-blue-600 to-indigo-700",
    },
    {
      role: "staff",
      icon: Users,
      titleKey: "staff_button_title",
      descKey: "staff_button_desc",
      defaultTitle: "I am staff (DSP, QIDP, trainer, etc.)",
      defaultDesc: "Get practical training resources, documentation tips, and what to send your leadership team.",
      gradient: "from-indigo-600 to-violet-700",
    },
  ];

  async function handleRoleClick(role: Role) {
    setSelectedRole(role);
    track("role_selected", { role });

    // If email already available from URL, skip modal
    if (emailFromUrl) {
      await submitSelection(role, emailFromUrl);
    } else {
      setShowEmailModal(true);
    }
  }

  async function submitSelection(role: Role, submittedEmail?: string) {
    setSubmitting(true);
    try {
      const record = {
        role,
        email: submittedEmail || null,
        utm_source: utmSource,
        utm_medium: utmMedium,
        utm_campaign: utmCampaign,
        utm_content: utmContent,
        utm_term: utmTerm,
        referrer: document.referrer || null,
        page_url: window.location.href,
        device_type: getDeviceType(),
      };

      await supabase.from("role_selections").insert(record);

      // Fire webhook if configured
      const webhookUrl = config?.webhook_url;
      if (webhookUrl) {
        try {
          await fetch(webhookUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: submittedEmail || null,
              role,
              utm_source: utmSource,
              utm_medium: utmMedium,
              utm_campaign: utmCampaign,
              source_page: window.location.href,
              timestamp: new Date().toISOString(),
            }),
            mode: "no-cors",
          });
        } catch {
          // Silent fail for webhook
        }
      }

      navigate(`/thanks/${role}`);
    } catch {
      navigate(`/thanks/${role}`);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedRole) return;
    await submitSelection(selectedRole, email || undefined);
  }

  async function handleSkip() {
    if (!selectedRole) return;
    await submitSelection(selectedRole);
  }

  if (configLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Choose Your Role | FocusOS DODD Resources</title>
        <meta name="description" content="Select your role to get personalized DODD compliance resources, tools, and invites tailored to agency owners, admins, and staff." />
      </Helmet>

      <div className="min-h-screen bg-background flex flex-col">
        <main id="main-content" className="flex-1 flex items-center justify-center px-4 py-12 sm:py-16">
          <div className="w-full max-w-xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center mb-10"
            >
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-medium mb-6">
                <Shield className="h-4 w-4" />
                FocusOS
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground leading-tight mb-4">
                {headline}
              </h1>
              <p className="text-muted-foreground text-base sm:text-lg max-w-md mx-auto">
                {subheadline}
              </p>
            </motion.div>

            <div className="space-y-4">
              {roles.map((r, i) => {
                const Icon = r.icon;
                return (
                  <motion.button
                    key={r.role}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.15 * (i + 1) }}
                    onClick={() => handleRoleClick(r.role)}
                    disabled={submitting}
                    className={cn(
                      "w-full text-left rounded-xl p-5 sm:p-6 transition-all duration-200",
                      "bg-gradient-to-r text-white shadow-lg",
                      "hover:scale-[1.02] hover:shadow-xl active:scale-[0.99]",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                      "disabled:opacity-70 disabled:pointer-events-none",
                      r.gradient
                    )}
                  >
                    <div className="flex items-start gap-4">
                      <div className="bg-white/20 rounded-lg p-2.5 mt-0.5 shrink-0">
                        <Icon className="h-6 w-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-lg sm:text-xl font-bold leading-tight">
                            {config?.[r.titleKey] || r.defaultTitle}
                          </span>
                          <ArrowRight className="h-5 w-5 shrink-0 opacity-70" />
                        </div>
                        <p className="text-white/80 text-sm sm:text-base mt-1.5 leading-relaxed">
                          {config?.[r.descKey] || r.defaultDesc}
                        </p>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="text-center text-xs text-muted-foreground mt-8 max-w-sm mx-auto leading-relaxed"
            >
              No spam. Unsubscribe anytime. This is not official guidance from DODD. It is education and best practice support.
            </motion.p>
          </div>
        </main>

        {/* Email capture modal */}
        {showEmailModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-card rounded-2xl shadow-2xl p-6 sm:p-8 w-full max-w-md relative"
            >
              <button
                onClick={() => { setShowEmailModal(false); setSelectedRole(null); }}
                className="absolute top-3 right-3 text-muted-foreground hover:text-foreground p-1"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>

              <h2 className="text-xl font-bold text-foreground mb-2">
                Where should I send your resources?
              </h2>
              <p className="text-muted-foreground text-sm mb-6">
                Enter your email so I can send the right tools and invites.
              </p>

              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <Input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoFocus
                  className="h-12 text-base"
                />
                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 text-base font-bold"
                  variant="gold"
                >
                  {submitting ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    "Send me the right resources"
                  )}
                </Button>
              </form>

              <button
                onClick={handleSkip}
                disabled={submitting}
                className="w-full text-center text-sm text-muted-foreground hover:text-foreground mt-4 py-2 transition-colors"
              >
                Skip for now
              </button>
            </motion.div>
          </div>
        )}
      </div>
    </>
  );
}

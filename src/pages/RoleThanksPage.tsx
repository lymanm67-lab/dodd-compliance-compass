import { useParams, Navigate, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { CheckCircle2, ArrowRight, Share2, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRolePageConfig } from "@/hooks/useRolePageConfig";
import { useAnalytics } from "@/hooks/useAnalytics";
import { useEffect } from "react";
import { toast } from "sonner";

type Role = "owner" | "admin" | "staff";

const roleContent: Record<Role, { header: string; body: string; seoTitle: string; seoDesc: string }> = {
  owner: {
    header: "You are in.",
    body: "Check your inbox for the Audit Ready Clinic invite.",
    seoTitle: "You're In | Audit Ready Clinic",
    seoDesc: "You've been registered for the Audit Ready Clinic. Check your inbox for the invite and the Fix It This Week checklist.",
  },
  admin: {
    header: "Got it.",
    body: "I will send you the tracking and workflow resources.",
    seoTitle: "Got It | Admin Resources",
    seoDesc: "Compliance tracking tools and workflow resources are on the way to your inbox.",
  },
  staff: {
    header: "Thanks.",
    body: "I will send practical training resources you can use right away.",
    seoTitle: "Thanks | Staff Resources",
    seoDesc: "Practical DODD training resources and documentation tips are on the way.",
  },
};

export default function RoleThanksPage() {
  const { role } = useParams<{ role: string }>();
  const { data: config } = useRolePageConfig();
  const { trackConversion } = useAnalytics();

  useEffect(() => {
    if (role && ["owner", "admin", "staff"].includes(role)) {
      trackConversion(`thanks_${role}_view`);
    }
  }, [role, trackConversion]);

  if (!role || !["owner", "admin", "staff"].includes(role)) {
    return <Navigate to="/role" replace />;
  }

  const r = role as Role;
  const content = roleContent[r];

  const ownerPrimaryCta = config?.owner_primary_cta_url || "#";
  const ownerSecondaryCta = config?.owner_secondary_cta_url || "#";
  const adminPrimaryCta = config?.admin_primary_cta_url || "#";
  const staffPrimaryCta = config?.staff_primary_cta_url || "#";
  const shareMessage = config?.default_share_message || "Check out FocusOS for DODD compliance resources:";

  async function handleShare() {
    const shareData = {
      title: "FocusOS DODD Resources",
      text: shareMessage,
      url: `${window.location.origin}/role`,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // User cancelled
      }
    } else {
      await navigator.clipboard.writeText(`${shareMessage} ${shareData.url}`);
      toast.success("Link copied to clipboard!");
    }
  }

  return (
    <>
      <Helmet>
        <title>{content.seoTitle}</title>
        <meta name="description" content={content.seoDesc} />
      </Helmet>

      <div className="min-h-screen bg-background flex items-center justify-center px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md text-center"
        >
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <Shield className="h-4 w-4" />
            FocusOS
          </div>

          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="mx-auto mb-6"
          >
            <CheckCircle2 className="h-16 w-16 text-primary mx-auto" />
          </motion.div>

          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-3">
            {content.header}
          </h1>
          <p className="text-muted-foreground text-lg mb-8">
            {content.body}
          </p>

          <div className="space-y-3">
            {r === "owner" && (
              <>
                <Button asChild variant="gold" size="xl" className="w-full">
                  <a href={ownerPrimaryCta} target="_blank" rel="noopener noreferrer">
                    Book a 15 minute readiness check
                    <ArrowRight className="h-5 w-5" />
                  </a>
                </Button>
                <Button asChild variant="outline" size="lg" className="w-full">
                  {ownerSecondaryCta.startsWith("/") ? (
                    <Link to={ownerSecondaryCta}>Get the Fix It This Week checklist</Link>
                  ) : (
                    <a href={ownerSecondaryCta} target="_blank" rel="noopener noreferrer">Get the Fix It This Week checklist</a>
                  )}
                </Button>
              </>
            )}

            {r === "admin" && (
              <Button asChild variant="gold" size="xl" className="w-full">
                {adminPrimaryCta.startsWith("/") ? (
                  <Link to={adminPrimaryCta}>
                    Get the compliance workflow kit
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                ) : (
                  <a href={adminPrimaryCta} target="_blank" rel="noopener noreferrer">
                    Get the compliance workflow kit
                    <ArrowRight className="h-5 w-5" />
                  </a>
                )}
              </Button>
            )}

            {r === "staff" && (
              <>
                <Button asChild variant="gold" size="xl" className="w-full">
                  {staffPrimaryCta.startsWith("/") ? (
                    <Link to={staffPrimaryCta}>
                      Get training resources
                      <ArrowRight className="h-5 w-5" />
                    </Link>
                  ) : (
                    <a href={staffPrimaryCta} target="_blank" rel="noopener noreferrer">
                      Get training resources
                      <ArrowRight className="h-5 w-5" />
                    </a>
                  )}
                </Button>
                <Button variant="outline" size="lg" className="w-full" onClick={handleShare}>
                  <Share2 className="h-4 w-4" />
                  Send this to your owner
                </Button>
              </>
            )}
          </div>

          <p className="text-xs text-muted-foreground mt-10 leading-relaxed">
            No spam. Unsubscribe anytime. This is not official guidance from DODD.
          </p>
        </motion.div>
      </div>
    </>
  );
}

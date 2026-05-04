import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useSearchParams } from "react-router-dom";
import { PricingSection } from "@/components/PricingSection";
import { PricingCalculator } from "@/components/PricingCalculator";
import { ContactSection } from "@/components/ContactSection";
import { ComparisonSection } from "@/components/ComparisonSection";
import { FeatureComparisonTable } from "@/components/FeatureComparisonTable";
import { CountyBoardsComparisonTable } from "@/components/CountyBoardsComparisonTable";
import { ConsultationValueComparison } from "@/components/ConsultationValueComparison";
import { CompetitiveComparison } from "@/components/CompetitiveComparison";
import { FoundingMemberBonuses } from "@/components/pricing/FoundingMemberBonuses";
import { VendorPartnersCallout } from "@/components/pricing/VendorPartnersCallout";
import { TeamAccessComparison } from "@/components/pricing/TeamAccessComparison";
import { CoachingPackageCard } from "@/components/pricing/CoachingPackageCard";
import { CollapsiblePageSection } from "@/components/CollapsiblePageSection";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { FAQSchema } from "@/components/seo/StructuredData";
import { Badge } from "@/components/ui/badge";
import { Shield, Loader2, BarChart3, Table2, MapPin } from "lucide-react";
import { HIPAATrustBadge } from "@/components/shared/HIPAATrustBadge";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription, SUBSCRIPTION_TIERS } from "@/hooks/useSubscription";
import { toast } from "sonner";

const pricingFAQs = [
  { question: "Is there a free plan?", answer: "Yes! Our Free tier includes the FocusOS Snapshot assessment, Command Center, MUI Reporting Guide, Waiver Comparison Tool, LifeCourse Framework, Billable Services Guide, and the Paperwork Playbook." },
  { question: "What's included for free?", answer: "Free users get access to essential HCBS tools and resources: MUI reporting guidance, waiver comparisons, LifeCourse framework, Paperwork Playbook, billable services education, and 2 FocusOS Snapshots per year." },
  { question: "Can I cancel my subscription anytime?", answer: "Absolutely. You can cancel your subscription at any time with no cancellation fees." },
  { question: "Do you offer discounts for multiple agencies?", answer: "Yes, we offer volume discounts for organizations managing multiple agencies. Contact us for enterprise pricing." },
  { question: "Is my data secure?", answer: "Yes, we use enterprise-grade encryption and comply with HIPAA requirements to keep your compliance data secure." },
  { question: "What does the 6-month Compliance Coaching Package include?", answer: "$500/month for 6 months ($3,000 total) gets you bi-weekly 1-on-1 video coaching (12 sessions), a personalized 90-day roadmap refreshed monthly, mock audits and DODD site-visit prep, direct review of your policies and POCs, priority message access between sessions, and Enterprise-tier app access for the full 6 months (a $2,094 value bundled in). It's designed for new and growing HCBS agencies who want a real human in their corner — not just software." },
  { question: "Why is coaching priced as a 6-month commitment instead of monthly?", answer: "Because real compliance change doesn't happen in 30 days. Most agencies don't stabilize billing, staffing, and documentation until month 4–6, and your first DODD site visit usually lands in that window. A single consult can't catch that — sustained coaching can. The 6-month commitment also keeps the per-session cost down (~$75/session effective) while protecting you from the $2K–$15K mistakes (denied claims, MUI mishandling, missed credentialing) that wipe out a year of subscription savings." },
];

export default function PricingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const { user } = useAuth();
  const { createCheckout } = useSubscription();
  const [autoCheckoutProcessing, setAutoCheckoutProcessing] = useState(false);

  // Scroll to hash anchor on navigation (e.g., /pricing#pricing-cards)
  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace("#", "");
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 300);
    }
  }, [location.hash]);

  // Persist referral code from URL to localStorage
  useEffect(() => {
    const ref = searchParams.get("ref");
    if (ref) {
      localStorage.setItem("focusos_referral_code", ref);
    }
  }, [searchParams]);

  // Handle auto-checkout when user logs in with tier parameter
  useEffect(() => {
    const tier = searchParams.get("tier");
    const annual = searchParams.get("annual") === "true";
    
    if (tier && user && !autoCheckoutProcessing) {
      const tierConfig = SUBSCRIPTION_TIERS[tier as keyof typeof SUBSCRIPTION_TIERS];
      if (tierConfig) {
        setAutoCheckoutProcessing(true);
        toast.info(`Starting checkout for ${tierConfig.name} plan...`);
        
        // Clear the URL params
        setSearchParams({});
        
        // Use annual or quarterly price ID based on URL param
        const priceId = annual ? tierConfig.annualPriceId : tierConfig.priceId;
        
        // Trigger checkout
        createCheckout(priceId, annual)
          .then((url) => {
            if (url) {
              window.location.href = url;
            }
          })
          .catch((error) => {
            console.error("Auto-checkout error:", error);
            toast.error("Failed to start checkout. Please try again.");
            setAutoCheckoutProcessing(false);
          });
      }
    }
  }, [user, searchParams, createCheckout, setSearchParams, autoCheckoutProcessing]);

  if (autoCheckoutProcessing) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <main className="flex-grow flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-lg text-muted-foreground">Preparing your checkout...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PageSEOConfig page="pricing" />
      <FAQSchema faqs={pricingFAQs} />
      
      <main className="flex-grow">
        {/* Tagline Hero */}
        <section className="py-10 bg-gradient-to-b from-primary/5 to-background">
          <div className="container px-4 max-w-4xl mx-auto text-center">
            <Badge variant="secondary" className="mb-4 bg-primary/10 text-primary border-primary/20">
              <Shield className="h-3 w-3 mr-1 text-emerald-500" />
              HCBS Provider Toolkit
            </Badge>
            <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-2">
              The <span className="bg-gradient-to-r from-primary via-emerald-400 to-primary bg-clip-text text-transparent">Compliance OS</span> for Ohio DODD & HCBS Providers
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Tools, resources, and training built for HCBS agencies — from the Paperwork Playbook and LifeCourse Framework to audit-ready documentation and waiver comparisons.
            </p>
          </div>
        </section>

        {/* 1. Problem/Solution — Why FocusOS */}
        <ComparisonSection />
        
        {/* 2. Social Proof — How we stack up */}
        <CompetitiveComparison />
        
        {/* 3. Founding Member Urgency — Act now (prime before pricing) */}
        <FoundingMemberBonuses />
        
        {/* 4. Pricing Cards — Make your choice */}
        <div className="flex justify-center mb-4">
          <HIPAATrustBadge />
        </div>
        <PricingSection />
        
        {/* 4b. Vendor Partner Network — clarify what "networking" actually means */}
        <VendorPartnersCallout />

        {/* 4c. Team Access Comparison — multi-team / multi-site decision aid */}
        <TeamAccessComparison />
        
        {/* 5. Upsell — App + Consultation */}
        <ConsultationValueComparison />

        {/* 5b. Coaching Package — $500/mo x 6 months */}
        <CoachingPackageCard />

        {/* 6. ROI Justification */}
        <section className="py-10 bg-background">
          <div className="container px-4 max-w-5xl mx-auto">
            <CollapsiblePageSection
              title="ROI Calculator"
              description="See how much time and money FocusOS saves your agency"
              icon={<BarChart3 className="w-5 h-5 md:w-6 md:h-6 text-primary" />}
            >
              <div className="container px-4 max-w-5xl mx-auto">
                <PricingCalculator />
              </div>
            </CollapsiblePageSection>
          </div>
        </section>

        {/* 7. Detailed Features — Due diligence */}
        <section className="py-10 bg-muted/30">
          <div className="container px-4 max-w-7xl mx-auto">
            <CollapsiblePageSection
              title="Full Feature Comparison"
              description="See exactly what's included in every plan"
              icon={<Table2 className="w-5 h-5 md:w-6 md:h-6 text-primary" />}
            >
              <FeatureComparisonTable />
            </CollapsiblePageSection>
          </div>
        </section>

        {/* 8. County Boards Comparison */}
        <section className="py-10 bg-background">
          <div className="container px-4 max-w-6xl mx-auto">
            <CollapsiblePageSection
              title="County Boards Comparison"
              description="Compare features across Ohio's 88 County Boards of DD"
              icon={<MapPin className="w-5 h-5 md:w-6 md:h-6 text-primary" />}
            >
              <CountyBoardsComparisonTable />
            </CollapsiblePageSection>
          </div>
        </section>
        
        {/* 9. Final CTA */}
        <ContactSection />
      </main>
    </div>
  );
}

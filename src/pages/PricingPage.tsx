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
import { CoachingTiersSection } from "@/components/pricing/CoachingTiersSection";
import { BundleComparison } from "@/components/pricing/BundleComparison";
import { CollapsiblePageSection } from "@/components/CollapsiblePageSection";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { FAQSchema } from "@/components/seo/StructuredData";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Shield, Loader2, BarChart3, Table2, MapPin, HelpCircle } from "lucide-react";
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
  { question: "What coaching tiers do you offer and how is it priced?", answer: "Coaching is bundled into your subscription — no separate monthly bill. Professional includes weekly group office hours, the private provider community, and an on-demand library; Agency adds a monthly 1:1 strategy call and priority Slack support. If you want deeper, dedicated 1-on-1 coaching beyond what's bundled, we offer four optional add-on tiers: Essentials ($780/mo, <4 clients), Growth ($1,040/mo, 5–15 clients), Professional ($1,300/mo, 15–30 clients — most popular), and Agency+ ($1,950/mo, 30+ clients). Coaching add-ons are billed monthly with a 6-month minimum, then month-to-month — cancel anytime with 30 days notice." },
  { question: "Why a 6-month minimum commitment?", answer: "Real compliance change doesn't happen in 30 days. Most agencies don't stabilize billing, staffing, and documentation until month 4–6, and your first DODD site visit usually lands in that window. A 6-month commitment lets your coach actually move the needle — and protects you from the $2K–$15K mistakes (denied claims, MUI mishandling, missed credentialing) that wipe out a year of subscription savings. After month 6, you're month-to-month." },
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

        {/* 1. Pricing Cards — lead with the offer */}
        <section className="pt-4">
          <div className="container px-4 max-w-6xl mx-auto flex justify-center mb-4">
            <HIPAATrustBadge />
          </div>
          <PricingSection />
        </section>

        {/* 2. ROI Calculator — justify the price you just showed (open, not collapsed) */}
        <section className="py-12 bg-muted/30 border-y border-border/50">
          <div className="container px-4 max-w-5xl mx-auto">
            <div className="text-center mb-6">
              <Badge variant="secondary" className="mb-3">
                <BarChart3 className="h-3 w-3 mr-1" />
                ROI Calculator
              </Badge>
              <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-2">
                See What FocusOS Saves Your Agency
              </h2>
              <p className="text-muted-foreground">Most agencies recover their subscription in the first month.</p>
            </div>
            <PricingCalculator />
          </div>
        </section>

        {/* 3. App Alone vs App + Coaching — bridge into coaching */}
        <ConsultationValueComparison />

        {/* 4. Coaching Tiers — $600 / $800 / $1,000 / $1,500 */}
        <CoachingTiersSection />

        {/* 4b. Bundle Comparison — app vs app+coaching with onboarding choice */}
        <BundleComparison />


        {/* 5. Founding Member Urgency — AFTER value + price has landed */}
        <FoundingMemberBonuses />

        {/* 6. Why teams switch — combined social proof / competitive context */}
        <ComparisonSection />
        <CompetitiveComparison />

        {/* 7. What else you get — partners + team access */}
        <VendorPartnersCallout />
        <TeamAccessComparison />

        {/* 8. Due diligence drawers — Full features + County Boards */}
        <section className="py-10 bg-muted/30">
          <div className="container px-4 max-w-7xl mx-auto space-y-4">
            <CollapsiblePageSection
              title="Full Feature Comparison"
              description="See exactly what's included in every plan"
              icon={<Table2 className="w-5 h-5 md:w-6 md:h-6 text-primary" />}
            >
              <FeatureComparisonTable />
            </CollapsiblePageSection>

            <CollapsiblePageSection
              title="County Boards Comparison"
              description="Compare features across Ohio's 88 County Boards of DD"
              icon={<MapPin className="w-5 h-5 md:w-6 md:h-6 text-primary" />}
            >
              <CountyBoardsComparisonTable />
            </CollapsiblePageSection>
          </div>
        </section>

        {/* 9. FAQ — visible, not just SEO schema */}
        <section className="py-12 bg-background">
          <div className="container px-4 max-w-3xl mx-auto">
            <div className="text-center mb-8">
              <Badge variant="secondary" className="mb-3">
                <HelpCircle className="h-3 w-3 mr-1" />
                Frequently Asked Questions
              </Badge>
              <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground">
                Questions before you subscribe
              </h2>
            </div>
            <Accordion type="single" collapsible className="w-full">
              {pricingFAQs.map((faq, i) => (
                <AccordionItem key={i} value={`faq-${i}`}>
                  <AccordionTrigger className="text-left text-foreground font-semibold">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* 10. Final CTA */}
        <ContactSection />
      </main>
    </div>
  );
}

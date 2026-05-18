import { useEffect, useState, useRef } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { PricingSection } from "@/components/PricingSection";
import { PricingCalculator } from "@/components/PricingCalculator";
import { ContactSection } from "@/components/ContactSection";
import { FeatureComparisonTable } from "@/components/FeatureComparisonTable";
import { CountyBoardsComparisonTable } from "@/components/CountyBoardsComparisonTable";
import { FoundingMemberBonuses } from "@/components/pricing/FoundingMemberBonuses";
import { CoachingTiersSection } from "@/components/pricing/CoachingTiersSection";
import { CollapsiblePageSection } from "@/components/CollapsiblePageSection";
import { PricingRecommenderSurvey } from "@/components/pricing/PricingRecommenderSurvey";
import { RecommendedTierCard } from "@/components/pricing/RecommendedTierCard";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { FAQSchema } from "@/components/seo/StructuredData";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Loader2, BarChart3, Table2, MapPin, HelpCircle, GraduationCap } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription, SUBSCRIPTION_TIERS } from "@/hooks/useSubscription";
import { toast } from "sonner";
import { recommend, type SurveyAnswers, type Recommendation } from "@/lib/pricing/recommenderLogic";

const pricingFAQs = [
  { question: "Is there a free plan?", answer: "Yes! Our Free tier includes the FocusOS Snapshot assessment, Command Center, MUI Reporting Guide, Waiver Comparison Tool, LifeCourse Framework, Billable Services Guide, and the Paperwork Playbook." },
  { question: "What's included for free?", answer: "Free users get access to essential HCBS tools and resources: MUI reporting guidance, waiver comparisons, LifeCourse framework, Paperwork Playbook, billable services education, and 2 FocusOS Snapshots per year." },
  { question: "Can I cancel my subscription anytime?", answer: "Absolutely. You can cancel your subscription at any time with no cancellation fees." },
  { question: "Do you offer discounts for multiple agencies?", answer: "Yes, we offer volume discounts for organizations managing multiple agencies. Contact us for enterprise pricing." },
  { question: "Is my data secure?", answer: "Yes, we use enterprise-grade encryption and comply with HIPAA requirements to keep your compliance data secure." },
  { question: "What coaching tiers do you offer and how is it priced?", answer: "Coaching is bundled into your subscription — no separate monthly bill. Professional includes weekly group office hours, the private provider community, and an on-demand library; Agency adds a monthly 1:1 strategy call and priority Slack support. If you want deeper, dedicated 1-on-1 coaching beyond what's bundled, we offer four optional add-on tiers: Essentials ($780/mo, <4 clients), Growth ($1,040/mo, 5–15 clients), Professional ($1,300/mo, 15–30 clients — most popular), and Agency+ ($1,950/mo, 30+ clients). Coaching add-ons are billed monthly with a 6-month minimum, then month-to-month — cancel anytime with 30 days notice." },
  { question: "Why a 6-month minimum commitment?", answer: "The 6-month minimum only applies to month-to-month coaching plans. Annual or prepaid plans have no minimum beyond the term you've paid for. Real compliance change doesn't happen in 30 days — most agencies don't stabilize billing, staffing, and documentation until month 4–6, and your first DODD site visit usually lands in that window. The 6-month floor on monthly plans ensures your coach can actually move the needle before you reassess." },
];

export default function PricingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const { user } = useAuth();
  const { createCheckout } = useSubscription();
  const [autoCheckoutProcessing, setAutoCheckoutProcessing] = useState(false);

  // Survey state
  const [answers, setAnswers] = useState<SurveyAnswers | null>(null);
  const [showAllPlans, setShowAllPlans] = useState(false);
  const [skippedSurvey, setSkippedSurvey] = useState(false);
  const allPlansRef = useRef<HTMLDivElement>(null);

  const recommendation: Recommendation | null = answers ? recommend(answers) : null;

  const handleSkipSurvey = () => {
    setSkippedSurvey(true);
    setShowAllPlans(true);
    setTimeout(() => {
      allPlansRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  // Scroll to hash anchor
  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace("#", "");
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 300);
    }
  }, [location.hash]);

  // Persist referral code
  useEffect(() => {
    const ref = searchParams.get("ref");
    if (ref) localStorage.setItem("focusos_referral_code", ref);
  }, [searchParams]);

  // Auto-checkout on tier param
  useEffect(() => {
    const tier = searchParams.get("tier");
    const annual = searchParams.get("annual") === "true";
    if (tier && user && !autoCheckoutProcessing) {
      const tierConfig = SUBSCRIPTION_TIERS[tier as keyof typeof SUBSCRIPTION_TIERS];
      if (tierConfig) {
        setAutoCheckoutProcessing(true);
        toast.info(`Starting checkout for ${tierConfig.name} plan...`);
        setSearchParams({});
        const priceId = annual ? tierConfig.annualPriceId : tierConfig.priceId;
        createCheckout(priceId, annual)
          .then((url) => { if (url) window.location.href = url; })
          .catch(() => {
            toast.error("Failed to start checkout. Please try again.");
            setAutoCheckoutProcessing(false);
          });
      }
    }
  }, [user, searchParams, createCheckout, setSearchParams, autoCheckoutProcessing]);

  function handleSeeAllPlans() {
    setShowAllPlans(true);
    setTimeout(() => {
      allPlansRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  }

  function handleReset() {
    setAnswers(null);
    setShowAllPlans(false);
    setSkippedSurvey(false);
  }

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
        {/* 1. Survey OR Result */}
        {!recommendation && !skippedSurvey ? (
          <PricingRecommenderSurvey
            onComplete={setAnswers}
            onSkip={handleSkipSurvey}
          />
        ) : recommendation ? (
          <RecommendedTierCard
            recommendation={recommendation}
            answers={answers!}
            onReset={handleReset}
            onSeeAllPlans={handleSeeAllPlans}
          />
        ) : (
          // Survey skipped — show a default App-vs-Bundle comparison (Professional tier) above the grid
          <RecommendedTierCard
            recommendation={{
              tier: "professional",
              showBundleFirst: true,
              defaultOnboarding: "intensive",
              urgencyBadge: null,
              whyText: "Default comparison · most agencies start here. Retake the survey for a tailored fit.",
            }}
            answers={{ clients: "b15_50", journey: "established", urgency: "none", coaching: "maybe" }}
            onReset={handleReset}
            onSeeAllPlans={handleSeeAllPlans}
          />
        )}

        {/* 2. All plans grid — revealed on demand */}
        {showAllPlans && (
          <div ref={allPlansRef}>
            <div className="container px-4 max-w-3xl mx-auto pt-6 text-center">
              <h2 className="text-xl font-display font-semibold text-foreground mb-1">All plans</h2>
              <p className="text-sm text-muted-foreground">Side-by-side comparison of every tier.</p>
            </div>
            <section className="pt-4">
              <PricingSection />
            </section>
          </div>
        )}

        {/* 3. Collapsible details */}
        <section className="py-10 bg-muted/30 border-y border-border/50">
          <div className="container px-4 max-w-5xl mx-auto space-y-4">
            <CollapsiblePageSection
              title="ROI Calculator"
              description="See what FocusOS saves your agency"
              icon={<BarChart3 className="w-5 h-5 md:w-6 md:h-6 text-primary" />}
            >
              <PricingCalculator />
            </CollapsiblePageSection>

            <CollapsiblePageSection
              title="Coaching Tiers (1:1 add-on)"
              description="Four dedicated coaching levels you can pair with any plan"
              icon={<GraduationCap className="w-5 h-5 md:w-6 md:h-6 text-primary" />}
            >
              <CoachingTiersSection />
            </CollapsiblePageSection>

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

        {/* 4. Founding member urgency */}
        <FoundingMemberBonuses />

        {/* 5. FAQ */}
        <section className="py-12 bg-background">
          <div className="container px-4 max-w-3xl mx-auto">
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-3">
                <HelpCircle className="h-3 w-3" />
                Frequently Asked Questions
              </div>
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

        {/* 6. Contact */}
        <ContactSection />
      </main>
    </div>
  );
}

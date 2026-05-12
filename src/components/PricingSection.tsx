import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Check, Star, Zap, Crown, ArrowRight, X, Calculator, TrendingUp, Clock, DollarSign, Award, Loader2, Building2, Rocket, Users, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useSubscription, SUBSCRIPTION_TIERS, SubscriptionTier } from "@/hooks/useSubscription";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import bestOfBestAward from "@/assets/best-of-best-award.png";
import { FoundingMemberBanner } from "@/components/pricing/FoundingMemberBanner";
import { isFoundingPromoActive, getFoundingPromoExpiry } from "@/hooks/useFoundingMember";
import { FinancingCalculator } from "@/components/FinancingCalculator";
import { supabase } from "@/integrations/supabase/client";


// Plain-English explanation shown on hover for every feature checkmark.
const FEATURE_EXPLANATIONS: Record<string, string> = {
  "Operations Assessment": "One-time guided review of your agency's day-to-day operations with a readiness score.",
  "Daily/Weekly Checklists": "Pre-built compliance checklists your staff complete each shift and week.",
  "Warning Indicators": "Live red/yellow/green flags that surface compliance risks before an audit catches them.",
  "Static compliance resources": "Library of OAC rules, policy templates, and reference docs you can search anytime.",
  "Loan Provider Integration": "Direct connection to vetted small-business lenders for working capital and SBA loans.",
  "Everything in Starter": "Includes every feature listed in the Starter plan.",
  "EVV Mobile Clock-In": "GPS-verified electronic visit verification on staff phones — DODD-compliant out of the box.",
  "County Board Tracker": "Tracks every county board contact, referral, and follow-up across all 88 Ohio counties.",
  "Compliance Reminders": "Automatic email/SMS reminders for renewals, trainings, MUI deadlines, and audits.",
  "Quarterly/Annual Cycles": "Pre-scheduled quarterly reviews and annual compliance cycles with auto-generated tasks.",
  "Weekly Huddle Agendas": "Auto-built weekly staff meeting agendas with last week's metrics and this week's priorities.",
  "Everything in Growth": "Includes every feature listed in the Growth plan.",
  "837P Claims Automation": "Generates and submits 837P Medicaid claims directly — no clearinghouse fees.",
  "MCO Claim Submission": "Submit claims to all 6 Ohio MCOs (CareSource, Molina, etc.) from one screen.",
  "Staff Retention Dashboard": "Live turnover, wage, and engagement metrics with at-risk staff alerts.",
  "Full Audit Scenarios": "Unlimited Mock Audits across all 20+ OAC categories with instant scoring.",
  "PDF/Print Exports": "Export any report, checklist, or audit packet as a branded PDF for surveyors.",
  "Basic HR Hub": "Staff records, training tracking, and document storage for up to 25 employees.",
  "Everything in Professional": "Includes every feature listed in the Professional plan.",
  "Revenue Forecasting": "12-month cash flow projections based on your authorizations, units, and denial rates.",
  "Legal Document Templates": "Attorney-reviewed contracts, NDAs, and HR templates ready to customize.",
  "Family Portal": "Secure portal where families view their loved one's care plan, notes, and schedules.",
  "Full HR Hub Access": "Unlimited staff, org charts, PTO, performance reviews, and OIG/SAM exclusion screening.",
  "Vendor Partner Network (Payroll, MCO, Insurance, Lending)": "Curated directory of pre-vetted partners — direct intros, no cold outreach. (OAuth sync coming Q3.)",
  "Audit Readiness History": "Saved scores from every Mock Audit, Site Visit Prep, and Snapshot — staff readiness and trend lines included.",
  "Everything in Agency": "Includes every feature listed in the Agency plan.",
  "Buyer Marketplace": "List your agency for acquisition — connects you with vetted private equity and strategic buyers.",
  "Payroll Integration": "Two-way OAuth sync with QuickBooks Payroll and Gusto — hours flow in, paychecks flow out.",
  "Teams & Collaboration": "Multi-location team workspaces, shared dashboards, and cross-site reporting.",
  "Command Dashboard": "Executive view rolling up KPIs across every location, department, and program.",
  "Priority Support": "Same-day email response and a dedicated Slack channel with our compliance team.",
  "White-Label Options": "Replace FocusOS branding with your own for family portals and partner-facing reports.",
  "API Access": "REST API + webhooks to push data into your data warehouse, BI tools, or custom apps.",
};

// Seats included per tier (additional seats: $50/seat/month).
const TIER_SEATS: Record<string, string> = {
  starter: "1 user",
  growth: "1 user",
  professional: "3 users included",
  agency: "5 users included",
  enterprise: "Unlimited users",
};

const tierIcons = {
  starter: Zap,
  growth: Star,
  professional: Rocket,
  agency: Building2,
  enterprise: Crown,
};

const tierIconColors: Record<string, string> = {
  starter: "text-[hsl(var(--blue-400))]",
  growth: "text-[hsl(var(--gold-400))]",
  professional: "text-[hsl(var(--traffic-green))]",
  agency: "text-[hsl(var(--blue-600))]",
  enterprise: "text-[hsl(var(--gold-500))]",
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardVariants = {
  hidden: { 
    opacity: 0, 
    y: 50,
    scale: 0.9,
  },
  visible: { 
    opacity: 1, 
    y: 0,
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 100,
      damping: 15,
    },
  },
};

function ROICalculator() {
  const [staffCount, setStaffCount] = useState([10]);
  const [hoursPerWeek, setHoursPerWeek] = useState([5]);
  
  const hourlyRate = 25;
  const weeksPerYear = 52;
  const toolCostPerMonth = 79;
  const timeSavingsPercent = 0.6;
  
  const currentAnnualCost = staffCount[0] * hoursPerWeek[0] * hourlyRate * weeksPerYear;
  const savedHours = staffCount[0] * hoursPerWeek[0] * weeksPerYear * timeSavingsPercent;
  const savedMoney = savedHours * hourlyRate;
  const toolCostAnnual = toolCostPerMonth * 12;
  const netSavings = savedMoney - toolCostAnnual;
  const roi = ((netSavings / toolCostAnnual) * 100).toFixed(0);

  return (
    <motion.div
      className="mt-16 bg-gradient-to-br from-primary/5 to-accent/5 rounded-2xl p-8 md:p-12"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <div className="grid lg:grid-cols-2 gap-8 items-center">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            <Calculator className="h-4 w-4" />
            ROI CALCULATOR
          </div>
          <h3 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-4">
            See Your Potential Savings
          </h3>
          <p className="text-muted-foreground mb-8">
            Adjust the sliders to estimate how much time and money you could save with our compliance tools.
          </p>
          
          <div className="space-y-8">
            <div>
              <div className="flex justify-between mb-3">
                <label className="text-sm font-medium text-foreground">Staff members doing compliance work</label>
                <span className="text-sm font-bold text-primary">{staffCount[0]} staff</span>
              </div>
              <Slider
                value={staffCount}
                onValueChange={setStaffCount}
                min={1}
                max={50}
                step={1}
                className="w-full"
              />
            </div>
            
            <div>
              <div className="flex justify-between mb-3">
                <label className="text-sm font-medium text-foreground">Hours per week on compliance admin</label>
                <span className="text-sm font-bold text-primary">{hoursPerWeek[0]} hours</span>
              </div>
              <Slider
                value={hoursPerWeek}
                onValueChange={setHoursPerWeek}
                min={1}
                max={20}
                step={1}
                className="w-full"
              />
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <motion.div 
            className="bg-card rounded-xl p-6 border border-border/50"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            <Clock className="h-8 w-8 text-primary mb-3" />
            <p className="text-3xl font-display font-bold text-foreground">
              {savedHours.toLocaleString()}
            </p>
            <p className="text-sm text-foreground">Hours saved per year</p>
          </motion.div>
          
          <motion.div 
            className="bg-card rounded-xl p-6 border border-border/50"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            <DollarSign className="h-8 w-8 text-accent mb-3" />
            <p className="text-3xl font-display font-bold text-foreground">
              ${savedMoney.toLocaleString()}
            </p>
            <p className="text-sm text-foreground">Labor cost savings</p>
          </motion.div>
          
          <motion.div 
            className="bg-card rounded-xl p-6 border border-border/50"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            <TrendingUp className="h-8 w-8 text-[hsl(var(--traffic-green))] mb-3" />
            <p className="text-3xl font-display font-bold text-[hsl(var(--traffic-green))]">
              ${netSavings.toLocaleString()}
            </p>
            <p className="text-sm text-foreground">Net annual savings</p>
          </motion.div>
          
          <motion.div 
            className="bg-gradient-hero rounded-xl p-6"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            <Award className="h-8 w-8 text-accent mb-3" />
            <p className="text-3xl font-display font-bold text-primary-foreground">
              {roi}%
            </p>
            <p className="text-sm text-primary-foreground/80">Return on investment</p>
          </motion.div>
        </div>
      </div>
      
      <div className="mt-8 pt-6 border-t border-border/30 text-center">
        <p className="text-sm text-foreground">
          *Calculations based on ${hourlyRate}/hour average admin rate and 60% time savings from automated compliance tracking.
        </p>
      </div>
    </motion.div>
  );
}

export function PricingSection() {
  const [isAnnual, setIsAnnual] = useState(false);
  const [loadingTier, setLoadingTier] = useState<string | null>(null);
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { tier: currentTier, createCheckout, openCustomerPortal, subscribed, isConsultingClient, isTrial } = useSubscription();
  const navigate = useNavigate();

  const isFoundingPromo = isFoundingPromoActive(searchParams);
  const foundingExpiry = isFoundingPromo ? getFoundingPromoExpiry() : undefined;
  const FOUNDING_COUPON_ID = "ERx1cC4i";

  const allTiers = Object.entries(SUBSCRIPTION_TIERS) as [keyof typeof SUBSCRIPTION_TIERS, typeof SUBSCRIPTION_TIERS[keyof typeof SUBSCRIPTION_TIERS]][];
  // Show 3 focused tiers: Starter (entry), Professional (anchor — Most Popular), Agency (premium).
  // Growth + Enterprise are intentionally hidden — Growth folds into Starter→Professional, Enterprise = Contact Us link below.
  const DISPLAY_ORDER = ["starter", "professional", "agency"];
  const tiers = DISPLAY_ORDER.filter(key => key in SUBSCRIPTION_TIERS).map(key => [key, SUBSCRIPTION_TIERS[key]] as [keyof typeof SUBSCRIPTION_TIERS, typeof SUBSCRIPTION_TIERS[keyof typeof SUBSCRIPTION_TIERS]]);

  const handleSubscribe = async (tierKey: string, tier: typeof SUBSCRIPTION_TIERS[keyof typeof SUBSCRIPTION_TIERS]) => {
    if (!user) {
      toast.info("Please sign in to subscribe");
      // Store selected tier in URL so we can auto-checkout after login
      navigate(`/?redirect=/pricing&tier=${tierKey}&annual=${isAnnual}`);
      return;
    }

    setLoadingTier(tierKey);
    try {
      const priceId = isAnnual ? tier.annualPriceId : tier.priceId;
      // Pass coupon if founding member promo is active
      const url = await createCheckout(priceId, isAnnual, isFoundingPromo ? FOUNDING_COUPON_ID : undefined);
      if (url) {
        window.open(url, "_blank");
      }
    } catch (error) {
      console.error("Checkout error:", error);
      toast.error("Failed to start checkout. Please try again.");
    } finally {
      setLoadingTier(null);
    }
  };

  const handleManageSubscription = async () => {
    try {
      await openCustomerPortal();
    } catch (error) {
      toast.error("Failed to open subscription management");
    }
  };

  const handlePrepay = async (tierKey: "agency" | "enterprise") => {
    if (!user) {
      toast.info("Please sign in to continue");
      navigate(`/?redirect=/pricing&tier=${tierKey}&prepay=1`);
      return;
    }
    setLoadingTier(`${tierKey}-prepay`);
    try {
      const { data, error } = await supabase.functions.invoke("create-prepay-checkout", {
        body: { tier: tierKey },
      });
      if (error) throw error;
      if (data?.url) window.open(data.url, "_blank");
    } catch (e: any) {
      console.error("Prepay checkout error:", e);
      toast.error("Failed to start checkout. Please try again.");
    } finally {
      setLoadingTier(null);
    }
  };

  const getPrice = (tier: typeof SUBSCRIPTION_TIERS[keyof typeof SUBSCRIPTION_TIERS]) => {
    if (isAnnual) {
      return tier.annualPrice;
    }
    return tier.quarterlyPrice;
  };

  const getMonthlyEquivalent = (tier: typeof SUBSCRIPTION_TIERS[keyof typeof SUBSCRIPTION_TIERS]) => {
    if (isAnnual) {
      return tier.annualMonthlyEquivalent;
    }
    return tier.monthlyEquivalent;
  };

  const getAnnualSavings = (tier: typeof SUBSCRIPTION_TIERS[keyof typeof SUBSCRIPTION_TIERS]) => {
    // Annual saves 20% compared to 4 quarters
    return Math.round(tier.quarterlyPrice * 4 - tier.annualPrice);
  };

  const isCurrentPlan = (tierKey: string) => {
    return currentTier === tierKey && subscribed;
  };

  const scrollToContact = (e: React.MouseEvent) => {
    e.preventDefault();
    const contactSection = document.querySelector('[data-section="contact"]');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="py-10 bg-background">
      <div className="container px-4">
        {/* Founding Member Banner */}
        <FoundingMemberBanner isActive={isFoundingPromo} expiresAt={foundingExpiry} />

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5 }}
        >
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-semibold mb-4">
            <Star className="h-4 w-4" />
            PRICING
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
            Choose Your Compliance Plan
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6">
            6-month minimum commitment, then cancel anytime month-to-month.
          </p>
          
          {/* Seat pricing note */}
          <p className="text-sm text-foreground max-w-2xl mx-auto mb-8 bg-muted/50 rounded-lg px-4 py-2 inline-block">
            <strong>Team Management:</strong> Agency & Enterprise include 5 seats. Additional seats: <strong>$50/seat/month</strong>
          </p>
          
          {isConsultingClient && (
            <div className="mb-8 p-4 bg-accent/10 rounded-lg border border-accent/20 max-w-md mx-auto">
              <p className="text-accent font-medium">
                🎉 As a consulting client, you have Enterprise access included!
              </p>
            </div>
          )}
          
          {/* Pricing Toggle */}
          <motion.div 
            className="inline-flex items-center gap-4 bg-muted/50 rounded-full p-2"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <span className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              !isAnnual ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            }`}>
              Quarterly
            </span>
            <Switch
              checked={isAnnual}
              onCheckedChange={setIsAnnual}
              className="data-[state=checked]:bg-primary"
            />
            <span className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              isAnnual ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            }`}>
              Annual
            </span>
            <AnimatePresence>
              {isAnnual && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="ml-2 px-3 py-1 bg-accent text-accent-foreground text-xs font-bold rounded-full"
                >
                  Save 20%
                </motion.span>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>

        {/* Pricing Cards - 3 columns */}
        {(() => {
          const renderCard = ([key, tier]: [string, typeof SUBSCRIPTION_TIERS[keyof typeof SUBSCRIPTION_TIERS]]) => {
            const Icon = tierIcons[key as keyof typeof tierIcons] || Star;
            const isPopular = tier.popular;
            const isCurrent = isCurrentPlan(key);
            
            return (
              <motion.div
                key={key}
                variants={cardVariants}
                whileHover={{ 
                  y: isPopular ? 0 : -8,
                  transition: { duration: 0.2 }
                }}
              >
                <Card 
                  className={`relative overflow-hidden h-full transition-shadow duration-300 hover:shadow-xl ${
                    isPopular 
                      ? "border-primary border-2 shadow-lg md:scale-105 z-10" 
                      : isCurrent
                      ? "border-[hsl(var(--traffic-green))] border-2"
                      : "border-border/50"
                  }`}
                >
                  {isPopular && (
                    <Badge className="absolute top-4 right-4 bg-accent text-accent-foreground">
                      Most Popular
                    </Badge>
                  )}
                  
                  {isCurrent && (
                    <Badge className="absolute top-4 left-4 bg-[hsl(var(--traffic-green))] text-white">
                      {isTrial ? "Trial Active" : "Current Plan"}
                    </Badge>
                  )}
                  
                  <CardHeader className={isPopular || isCurrent ? "pt-12" : ""}>
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        isPopular ? "bg-primary/10" : "bg-muted"
                      }`}>
                        <Icon className={`h-4 w-4 ${tierIconColors[key] || "text-muted-foreground"}`} />
                      </div>
                      <CardTitle className="text-lg">{tier.name}</CardTitle>
                    </div>
                    
                    {tier.tagline && (
                      <p className="text-xs text-muted-foreground">{tier.tagline}</p>
                    )}

                    {TIER_SEATS[key] && (
                      <div className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-medium w-fit">
                        <Users className="h-3 w-3" />
                        {TIER_SEATS[key]}
                        {key !== "enterprise" && (
                          <span className="text-muted-foreground font-normal">· +$50/seat/mo</span>
                        )}
                      </div>
                    )}
                    
                    <div className="mt-2">
                      <AnimatePresence mode="wait">
                        <motion.div 
                          key={`${key}-${isAnnual}-${isFoundingPromo}`}
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                        >
                          {isFoundingPromo ? (
                            <>
                              <span className="text-lg font-display text-muted-foreground line-through">
                                ${getPrice(tier).toLocaleString()}
                              </span>
                              <span className="text-3xl font-display font-bold text-[hsl(var(--traffic-green))] ml-2">
                                ${Math.round(getPrice(tier) * 0.75).toLocaleString()}
                              </span>
                              <span className="text-muted-foreground text-sm">
                                {isAnnual ? "/year" : "/quarter"}
                              </span>
                            </>
                          ) : (
                            <>
                              <span className="text-3xl font-display font-bold text-foreground">
                                ${getPrice(tier).toLocaleString()}
                              </span>
                              <span className="text-muted-foreground text-sm">
                                {isAnnual ? "/year" : "/quarter"}
                              </span>
                            </>
                          )}
                        </motion.div>
                      </AnimatePresence>
                      
                      {isAnnual && !isFoundingPromo && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="text-xs text-[hsl(var(--traffic-green))] font-medium mt-1"
                        >
                          Save ${getAnnualSavings(tier).toLocaleString()}/year vs. quarterly
                        </motion.p>
                      )}
                      
                      {isFoundingPromo && (
                        <motion.p
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="text-[10px] text-accent font-bold mt-1 uppercase tracking-wide"
                        >
                          🎉 Founding Member Price
                        </motion.p>
                      )}
                    </div>

                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    <TooltipProvider delayDuration={150}>
                      <ul className="space-y-2 text-sm">
                        {tier.features.map((feature, idx) => {
                          const explanation = FEATURE_EXPLANATIONS[feature];
                          return (
                            <li key={idx} className="flex items-start gap-2">
                              <Check className="h-4 w-4 text-[hsl(var(--traffic-green))] shrink-0 mt-0.5" />
                              {explanation ? (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <span className="text-muted-foreground inline-flex items-center gap-1 cursor-help border-b border-dotted border-muted-foreground/40">
                                      {feature}
                                      <HelpCircle className="h-3 w-3 text-muted-foreground/60 shrink-0" />
                                    </span>
                                  </TooltipTrigger>
                                  <TooltipContent
                                    side="top"
                                    align="center"
                                    sideOffset={6}
                                    collisionPadding={16}
                                    avoidCollisions
                                    className="z-50 max-w-[260px] sm:max-w-xs text-xs leading-relaxed break-words whitespace-normal"
                                  >
                                    {explanation}
                                  </TooltipContent>
                                </Tooltip>
                              ) : (
                                <span className="text-muted-foreground">{feature}</span>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </TooltipProvider>
                    
                    {isCurrent ? (
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={handleManageSubscription}
                      >
                        Manage Subscription
                      </Button>
                    ) : (
                      <Button 
                        variant={isPopular ? "default" : "outline"}
                        className="w-full gap-2"
                        onClick={() => handleSubscribe(key, tier)}
                        disabled={loadingTier === key}
                      >
                        {loadingTier === key ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Loading...
                          </>
                        ) : (
                          <>
                            Get Started
                            <ArrowRight className="h-4 w-4" />
                          </>
                        )}
                      </Button>
                    )}

                    {/* Prepay 12 Months — only on Annual toggle for Agency/Enterprise (BNPL eligible) */}
                    {isAnnual && (key === "agency" || key === "enterprise") && !isCurrent && (
                      <div className="mt-3 pt-3 border-t border-border space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-foreground">Or pay upfront with financing</span>
                          <Badge variant="secondary" className="text-[10px]">Affirm · Klarna</Badge>
                        </div>
                        <Button
                          variant="default"
                          className="w-full gap-2 bg-gradient-to-r from-primary to-accent"
                          onClick={() => handlePrepay(key as "agency" | "enterprise")}
                          disabled={loadingTier === `${key}-prepay`}
                        >
                          {loadingTier === `${key}-prepay` ? (
                            <><Loader2 className="h-4 w-4 animate-spin" /> Loading...</>
                          ) : (
                            <>Prepay 12 Months — ${tier.annualPrice.toLocaleString()}</>
                          )}
                        </Button>
                        <FinancingCalculator priceUsd={tier.annualPrice} />
                        <p className="text-[10px] text-muted-foreground leading-relaxed">
                          One-time charge. Auto-converts to ${tier.quarterlyPrice.toLocaleString()}/quarter at the end of 12 months. Cancel anytime.
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            );
          };

          return (
            <motion.div 
              id="pricing-cards"
              className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto items-stretch"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
            >
              {tiers.map(t => renderCard(t))}
            </motion.div>
          );
        })()}

        {/* Free tier + Enterprise — kept out of the main 3-card decision */}
        <div className="mt-8 max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Free tier card */}
          <Card className="border-dashed border-border/70 bg-muted/20">
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                  <Zap className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-foreground">Free Tier</h3>
                    <Badge variant="outline" className="text-[10px]">$0</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">
                    Very limited — try-before-you-buy. Most agencies outgrow it in week 1.
                  </p>
                  <p className="text-xs text-foreground">
                    Includes: 2 FocusOS Snapshots/year, MUI Reporting Guide, Waiver Comparison, LifeCourse Framework, Paperwork Playbook, Billable Services Guide.
                  </p>
                  <Link
                    to="/auth?mode=signup"
                    className="inline-flex items-center gap-1 mt-3 text-xs font-medium text-primary hover:underline"
                  >
                    Start free <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Enterprise contact card */}
          <Card className="border-2 border-primary/30 bg-primary/5">
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Crown className="h-4 w-4 text-[hsl(var(--gold-500))]" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-foreground">Enterprise</h3>
                    <Badge className="text-[10px] bg-primary/10 text-primary border-primary/20" variant="outline">Custom</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">
                    For 30+ clients, multi-site, or multi-state agencies. Unlimited seats, white-label, API access, SOC 2, dedicated success manager.
                  </p>
                  <Button
                    onClick={scrollToContact}
                    size="sm"
                    className="mt-2 gap-1.5"
                  >
                    Contact our office <ArrowRight className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 text-center space-y-2">
          <p className="text-sm text-foreground">
            6-month minimum commitment, then month-to-month — cancel anytime with 30 days notice.
          </p>
          <p className="text-sm text-foreground">
            All plans are <strong>billed quarterly</strong> (every 3 months). Save <strong>20% with annual billing</strong>.
          </p>
          <p className="text-sm font-medium text-accent">
            🎁 <strong>Enterprise access FREE</strong> with any 6-month consultation package!
          </p>
        </div>
      </div>
    </section>
  );
}

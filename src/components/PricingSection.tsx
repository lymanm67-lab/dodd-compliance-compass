import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Check, Star, Zap, Crown, ArrowRight, X, Calculator, TrendingUp, Clock, DollarSign, Award, Loader2, Building2, Rocket } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useSubscription, SUBSCRIPTION_TIERS, SubscriptionTier } from "@/hooks/useSubscription";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import bestOfBestAward from "@/assets/best-of-best-award.png";
import { FoundingMemberBanner } from "@/components/pricing/FoundingMemberBanner";
import { isFoundingPromoActive, getFoundingPromoExpiry } from "@/hooks/useFoundingMember";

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
            <p className="text-sm text-muted-foreground">Hours saved per year</p>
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
            <p className="text-sm text-muted-foreground">Labor cost savings</p>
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
            <p className="text-sm text-muted-foreground">Net annual savings</p>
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
        <p className="text-sm text-muted-foreground">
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
  const FOUNDING_COUPON_ID = "w5Tt6Rni";

  const allTiers = Object.entries(SUBSCRIPTION_TIERS) as [keyof typeof SUBSCRIPTION_TIERS, typeof SUBSCRIPTION_TIERS[keyof typeof SUBSCRIPTION_TIERS]][];
  // Explicit display order — Professional (Most Popular) always visually centered
  const DISPLAY_ORDER = isFoundingPromo 
    ? ["starter", "professional", "growth"] 
    : ["starter", "growth", "professional", "agency", "enterprise"];
  const tiers = DISPLAY_ORDER.map(key => [key, SUBSCRIPTION_TIERS[key]] as [keyof typeof SUBSCRIPTION_TIERS, typeof SUBSCRIPTION_TIERS[keyof typeof SUBSCRIPTION_TIERS]]);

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
        window.location.href = url;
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
    // Annual saves 15% compared to 4 quarters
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
    <section className="py-16 md:py-24 bg-background">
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
            All plans include a <strong>15-day free trial</strong>. Card required — cancel anytime before you're charged.
          </p>
          
          {/* Seat pricing note */}
          <p className="text-sm text-muted-foreground max-w-2xl mx-auto mb-8 bg-muted/50 rounded-lg px-4 py-2 inline-block">
            <strong>Team Management:</strong> Agency & Enterprise include 5 seats. Additional seats: <strong>$25/seat/month</strong>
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
                  Save 15%
                </motion.span>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>

        {/* Pricing Cards - Professional always visually centered */}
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
                      ? "border-primary shadow-lg md:scale-105 z-10" 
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
                                ${getPrice(tier)}
                              </span>
                              <span className="text-3xl font-display font-bold text-[hsl(var(--traffic-green))] ml-2">
                                ${Math.round(getPrice(tier) * 0.75)}
                              </span>
                              <span className="text-muted-foreground text-sm">
                                {isAnnual ? "/year" : "/quarter"}
                              </span>
                            </>
                          ) : (
                            <>
                              <span className="text-3xl font-display font-bold text-foreground">
                                ${getPrice(tier)}
                              </span>
                              <span className="text-muted-foreground text-sm">
                                {isAnnual ? "/year" : "/quarter"}
                              </span>
                            </>
                          )}
                        </motion.div>
                      </AnimatePresence>
                      
                      <p className="text-xs text-muted-foreground mt-1">
                        {isFoundingPromo ? (
                          <><span className="line-through">${getMonthlyEquivalent(tier)}</span> <span className="text-[hsl(var(--traffic-green))] font-medium">${Math.round(getMonthlyEquivalent(tier) * 0.75)}/mo</span> for 1st year</>
                        ) : (
                          <>${getMonthlyEquivalent(tier)}/mo equivalent</>
                        )}
                      </p>
                      
                      {isAnnual && !isFoundingPromo && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="text-xs text-[hsl(var(--traffic-green))] font-medium mt-1"
                        >
                          Save ${getAnnualSavings(tier)}/year
                        </motion.p>
                      )}
                      
                      {isFoundingPromo && (
                        <motion.p
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="text-[10px] text-amber-500 font-bold mt-1 uppercase tracking-wide"
                        >
                          🎉 Founding Member Price
                        </motion.p>
                      )}
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    <ul className="space-y-2 text-sm">
                      {tier.features.slice(0, 5).map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <Check className="h-4 w-4 text-[hsl(var(--traffic-green))] shrink-0 mt-0.5" />
                          <span className="text-muted-foreground">{feature}</span>
                        </li>
                      ))}
                      {tier.features.length > 5 && (
                        <li className="text-xs text-muted-foreground pl-6">
                          +{tier.features.length - 5} more features
                        </li>
                      )}
                    </ul>
                    
                    {isCurrent ? (
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={handleManageSubscription}
                      >
                        Manage Subscription
                      </Button>
                    ) : key === "enterprise" ? (
                      <Button 
                        variant={isPopular ? "default" : "outline"}
                        className="w-full"
                        onClick={scrollToContact}
                      >
                        Contact Sales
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
                              Start 15-Day Trial
                              <ArrowRight className="h-4 w-4" />
                          </>
                        )}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            );
          };

          if (isFoundingPromo) {
            // Promo: 3 tiers in a single row — Starter | Professional | Growth
            return (
              <motion.div 
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-[1000px] mx-auto"
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-50px" }}
              >
                {tiers.map(t => renderCard(t))}
              </motion.div>
            );
          }

          // Non-promo: 3 rows — top pair, center hero, bottom pair
          const topTiers = tiers.filter(([k]) => k === "starter" || k === "growth");
          const centerTier = tiers.filter(([k]) => k === "professional");
          const bottomTiers = tiers.filter(([k]) => k === "agency" || k === "enterprise");

          return (
            <motion.div
              className="max-w-[1000px] mx-auto space-y-4"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
            >
              {/* Row 1: Starter + Growth */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {topTiers.map(t => renderCard(t))}
              </div>
              {/* Row 2: Professional (centered) */}
              <div className="max-w-md mx-auto">
                {centerTier.map(t => renderCard(t))}
              </div>
              {/* Row 3: Agency + Enterprise */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {bottomTiers.map(t => renderCard(t))}
              </div>
            </motion.div>
          );
        })()}

        {/* Contact CTA for larger agencies during founding promo */}
        {isFoundingPromo && (
          <motion.div
            className="mt-8 text-center bg-muted/50 rounded-xl p-6 max-w-2xl mx-auto border border-border/50"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex items-center justify-center gap-2 mb-2">
              <Building2 className="h-5 w-5 text-primary" />
              <h3 className="font-display font-bold text-foreground">Managing 50+ Clients?</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Our Agency & Enterprise plans include dedicated support, custom onboarding, and team seat management.
            </p>
            <Button variant="outline" className="gap-2" onClick={scrollToContact}>
              Contact Us for Custom Pricing <ArrowRight className="h-4 w-4" />
            </Button>
          </motion.div>
        )}

        <div className="mt-8 text-center space-y-2">
          <p className="text-sm text-muted-foreground">
            All plans include a <strong>15-day free trial</strong> with card required. Cancel anytime.
          </p>
          <p className="text-sm text-muted-foreground">
            All plans are <strong>billed quarterly</strong> (every 3 months). Save <strong>15% with annual billing</strong>.
          </p>
          <p className="text-sm font-medium text-accent">
            🎁 <strong>Enterprise access FREE</strong> with any 6-month consultation package!
          </p>
        </div>

        <ROICalculator />
      </div>
    </section>
  );
}

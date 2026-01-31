import { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useUTMParams } from "@/hooks/useUTMParams";
import { useABTest, EXPERIMENTS } from "@/hooks/useABTest";
import { supabase } from "@/integrations/supabase/client";
import { PasswordStrengthMeter } from "@/components/PasswordStrengthMeter";
import { GettingStartedRoadmap } from "@/components/GettingStartedRoadmap";
import { FreeToolsSection } from "@/components/FreeToolsSection";
import { CombinedSocialProof } from "@/components/CombinedSocialProof";
import { FAQSection } from "@/components/FAQSection";
import { PageSEOConfig, FAQSchema } from "@/components/seo/PageSEO";
import { ProductSchema } from "@/components/seo/StructuredData";
import { WelcomeModal } from "@/components/WelcomeModal";
import { SnapshotLeadCaptureCTA } from "@/components/SnapshotLeadCaptureCTA";
import { isDisposableEmail } from "@/lib/disposableEmailValidator";
import { checkPasswordBreach, formatBreachCount } from "@/lib/passwordBreachChecker";
import { 
  Loader2, 
  Mail, 
  CheckCircle, 
  RefreshCw, 
  Eye, 
  EyeOff, 
  AlertTriangle, 
  Shield, 
  Star, 
  Zap, 
  Users, 
  TrendingUp, 
  ArrowRight, 
  Play, 
  Sparkles, 
  CheckCircle2,
  Clock,
  Quote
} from "lucide-react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.5 }
  }
};

// Hero copy variants for A/B testing
const heroVariants = {
  control: {
    headline: { line1: "Transform Your", line2: "Compliance Game" },
    subheadline: "Join hundreds of Ohio DODD providers who've simplified their compliance workflow.",
  },
  urgency: {
    headline: { line1: "Your Next Survey", line2: "Could Be Tomorrow" },
    subheadline: "Find compliance gaps before surveyors do. Get instant insights in 5 minutes.",
  },
  benefit: {
    headline: { line1: "Join 500+ Agencies", line2: "Who Pass DODD Audits" },
    subheadline: "Discover your compliance score and get actionable fixes — trusted by Ohio's best.",
  },
};

export default function AuthPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, signIn, signUp, signInWithGoogle, resetPassword, loading } = useAuth();
  const { isPaidTraffic, trafficSource } = useUTMParams();
  const { variant: heroVariant, trackConversion } = useABTest(EXPERIMENTS.HERO_COPY);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState("login");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [verificationPending, setVerificationPending] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  
  // Login form
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  
  // Signup form
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [agencyName, setAgencyName] = useState("");
  
  // Forgot password
  const [forgotEmail, setForgotEmail] = useState("");
  
  // Password visibility
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [checkingBreach, setCheckingBreach] = useState(false);
  const [breachWarning, setBreachWarning] = useState<string | null>(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  useEffect(() => {
    const rememberedEmail = localStorage.getItem("rememberedEmail");
    if (rememberedEmail) {
      setLoginEmail(rememberedEmail);
      setRememberMe(true);
    }
  }, []);

  // Build redirect URL from search params
  const getRedirectUrl = () => {
    const redirect = searchParams.get("redirect");
    const tier = searchParams.get("tier");
    const annual = searchParams.get("annual");
    
    if (redirect) {
      const params = new URLSearchParams();
      if (tier) params.set("tier", tier);
      if (annual) params.set("annual", annual);
      return params.toString() ? `${redirect}?${params.toString()}` : redirect;
    }
    return "/";
  };

  useEffect(() => {
    if (user && !loading) {
      navigate(getRedirectUrl());
    }
  }, [user, loading, navigate, searchParams]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      toast({ title: "Missing Information", description: "Please enter your email and password.", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await signIn(loginEmail, loginPassword);
      if (error) throw error;

      if (rememberMe) {
        localStorage.setItem("rememberedEmail", loginEmail);
      } else {
        localStorage.removeItem("rememberedEmail");
      }

      // Track A/B test conversion for login
      await trackConversion("login");

      toast({ title: "Welcome back!", description: "You have successfully logged in." });
      navigate(getRedirectUrl());
    } catch (error: any) {
      toast({ title: "Login Failed", description: error.message || "Invalid email or password.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!signupEmail || !signupPassword || !firstName || !lastName || !agencyName) {
      toast({ title: "Missing Information", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }

    if (signupPassword !== signupConfirmPassword) {
      toast({ title: "Password Mismatch", description: "Passwords do not match.", variant: "destructive" });
      return;
    }

    if (signupPassword.length < 6) {
      toast({ title: "Weak Password", description: "Password must be at least 6 characters.", variant: "destructive" });
      return;
    }

    if (isDisposableEmail(signupEmail)) {
      toast({ title: "Invalid Email", description: "Please use a permanent email address.", variant: "destructive" });
      return;
    }

    setCheckingBreach(true);
    setBreachWarning(null);
    try {
      const breachResult = await checkPasswordBreach(signupPassword);
      if (breachResult.breached) {
        setBreachWarning(`This password has appeared in ${formatBreachCount(breachResult.count)} data breaches.`);
        setCheckingBreach(false);
        return;
      }
    } catch (error) {
      console.error("Breach check error:", error);
    }
    setCheckingBreach(false);

    setIsSubmitting(true);
    try {
      const { error } = await signUp(signupEmail, signupPassword);
      if (error) throw error;

      try {
        await Promise.all([
          supabase.functions.invoke("signup-notification", { body: { email: signupEmail, firstName, lastName, agencyName } }),
          supabase.functions.invoke("send-welcome-email", { body: { email: signupEmail, firstName, agencyName, type: "welcome" } }),
          // Track conversion from behavioral segments
          supabase.functions.invoke("track-signup-conversion", { body: { email: signupEmail, conversionType: "signup" } }),
        ]);
      } catch (notifyError) {
        console.error("Failed to send notifications:", notifyError);
      }

      const duration = 3000;
      const end = Date.now() + duration;
      const runConfetti = () => {
        confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0, y: 0.7 }, colors: ['#C5A028', '#3B82F6', '#22C55E'] });
        confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1, y: 0.7 }, colors: ['#C5A028', '#3B82F6', '#22C55E'] });
        if (Date.now() < end) requestAnimationFrame(runConfetti);
      };
      runConfetti();

      // Track A/B test conversion
      await trackConversion("signup");

      toast({ title: "🎉 Welcome to the Family!", description: "Your account is ready. Redirecting..." });
      setTimeout(() => navigate(getRedirectUrl()), 2000);
    } catch (error: any) {
      let message = "Failed to create account.";
      if (error.message?.includes("already registered")) message = "This email is already registered.";
      toast({ title: "Signup Failed", description: message, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) {
      toast({ title: "Email Required", description: "Please enter your email address.", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await resetPassword(forgotEmail);
      if (error) throw error;
      toast({ title: "Reset Email Sent", description: "Check your inbox for a password reset link." });
      setShowForgotPassword(false);
      setForgotEmail("");
    } catch (error: any) {
      toast({ title: "Reset Failed", description: error.message || "Failed to send reset email.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    if (!pendingEmail) return;
    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.resend({ type: 'signup', email: pendingEmail });
      if (error) throw error;
      toast({ title: "Verification Email Sent", description: "Please check your inbox." });
    } catch (error: any) {
      toast({ title: "Failed to Resend", description: error.message || "Please try again later.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    try {
      const { error } = await signInWithGoogle();
      if (error) {
        toast({ 
          title: "Google Sign-In Failed", 
          description: error.message || "Could not sign in with Google.", 
          variant: "destructive" 
        });
      }
    } catch (error: any) {
      toast({ 
        title: "Google Sign-In Failed", 
        description: "An unexpected error occurred.", 
        variant: "destructive" 
      });
    } finally {
      setIsGoogleLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  const quickStats = [
    { icon: Zap, value: "5 min", label: "Quick setup" },
    { icon: Users, value: "500+", label: "Agencies trust us" },
    { icon: TrendingUp, value: "98%", label: "Satisfaction rate" },
    { icon: Clock, value: "10+", label: "Hours saved weekly" }
  ];

  const features = [
    {
      icon: Shield,
      title: "Stay Audit-Ready",
      description: "Real-time compliance monitoring keeps you prepared 24/7",
      color: "from-traffic-green to-green-400"
    },
    {
      icon: CheckCircle2,
      title: "Clear Guidance",
      description: "Plain language recommendations—no jargon, just action",
      color: "from-primary to-blue-400"
    },
    {
      icon: Sparkles,
      title: "SCALE Framework",
      description: "Our proven methodology for compliance excellence",
      color: "from-accent to-primary"
    }
  ];
  const homeFaqs = [
    { question: "What is the SCALE Effect framework?", answer: "SCALE stands for Structure, Compliance, Accountability, Leadership, and Excellence - five key domains for Ohio DODD agency compliance." },
    { question: "How does the Compliance Snapshot work?", answer: "Our free assessment evaluates your agency across 5 compliance domains and provides a traffic-light status with actionable recommendations." },
    { question: "Is my data secure?", answer: "Yes, all data is encrypted and stored securely. We follow industry best practices for data protection." },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background overflow-x-hidden">
      <PageSEOConfig page="home" isPaidTraffic={isPaidTraffic} />
      <ProductSchema 
        name="Compliance Compass App" 
        description="Stay audit-ready without the guesswork. The complete compliance management platform for Ohio DODD provider agencies."
      />
      <FAQSchema faqs={homeFaqs} />
      
      {/* Welcome Modal for new users */}
      <WelcomeModal />
      
      <main className="flex-1 min-w-0">
        {/* Hero Section - Matching Landing Page */}
        <section className="relative overflow-hidden bg-background py-10 md:py-24 lg:py-32">
          {/* Animated background elements - hidden on mobile for performance */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none hidden sm:block">
            <motion.div 
              className="absolute -top-40 -right-40 w-96 h-96 bg-primary/10 rounded-full blur-3xl"
              animate={{ scale: [1, 1.2, 1], opacity: [0.15, 0.25, 0.15] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div 
              className="absolute -bottom-40 -left-40 w-96 h-96 bg-muted/20 rounded-full blur-3xl"
              animate={{ scale: [1.2, 1, 1.2], opacity: [0.1, 0.2, 0.1] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div 
              className="absolute top-1/4 left-1/4 w-2 h-2 bg-accent rounded-full"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
            />
            <motion.div 
              className="absolute top-1/3 right-1/3 w-3 h-3 bg-primary-foreground/40 rounded-full"
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, delay: 1 }}
            />
          </div>
          
          <div className="container relative z-10 px-3 sm:px-4">
            <motion.div 
              className="max-w-4xl mx-auto text-center"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {/* Trust Badge */}
              <motion.div variants={itemVariants}>
                <Badge 
                  variant="secondary" 
                  className="inline-flex items-center gap-1.5 sm:gap-2 bg-primary-foreground/10 border border-primary-foreground/20 text-primary-foreground px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm mb-4 sm:mb-6"
                >
                  <div className="flex items-center gap-0.5">
                    {[1,2,3,4,5].map((i) => (
                      <Star key={i} className="w-2.5 sm:w-3 h-2.5 sm:h-3 fill-accent text-accent" />
                    ))}
                  </div>
                  <span className="font-medium">Trusted by 500+ Agencies</span>
                </Badge>
              </motion.div>
              
              {/* App Name */}
              <motion.div variants={itemVariants} className="mb-3 sm:mb-4">
                <h2 className="text-xs sm:text-base md:text-lg lg:text-xl font-semibold text-accent tracking-wide">
                  FDC Compliance Compass™
                </h2>
              </motion.div>
              
              {/* Main Headline - A/B tested with UTM override for paid traffic */}
              <motion.h1 
                variants={itemVariants}
                className="text-xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-display font-bold text-primary-foreground mb-4 sm:mb-6 leading-tight"
              >
                {(() => {
                  // For paid traffic, use urgency variant regardless of A/B test
                  if (isPaidTraffic) {
                    return (
                      <>
                        Stop Stressing About
                        <span className="block mt-1 sm:mt-2 text-gradient-gold">Your Next Survey</span>
                      </>
                    );
                  }
                  // Otherwise use A/B test variant
                  const copy = heroVariants[heroVariant as keyof typeof heroVariants] || heroVariants.control;
                  return (
                    <>
                      {copy.headline.line1}
                      <span className="block mt-1 sm:mt-2 text-gradient-gold">{copy.headline.line2}</span>
                    </>
                  );
                })()}
              </motion.h1>
              
              {/* Tagline - A/B tested with UTM override for paid traffic */}
              <motion.p 
                variants={itemVariants}
                className="text-xs sm:text-base md:text-lg lg:text-xl text-primary-foreground/80 mb-6 sm:mb-10 max-w-2xl mx-auto leading-relaxed px-2 sm:px-0"
              >
                {isPaidTraffic 
                  ? "Get instant compliance insights in 5 minutes. See where your Ohio DODD agency stands — free, no signup required."
                  : (heroVariants[heroVariant as keyof typeof heroVariants] || heroVariants.control).subheadline
                }
              </motion.p>

              {/* Auth Card - Centered */}
              <motion.div variants={itemVariants} className="max-w-md mx-auto mb-6 sm:mb-10 px-1 sm:px-0">
                <Card className="border-border/50 bg-card/95 backdrop-blur-sm shadow-2xl">
                  {verificationPending ? (
                    <>
                      <CardHeader className="text-center pb-3">
                        <div className="w-14 h-14 rounded-full bg-traffic-green/10 flex items-center justify-center mx-auto mb-3">
                          <CheckCircle className="h-7 w-7 text-traffic-green" />
                        </div>
                        <CardTitle>Check Your Email</CardTitle>
                        <CardDescription>Verification sent to {pendingEmail}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3 pt-0">
                        <Button variant="outline" className="w-full" onClick={handleResendVerification} disabled={isSubmitting}>
                          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
                          Resend Email
                        </Button>
                        <Button variant="ghost" className="w-full" onClick={() => { setVerificationPending(false); setActiveTab("login"); }}>
                          Back to Login
                        </Button>
                      </CardContent>
                    </>
                  ) : showForgotPassword ? (
                    <>
                      <CardHeader className="pb-3">
                        <CardTitle>Reset Password</CardTitle>
                        <CardDescription>We'll send you a reset link</CardDescription>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <form onSubmit={handleForgotPassword} className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="forgot-email">Email</Label>
                            <Input id="forgot-email" type="email" placeholder="you@agency.com" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} disabled={isSubmitting} />
                          </div>
                          <Button type="submit" className="w-full" disabled={isSubmitting}>
                            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Mail className="h-4 w-4 mr-2" />}
                            Send Reset Link
                          </Button>
                          <Button type="button" variant="ghost" className="w-full" onClick={() => setShowForgotPassword(false)}>
                            Back to Login
                          </Button>
                        </form>
                      </CardContent>
                    </>
                  ) : (
                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                      <CardHeader className="pb-4">
                        <TabsList className="grid w-full grid-cols-2">
                          <TabsTrigger value="login">Login</TabsTrigger>
                          <TabsTrigger value="signup">Sign Up</TabsTrigger>
                        </TabsList>
                      </CardHeader>
                      
                      <CardContent className="pt-0">
                        <TabsContent value="login" className="mt-0 space-y-4">
                          <form onSubmit={handleLogin} className="space-y-4">
                            <div className="space-y-2">
                              <Label htmlFor="login-email">Email</Label>
                              <Input id="login-email" type="email" placeholder="you@agency.com" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} disabled={isSubmitting} />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="login-password">Password</Label>
                              <div className="relative">
                                <Input id="login-password" type={showLoginPassword ? "text" : "password"} placeholder="••••••••" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} disabled={isSubmitting} className="pr-10" />
                                <Button type="button" variant="ghost" size="sm" className="absolute right-0 top-0 h-full px-3 hover:bg-transparent" onClick={() => setShowLoginPassword(!showLoginPassword)}>
                                  {showLoginPassword ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                                </Button>
                              </div>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <Checkbox id="remember" checked={rememberMe} onCheckedChange={(checked) => setRememberMe(checked as boolean)} />
                                <Label htmlFor="remember" className="text-sm cursor-pointer">Remember me</Label>
                              </div>
                              <Button type="button" variant="link" className="text-sm text-primary p-0 h-auto" onClick={() => setShowForgotPassword(true)}>
                                Forgot password?
                              </Button>
                            </div>
                            <Button type="submit" className="w-full h-11" disabled={isSubmitting}>
                              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                              Log In
                            </Button>
                          </form>
                          
                          {/* Divider */}
                          <div className="relative my-4">
                            <div className="absolute inset-0 flex items-center">
                              <span className="w-full border-t border-border" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                              <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
                            </div>
                          </div>
                          
                          {/* Google OAuth Button */}
                          <Button
                            type="button"
                            variant="outline"
                            className="w-full h-11 gap-2"
                            onClick={handleGoogleSignIn}
                            disabled={isGoogleLoading || isSubmitting}
                          >
                            {isGoogleLoading ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <svg className="h-4 w-4" viewBox="0 0 24 24">
                                <path
                                  fill="currentColor"
                                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                />
                                <path
                                  fill="currentColor"
                                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                />
                                <path
                                  fill="currentColor"
                                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                />
                                <path
                                  fill="currentColor"
                                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                />
                              </svg>
                            )}
                            Continue with Google
                          </Button>
                        </TabsContent>

                        <TabsContent value="signup" className="mt-0 space-y-3">
                          {/* Progress Indicator */}
                          {(() => {
                            const steps = [
                              { label: "Name", done: firstName.length > 0 && lastName.length > 0 },
                              { label: "Agency", done: agencyName.length > 0 },
                              { label: "Email", done: signupEmail.length > 0 && signupEmail.includes("@") },
                              { label: "Password", done: signupPassword.length >= 6 && signupPassword === signupConfirmPassword },
                            ];
                            const completedCount = steps.filter(s => s.done).length;
                            return (
                              <div className="mb-4">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-xs text-muted-foreground">Progress</span>
                                  <span className="text-xs font-medium text-foreground">{completedCount}/4 steps</span>
                                </div>
                                <div className="flex gap-1">
                                  {steps.map((step, idx) => (
                                    <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                                      <div className={`w-full h-1.5 rounded-full transition-colors ${step.done ? 'bg-traffic-green' : 'bg-muted'}`} />
                                      <span className={`text-[10px] ${step.done ? 'text-traffic-green' : 'text-muted-foreground'}`}>{step.label}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          })()}
                          <form onSubmit={handleSignup} className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1.5">
                                <Label htmlFor="first-name" className="text-xs">First Name *</Label>
                                <Input id="first-name" placeholder="John" value={firstName} onChange={(e) => setFirstName(e.target.value)} disabled={isSubmitting} />
                              </div>
                              <div className="space-y-1.5">
                                <Label htmlFor="last-name" className="text-xs">Last Name *</Label>
                                <Input id="last-name" placeholder="Smith" value={lastName} onChange={(e) => setLastName(e.target.value)} disabled={isSubmitting} />
                              </div>
                            </div>
                            <div className="space-y-1.5">
                              <Label htmlFor="agency-name" className="text-xs">Agency Name *</Label>
                              <Input id="agency-name" placeholder="Your Agency" value={agencyName} onChange={(e) => setAgencyName(e.target.value)} disabled={isSubmitting} />
                            </div>
                            <div className="space-y-1.5">
                              <Label htmlFor="signup-email" className="text-xs">Email *</Label>
                              <Input id="signup-email" type="email" placeholder="you@agency.com" value={signupEmail} onChange={(e) => setSignupEmail(e.target.value)} disabled={isSubmitting} />
                            </div>
                            <div className="space-y-1.5">
                              <Label htmlFor="signup-password" className="text-xs">Password *</Label>
                              <div className="relative">
                                <Input id="signup-password" type={showSignupPassword ? "text" : "password"} placeholder="6+ characters" value={signupPassword} onChange={(e) => setSignupPassword(e.target.value)} disabled={isSubmitting} className="pr-10" />
                                <Button type="button" variant="ghost" size="sm" className="absolute right-0 top-0 h-full px-3 hover:bg-transparent" onClick={() => setShowSignupPassword(!showSignupPassword)}>
                                  {showSignupPassword ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                                </Button>
                              </div>
                              <PasswordStrengthMeter password={signupPassword} />
                            </div>
                            <div className="space-y-1.5">
                              <Label htmlFor="signup-confirm" className="text-xs">Confirm Password *</Label>
                              <div className="relative">
                                <Input id="signup-confirm" type={showConfirmPassword ? "text" : "password"} placeholder="Confirm password" value={signupConfirmPassword} onChange={(e) => setSignupConfirmPassword(e.target.value)} disabled={isSubmitting} className="pr-10" />
                                <Button type="button" variant="ghost" size="sm" className="absolute right-0 top-0 h-full px-3 hover:bg-transparent" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                                  {showConfirmPassword ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                                </Button>
                              </div>
                              {signupConfirmPassword && (
                                <div className={`flex items-center gap-1 text-xs ${signupPassword === signupConfirmPassword ? 'text-traffic-green' : 'text-destructive'}`}>
                                  {signupPassword === signupConfirmPassword ? <><CheckCircle className="w-3 h-3" /><span>Passwords match</span></> : <><AlertTriangle className="w-3 h-3" /><span>Passwords don't match</span></>}
                                </div>
                              )}
                            </div>
                            {breachWarning && (
                              <div className="flex items-start gap-2 p-2 bg-destructive/10 border border-destructive/20 rounded-md">
                                <AlertTriangle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                                <p className="text-xs text-destructive">{breachWarning}</p>
                              </div>
                            )}
                            <Button type="submit" className="w-full h-11" disabled={isSubmitting || checkingBreach}>
                              {(isSubmitting || checkingBreach) && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                              {checkingBreach ? "Checking..." : "Create Free Account"}
                            </Button>
                            <p className="text-[10px] text-muted-foreground text-center">
                              By signing up, you agree to our terms and privacy policy.
                            </p>
                          </form>
                          
                          {/* Divider */}
                          <div className="relative my-4">
                            <div className="absolute inset-0 flex items-center">
                              <span className="w-full border-t border-border" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                              <span className="bg-card px-2 text-muted-foreground">Or sign up with</span>
                            </div>
                          </div>
                          
                          {/* Google OAuth Button */}
                          <Button
                            type="button"
                            variant="outline"
                            className="w-full h-11 gap-2"
                            onClick={handleGoogleSignIn}
                            disabled={isGoogleLoading || isSubmitting}
                          >
                            {isGoogleLoading ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <svg className="h-4 w-4" viewBox="0 0 24 24">
                                <path
                                  fill="currentColor"
                                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                />
                                <path
                                  fill="currentColor"
                                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                />
                                <path
                                  fill="currentColor"
                                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                />
                                <path
                                  fill="currentColor"
                                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                />
                              </svg>
                            )}
                            Continue with Google
                          </Button>
                        </TabsContent>
                      </CardContent>
                    </Tabs>
                  )}
                </Card>
                
                {/* Testimonial Quote */}
                <div className="mt-4 sm:mt-6 p-3 sm:p-4 rounded-lg bg-primary-foreground/5 border border-primary-foreground/10 backdrop-blur-sm">
                  <div className="flex items-start gap-2 sm:gap-3">
                    <Quote className="w-4 sm:w-5 h-4 sm:h-5 text-accent shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs sm:text-sm text-primary-foreground/90 italic leading-relaxed">
                        "This platform saved us 10+ hours weekly on compliance tracking. Our last survey was citation-free!"
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-0.5">
                          {[1,2,3,4,5].map((i) => (
                            <Star key={i} className="w-2.5 sm:w-3 h-2.5 sm:h-3 fill-accent text-accent" />
                          ))}
                        </div>
                        <span className="text-[10px] sm:text-xs text-primary-foreground/60">— Sarah M., Agency Director</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Quick Stats Bar */}
              <motion.div 
                variants={itemVariants}
                className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 max-w-2xl mx-auto px-1 sm:px-0"
              >
                {quickStats.map((stat, idx) => (
                  <div 
                    key={idx}
                    className="flex flex-col items-center p-2 sm:p-3 rounded-lg bg-primary-foreground/5 border border-primary-foreground/10"
                  >
                    <stat.icon className="w-4 sm:w-5 h-4 sm:h-5 text-accent mb-1" />
                    <span className="text-base sm:text-xl font-bold text-primary-foreground">{stat.value}</span>
                    <span className="text-[10px] sm:text-xs text-primary-foreground/60">{stat.label}</span>
                  </div>
                ))}
              </motion.div>
            </motion.div>
          </div>

          {/* Wave divider */}
          <div className="absolute bottom-0 left-0 right-0">
            <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
              <path 
                d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" 
                className="fill-background"
              />
            </svg>
          </div>
        </section>

        {/* Prominent Snapshot Lead Capture CTA */}
        <section className="py-8 sm:py-12 bg-muted/30">
          <div className="container px-3 sm:px-4">
            <div className="max-w-3xl mx-auto">
              <SnapshotLeadCaptureCTA variant="prominent" />
            </div>
          </div>
        </section>

        {/* Feature Cards Section */}
        <section className="py-10 sm:py-16 md:py-24 bg-background">
          <div className="container px-3 sm:px-4">
            <motion.div 
              className="text-center mb-8 sm:mb-12"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <Badge variant="outline" className="mb-3 sm:mb-4 px-3 sm:px-4 py-1">
                <Sparkles className="w-3 h-3 mr-1.5 sm:mr-2" />
                Why Join Us
              </Badge>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-bold text-foreground mb-3 sm:mb-4">
                What You'll Get
              </h2>
              <p className="text-sm sm:text-lg text-muted-foreground max-w-xl mx-auto px-2 sm:px-0">
                Everything you need to stay compliant and stress-free
              </p>
            </motion.div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 max-w-5xl mx-auto">
              {features.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <Card className="relative overflow-hidden group hover:shadow-xl transition-all duration-300 border-border/50 h-full">
                    <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${item.color}`} />
                    <CardContent className="pt-6 sm:pt-8 pb-4 sm:pb-6 px-4 sm:px-6 text-center">
                      <motion.div 
                        className={`w-12 sm:w-14 h-12 sm:h-14 rounded-xl sm:rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center mx-auto mb-3 sm:mb-5 shadow-lg`}
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        transition={{ type: "spring", stiffness: 400 }}
                      >
                        <item.icon className="w-6 sm:w-7 h-6 sm:h-7 text-white" />
                      </motion.div>
                      <h3 className="text-lg sm:text-xl font-display font-semibold text-foreground mb-2 sm:mb-3">
                        {item.title}
                      </h3>
                      <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                        {item.description}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Free Tools Section */}
        <FreeToolsSection />

        {/* Getting Started Roadmap */}
        <GettingStartedRoadmap />

        {/* Combined Social Proof + Benefits Section */}
        <CombinedSocialProof />

        {/* FAQ Section */}
        <FAQSection />


        {/* Bottom CTA Buttons */}
        <section className="py-8 sm:py-12 bg-muted/30 border-t border-border">
          <div className="container px-3 sm:px-4">
            <motion.div 
              className="text-center mb-6 sm:mb-8"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h3 className="text-xl sm:text-2xl font-display font-bold text-foreground mb-2">
                Explore Before You Sign Up
              </h3>
              <p className="text-sm sm:text-base text-muted-foreground">
                Try our free tools or see what premium features can do for you
              </p>
            </motion.div>
            
            <motion.div 
              className="flex flex-col items-center justify-center gap-3 sm:gap-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              <Link to="/snapshot" className="w-full sm:w-auto">
                <Button size="lg" className="gap-2 w-full sm:min-w-[200px]">
                  <Play className="w-4 h-4" />
                  Start Free Snapshot
                </Button>
              </Link>
              
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full sm:w-auto">
                <Link to="/user-guide" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" className="gap-2 w-full sm:min-w-[200px]">
                    <Sparkles className="w-4 h-4" />
                    Free Features Tour
                  </Button>
                </Link>
                
                <Link to="/pricing" className="w-full sm:w-auto">
                  <Button size="lg" variant="secondary" className="gap-2 w-full sm:min-w-[200px]">
                    <TrendingUp className="w-4 h-4" />
                    See Pro Features
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
      </main>
    </div>
  );
}

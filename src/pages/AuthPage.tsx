import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Mail, CheckCircle, RefreshCw, Eye, EyeOff, AlertTriangle, Shield, Star, Zap, Users, Clock, Award, TrendingUp, Play, ArrowRight, Sparkles, MapPin, Gift, MessageCircle, HelpCircle } from "lucide-react";
import fdcLogo from "@/assets/fdc-app-logo.png";
import { isDisposableEmail } from "@/lib/disposableEmailValidator";
import { checkPasswordBreach, formatBreachCount } from "@/lib/passwordBreachChecker";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { PasswordStrengthMeter } from "@/components/PasswordStrengthMeter";
import confetti from "canvas-confetti";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { GettingStartedRoadmap } from "@/components/GettingStartedRoadmap";
import { FreeToolsSection } from "@/components/FreeToolsSection";
import { CombinedSocialProof } from "@/components/CombinedSocialProof";
import { FAQSection } from "@/components/FAQSection";
import { ContactSection } from "@/components/ContactSection";
import { CollapsiblePageSection } from "@/components/CollapsiblePageSection";

export default function AuthPage() {
  const navigate = useNavigate();
  const { user, signIn, signUp, resetPassword, loading } = useAuth();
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

  // Load remembered email on mount
  useEffect(() => {
    const rememberedEmail = localStorage.getItem("rememberedEmail");
    if (rememberedEmail) {
      setLoginEmail(rememberedEmail);
      setRememberMe(true);
    }
  }, []);

  // Redirect if already logged in
  useEffect(() => {
    if (user && !loading) {
      navigate("/");
    }
  }, [user, loading, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      toast({
        title: "Missing Information",
        description: "Please enter your email and password.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await signIn(loginEmail, loginPassword);
      
      if (error) {
        throw error;
      }

      // Handle remember me
      if (rememberMe) {
        localStorage.setItem("rememberedEmail", loginEmail);
      } else {
        localStorage.removeItem("rememberedEmail");
      }

      toast({
        title: "Welcome back!",
        description: "You have successfully logged in.",
      });
      navigate("/");
    } catch (error: any) {
      console.error("Login error:", error);
      toast({
        title: "Login Failed",
        description: error.message || "Invalid email or password. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!signupEmail || !signupPassword || !firstName || !lastName || !agencyName) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    if (signupPassword !== signupConfirmPassword) {
      toast({
        title: "Password Mismatch",
        description: "Passwords do not match. Please try again.",
        variant: "destructive",
      });
      return;
    }

    if (signupPassword.length < 6) {
      toast({
        title: "Weak Password",
        description: "Password must be at least 6 characters long.",
        variant: "destructive",
      });
      return;
    }

    if (isDisposableEmail(signupEmail)) {
      toast({
        title: "Invalid Email",
        description: "Disposable email addresses are not allowed. Please use a permanent email address.",
        variant: "destructive",
      });
      return;
    }

    // Check if password has been breached
    setCheckingBreach(true);
    setBreachWarning(null);
    try {
      const breachResult = await checkPasswordBreach(signupPassword);
      if (breachResult.breached) {
        setBreachWarning(`This password has appeared in ${formatBreachCount(breachResult.count)} data breaches. Please choose a different password.`);
        toast({
          title: "Compromised Password",
          description: "This password has been found in data breaches. Please choose a stronger, unique password.",
          variant: "destructive",
        });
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
      
      if (error) {
        throw error;
      }

      // Send notification email to admin and schedule onboarding sequence
      try {
        await Promise.all([
          supabase.functions.invoke("signup-notification", {
            body: {
              email: signupEmail,
              firstName,
              lastName,
              agencyName,
            },
          }),
          supabase.functions.invoke("send-welcome-email", {
            body: {
              email: signupEmail,
              firstName,
              agencyName,
              type: "welcome",
            },
          }),
        ]);
      } catch (notifyError) {
        console.error("Failed to send notifications:", notifyError);
      }

      // Trigger celebration confetti
      const duration = 3000;
      const end = Date.now() + duration;
      
      const runConfetti = () => {
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0, y: 0.7 },
          colors: ['#C5A028', '#3B82F6', '#22C55E']
        });
        confetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1, y: 0.7 },
          colors: ['#C5A028', '#3B82F6', '#22C55E']
        });
        
        if (Date.now() < end) {
          requestAnimationFrame(runConfetti);
        }
      };
      runConfetti();

      toast({
        title: "🎉 Welcome to the Family!",
        description: "Your account is ready. Redirecting to your dashboard...",
      });
      
      setTimeout(() => {
        navigate("/");
      }, 2000);
    } catch (error: any) {
      console.error("Signup error:", error);
      let message = "Failed to create account. Please try again.";
      if (error.message?.includes("already registered")) {
        message = "This email is already registered. Please log in instead.";
      }
      toast({
        title: "Signup Failed",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!forgotEmail) {
      toast({
        title: "Email Required",
        description: "Please enter your email address.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await resetPassword(forgotEmail);
      
      if (error) throw error;

      toast({
        title: "Reset Email Sent",
        description: "Check your inbox for a password reset link.",
      });
      setShowForgotPassword(false);
      setForgotEmail("");
    } catch (error: any) {
      console.error("Reset password error:", error);
      toast({
        title: "Reset Failed",
        description: error.message || "Failed to send reset email. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    if (!pendingEmail) return;
    
    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: pendingEmail,
      });
      
      if (error) throw error;
      
      toast({
        title: "Verification Email Sent",
        description: "Please check your inbox for the verification link.",
      });
    } catch (error: any) {
      toast({
        title: "Failed to Resend",
        description: error.message || "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  const quickBenefits = [
    { icon: Shield, text: "Audit-ready 24/7" },
    { icon: Zap, text: "5-min assessments" },
    { icon: Users, text: "500+ agencies" },
    { icon: TrendingUp, text: "98% pass rate" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section with Auth Form - Clean & Focused */}
        <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-background to-background py-8 md:py-16 lg:py-20">
          {/* Subtle background elements */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />
            <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent/5 rounded-full blur-3xl" />
          </div>
          
          <div className="container relative z-10 px-4">
            <div className="w-full max-w-5xl mx-auto grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          
              {/* Left side - Clean Branding */}
              <motion.div 
                className="text-center lg:text-left"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                {/* Trust Badge */}
                <Badge 
                  variant="secondary" 
                  className="inline-flex items-center gap-2 bg-accent/10 border border-accent/20 text-accent px-3 py-1.5 text-xs mb-4"
                >
                  <div className="flex items-center gap-0.5">
                    {[1,2,3,4,5].map((i) => (
                      <Star key={i} className="w-2.5 h-2.5 fill-accent text-accent" />
                    ))}
                  </div>
                  <span className="font-medium">Trusted by 500+ Ohio Agencies</span>
                </Badge>
                
                {/* Logo */}
                <img 
                  src={fdcLogo} 
                  alt="Focused Driven Compliance" 
                  className="h-10 md:h-14 w-auto object-contain mb-4 mx-auto lg:mx-0"
                />
                
                {/* Main headline - Same on mobile and desktop */}
                <h1 className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-display font-bold text-foreground mb-3 leading-tight">
                  Transform Your
                  <span className="block text-gradient-gold">Compliance Game</span>
                </h1>
                
                <p className="text-sm md:text-base lg:text-lg text-muted-foreground mb-6 max-w-md mx-auto lg:mx-0">
                  <span className="text-accent font-semibold">The Compliance Operating System</span> for Ohio DODD Providers. 
                  Join 500+ agencies who've eliminated audit stress.
                </p>
                
                {/* Quick Benefits - Compact */}
                <div className="hidden md:flex flex-wrap gap-3 justify-center lg:justify-start">
                  {quickBenefits.map((benefit, idx) => (
                    <div 
                      key={idx}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted/50 border border-border/50"
                    >
                      <benefit.icon className="w-3.5 h-3.5 text-accent" />
                      <span className="text-xs text-foreground/80">{benefit.text}</span>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Right side - Auth Card */}
              <motion.div 
                className="w-full max-w-md mx-auto lg:mx-0"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <Card className="border-border/50 bg-card/95 backdrop-blur-sm shadow-xl">
                  {verificationPending ? (
                    <>
                      <CardHeader className="text-center pb-4">
                        <div className="w-14 h-14 rounded-full bg-traffic-green/10 flex items-center justify-center mx-auto mb-3">
                          <CheckCircle className="h-7 w-7 text-traffic-green" />
                        </div>
                        <CardTitle className="text-xl">Check Your Email</CardTitle>
                        <CardDescription>
                          We've sent a verification link to <span className="font-medium text-foreground">{pendingEmail}</span>
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <p className="text-sm text-muted-foreground text-center">
                          Click the link in the email to verify your account.
                        </p>
                        <div className="flex flex-col gap-2">
                          <Button
                            variant="outline"
                            className="w-full"
                            onClick={handleResendVerification}
                            disabled={isSubmitting}
                          >
                            {isSubmitting ? (
                              <Loader2 className="h-4 w-4 animate-spin mr-2" />
                            ) : (
                              <RefreshCw className="h-4 w-4 mr-2" />
                            )}
                            Resend Verification Email
                          </Button>
                          <Button
                            variant="ghost"
                            className="w-full"
                            onClick={() => {
                              setVerificationPending(false);
                              setActiveTab("login");
                            }}
                          >
                            Back to Login
                          </Button>
                        </div>
                      </CardContent>
                    </>
                  ) : showForgotPassword ? (
                    <>
                      <CardHeader className="text-center pb-4">
                        <CardTitle className="text-xl">Reset Password</CardTitle>
                        <CardDescription>
                          Enter your email and we'll send you a reset link
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <form onSubmit={handleForgotPassword} className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="forgot-email">Email</Label>
                            <Input
                              id="forgot-email"
                              type="email"
                              placeholder="you@agency.com"
                              value={forgotEmail}
                              onChange={(e) => setForgotEmail(e.target.value)}
                              disabled={isSubmitting}
                            />
                          </div>
                          <Button 
                            type="submit" 
                            className="w-full"
                            disabled={isSubmitting}
                          >
                            {isSubmitting ? (
                              <Loader2 className="h-4 w-4 animate-spin mr-2" />
                            ) : (
                              <Mail className="h-4 w-4 mr-2" />
                            )}
                            Send Reset Link
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            className="w-full"
                            onClick={() => setShowForgotPassword(false)}
                          >
                            Back to Login
                          </Button>
                        </form>
                      </CardContent>
                    </>
                  ) : (
                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                      <CardHeader className="pb-2">
                        <TabsList className="grid w-full grid-cols-2">
                          <TabsTrigger value="login">Login</TabsTrigger>
                          <TabsTrigger value="signup">Sign Up</TabsTrigger>
                        </TabsList>
                      </CardHeader>
                      
                      <CardContent>
                        <TabsContent value="login" className="mt-0">
                          <form onSubmit={handleLogin} className="space-y-4">
                            <div className="space-y-2">
                              <Label htmlFor="login-email">Email</Label>
                              <Input
                                id="login-email"
                                type="email"
                                placeholder="you@agency.com"
                                value={loginEmail}
                                onChange={(e) => setLoginEmail(e.target.value)}
                                disabled={isSubmitting}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="login-password">Password</Label>
                              <div className="relative">
                                <Input
                                  id="login-password"
                                  type={showLoginPassword ? "text" : "password"}
                                  placeholder="••••••••"
                                  value={loginPassword}
                                  onChange={(e) => setLoginPassword(e.target.value)}
                                  disabled={isSubmitting}
                                  className="pr-10"
                                />
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                                >
                                  {showLoginPassword ? (
                                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                                  ) : (
                                    <Eye className="h-4 w-4 text-muted-foreground" />
                                  )}
                                </Button>
                              </div>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <Checkbox
                                  id="remember"
                                  checked={rememberMe}
                                  onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                                />
                                <Label htmlFor="remember" className="text-sm cursor-pointer">
                                  Remember me
                                </Label>
                              </div>
                              <Button
                                type="button"
                                variant="link"
                                className="text-sm text-primary p-0 h-auto"
                                onClick={() => setShowForgotPassword(true)}
                              >
                                Forgot password?
                              </Button>
                            </div>
                            <Button 
                              type="submit" 
                              className="w-full"
                              disabled={isSubmitting}
                            >
                              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                              Log In
                            </Button>
                          </form>
                        </TabsContent>

                        <TabsContent value="signup" className="mt-0">
                          <form onSubmit={handleSignup} className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1.5">
                                <Label htmlFor="first-name" className="text-xs">First Name *</Label>
                                <Input
                                  id="first-name"
                                  placeholder="John"
                                  value={firstName}
                                  onChange={(e) => setFirstName(e.target.value)}
                                  disabled={isSubmitting}
                                  className="h-9"
                                />
                              </div>
                              <div className="space-y-1.5">
                                <Label htmlFor="last-name" className="text-xs">Last Name *</Label>
                                <Input
                                  id="last-name"
                                  placeholder="Smith"
                                  value={lastName}
                                  onChange={(e) => setLastName(e.target.value)}
                                  disabled={isSubmitting}
                                  className="h-9"
                                />
                              </div>
                            </div>
                            <div className="space-y-1.5">
                              <Label htmlFor="agency-name" className="text-xs">Agency Name *</Label>
                              <Input
                                id="agency-name"
                                placeholder="Your Agency Name"
                                value={agencyName}
                                onChange={(e) => setAgencyName(e.target.value)}
                                disabled={isSubmitting}
                                className="h-9"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <Label htmlFor="signup-email" className="text-xs">Email *</Label>
                              <Input
                                id="signup-email"
                                type="email"
                                placeholder="you@agency.com"
                                value={signupEmail}
                                onChange={(e) => setSignupEmail(e.target.value)}
                                disabled={isSubmitting}
                                className="h-9"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <Label htmlFor="signup-password" className="text-xs">Password *</Label>
                              <div className="relative">
                                <Input
                                  id="signup-password"
                                  type={showSignupPassword ? "text" : "password"}
                                  placeholder="At least 6 characters"
                                  value={signupPassword}
                                  onChange={(e) => setSignupPassword(e.target.value)}
                                  disabled={isSubmitting}
                                  className="pr-10 h-9"
                                />
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                  onClick={() => setShowSignupPassword(!showSignupPassword)}
                                >
                                  {showSignupPassword ? (
                                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                                  ) : (
                                    <Eye className="h-4 w-4 text-muted-foreground" />
                                  )}
                                </Button>
                              </div>
                              <PasswordStrengthMeter password={signupPassword} />
                            </div>
                            <div className="space-y-1.5">
                              <Label htmlFor="signup-confirm" className="text-xs">Confirm Password *</Label>
                              <div className="relative">
                                <Input
                                  id="signup-confirm"
                                  type={showConfirmPassword ? "text" : "password"}
                                  placeholder="Confirm your password"
                                  value={signupConfirmPassword}
                                  onChange={(e) => setSignupConfirmPassword(e.target.value)}
                                  disabled={isSubmitting}
                                  className="pr-10 h-9"
                                />
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                >
                                  {showConfirmPassword ? (
                                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                                  ) : (
                                    <Eye className="h-4 w-4 text-muted-foreground" />
                                  )}
                                </Button>
                              </div>
                              {signupConfirmPassword && (
                                <div className={`flex items-center gap-1.5 text-xs ${
                                  signupPassword === signupConfirmPassword 
                                    ? 'text-green-400' 
                                    : 'text-red-400'
                                }`}>
                                  {signupPassword === signupConfirmPassword ? (
                                    <>
                                      <CheckCircle className="w-3 h-3" />
                                      <span>Passwords match</span>
                                    </>
                                  ) : (
                                    <>
                                      <AlertTriangle className="w-3 h-3" />
                                      <span>Passwords do not match</span>
                                    </>
                                  )}
                                </div>
                              )}
                            </div>
                            {breachWarning && (
                              <div className="flex items-start gap-2 p-2 bg-destructive/10 border border-destructive/20 rounded-md">
                                <AlertTriangle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
                                <p className="text-xs text-destructive">{breachWarning}</p>
                              </div>
                            )}
                            <Button 
                              type="submit" 
                              className="w-full"
                              disabled={isSubmitting || checkingBreach}
                            >
                              {(isSubmitting || checkingBreach) && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                              {checkingBreach ? "Checking password security..." : "Create Account"}
                            </Button>
                            <p className="text-[10px] text-muted-foreground text-center">
                              By signing up, you agree to our terms of service and privacy policy.
                            </p>
                          </form>
                        </TabsContent>
                      </CardContent>
                    </Tabs>
                  )}
                </Card>
                
                {/* Quick link below form */}
                <p className="text-center text-sm text-muted-foreground mt-4">
                  Not ready to sign up?{" "}
                  <Link to="/snapshot" className="text-primary hover:underline font-medium">
                    Try our free assessment →
                  </Link>
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Explore More - Collapsible Sections */}
        <div className="border-t border-border/30 bg-muted/20">
          <div className="container px-0">
            <div className="py-6 px-4 md:px-8 border-b border-border/30">
              <p className="text-center text-sm text-muted-foreground">
                <span className="font-medium text-foreground">Want to learn more?</span> Expand any section below to explore
              </p>
            </div>
            
            {/* Your Compliance Journey */}
            <CollapsiblePageSection
              title="Your Compliance Journey"
              description="See the path from assessment to audit-ready confidence"
              icon={<MapPin className="w-5 h-5 md:w-6 md:h-6 text-primary" />}
              defaultOpen={false}
            >
              <GettingStartedRoadmap />
            </CollapsiblePageSection>

            {/* What's Included Free */}
            <CollapsiblePageSection
              title="What's Included Free"
              description="Discover all the tools available at no cost"
              icon={<Gift className="w-5 h-5 md:w-6 md:h-6 text-accent" />}
              defaultOpen={false}
            >
              <FreeToolsSection />
            </CollapsiblePageSection>

            {/* Why Agencies Trust Us */}
            <CollapsiblePageSection
              title="Why Agencies Trust Us"
              description="Hear from 500+ Ohio DODD providers"
              icon={<Award className="w-5 h-5 md:w-6 md:h-6 text-traffic-green" />}
              defaultOpen={false}
            >
              <CombinedSocialProof />
            </CollapsiblePageSection>

            {/* Common Compliance Concerns */}
            <CollapsiblePageSection
              title="Common Compliance Concerns"
              description="Get answers to frequently asked questions"
              icon={<HelpCircle className="w-5 h-5 md:w-6 md:h-6 text-primary" />}
              defaultOpen={false}
            >
              <FAQSection />
            </CollapsiblePageSection>

            {/* Request a Consultation */}
            <CollapsiblePageSection
              title="Request a Consultation"
              description="Schedule a free compliance review with our experts"
              icon={<MessageCircle className="w-5 h-5 md:w-6 md:h-6 text-accent" />}
              defaultOpen={false}
              className="border-b-0"
            >
              <div data-section="contact">
                <ContactSection />
              </div>
            </CollapsiblePageSection>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

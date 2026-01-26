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
import { Loader2, ArrowLeft, Mail, CheckCircle, RefreshCw, Eye, EyeOff, AlertTriangle, Shield, Star, Zap, Users, Clock, Award, TrendingUp, Play, ArrowRight, Sparkles } from "lucide-react";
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
      // Continue with signup if breach check fails (don't block user)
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
        
        // Schedule Day 2 and Day 3 onboarding emails after user is created
        // This will be picked up by the cron job
      } catch (notifyError) {
        console.error("Failed to send notifications:", notifyError);
        // Don't fail signup if notification fails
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

      // Since auto-confirm is enabled, user is immediately verified
      // Navigate to dashboard after a brief celebration moment
      toast({
        title: "🎉 Welcome to the Family!",
        description: "Your account is ready. Redirecting to your dashboard...",
      });
      
      // Short delay to show confetti, then redirect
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

  const benefits = [
    { icon: Shield, text: "Audit-ready compliance", description: "Stay prepared 24/7" },
    { icon: Zap, text: "5-minute assessments", description: "Quick & actionable insights" },
    { icon: Users, text: "500+ agencies trust us", description: "Join the community" },
    { icon: TrendingUp, text: "98% satisfaction rate", description: "Proven results" },
  ];

  const stats = [
    { value: "10+", label: "Hours saved weekly" },
    { value: "500+", label: "Agencies served" },
    { value: "98%", label: "Pass rate" },
  ];

  // Features for "What You'll Get" section
  const features = [
    {
      icon: Shield,
      title: "Traffic Light Dashboard",
      description: "Instantly see which areas are green, yellow, or red",
      color: "from-traffic-green to-green-400"
    },
    {
      icon: CheckCircle,
      title: "Plain Language Recommendations",
      description: "No jargon—just clear, actionable next steps",
      color: "from-primary to-blue-400"
    },
    {
      icon: Sparkles,
      title: "SCALE Effect Alignment",
      description: "Understand how your compliance connects to our proven framework",
      color: "from-accent to-primary"
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section with Auth Form */}
        <section className="relative overflow-hidden bg-background py-12 md:py-20 lg:py-28">
          {/* Animated background elements */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <motion.div 
              className="absolute -top-40 -right-40 w-96 h-96 bg-primary/10 rounded-full blur-3xl"
              animate={{ 
                scale: [1, 1.2, 1],
                opacity: [0.15, 0.25, 0.15] 
              }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div 
              className="absolute -bottom-40 -left-40 w-96 h-96 bg-muted/20 rounded-full blur-3xl"
              animate={{ 
                scale: [1.2, 1, 1.2],
                opacity: [0.1, 0.2, 0.1] 
              }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div 
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-3xl"
              animate={{ 
                scale: [1, 1.1, 1],
                opacity: [0.05, 0.1, 0.05] 
              }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            />
            
            {/* Floating particles */}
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
            <motion.div 
              className="absolute bottom-1/4 right-1/4 w-2 h-2 bg-accent/60 rounded-full"
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 3.5, repeat: Infinity, delay: 0.5 }}
            />
          </div>
          
          <div className="container relative z-10 px-4">
            <div className="w-full max-w-6xl mx-auto grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
          
          {/* Left side - Branding & Benefits (visible on tablet and desktop) */}
          <motion.div 
            className="hidden md:block"
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
          >
            {/* Trust Badge - matching landing page */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mb-6"
            >
              <Badge 
                variant="secondary" 
                className="inline-flex items-center gap-2 bg-primary-foreground/10 border border-primary-foreground/20 text-primary-foreground px-4 py-2 text-sm"
              >
                <div className="flex items-center gap-0.5">
                  {[1,2,3,4,5].map((i) => (
                    <Star key={i} className="w-3 h-3 fill-accent text-accent" />
                  ))}
                </div>
                <span className="font-medium">Trusted by 500+ Ohio Agencies</span>
              </Badge>
            </motion.div>
            
            {/* Logo */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <img 
                src={fdcLogo} 
                alt="Focused Driven Compliance" 
                className="h-12 lg:h-16 w-auto object-contain mb-6 lg:mb-8"
              />
            </motion.div>
            
            {/* App Name */}
            <motion.p 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="text-lg md:text-xl font-semibold text-accent tracking-wide mb-4"
            >
              Focused Driven Compliance Compass App™
            </motion.p>
            
            {/* Main headline - distinct Auth page text */}
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-display font-bold text-primary-foreground mb-6 leading-tight"
            >
              Transform Your
              <span className="block mt-2 text-gradient-gold">Compliance Game</span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="text-lg lg:text-xl text-primary-foreground/80 mb-8 leading-relaxed max-w-md"
            >
              <span className="text-accent font-semibold">The Compliance Operating System</span> for Ohio DODD Providers. 
              Join 500+ agencies who've eliminated audit stress.
            </motion.p>
            
            {/* Quick Stats Bar - matching landing page */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="grid grid-cols-3 gap-4 mb-8"
            >
              {stats.map((stat, idx) => (
                <div 
                  key={idx}
                  className="flex flex-col items-center p-3 rounded-lg bg-primary-foreground/5 border border-primary-foreground/10"
                >
                  <span className="text-xl lg:text-2xl font-bold text-primary-foreground">{stat.value}</span>
                  <span className="text-xs text-primary-foreground/60">{stat.label}</span>
                </div>
              ))}
            </motion.div>
            
            {/* Benefits grid - enhanced styling */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="grid grid-cols-2 gap-3 lg:gap-4"
            >
              {benefits.map((benefit, idx) => (
                <motion.div 
                  key={idx}
                  className="p-3 lg:p-4 rounded-xl bg-primary-foreground/5 border border-primary-foreground/10 backdrop-blur-sm hover:bg-primary-foreground/10 transition-all duration-300"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + idx * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center mb-3">
                    <benefit.icon className="w-5 h-5 lg:w-6 lg:h-6 text-accent" />
                  </div>
                  <h3 className="text-primary-foreground font-semibold text-sm lg:text-base mb-1">{benefit.text}</h3>
                  <p className="text-primary-foreground/50 text-xs lg:text-sm">{benefit.description}</p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right side - Auth Card */}
          <motion.div 
            className="w-full max-w-md mx-auto lg:mx-0"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {/* Mobile-only branding section */}
            <div className="md:hidden text-center mb-6">
              {/* Mobile Trust Badge */}
              <Badge 
                variant="secondary" 
                className="inline-flex items-center gap-2 bg-primary-foreground/10 border border-primary-foreground/20 text-primary-foreground px-3 py-1.5 text-xs mb-4"
              >
                <div className="flex items-center gap-0.5">
                  {[1,2,3,4,5].map((i) => (
                    <Star key={i} className="w-2.5 h-2.5 fill-accent text-accent" />
                  ))}
                </div>
                <span className="font-medium">Trusted by 500+ Agencies</span>
              </Badge>
              
              <img 
                src={fdcLogo} 
                alt="Focused Driven Compliance" 
                className="h-12 w-auto mx-auto object-contain mb-3"
              />
              <h2 className="text-2xl font-display font-bold text-primary-foreground">
                Stay Audit-Ready
              </h2>
              <p className="text-accent font-semibold text-sm mt-1">Without the Guesswork</p>
              <p className="text-primary-foreground/60 text-sm mt-2">Sign in to continue your compliance journey</p>
              
              {/* Mobile stats row */}
              <div className="flex justify-center items-center gap-6 mt-4 mb-2">
                {stats.map((stat, idx) => (
                  <div key={idx} className="text-center">
                    <div className="text-lg font-bold text-primary-foreground">{stat.value}</div>
                    <div className="text-[10px] text-primary-foreground/50">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <Card className="border-border/50 bg-card/95 backdrop-blur-xl shadow-2xl">
              {verificationPending ? (
                <>
                  <CardHeader className="text-center">
                    <div className="w-16 h-16 rounded-full bg-traffic-green/10 flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="h-8 w-8 text-traffic-green" />
                  </div>
                  <CardTitle>Check Your Email</CardTitle>
                  <CardDescription>
                    We've sent a verification link to <span className="font-medium text-foreground">{pendingEmail}</span>
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground text-center">
                    Click the link in the email to verify your account. If you don't see it, check your spam folder.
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
                <CardHeader className="text-center">
                  <CardTitle>Reset Password</CardTitle>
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
                    <form onSubmit={handleSignup} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="first-name">First Name *</Label>
                          <Input
                            id="first-name"
                            placeholder="John"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            disabled={isSubmitting}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="last-name">Last Name *</Label>
                          <Input
                            id="last-name"
                            placeholder="Smith"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            disabled={isSubmitting}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="agency-name">Agency Name *</Label>
                        <Input
                          id="agency-name"
                          placeholder="Your Agency Name"
                          value={agencyName}
                          onChange={(e) => setAgencyName(e.target.value)}
                          disabled={isSubmitting}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="signup-email">Email *</Label>
                        <Input
                          id="signup-email"
                          type="email"
                          placeholder="you@agency.com"
                          value={signupEmail}
                          onChange={(e) => setSignupEmail(e.target.value)}
                          disabled={isSubmitting}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="signup-password">Password *</Label>
                        <div className="relative">
                          <Input
                            id="signup-password"
                            type={showSignupPassword ? "text" : "password"}
                            placeholder="At least 6 characters"
                            value={signupPassword}
                            onChange={(e) => setSignupPassword(e.target.value)}
                            disabled={isSubmitting}
                            className="pr-10"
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
                      <div className="space-y-2">
                        <Label htmlFor="signup-confirm">Confirm Password *</Label>
                        <div className="relative">
                          <Input
                            id="signup-confirm"
                            type={showConfirmPassword ? "text" : "password"}
                            placeholder="Confirm your password"
                            value={signupConfirmPassword}
                            onChange={(e) => setSignupConfirmPassword(e.target.value)}
                            disabled={isSubmitting}
                            className="pr-10"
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
                        {/* Password match indicator */}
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
                        <div className="flex items-start gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                          <AlertTriangle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
                          <p className="text-sm text-destructive">{breachWarning}</p>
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
                      <p className="text-xs text-muted-foreground text-center">
                        By signing up, you agree to our terms of service and privacy policy.
                      </p>
                    </form>
                  </TabsContent>
                </CardContent>
              </Tabs>
              )}
            </Card>
          </motion.div>
            </div>
          </div>
        </section>

        {/* Getting Started Roadmap */}
        <GettingStartedRoadmap />

        {/* What You'll Get Section */}
        <section className="py-16 md:py-24 bg-background">
          <div className="container px-4">
            <motion.div 
              className="text-center mb-12"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <Badge variant="outline" className="mb-4 px-4 py-1">
                <Sparkles className="w-3 h-3 mr-2" />
                Free Assessment
              </Badge>
              <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
                What You'll Get
              </h2>
              <p className="text-lg text-muted-foreground max-w-xl mx-auto">
                A quick assessment with real results, not just another survey
              </p>
            </motion.div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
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
                    <CardContent className="pt-8 pb-6 px-6 text-center">
                      <motion.div 
                        className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center mx-auto mb-5 shadow-lg`}
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        transition={{ type: "spring", stiffness: 400 }}
                      >
                        <item.icon className="w-7 h-7 text-white" />
                      </motion.div>
                      <h3 className="text-xl font-display font-semibold text-foreground mb-3">
                        {item.title}
                      </h3>
                      <p className="text-muted-foreground leading-relaxed">
                        {item.description}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            <motion.div 
              className="text-center mt-12"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <Link to="/snapshot">
                <Button size="lg" className="gap-2 shadow-lg">
                  <Play className="w-4 h-4" />
                  Start Your Free Snapshot
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </motion.div>
          </div>
        </section>

        {/* Free Tools Section */}
        <FreeToolsSection />

        {/* Why Agencies Trust Us */}
        <CombinedSocialProof />

        {/* FAQ Section */}
        <FAQSection />

        {/* Contact Section */}
        <div data-section="contact">
          <ContactSection />
        </div>
      </main>

      <Footer />
    </div>
  );
}

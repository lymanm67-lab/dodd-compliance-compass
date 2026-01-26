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
import { Loader2, Mail, CheckCircle, RefreshCw, Eye, EyeOff, AlertTriangle, Shield, Star, Zap, Users, TrendingUp, ArrowRight, Play, Sparkles, CheckCircle2 } from "lucide-react";
import fdcLogo from "@/assets/fdc-app-logo.png";
import { isDisposableEmail } from "@/lib/disposableEmailValidator";
import { checkPasswordBreach, formatBreachCount } from "@/lib/passwordBreachChecker";
import { motion } from "framer-motion";
import { PasswordStrengthMeter } from "@/components/PasswordStrengthMeter";
import confetti from "canvas-confetti";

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

  useEffect(() => {
    const rememberedEmail = localStorage.getItem("rememberedEmail");
    if (rememberedEmail) {
      setLoginEmail(rememberedEmail);
      setRememberMe(true);
    }
  }, []);

  useEffect(() => {
    if (user && !loading) {
      navigate("/");
    }
  }, [user, loading, navigate]);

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

      toast({ title: "Welcome back!", description: "You have successfully logged in." });
      navigate("/");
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

      toast({ title: "🎉 Welcome to the Family!", description: "Your account is ready. Redirecting..." });
      setTimeout(() => navigate("/"), 2000);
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  const benefits = [
    { icon: Shield, text: "Stay audit-ready 24/7", subtext: "Never scramble for compliance" },
    { icon: Zap, text: "5-minute assessments", subtext: "Get instant actionable insights" },
    { icon: TrendingUp, text: "98% pass rate", subtext: "Proven compliance success" },
  ];

  const stats = [
    { value: "500+", label: "Ohio Agencies" },
    { value: "10+", label: "Hours Saved/Week" },
    { value: "98%", label: "Pass Rate" },
  ];

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left Side - Branding (hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] relative overflow-hidden">
        {/* Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/90 to-primary/80" />
        
        {/* Animated Orbs */}
        <motion.div 
          className="absolute top-20 right-20 w-72 h-72 bg-accent/20 rounded-full blur-3xl"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className="absolute bottom-32 left-10 w-96 h-96 bg-white/10 rounded-full blur-3xl"
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className="absolute top-1/2 left-1/3 w-64 h-64 bg-accent/10 rounded-full blur-3xl"
          animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        
        {/* Floating Particles */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-white/30 rounded-full"
            style={{ top: `${20 + i * 12}%`, left: `${15 + i * 10}%` }}
            animate={{ y: [0, -15, 0], opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 3 + i * 0.5, repeat: Infinity, delay: i * 0.3 }}
          />
        ))}
        
        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center px-12 xl:px-20 py-12 w-full">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <img src={fdcLogo} alt="Focused Driven Compliance" className="h-14 xl:h-16 w-auto mb-8" />
          </motion.div>
          
          {/* Headline */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <h1 className="text-4xl xl:text-5xl 2xl:text-6xl font-display font-bold text-white leading-tight mb-4">
              Transform Your
              <span className="block text-accent">Compliance Game</span>
            </h1>
            <p className="text-lg xl:text-xl text-white/80 mb-8 max-w-lg">
              The Compliance Operating System for Ohio DODD Providers. 
              Join 500+ agencies who've eliminated audit stress.
            </p>
          </motion.div>
          
          {/* Benefits */}
          <motion.div 
            className="space-y-4 mb-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {benefits.map((benefit, idx) => (
              <motion.div 
                key={idx}
                className="flex items-center gap-4 p-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + idx * 0.1 }}
                whileHover={{ x: 5, backgroundColor: "rgba(255,255,255,0.15)" }}
              >
                <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center shrink-0">
                  <benefit.icon className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <p className="font-semibold text-white">{benefit.text}</p>
                  <p className="text-sm text-white/60">{benefit.subtext}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
          
          {/* Stats */}
          <motion.div 
            className="flex gap-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            {stats.map((stat, idx) => (
              <div key={idx} className="text-center">
                <div className="text-3xl xl:text-4xl font-bold text-white">{stat.value}</div>
                <div className="text-sm text-white/60">{stat.label}</div>
              </div>
            ))}
          </motion.div>
          
          {/* Trust Badge */}
          <motion.div 
            className="mt-auto pt-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            <div className="flex items-center gap-2 text-white/70">
              <div className="flex -space-x-1">
                {[1,2,3,4,5].map((i) => (
                  <Star key={i} className="w-4 h-4 fill-accent text-accent" />
                ))}
              </div>
              <span className="text-sm">Rated 5/5 by Ohio DODD providers</span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right Side - Auth Form */}
      <div className="w-full lg:w-1/2 xl:w-[45%] flex flex-col">
        {/* Mobile Header */}
        <div className="lg:hidden p-4 border-b border-border">
          <div className="flex items-center justify-between">
            <Link to="/">
              <img src={fdcLogo} alt="FDC" className="h-8 w-auto" />
            </Link>
            <Link to="/">
              <Button variant="ghost" size="sm">Home</Button>
            </Link>
          </div>
        </div>

        {/* Desktop Header */}
        <div className="hidden lg:flex items-center justify-between p-6 border-b border-border">
          <Link to="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            ← Back to Home
          </Link>
          <Link to="/snapshot">
            <Button variant="outline" size="sm" className="gap-2">
              <Play className="w-3.5 h-3.5" />
              Try Free Snapshot
            </Button>
          </Link>
        </div>

        {/* Form Container */}
        <div className="flex-1 flex items-center justify-center p-6 md:p-10">
          <div className="w-full max-w-[400px]">
            {/* Mobile Branding */}
            <div className="lg:hidden text-center mb-8">
              <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-2">
                Transform Your
                <span className="text-gradient-gold"> Compliance Game</span>
              </h1>
              <p className="text-sm text-muted-foreground">
                Join 500+ Ohio agencies eliminating audit stress
              </p>
              
              {/* Mobile Stats */}
              <div className="flex justify-center gap-6 mt-4">
                {stats.map((stat, idx) => (
                  <div key={idx} className="text-center">
                    <div className="text-xl font-bold text-foreground">{stat.value}</div>
                    <div className="text-[10px] text-muted-foreground">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Auth Card */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <Card className="border-border shadow-xl">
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
                      </TabsContent>

                      <TabsContent value="signup" className="mt-0 space-y-3">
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
                      </TabsContent>
                    </CardContent>
                  </Tabs>
                )}
              </Card>
            </motion.div>

            {/* Below Card */}
            <motion.div 
              className="mt-6 space-y-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              {/* Free Snapshot CTA */}
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">Not ready to sign up?</p>
                <Link to="/snapshot" className="lg:hidden">
                  <Button variant="outline" className="gap-2">
                    <Play className="w-4 h-4" />
                    Try Free Compliance Snapshot
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
              
              {/* Quick Benefits - Mobile Only */}
              <div className="lg:hidden space-y-2 pt-4 border-t border-border">
                {benefits.map((benefit, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <benefit.icon className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{benefit.text}</p>
                      <p className="text-xs text-muted-foreground">{benefit.subtext}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border text-center">
          <p className="text-xs text-muted-foreground">
            © 2026 Focused Driven Compliance. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}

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
import { Loader2, Mail, CheckCircle, RefreshCw, Eye, EyeOff, AlertTriangle, Shield, Star, Zap, Users, TrendingUp, ArrowRight, ChevronDown } from "lucide-react";
import fdcLogo from "@/assets/fdc-app-logo.png";
import { isDisposableEmail } from "@/lib/disposableEmailValidator";
import { checkPasswordBreach, formatBreachCount } from "@/lib/passwordBreachChecker";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { PasswordStrengthMeter } from "@/components/PasswordStrengthMeter";
import confetti from "canvas-confetti";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function AuthPage() {
  const navigate = useNavigate();
  const { user, signIn, signUp, resetPassword, loading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState("login");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [verificationPending, setVerificationPending] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [showMoreInfo, setShowMoreInfo] = useState(false);
  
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

  const trustPoints = [
    { icon: Shield, label: "Audit-Ready 24/7" },
    { icon: Zap, label: "5-Min Setup" },
    { icon: Users, label: "500+ Agencies" },
    { icon: TrendingUp, label: "98% Pass Rate" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 flex items-center justify-center py-8 md:py-12 px-4">
        <div className="w-full max-w-[420px]">
          {/* Logo & Branding */}
          <motion.div 
            className="text-center mb-6"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <img 
              src={fdcLogo} 
              alt="Focused Driven Compliance" 
              className="h-12 md:h-14 w-auto mx-auto mb-4"
            />
            <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-2">
              Transform Your
              <span className="text-gradient-gold"> Compliance Game</span>
            </h1>
            <p className="text-sm text-muted-foreground">
              The Compliance Operating System for Ohio DODD Providers
            </p>
          </motion.div>

          {/* Trust Badges - Compact */}
          <motion.div 
            className="flex justify-center gap-2 mb-6 flex-wrap"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            {trustPoints.map((point, idx) => (
              <Badge 
                key={idx}
                variant="outline" 
                className="text-xs px-2 py-1 bg-muted/30 border-border/50"
              >
                <point.icon className="w-3 h-3 mr-1 text-accent" />
                {point.label}
              </Badge>
            ))}
          </motion.div>

          {/* Auth Card */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
          >
            <Card className="border-border/60 shadow-lg">
              {verificationPending ? (
                <>
                  <CardHeader className="text-center pb-3">
                    <div className="w-12 h-12 rounded-full bg-traffic-green/10 flex items-center justify-center mx-auto mb-2">
                      <CheckCircle className="h-6 w-6 text-traffic-green" />
                    </div>
                    <CardTitle className="text-lg">Check Your Email</CardTitle>
                    <CardDescription className="text-sm">
                      Verification link sent to <span className="font-medium text-foreground">{pendingEmail}</span>
                    </CardDescription>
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
                  <CardHeader className="text-center pb-3">
                    <CardTitle className="text-lg">Reset Password</CardTitle>
                    <CardDescription className="text-sm">Enter your email for a reset link</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <form onSubmit={handleForgotPassword} className="space-y-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="forgot-email" className="text-sm">Email</Label>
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
                  <CardHeader className="pb-3">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="login">Login</TabsTrigger>
                      <TabsTrigger value="signup">Sign Up</TabsTrigger>
                    </TabsList>
                  </CardHeader>
                  
                  <CardContent className="pt-0">
                    <TabsContent value="login" className="mt-0 space-y-4">
                      <form onSubmit={handleLogin} className="space-y-4">
                        <div className="space-y-1.5">
                          <Label htmlFor="login-email" className="text-sm">Email</Label>
                          <Input id="login-email" type="email" placeholder="you@agency.com" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} disabled={isSubmitting} />
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="login-password" className="text-sm">Password</Label>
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
                        <Button type="submit" className="w-full" disabled={isSubmitting}>
                          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                          Log In
                        </Button>
                      </form>
                    </TabsContent>

                    <TabsContent value="signup" className="mt-0 space-y-3">
                      <form onSubmit={handleSignup} className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <Label htmlFor="first-name" className="text-xs">First Name *</Label>
                            <Input id="first-name" placeholder="John" value={firstName} onChange={(e) => setFirstName(e.target.value)} disabled={isSubmitting} className="h-9" />
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="last-name" className="text-xs">Last Name *</Label>
                            <Input id="last-name" placeholder="Smith" value={lastName} onChange={(e) => setLastName(e.target.value)} disabled={isSubmitting} className="h-9" />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="agency-name" className="text-xs">Agency Name *</Label>
                          <Input id="agency-name" placeholder="Your Agency" value={agencyName} onChange={(e) => setAgencyName(e.target.value)} disabled={isSubmitting} className="h-9" />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="signup-email" className="text-xs">Email *</Label>
                          <Input id="signup-email" type="email" placeholder="you@agency.com" value={signupEmail} onChange={(e) => setSignupEmail(e.target.value)} disabled={isSubmitting} className="h-9" />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="signup-password" className="text-xs">Password *</Label>
                          <div className="relative">
                            <Input id="signup-password" type={showSignupPassword ? "text" : "password"} placeholder="6+ characters" value={signupPassword} onChange={(e) => setSignupPassword(e.target.value)} disabled={isSubmitting} className="pr-10 h-9" />
                            <Button type="button" variant="ghost" size="sm" className="absolute right-0 top-0 h-full px-3 hover:bg-transparent" onClick={() => setShowSignupPassword(!showSignupPassword)}>
                              {showSignupPassword ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                            </Button>
                          </div>
                          <PasswordStrengthMeter password={signupPassword} />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="signup-confirm" className="text-xs">Confirm Password *</Label>
                          <div className="relative">
                            <Input id="signup-confirm" type={showConfirmPassword ? "text" : "password"} placeholder="Confirm password" value={signupConfirmPassword} onChange={(e) => setSignupConfirmPassword(e.target.value)} disabled={isSubmitting} className="pr-10 h-9" />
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
                        <Button type="submit" className="w-full" disabled={isSubmitting || checkingBreach}>
                          {(isSubmitting || checkingBreach) && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                          {checkingBreach ? "Checking..." : "Create Account"}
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

          {/* Alternative Action */}
          <motion.div 
            className="text-center mt-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
          >
            <p className="text-sm text-muted-foreground mb-3">
              Not ready to sign up?
            </p>
            <Link to="/snapshot">
              <Button variant="outline" size="sm" className="gap-2">
                Try Free Compliance Snapshot
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </motion.div>

          {/* Learn More Toggle */}
          <motion.div 
            className="mt-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <button
              onClick={() => setShowMoreInfo(!showMoreInfo)}
              className="w-full flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors py-2"
            >
              <span>Learn more about our platform</span>
              <motion.div animate={{ rotate: showMoreInfo ? 180 : 0 }} transition={{ duration: 0.2 }}>
                <ChevronDown className="w-4 h-4" />
              </motion.div>
            </button>
            
            <AnimatePresence>
              {showMoreInfo && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="pt-4 space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <Link to="/" className="block">
                        <Card className="p-3 hover:bg-muted/50 transition-colors cursor-pointer h-full">
                          <h4 className="font-medium text-sm mb-1">Home</h4>
                          <p className="text-xs text-muted-foreground">Explore all features</p>
                        </Card>
                      </Link>
                      <Link to="/pricing" className="block">
                        <Card className="p-3 hover:bg-muted/50 transition-colors cursor-pointer h-full">
                          <h4 className="font-medium text-sm mb-1">Pricing</h4>
                          <p className="text-xs text-muted-foreground">View plans & pricing</p>
                        </Card>
                      </Link>
                      <Link to="/about" className="block">
                        <Card className="p-3 hover:bg-muted/50 transition-colors cursor-pointer h-full">
                          <h4 className="font-medium text-sm mb-1">About Us</h4>
                          <p className="text-xs text-muted-foreground">Our mission & team</p>
                        </Card>
                      </Link>
                      <Link to="/resources" className="block">
                        <Card className="p-3 hover:bg-muted/50 transition-colors cursor-pointer h-full">
                          <h4 className="font-medium text-sm mb-1">Resources</h4>
                          <p className="text-xs text-muted-foreground">Guides & tools</p>
                        </Card>
                      </Link>
                    </div>
                    
                    <div className="text-center pt-2">
                      <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                        <div className="flex">
                          {[1,2,3,4,5].map((i) => (
                            <Star key={i} className="w-3 h-3 fill-accent text-accent" />
                          ))}
                        </div>
                        <span className="ml-1">Trusted by 500+ Ohio DODD Providers</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

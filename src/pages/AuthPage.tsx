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
import { Loader2, ArrowLeft, Mail, CheckCircle, RefreshCw, Eye, EyeOff, AlertTriangle, Shield, Star, Zap, Users, Clock, Award, TrendingUp } from "lucide-react";
import fdcLogo from "@/assets/fdc-app-logo.png";
import { isDisposableEmail } from "@/lib/disposableEmailValidator";
import { checkPasswordBreach, formatBreachCount } from "@/lib/passwordBreachChecker";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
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
      <div className="min-h-screen flex items-center justify-center bg-[#0a1628]">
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

  return (
    <div className="min-h-screen bg-[#0a1628] flex flex-col relative overflow-hidden">
      {/* Deep navy animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Gradient overlay - consistent deep navy */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0a1628] via-[#0d1a2d] to-[#0a1628]" />
        
        {/* Subtle glowing orbs - using darker navy tones only */}
        <motion.div 
          className="absolute top-20 right-1/4 w-[500px] h-[500px] rounded-full blur-[120px]"
          style={{ backgroundColor: 'rgba(15, 29, 50, 0.3)' }}
          animate={{ 
            scale: [1, 1.3, 1],
            opacity: [0.3, 0.5, 0.3],
            x: [0, 30, 0],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className="absolute -bottom-20 -left-20 w-[400px] h-[400px] rounded-full blur-[100px]"
          style={{ backgroundColor: 'rgba(13, 26, 45, 0.25)' }}
          animate={{ 
            scale: [1.2, 1, 1.2],
            opacity: [0.25, 0.4, 0.25] 
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className="absolute top-1/2 left-1/2 w-[300px] h-[300px] rounded-full blur-[80px]"
          style={{ backgroundColor: 'rgba(15, 31, 53, 0.2)' }}
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.2, 0.35, 0.2] 
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        
        {/* Floating particles */}
        {[...Array(6)].map((_, i) => (
          <motion.div 
            key={i}
            className="absolute w-1 h-1 bg-white/40 rounded-full"
            style={{
              top: `${20 + i * 15}%`,
              left: `${10 + i * 15}%`,
            }}
            animate={{ 
              y: [0, -20, 0],
              opacity: [0.2, 0.6, 0.2],
            }}
            transition={{ 
              duration: 3 + i * 0.5, 
              repeat: Infinity,
              delay: i * 0.3,
            }}
          />
        ))}
        
        {/* Grid pattern overlay */}
        <div 
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '50px 50px'
          }}
        />
      </div>

      {/* Header */}
      <header className="relative z-10 p-3 sm:p-4 md:p-6 flex items-center justify-between">
        <Link 
          to="/" 
          className="inline-flex items-center gap-1.5 sm:gap-2 text-white/60 hover:text-white transition-colors group"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          <span className="hidden sm:inline text-sm">Back to Home</span>
        </Link>
        <div className="flex items-center gap-1 sm:gap-2">
          <Link to="/" className="hidden sm:block">
            <Button variant="ghost" size="sm" className="text-white/60 hover:text-white hover:bg-white/10 text-xs sm:text-sm">
              Home
            </Button>
          </Link>
          <Link to="/snapshot" className="hidden xs:block">
            <Button variant="ghost" size="sm" className="text-white/60 hover:text-white hover:bg-white/10 text-xs sm:text-sm">
              Free Snapshot
            </Button>
          </Link>
          <Link to="/pricing">
            <Button size="sm" className="bg-accent hover:bg-accent/90 text-accent-foreground text-xs sm:text-sm px-3 sm:px-4">
              Pricing
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-6 md:p-8">
        <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
          
          {/* Left side - Branding & Benefits (visible on tablet and desktop) */}
          <motion.div 
            className="hidden md:block"
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
          >
            {/* Logo */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <img 
                src={fdcLogo} 
                alt="Focused Driven Compliance" 
                className="h-12 lg:h-16 w-auto object-contain mb-6 lg:mb-10"
              />
            </motion.div>
            
            {/* App Name */}
            <p className="text-sm lg:text-base font-semibold text-accent tracking-wide mb-3">
              Focused Driven Compliance Compass App™
            </p>
            
            {/* Main headline */}
            <h1 className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-display font-bold text-white mb-4 lg:mb-6 leading-tight">
              Transform Your
              <span className="block bg-gradient-to-r from-accent via-gold-400 to-accent bg-clip-text text-transparent mt-1 lg:mt-2">
                Compliance Game
              </span>
            </h1>
            
            <p className="text-white/60 text-sm lg:text-lg mb-6 lg:mb-10 leading-relaxed max-w-md">
              <span className="text-accent font-medium">The Compliance Operating System</span> for Ohio DODD Providers. Join 500+ agencies who've eliminated audit stress.
            </p>
            
            {/* Benefits grid */}
            <div className="grid grid-cols-2 gap-3 lg:gap-4 mb-6 lg:mb-10">
              {benefits.map((benefit, idx) => (
                <motion.div 
                  key={idx}
                  className="p-3 lg:p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm hover:bg-white/10 transition-colors"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + idx * 0.1 }}
                >
                  <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-lg bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center mb-2 lg:mb-3">
                    <benefit.icon className="w-4 h-4 lg:w-5 lg:h-5 text-accent" />
                  </div>
                  <h3 className="text-white font-semibold text-xs lg:text-sm mb-0.5 lg:mb-1">{benefit.text}</h3>
                  <p className="text-white/50 text-[10px] lg:text-xs">{benefit.description}</p>
                </motion.div>
              ))}
            </div>

            {/* Stats row */}
            <motion.div 
              className="flex items-center gap-4 lg:gap-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              {stats.map((stat, idx) => (
                <div key={idx} className="text-center">
                  <div className="text-lg lg:text-2xl font-bold text-white">{stat.value}</div>
                  <div className="text-[10px] lg:text-xs text-white/50">{stat.label}</div>
                </div>
              ))}
            </motion.div>

            {/* Trust badge - hide on tablet, show on desktop */}
            <motion.div 
              className="mt-6 lg:mt-10 hidden lg:flex items-center gap-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              <div className="flex -space-x-2">
                {[1,2,3,4].map((i) => (
                  <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary/80 border-2 border-[#0a1628] flex items-center justify-center">
                    <span className="text-xs text-white font-medium">{['JD', 'MK', 'AL', 'SR'][i-1]}</span>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-1">
                {[1,2,3,4,5].map((i) => (
                  <Star key={i} className="w-4 h-4 fill-accent text-accent" />
                ))}
              </div>
              <span className="text-white/60 text-sm">Loved by agency owners</span>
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
              <img 
                src={fdcLogo} 
                alt="Focused Driven Compliance" 
                className="h-12 w-auto mx-auto object-contain mb-3"
              />
              <h2 className="text-xl font-display font-bold text-white">
                Welcome Back
              </h2>
              <p className="text-white/60 text-sm mt-1">Sign in to continue your compliance journey</p>
              
              {/* Mobile stats row */}
              <div className="flex justify-center items-center gap-6 mt-4 mb-2">
                {stats.map((stat, idx) => (
                  <div key={idx} className="text-center">
                    <div className="text-lg font-bold text-white">{stat.value}</div>
                    <div className="text-[10px] text-white/50">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <Card className="border-white/10 bg-[#0f1f35]/90 backdrop-blur-xl shadow-2xl shadow-black/20">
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
      </main>

      {/* Footer */}
      <footer className="relative z-10 p-4 text-center">
        <p className="text-xs text-white/30">
          © {new Date().getFullYear()} Compliance Compass App • Part of the CoachLyman Family
        </p>
      </footer>
    </div>
  );
}

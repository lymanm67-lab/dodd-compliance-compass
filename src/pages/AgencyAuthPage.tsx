import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useAgencyAuth } from "@/hooks/useAgencyAuth";
import { toast } from "sonner";
import { Loader2, Shield, UserPlus, LogIn, CheckCircle, RefreshCw, AlertTriangle } from "lucide-react";
import { isDisposableEmail } from "@/lib/disposableEmailValidator";
import { supabase } from "@/integrations/supabase/client";
import { checkPasswordBreach, formatBreachCount } from "@/lib/passwordBreachChecker";

export default function AgencyAuthPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading, signIn, signUp } = useAgencyAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [verificationPending, setVerificationPending] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [checkingBreach, setCheckingBreach] = useState(false);
  const [breachWarning, setBreachWarning] = useState<string | null>(null);

  useEffect(() => {
    if (user && !authLoading) {
      navigate("/certifications");
    }
  }, [user, authLoading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    if (!isLogin && password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    if (!isLogin && isDisposableEmail(email)) {
      toast.error("Disposable email addresses are not allowed. Please use a permanent email address.");
      return;
    }

    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await signIn(email, password);
        if (error) {
          if (error.message.includes("Invalid login credentials")) {
            toast.error("Invalid email or password");
          } else {
            toast.error(error.message);
          }
        } else {
          toast.success("Welcome back!");
          navigate("/certifications");
        }
      } else {
        // Check if password has been breached before signup
        setCheckingBreach(true);
        setBreachWarning(null);
        try {
          const breachResult = await checkPasswordBreach(password);
          if (breachResult.breached) {
            setBreachWarning(`This password has appeared in ${formatBreachCount(breachResult.count)} data breaches.`);
            toast.error("This password has been found in data breaches. Please choose a stronger, unique password.");
            setCheckingBreach(false);
            return;
          }
        } catch (error) {
          console.error("Breach check error:", error);
        }
        setCheckingBreach(false);

        const { error } = await signUp(email, password);
        if (error) {
          if (error.message.includes("already registered")) {
            toast.error("This email is already registered. Please sign in.");
          } else {
            toast.error(error.message);
          }
        } else {
          setPendingEmail(email);
          setVerificationPending(true);
          toast.success("Check your email for a verification link!");
        }
      }
    } catch (err) {
      toast.error("An unexpected error occurred");
    } finally {
    setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!pendingEmail) return;
    
    setLoading(true);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: pendingEmail,
      });
      
      if (error) throw error;
      toast.success("Verification email sent!");
    } catch (error: any) {
      toast.error(error.message || "Failed to resend. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-grow flex items-center justify-center py-12 px-4">
        <Card className="w-full max-w-md">
          {verificationPending ? (
            <>
              <CardHeader className="text-center">
                <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-8 w-8 text-green-500" />
                </div>
                <CardTitle className="text-2xl font-display">Check Your Email</CardTitle>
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
                    disabled={loading}
                  >
                    {loading ? (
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
                      setIsLogin(true);
                    }}
                  >
                    Back to Sign In
                  </Button>
                </div>
              </CardContent>
            </>
          ) : (
            <>
              <CardHeader className="text-center">
                <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                  <Shield className="h-8 w-8 text-accent" />
                </div>
                <CardTitle className="text-2xl font-display">
                  {isLogin ? "Agency Sign In" : "Create Agency Account"}
                </CardTitle>
                <CardDescription>
                  {isLogin 
                    ? "Sign in to manage your staff certifications" 
                    : "Create an account to track your team's certifications"
                  }
                </CardDescription>
              </CardHeader>
              
              <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@agency.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
              </div>

              {!isLogin && (
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={loading || checkingBreach}
                  />
                </div>
              )}

              {breachWarning && !isLogin && (
                <div className="flex items-start gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                  <AlertTriangle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
                  <p className="text-sm text-destructive">{breachWarning}</p>
                </div>
              )}

              <Button 
                type="submit" 
                className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
                disabled={loading || checkingBreach}
              >
                {(loading || checkingBreach) ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : isLogin ? (
                  <LogIn className="h-4 w-4 mr-2" />
                ) : (
                  <UserPlus className="h-4 w-4 mr-2" />
                )}
                {checkingBreach ? "Checking password security..." : isLogin ? "Sign In" : "Create Account"}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="text-sm text-muted-foreground hover:text-accent transition-colors"
              >
                {isLogin 
                  ? "Don't have an account? Sign up" 
                  : "Already have an account? Sign in"
                }
              </button>
            </div>
          </CardContent>
            </>
          )}
        </Card>
      </main>

      <Footer />
    </div>
  );
}

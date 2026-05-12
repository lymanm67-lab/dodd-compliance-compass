import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useSearchParams, Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, ArrowRight, Loader2, PartyPopper, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useSubscription } from "@/hooks/useSubscription";
import confetti from "canvas-confetti";

export default function PrepaySuccessPage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { checkSubscription } = useSubscription();
  const [status, setStatus] = useState<"loading" | "verified" | "pending" | "error">("loading");
  const [tier, setTier] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setStatus("error");
      setError("Missing session ID");
      return;
    }

    const verify = async () => {
      try {
        const { data, error } = await supabase.functions.invoke("verify-prepay-checkout", {
          body: { session_id: sessionId },
        });
        if (error) throw error;

        if (data.verified) {
          setStatus("verified");
          setTier(data.tier);
          setExpiresAt(data.expires_at);
          confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
          await checkSubscription();
        } else {
          // Affirm/Klarna can take a few minutes to settle
          setStatus("pending");
        }
      } catch (e: any) {
        setStatus("error");
        setError(e.message || "Verification failed");
      }
    };

    verify();
  }, [sessionId, checkSubscription]);

  const tierLabel = tier === "agency" ? "Agency" : tier === "enterprise" ? "Enterprise" : "";
  const expiryDate = expiresAt ? new Date(expiresAt).toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric",
  }) : "";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Helmet><title>Prepayment Confirmed | FocusOS</title></Helmet>
      <main className="flex-grow flex items-center justify-center py-16">
        <div className="container px-4 max-w-lg">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="text-center">
              <CardHeader className="pb-4">
                {status === "loading" && (
                  <div className="mx-auto mb-4 p-4 rounded-full bg-muted">
                    <Loader2 className="h-12 w-12 animate-spin text-muted-foreground" />
                  </div>
                )}
                {status === "verified" && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                    className="mx-auto mb-4 p-4 rounded-full bg-[hsl(var(--traffic-green))]/10"
                  >
                    <CheckCircle className="h-12 w-12 text-[hsl(var(--traffic-green))]" />
                  </motion.div>
                )}
                {(status === "pending" || status === "error") && (
                  <div className="mx-auto mb-4 p-4 rounded-full bg-amber-100">
                    <AlertTriangle className="h-12 w-12 text-amber-600" />
                  </div>
                )}

                <CardTitle className="text-2xl flex items-center justify-center gap-2">
                  {status === "loading" && "Verifying your payment..."}
                  {status === "verified" && (<><PartyPopper className="h-6 w-6 text-accent" /> You're In!</>)}
                  {status === "pending" && "Payment Processing"}
                  {status === "error" && "Verification Issue"}
                </CardTitle>

                <CardDescription className="pt-2">
                  {status === "verified" && (
                    <>12 months of FocusOS™ <strong>{tierLabel}</strong> access is now active. Your access expires on <strong>{expiryDate}</strong>.</>
                  )}
                  {status === "pending" && (
                    <>Affirm/Klarna can take a few minutes to confirm. Refresh this page shortly, or check your email for confirmation.</>
                  )}
                  {status === "error" && (error || "Something went wrong verifying your payment. Please contact support@focuseddriven.com.")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild size="lg" className="w-full">
                  <Link to="/dashboard">
                    Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                {status === "verified" && (
                  <p className="text-xs text-muted-foreground mt-4">
                    Your access auto-converts to a quarterly subscription on {expiryDate}. We'll email you a reminder 30 days beforehand. Cancel anytime from your account.
                  </p>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>
    </div>
  );
}

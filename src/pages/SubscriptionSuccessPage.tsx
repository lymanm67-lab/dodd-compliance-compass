import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useSearchParams, Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, ArrowRight, Loader2, PartyPopper } from "lucide-react";
import { motion } from "framer-motion";
import { useSubscription } from "@/hooks/useSubscription";
import confetti from "canvas-confetti";

export default function SubscriptionSuccessPage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { checkSubscription, tier, isTrial, loading } = useSubscription();
  const [hasChecked, setHasChecked] = useState(false);

  useEffect(() => {
    // Trigger confetti
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });

    // Refresh subscription status
    const refresh = async () => {
      await checkSubscription();
      setHasChecked(true);
    };
    refresh();
  }, [checkSubscription]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Helmet>
        <script src="https://event.webinarjam.com/t/sale/cookie.js"></script>
        <script src="https://event.webinarjam.com/t/sale/v9gkxtvzio/v2?price=0.00&currency=USD"></script>
      </Helmet>
      <main className="flex-grow flex items-center justify-center py-16">
        <div className="container px-4 max-w-lg">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="text-center">
              <CardHeader className="pb-4">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                  className="mx-auto mb-4 p-4 rounded-full bg-[hsl(var(--traffic-green))]/10"
                >
                  <CheckCircle className="h-12 w-12 text-[hsl(var(--traffic-green))]" />
                </motion.div>
                
                <CardTitle className="text-2xl flex items-center justify-center gap-2">
                  <PartyPopper className="h-6 w-6 text-accent" />
                  Welcome to the Team!
                </CardTitle>
                <CardDescription className="text-base">
                  Your subscription is now active
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-6">
                {loading || !hasChecked ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    <span className="ml-2 text-muted-foreground">Activating your subscription...</span>
                  </div>
                ) : (
                  <>
                    <div className="bg-muted/50 rounded-lg p-4">
                      <p className="text-sm text-muted-foreground mb-1">Your Plan</p>
                      <p className="text-xl font-bold text-foreground capitalize">{tier} Plan</p>
                      {isTrial && (
                        <p className="text-sm text-accent mt-1">30-day free trial active</p>
                      )}
                    </div>
                    
                    <div className="space-y-3">
                      <p className="text-muted-foreground">
                        You now have access to all {tier} features. Start exploring your new tools!
                      </p>
                      
                      <div className="flex flex-col gap-3">
                        <Link to="/command-center">
                          <Button className="w-full gap-2">
                            Go to Command Center
                            <ArrowRight className="h-4 w-4" />
                          </Button>
                        </Link>
                        
                        <Link to="/evaluate">
                          <Button variant="outline" className="w-full">
                            Try the Idea Evaluator
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>
    </div>
  );
}

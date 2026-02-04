import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Calendar, Mail, ArrowRight, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link, useSearchParams } from "react-router-dom";
import confetti from "canvas-confetti";

export default function CoachingSuccessPage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    // Trigger confetti on mount
    if (!showConfetti) {
      setShowConfetti(true);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#6366f1', '#8b5cf6', '#a855f7']
      });
    }
  }, [showConfetti]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/10 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", duration: 0.5 }}
        className="w-full max-w-lg"
      >
        <Card className="border-primary/30 overflow-hidden">
          <div className="h-2 bg-gradient-to-r from-primary via-purple-500 to-pink-500" />
          
          <CardContent className="pt-8 pb-8 text-center space-y-6">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
              className="w-20 h-20 mx-auto rounded-full bg-emerald-500/20 flex items-center justify-center"
            >
              <CheckCircle2 className="h-10 w-10 text-emerald-600" />
            </motion.div>

            <div>
              <h1 className="text-2xl font-bold mb-2">Welcome to the Cohort! 🎉</h1>
              <p className="text-muted-foreground">
                Your spot in Focus OS Group Coaching is confirmed.
              </p>
            </div>

            <div className="bg-muted/50 rounded-lg p-4 space-y-3 text-left">
              <h3 className="font-semibold flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                What Happens Next
              </h3>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">1.</span>
                  <span>Check your email for confirmation & receipt</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">2.</span>
                  <span>You'll receive cohort details & Zoom link 1 week before start</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">3.</span>
                  <span>Access to private cohort community opens soon</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">4.</span>
                  <span>Start exploring FocusOS tools to prepare!</span>
                </li>
              </ul>
            </div>

            <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
              <Mail className="h-5 w-5 text-primary mx-auto mb-2" />
              <p className="text-sm">
                <span className="font-medium">Questions?</span> Reply to your confirmation email or reach out anytime.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link to="/paperwork-playbook" className="flex-1">
                <Button variant="outline" className="w-full">
                  Back to Playbook
                </Button>
              </Link>
              <Link to="/command-center" className="flex-1">
                <Button className="w-full">
                  Go to Command Center
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

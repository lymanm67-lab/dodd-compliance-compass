import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Clock, GraduationCap, CheckCircle2 } from "lucide-react";
import { ROLE_WALKTHROUGHS } from "@/data/roleWalkthroughs";
import { useWalkthroughProgress } from "@/hooks/useWalkthroughProgress";
import { SEOHead } from "@/components/SEOHead";

export default function RoleWalkthroughsHubPage() {
  const { isComplete, percentComplete } = useWalkthroughProgress();

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Role Walkthroughs — See a Day in the Life"
        description="Interactive 4-5 minute walkthroughs for Owner, QA Lead, DSP, NMT, Voc Hab, and Day Services. No sign-up required."
        url="/walkthroughs"
      />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-3 mb-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <h1 className="text-2xl sm:text-3xl font-bold">Role Walkthroughs</h1>
            <Badge variant="default" className="bg-emerald-500">Tier 1 · Sandbox</Badge>
          </div>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl">
            Pick the role you do (or hire for). Each walkthrough is 4–5 minutes:
            see <strong>why it matters</strong>, tour the <strong>real screen</strong>,
            and try a <strong>sandboxed task</strong>. Nothing you do here is saved to the live system.
          </p>
        </div>

        <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {ROLE_WALKTHROUGHS.map((wt, idx) => {
            const Icon = wt.icon;
            const pct = percentComplete(wt.id, wt.steps.length);
            const done = isComplete(wt.id, wt.steps.length);
            return (
              <motion.div
                key={wt.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
              >
                <Card className={`overflow-hidden h-full bg-gradient-to-br ${wt.gradient} border-2 hover:shadow-lg transition-shadow`}>
                  <CardContent className="p-6 flex flex-col h-full">
                    <div className="flex items-start justify-between mb-3">
                      <Icon className={`h-10 w-10 ${wt.accent}`} />
                      {done && (
                        <Badge variant="outline" className="border-emerald-500 text-emerald-700">
                          <CheckCircle2 className="h-3 w-3 mr-1" /> Complete
                        </Badge>
                      )}
                    </div>
                    <h2 className="text-xl font-bold mb-1">{wt.role}</h2>
                    <p className="text-sm text-muted-foreground mb-4 flex-1">{wt.tagline}</p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mb-4">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {wt.durationMin} min
                      </span>
                      <span>·</span>
                      <span>{wt.steps.length} steps</span>
                      {pct > 0 && !done && <><span>·</span><span>{pct}% done</span></>}
                    </div>
                    <Link to={`/walkthroughs/${wt.id}`}>
                      <Button className="w-full" variant={done ? "outline" : "default"}>
                        {done ? "Review" : pct > 0 ? "Continue" : "Start"}
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </main>
    </div>
  );
}

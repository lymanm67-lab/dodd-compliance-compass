import { useEffect } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink, BookOpen } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { getWalkthrough } from "@/data/roleWalkthroughs";
import { useWalkthroughProgress } from "@/hooks/useWalkthroughProgress";
import { SandboxTask } from "@/components/walkthroughs/SandboxTask";
import { SEOHead } from "@/components/SEOHead";

export default function RoleWalkthroughPage() {
  const { roleId = "" } = useParams();
  const wt = getWalkthrough(roleId);
  const { completedSteps, markStepComplete, isStepComplete, percentComplete } =
    useWalkthroughProgress(roleId);

  if (!wt) {
    return <Navigate to="/walkthroughs" replace />;
  }

  const Icon = wt.icon;
  const pct = percentComplete(wt.id, wt.steps.length);

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={`${wt.role} Walkthrough — ${wt.tagline}`}
        description={`Interactive ${wt.durationMin}-minute walkthrough for ${wt.role}.`}
        url={`/walkthroughs/${wt.id}`}
      />
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <Link to="/walkthroughs" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="h-4 w-4 mr-1" /> All walkthroughs
        </Link>

        <div className={`rounded-2xl bg-gradient-to-br ${wt.gradient} border-2 p-6 sm:p-8 mb-8`}>
          <div className="flex items-center gap-3 mb-2">
            <Icon className={`h-10 w-10 ${wt.accent}`} />
            <Badge variant="outline">Walkthrough · {wt.durationMin} min</Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1">{wt.role}</h1>
          <p className="text-base sm:text-lg text-muted-foreground mb-4">{wt.tagline}</p>
          <Progress value={pct} className="h-2" />
          <p className="text-xs text-muted-foreground mt-2">{pct}% complete · jump to any step</p>
        </div>

        <div className="space-y-4">
          {wt.steps.map((step, idx) => {
            const done = isStepComplete(wt.id, step.id);
            return (
              <StepCard
                key={step.id}
                idx={idx + 1}
                step={step}
                done={done}
                onComplete={() => markStepComplete(wt.id, step.id)}
              />
            );
          })}
        </div>

        {completedSteps.length === wt.steps.length && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-8 rounded-xl bg-emerald-50 border-2 border-emerald-200 p-6 text-center"
          >
            <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto mb-2" />
            <h3 className="text-xl font-bold text-emerald-900">You finished the {wt.shortLabel} walkthrough.</h3>
            <p className="text-sm text-emerald-800 mt-1 mb-4">Try another role or jump into the live app.</p>
            <Link to="/walkthroughs">
              <Button variant="default">Pick another role <ArrowRight className="h-4 w-4 ml-2" /></Button>
            </Link>
          </motion.div>
        )}
      </main>
    </div>
  );
}

function StepCard({
  idx,
  step,
  done,
  onComplete,
}: {
  idx: number;
  step: ReturnType<typeof getWalkthrough> extends infer W ? W extends { steps: infer S } ? S extends Array<infer I> ? I : never : never : never;
  done: boolean;
  onComplete: () => void;
}) {
  // Auto-mark narrative steps complete on render (free-jump = mark on visit)
  useEffect(() => {
    if (step.type === "narrative" && !done) {
      const t = setTimeout(onComplete, 800);
      return () => clearTimeout(t);
    }
  }, [step.type, done, onComplete]);

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Card className={done ? "border-emerald-200" : ""}>
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${done ? "bg-emerald-500 text-white" : "bg-muted text-foreground"}`}>
              {done ? <CheckCircle2 className="h-4 w-4" /> : idx}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="secondary" className="text-xs">
                  {step.type === "narrative" && <><BookOpen className="h-3 w-3 mr-1" /> Read</>}
                  {step.type === "tour" && <><ExternalLink className="h-3 w-3 mr-1" /> Tour</>}
                  {step.type === "task" && "Try it"}
                </Badge>
              </div>
              <h2 className="text-lg font-semibold mb-1">{step.title}</h2>
              <p className="text-sm text-muted-foreground mb-3">{step.body}</p>

              {step.type === "tour" && (
                <a
                  href={`${step.route}${step.route.includes("?") ? "&" : "?"}preview=1`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onComplete()}
                >
                  <Button>
                    {step.ctaLabel ?? "Open feature"} <ExternalLink className="h-4 w-4 ml-2" />
                  </Button>
                </a>
              )}

              {step.type === "task" && (
                <SandboxTask taskKind={step.taskKind} onComplete={onComplete} />
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

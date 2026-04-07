import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Circle, ArrowRight, Rocket, X } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useLocalStorage } from "@/hooks/useLocalStorage";

interface ChecklistStep {
  id: string;
  label: string;
  description: string;
  href: string;
  check: () => Promise<boolean>;
}

export function GettingStartedChecklist() {
  const { user } = useAuth();
  const [dismissed, setDismissed] = useLocalStorage("getting-started-dismissed", false);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  const steps: ChecklistStep[] = [
    {
      id: "profile",
      label: "Set up your agency profile",
      description: "Define your provider type and agency info",
      href: "/welcome",
      check: async () => {
        if (!user) return false;
        const { count } = await supabase
          .from("agency_profiles")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id);
        return (count ?? 0) > 0;
      },
    },
    {
      id: "client",
      label: "Add your first client",
      description: "Register a client in the EVV system",
      href: "/evv",
      check: async () => {
        if (!user) return false;
        const { count } = await supabase
          .from("evv_clients")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id);
        return (count ?? 0) > 0;
      },
    },
    {
      id: "claim",
      label: "Submit your first claim",
      description: "Create a billing claim for services rendered",
      href: "/billing",
      check: async () => {
        if (!user) return false;
        const { count } = await supabase
          .from("billing_claims")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id);
        return (count ?? 0) > 0;
      },
    },
    {
      id: "staff",
      label: "Add a staff member",
      description: "Set up your first caregiver or DSP",
      href: "/evv",
      check: async () => {
        if (!user) return false;
        const { count } = await supabase
          .from("evv_caregivers")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id);
        return (count ?? 0) > 0;
      },
    },
    {
      id: "compliance",
      label: "Complete a compliance check",
      description: "Run through at least one compliance domain",
      href: "/compliance",
      check: async () => {
        if (!user) return false;
        const { count } = await supabase
          .from("compliance_events")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id);
        return (count ?? 0) > 0;
      },
    },
  ];

  useEffect(() => {
    if (!user || dismissed) return;
    
    const checkAll = async () => {
      setLoading(true);
      const results: Record<string, boolean> = {};
      await Promise.all(
        steps.map(async (step) => {
          try {
            results[step.id] = await step.check();
          } catch {
            results[step.id] = false;
          }
        })
      );
      setCompletedSteps(results);
      setLoading(false);
    };

    checkAll();
  }, [user, dismissed]);

  if (dismissed || loading) return null;

  const completedCount = Object.values(completedSteps).filter(Boolean).length;
  const totalSteps = steps.length;
  const progress = Math.round((completedCount / totalSteps) * 100);
  const allDone = completedCount === totalSteps;

  if (allDone) return null;

  return (
    <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-cyan-500/5">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Rocket className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">Getting Started</CardTitle>
            <Badge variant="secondary" className="text-[10px]">
              {completedCount}/{totalSteps}
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setDismissed(true)}
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>
        <Progress value={progress} className="h-1.5 mt-2" />
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">
          {steps.map((step) => {
            const done = completedSteps[step.id];
            return (
              <Link
                key={step.id}
                to={step.href}
                className={`flex items-center gap-3 p-2.5 rounded-lg transition-colors ${
                  done
                    ? "opacity-60"
                    : "hover:bg-accent/50 cursor-pointer"
                }`}
              >
                {done ? (
                  <CheckCircle2 className="h-4.5 w-4.5 text-green-500 flex-shrink-0" />
                ) : (
                  <Circle className="h-4.5 w-4.5 text-muted-foreground flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${done ? "line-through text-muted-foreground" : ""}`}>
                    {step.label}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">{step.description}</p>
                </div>
                {!done && <ArrowRight className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />}
              </Link>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

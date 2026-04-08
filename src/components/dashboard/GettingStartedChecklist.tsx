import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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
      description: "Define your provider type, agency name, and contact info so the platform can tailor tools to your operations.",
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
      description: "Register a client in the EVV system with their Medicaid ID, service authorizations, and assigned caregivers.",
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
      description: "Create a billing claim with the correct service code, units, and MCO — the platform will validate it before submission.",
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
      description: "Set up your first caregiver or DSP with certifications, training status, and scheduling availability.",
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
      description: "Run through at least one compliance domain to identify gaps and get actionable recommendations for your agency.",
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

  // First incomplete step opens by default
  const firstIncomplete = steps.find((s) => !completedSteps[s.id])?.id;

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 via-background to-cyan-500/5">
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
        <Accordion
          type="single"
          collapsible
          defaultValue={firstIncomplete}
          className="space-y-1"
        >
          {steps.map((step) => {
            const done = completedSteps[step.id];
            return (
              <AccordionItem
                key={step.id}
                value={step.id}
                className={`border rounded-lg px-3 transition-colors ${
                  done
                    ? "border-green-500/20 bg-green-500/5 opacity-70"
                    : "border-border hover:border-primary/30"
                }`}
              >
                <AccordionTrigger className="py-3 hover:no-underline gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0 text-left">
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
                    ) : (
                      <Circle className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    )}
                    <span
                      className={`text-sm font-medium ${
                        done ? "line-through text-muted-foreground" : ""
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pb-3 pl-10 pr-2">
                  <p className="text-xs text-muted-foreground mb-3">
                    {step.description}
                  </p>
                  {!done && (
                    <Button asChild size="sm" variant="outline" className="gap-1.5 h-7 text-xs">
                      <Link to={step.href}>
                        Get started <ArrowRight className="h-3 w-3" />
                      </Link>
                    </Button>
                  )}
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      </CardContent>
    </Card>
  );
}

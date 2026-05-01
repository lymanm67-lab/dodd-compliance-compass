import { useState, useEffect, lazy, Suspense } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ArrowRight, Clock, GraduationCap, CheckCircle2, ClipboardList, Loader2 } from "lucide-react";
import { ROLE_WALKTHROUGHS } from "@/data/roleWalkthroughs";
import { useWalkthroughProgress } from "@/hooks/useWalkthroughProgress";
import { SEOHead } from "@/components/SEOHead";

// Embed the existing Forms walkthrough as a tab to consolidate Learn & Grow
const FormsWalkthroughPage = lazy(() => import("./FormsWalkthroughPage"));

export default function RoleWalkthroughsHubPage() {
  const { isComplete, percentComplete } = useWalkthroughProgress();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") === "forms" ? "forms" : "roles";
  const [tab, setTab] = useState<"roles" | "forms">(initialTab);

  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    if (tab === "forms") next.set("tab", "forms");
    else next.delete("tab");
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Walkthroughs — Roles & Forms"
        description="Interactive walkthroughs for HCBS roles and the forms they fill out daily. No sign-up required."
        url="/walkthroughs"
      />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-6 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-3 mb-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <h1 className="text-2xl sm:text-3xl font-bold">Walkthroughs</h1>
            <Badge variant="default" className="bg-emerald-500">Tier 1 · Sandbox</Badge>
          </div>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl">
            Learn by doing. Pick a <strong>Role</strong> walkthrough to see a day in the life,
            or jump into a <strong>Form</strong> walkthrough to practice the paperwork itself.
          </p>
        </div>

        <Tabs value={tab} onValueChange={(v) => setTab(v as "roles" | "forms")} className="w-full">
          <TabsList className="grid grid-cols-2 w-full sm:w-auto sm:inline-grid mb-6">
            <TabsTrigger value="roles" className="gap-2">
              <GraduationCap className="h-4 w-4" /> Roles
            </TabsTrigger>
            <TabsTrigger value="forms" className="gap-2">
              <ClipboardList className="h-4 w-4" /> Forms
            </TabsTrigger>
          </TabsList>

          <TabsContent value="roles" className="mt-0">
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
          </TabsContent>

          <TabsContent value="forms" className="mt-0">
            <Suspense fallback={
              <div className="flex items-center justify-center py-20 text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading forms walkthrough…
              </div>
            }>
              <FormsWalkthroughPage />
            </Suspense>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

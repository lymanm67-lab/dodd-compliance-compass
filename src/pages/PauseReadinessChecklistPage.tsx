import { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Loader2, ClipboardList, BarChart3, Target, ArrowRight, CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import {
  CHECKLIST_CATEGORIES, getReadinessLevel,
} from "@/config/pauseWebinar";

type Completed = Record<string, boolean>;

const SCORE_KEYS = ["documentation", "training", "compliance", "billing", "business", "growth"] as const;

export default function PauseReadinessChecklistPage() {
  const { user, loading: authLoading } = useAuth();
  const [completed, setCompleted] = useState<Completed>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const { data } = await supabase
        .from("readiness_checklist_items")
        .select("item_key, completed")
        .eq("user_id", user.id);
      const map: Completed = {};
      (data ?? []).forEach((r: { item_key: string; completed: boolean }) => {
        map[r.item_key] = !!r.completed;
      });
      setCompleted(map);
      setLoading(false);
    })();
  }, [user]);

  const scores = useMemo(() => {
    const byCat: Record<string, { done: number; total: number }> = {};
    SCORE_KEYS.forEach((k) => (byCat[k] = { done: 0, total: 0 }));
    CHECKLIST_CATEGORIES.forEach((cat) => {
      cat.items.forEach((it) => {
        byCat[cat.scoreCategory].total += 1;
        if (completed[it.key]) byCat[cat.scoreCategory].done += 1;
      });
    });
    const pcts: Record<string, number> = {};
    let totalDone = 0, totalAll = 0;
    SCORE_KEYS.forEach((k) => {
      const { done, total } = byCat[k];
      pcts[k] = total ? Math.round((done / total) * 100) : 0;
      totalDone += done; totalAll += total;
    });
    const overall = totalAll ? Math.round((totalDone / totalAll) * 100) : 0;
    return { pcts, overall };
  }, [completed]);

  const level = getReadinessLevel(scores.overall);

  const toggle = async (item_key: string, category: string, value: boolean) => {
    if (!user) return;
    setCompleted((c) => ({ ...c, [item_key]: value }));
    setSaving(true);
    const { error } = await supabase
      .from("readiness_checklist_items")
      .upsert({
        user_id: user.id,
        item_key,
        category,
        completed: value,
        completed_at: value ? new Date().toISOString() : null,
      }, { onConflict: "user_id,item_key" });
    setSaving(false);
    if (error) {
      toast.error("Could not save");
      setCompleted((c) => ({ ...c, [item_key]: !value }));
    } else {
      // persist scores async (best-effort)
      supabase.from("readiness_scores").upsert({
        user_id: user.id,
        documentation_pct: scores.pcts.documentation,
        training_pct: scores.pcts.training,
        compliance_pct: scores.pcts.compliance,
        billing_pct: scores.pcts.billing,
        business_pct: scores.pcts.business,
        growth_pct: scores.pcts.growth,
        overall_pct: scores.overall,
        level: level.label,
        computed_at: new Date().toISOString(),
      }, { onConflict: "user_id" }).then(() => {});
    }
  };

  const missingItems = CHECKLIST_CATEGORIES
    .flatMap((c) => c.items.map((it) => ({ ...it, category: c.label })))
    .filter((it) => !completed[it.key]);

  const topPriorities = missingItems.slice(0, 3);

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center">
        <h1 className="text-2xl font-bold mb-2">Sign in to access your checklist</h1>
        <p className="text-muted-foreground mb-6">Your progress is saved to your account.</p>
        <Button asChild><Link to="/auth?redirect=/pause-readiness/checklist">Sign In</Link></Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <Helmet><title>Provider Pause Readiness Checklist | FocusOS</title></Helmet>

      <div className="flex items-center gap-3 mb-6">
        <div className="h-12 w-12 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
          <ClipboardList className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Provider Pause Readiness</h1>
          <p className="text-muted-foreground">Track preparation, see your score, get an action plan.</p>
        </div>
      </div>

      {/* Score */}
      <div className="grid lg:grid-cols-3 gap-5 mb-8">
        <Card className="lg:col-span-1">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 className="h-5 w-5 text-violet-600" />
              <h2 className="font-bold">Readiness Score</h2>
            </div>
            <div className="text-5xl font-bold mb-1">{scores.overall}%</div>
            <div className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${level.bg} ${level.color}`}>
              {level.label}
            </div>
            <div className="mt-4 space-y-2">
              {SCORE_KEYS.map((k) => (
                <div key={k}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="capitalize text-muted-foreground">{k}</span>
                    <span className="font-medium">{scores.pcts[k]}%</span>
                  </div>
                  <Progress value={scores.pcts[k]} className="h-1.5" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Action plan */}
        <Card className="lg:col-span-2">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-3">
              <Target className="h-5 w-5 text-amber-600" />
              <h2 className="font-bold">Your Action Plan</h2>
            </div>
            {topPriorities.length === 0 ? (
              <div className="text-center py-6">
                <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto mb-2" />
                <p className="font-semibold">You've completed everything on the checklist.</p>
                <p className="text-sm text-muted-foreground mt-1">Time to book a readiness call to validate your readiness.</p>
              </div>
            ) : (
              <>
                <p className="text-sm text-muted-foreground mb-3">Your top 3 urgent priorities right now:</p>
                <ol className="space-y-2 mb-4">
                  {topPriorities.map((p, i) => (
                    <li key={p.key} className="flex gap-3 items-start">
                      <div className="h-7 w-7 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-sm font-bold shrink-0">
                        {i + 1}
                      </div>
                      <div>
                        <div className="font-medium">{p.label}</div>
                        <div className="text-xs text-muted-foreground">{p.category}</div>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link to="/pause-readiness/vault">Upload Documents <ArrowRight className="h-3 w-3 ml-1" /></Link>
                  </Button>
                  <Button asChild size="sm">
                    <Link to="/coach">Book a Readiness Call</Link>
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Checklist */}
      <div className="space-y-5">
        {CHECKLIST_CATEGORIES.map((cat) => {
          const doneCount = cat.items.filter((it) => completed[it.key]).length;
          return (
            <Card key={cat.key}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold">{cat.label}</h3>
                  <span className="text-xs text-muted-foreground">
                    {doneCount} / {cat.items.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {cat.items.map((it) => (
                    <label key={it.key} className="flex items-center gap-3 p-2 rounded hover:bg-muted/40 cursor-pointer">
                      <Checkbox
                        checked={!!completed[it.key]}
                        onCheckedChange={(v) => toggle(it.key, cat.key, !!v)}
                      />
                      <span className={completed[it.key] ? "line-through text-muted-foreground" : ""}>
                        {it.label}
                      </span>
                    </label>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {saving && (
        <div className="fixed bottom-4 right-4 text-xs text-muted-foreground bg-white border rounded-full px-3 py-1 shadow flex items-center gap-2">
          <Loader2 className="h-3 w-3 animate-spin" /> Saving…
        </div>
      )}
    </div>
  );
}

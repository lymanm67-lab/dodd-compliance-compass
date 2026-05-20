import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Loader2, Check, X, AlertTriangle } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { range12h } from "./formatTime";

interface Proposal {
  staff_id: string | null;
  staff_name: string;
  shift_date: string;
  start_time: string;
  end_time: string;
  role: string;
  location: string | null;
  rationale: string;
}

interface Props {
  weekStart: Date;
  userId: string | null;
  onApplied: () => void;
}

const QUICK_PROMPTS = [
  "Fill all open shifts for this week using available staff",
  "Build a 7-day schedule from my templates",
  "Flag any overtime risk and suggest rebalancing",
  "Suggest remote training shifts for any pre-background-check trainees",
];

export default function AISchedulerAssist({ weekStart, userId, onApplied }: Props) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [summary, setSummary] = useState("");
  const [warnings, setWarnings] = useState<string[]>([]);
  const [accepting, setAccepting] = useState(false);

  const ask = async (text: string) => {
    if (!userId) { toast.error("Sign in first"); return; }
    if (!text.trim()) { toast.error("Type a request first"); return; }
    setLoading(true);
    setProposals([]);
    setSummary("");
    setWarnings([]);
    try {
      const { data, error } = await supabase.functions.invoke("schedule-ai-assist", {
        body: { prompt: text, week_start: format(weekStart, "yyyy-MM-dd") },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setSummary(data?.summary || "");
      setProposals(data?.proposals || []);
      setWarnings(data?.warnings || []);
      if ((data?.proposals || []).length === 0) {
        toast.info("AI didn't propose any shifts. Try a more specific request.");
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "AI request failed");
    } finally {
      setLoading(false);
    }
  };

  const acceptOne = async (p: Proposal) => {
    if (!userId) return;
    const { error } = await supabase.from("schedule_shifts").insert({
      user_id: userId,
      staff_id: p.staff_id,
      staff_name: p.staff_name || "Open Shift",
      shift_date: p.shift_date,
      start_time: p.start_time,
      end_time: p.end_time,
      role: p.role,
      location: p.location,
      status: "scheduled",
    });
    if (error) { toast.error(error.message); return; }
    setProposals(prev => prev.filter(x => x !== p));
    toast.success("Shift added");
    onApplied();
  };

  const acceptAll = async () => {
    if (!userId || proposals.length === 0) return;
    setAccepting(true);
    const rows = proposals.map(p => ({
      user_id: userId,
      staff_id: p.staff_id,
      staff_name: p.staff_name || "Open Shift",
      shift_date: p.shift_date,
      start_time: p.start_time,
      end_time: p.end_time,
      role: p.role,
      location: p.location,
      status: "scheduled",
    }));
    const { error } = await supabase.from("schedule_shifts").insert(rows);
    setAccepting(false);
    if (error) { toast.error(error.message); return; }
    toast.success(`Added ${rows.length} shifts`);
    setProposals([]);
    setSummary("");
    onApplied();
  };

  return (
    <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-transparent">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          AI Schedule Assistant
        </CardTitle>
        <CardDescription>
          Describe what you need and the AI will propose shifts for you to review.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map(q => (
            <Button
              key={q}
              size="sm"
              variant="outline"
              className="h-7 text-xs"
              onClick={() => { setPrompt(q); ask(q); }}
              disabled={loading}
            >
              {q}
            </Button>
          ))}
        </div>
        <div className="flex gap-2">
          <Textarea
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder="e.g. Cover Maria's Tuesday shift, or build a 3rd-shift rotation for next week"
            className="min-h-[60px] resize-none"
            disabled={loading}
          />
          <Button onClick={() => ask(prompt)} disabled={loading || !prompt.trim()}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          </Button>
        </div>

        {summary && (
          <div className="rounded-md bg-muted/40 p-3 text-sm">{summary}</div>
        )}

        {warnings.length > 0 && (
          <div className="rounded-md border border-amber-300 bg-amber-50 p-3 space-y-1">
            {warnings.map((w, i) => (
              <div key={i} className="flex items-start gap-2 text-xs text-amber-900">
                <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                <span>{w}</span>
              </div>
            ))}
          </div>
        )}

        {proposals.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-muted-foreground">
                {proposals.length} suggested shift{proposals.length === 1 ? "" : "s"} — review and accept
              </p>
              <Button size="sm" onClick={acceptAll} disabled={accepting}>
                {accepting ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Check className="h-3 w-3 mr-1" />}
                Accept all
              </Button>
            </div>
            <div className="space-y-1.5 max-h-72 overflow-y-auto">
              {proposals.map((p, i) => (
                <div key={i} className="flex items-start gap-2 rounded-md border bg-card p-2 text-xs">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium">{p.staff_name}</span>
                      <Badge variant="outline" className="text-[10px]">{p.role}</Badge>
                      <span className="text-muted-foreground">
                        {format(new Date(p.shift_date + "T00:00:00"), "EEE MMM d")} · {range12h(p.start_time, p.end_time)}
                      </span>
                    </div>
                    {p.location && <p className="text-muted-foreground mt-0.5">{p.location}</p>}
                    {p.rationale && <p className="text-muted-foreground italic mt-0.5">{p.rationale}</p>}
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => acceptOne(p)}>
                      <Check className="h-3.5 w-3.5 text-green-600" />
                    </Button>
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => setProposals(prev => prev.filter(x => x !== p))}>
                      <X className="h-3.5 w-3.5 text-muted-foreground" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

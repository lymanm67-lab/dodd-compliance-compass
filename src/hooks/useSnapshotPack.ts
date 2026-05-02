import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import {
  type SnapshotPack,
  type AnswerValue,
  type DomainRollup,
  rollupDomains,
} from "@/config/snapshotPacks";

/**
 * Manages answer state + Supabase persistence for a single snapshot pack.
 * Auto-saves on each answer change (debounced via React batching).
 */
export function useSnapshotPack(pack: SnapshotPack | null) {
  const { user } = useAuth();
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load existing answers
  useEffect(() => {
    if (!user || !pack) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from("compliance_snapshot_responses")
        .select("question_id, answer")
        .eq("user_id", user.id)
        .eq("pack_id", pack.id);
      if (cancelled) return;
      if (error) {
        toast.error("Failed to load snapshot answers");
      } else if (data) {
        const next: Record<string, AnswerValue> = {};
        for (const row of data) {
          const val = (row.answer as { value?: AnswerValue })?.value;
          if (val) next[row.question_id] = val;
        }
        setAnswers(next);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [user, pack]);

  const setAnswer = useCallback(
    async (questionId: string, value: AnswerValue) => {
      if (!user || !pack) return;
      const question = pack.questions.find((q) => q.id === questionId);
      if (!question) return;

      // Optimistic update
      setAnswers((prev) => ({ ...prev, [questionId]: value }));
      setSaving(true);

      const domains = Object.keys(question.domainWeights);
      const baseScore =
        value === "yes" ? 1 : value === "partial" ? 0.5 : value === "no" ? 0 : 0;

      const { error } = await supabase
        .from("compliance_snapshot_responses")
        .upsert(
          {
            user_id: user.id,
            service_line: pack.serviceLine,
            pack_id: pack.id,
            question_id: questionId,
            answer: { value },
            domains,
            score: baseScore,
          },
          { onConflict: "user_id,pack_id,question_id" },
        );

      setSaving(false);
      if (error) {
        toast.error("Failed to save answer");
      }
    },
    [user, pack],
  );

  const rollups: DomainRollup[] = pack ? rollupDomains(pack, answers) : [];

  // Persist rollup snapshot whenever answers change (fire-and-forget)
  useEffect(() => {
    if (!user || !pack || rollups.length === 0) return;
    const payload = rollups.map((r) => ({
      user_id: user.id,
      service_line: pack.serviceLine,
      domain: r.domain,
      score: r.score,
      status: r.status,
      questions_answered: r.questionsAnswered,
      questions_total: r.questionsTotal,
      last_calculated_at: new Date().toISOString(),
    }));
    supabase
      .from("compliance_snapshot_scores")
      .upsert(payload, { onConflict: "user_id,service_line,domain" })
      .then(({ error }) => {
        if (error) console.warn("[snapshot] score persist failed", error);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(rollups), user?.id, pack?.id]);

  const totalAnswered = Object.keys(answers).length;
  const completion = pack ? totalAnswered / pack.questions.length : 0;

  return {
    answers,
    setAnswer,
    rollups,
    loading,
    saving,
    completion,
    totalAnswered,
    totalQuestions: pack?.questions.length ?? 0,
  };
}

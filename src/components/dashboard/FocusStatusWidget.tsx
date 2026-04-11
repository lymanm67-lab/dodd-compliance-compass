import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Brain, Timer, Target, ArrowRight, Flame } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export function FocusStatusWidget() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [sessionsToday, setSessionsToday] = useState(0);
  const [hasReset, setHasReset] = useState(false);
  const [challengeProgress, setChallengeProgress] = useState(0);

  useEffect(() => {
    if (!user?.id) return;
    const today = new Date().toISOString().split("T")[0];

    Promise.all([
      supabase
        .from("focus_sessions")
        .select("id")
        .eq("user_id", user.id)
        .gte("started_at", today + "T00:00:00")
        .then(({ data }) => setSessionsToday(data?.length || 0)),
      supabase
        .from("focus_daily_resets")
        .select("id")
        .eq("user_id", user.id)
        .eq("reset_date", today)
        .maybeSingle()
        .then(({ data }) => setHasReset(!!data)),
      supabase
        .from("focus_challenge_progress")
        .select("challenge_day")
        .eq("user_id", user.id)
        .eq("completed", true)
        .then(({ data }) => setChallengeProgress(data?.length || 0)),
    ]);
  }, [user?.id]);

  const challengePct = Math.round((challengeProgress / 30) * 100);

  return (
    <Card className="bg-gradient-to-br from-amber-500/10 via-background to-background border-amber-500/20 overflow-hidden">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Brain className="h-4 w-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-semibold">Agency Focus Mode</p>
              <p className="text-[10px] text-muted-foreground">Your executive clarity system</p>
            </div>
          </div>
          <Button
            size="sm"
            onClick={() => navigate("/agency-focus-mode")}
            className="bg-amber-500 hover:bg-amber-600 text-white text-xs h-7 px-3"
          >
            Open <ArrowRight className="h-3 w-3 ml-1" />
          </Button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-lg bg-muted/50 p-2 text-center">
            <div className="flex items-center justify-center gap-1">
              <Target className="h-3 w-3 text-amber-500" />
              <span className="text-lg font-bold">{hasReset ? "✓" : "—"}</span>
            </div>
            <p className="text-[9px] text-muted-foreground">Daily Reset</p>
          </div>
          <div className="rounded-lg bg-muted/50 p-2 text-center">
            <div className="flex items-center justify-center gap-1">
              <Timer className="h-3 w-3 text-blue-500" />
              <span className="text-lg font-bold">{sessionsToday}</span>
            </div>
            <p className="text-[9px] text-muted-foreground">Sprints Today</p>
          </div>
          <div className="rounded-lg bg-muted/50 p-2 text-center">
            <div className="flex items-center justify-center gap-1">
              <Flame className="h-3 w-3 text-orange-500" />
              <span className="text-lg font-bold">{challengeProgress}</span>
            </div>
            <p className="text-[9px] text-muted-foreground">Challenge Days</p>
          </div>
        </div>

        {/* 30-Day Progress */}
        <div>
          <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
            <span>30-Day Challenge</span>
            <span>{challengePct}%</span>
          </div>
          <Progress value={challengePct} className="h-1.5" />
        </div>
      </CardContent>
    </Card>
  );
}

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Timer, Play, Pause, Square, CheckCircle2, XCircle, ChevronRight, Volume2, VolumeX } from "lucide-react";

type Phase = "setup" | "running" | "paused" | "complete";

const durations = [
  { minutes: 25, label: "25 min", description: "Quick Sprint" },
  { minutes: 40, label: "40 min", description: "Standard Focus" },
  { minutes: 60, label: "60 min", description: "Deep Work" },
];

export function DeepWorkSprint() {
  const { user } = useAuth();
  const [phase, setPhase] = useState<Phase>("setup");
  const [selectedDuration, setSelectedDuration] = useState(25);
  const [task, setTask] = useState("");
  const [importance, setImportance] = useState("");
  const [distractionPlan, setDistractionPlan] = useState("");
  const [timeLeft, setTimeLeft] = useState(0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [finished, setFinished] = useState<boolean | null>(null);
  const [interruptionNotes, setInterruptionNotes] = useState("");
  const [nextStep, setNextStep] = useState("");
  const [ambientOn, setAmbientOn] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const totalSeconds = selectedDuration * 60;
  const progress = totalSeconds > 0 ? ((totalSeconds - timeLeft) / totalSeconds) * 100 : 0;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const startTimer = useCallback(() => {
    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          setPhase("complete");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const handleStart = async () => {
    if (!task.trim()) { toast.error("Enter a task to focus on"); return; }
    if (!user?.id) return;

    try {
      const { data } = await supabase.from("focus_sessions").insert({
        user_id: user.id,
        task_description: task,
        task_importance: importance,
        duration_minutes: selectedDuration,
        session_type: "sprint",
      }).select("id").single();
      if (data) setSessionId(data.id);
    } catch { /* continue even if save fails */ }

    setTimeLeft(selectedDuration * 60);
    setPhase("running");
    startTimer();
  };

  const handlePause = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setPhase("paused");
  };

  const handleResume = () => {
    setPhase("running");
    startTimer();
  };

  const handleStop = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setPhase("complete");
  };

  const handleFinish = async () => {
    if (!user?.id || !sessionId) { toast.success("Sprint complete!"); resetAll(); return; }
    try {
      await supabase.from("focus_sessions").update({
        ended_at: new Date().toISOString(),
        completed: finished ?? false,
        interruption_notes: interruptionNotes || null,
        next_step: nextStep || null,
      }).eq("id", sessionId);
      toast.success(finished ? "Great work! Sprint completed." : "Sprint logged. Every effort counts.");
    } catch { /* ok */ }
    resetAll();
  };

  const resetAll = () => {
    setPhase("setup");
    setTask("");
    setImportance("");
    setDistractionPlan("");
    setSessionId(null);
    setFinished(null);
    setInterruptionNotes("");
    setNextStep("");
    setTimeLeft(0);
  };

  useEffect(() => {
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  // SETUP
  if (phase === "setup") {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 max-w-2xl mx-auto">
        <div className="text-center mb-6">
          <Timer className="h-10 w-10 text-amber-400 mx-auto mb-3" />
          <h2 className="text-xl font-bold">Deep Work Sprint</h2>
          <p className="text-white/50 text-sm">Protect your time. Focus on one thing that matters.</p>
        </div>

        <Card className="bg-white/[0.06] border-white/10 text-white">
          <CardContent className="p-5 space-y-5">
            <div>
              <p className="text-xs uppercase tracking-widest text-white/40 mb-3">Choose Duration</p>
              <div className="grid grid-cols-3 gap-3">
                {durations.map((d) => (
                  <button
                    key={d.minutes}
                    onClick={() => setSelectedDuration(d.minutes)}
                    className={`p-4 rounded-xl border text-center transition-all ${
                      selectedDuration === d.minutes
                        ? "border-amber-400 bg-amber-500/20"
                        : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]"
                    }`}
                  >
                    <span className="text-2xl font-bold text-white">{d.label}</span>
                    <p className="text-[10px] text-white/50 mt-1">{d.description}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-white/50 mb-1 block">What are you focusing on?</label>
                <Input
                  value={task}
                  onChange={(e) => setTask(e.target.value)}
                  placeholder="e.g., Complete staff training documentation..."
                  className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30"
                />
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1 block">Why does it matter today?</label>
                <Input
                  value={importance}
                  onChange={(e) => setImportance(e.target.value)}
                  placeholder="e.g., Audit review is next week..."
                  className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30"
                />
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1 block">What distractions will you silence?</label>
                <Input
                  value={distractionPlan}
                  onChange={(e) => setDistractionPlan(e.target.value)}
                  placeholder="e.g., Phone on DND, close email tab..."
                  className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30"
                />
              </div>
            </div>

            <Button onClick={handleStart} className="w-full bg-amber-500 hover:bg-amber-600 text-white h-12 text-base font-semibold">
              <Play className="h-4 w-4 mr-2" /> Start Sprint
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  // RUNNING / PAUSED
  if (phase === "running" || phase === "paused") {
    const circumference = 2 * Math.PI * 120;
    const offset = circumference - (progress / 100) * circumference;

    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center min-h-[60vh] space-y-8">
        {/* Timer Ring */}
        <div className="relative">
          <svg width="280" height="280" viewBox="0 0 280 280">
            <circle cx="140" cy="140" r="120" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
            <circle
              cx="140" cy="140" r="120" fill="none"
              stroke="url(#timerGradient)" strokeWidth="8"
              strokeDasharray={circumference} strokeDashoffset={offset}
              strokeLinecap="round"
              transform="rotate(-90 140 140)"
              style={{ transition: "stroke-dashoffset 1s linear" }}
            />
            <defs>
              <linearGradient id="timerGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-mono font-bold text-white tabular-nums">
              {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
            </span>
            <span className="text-xs text-white/40 mt-2 uppercase tracking-widest">
              {phase === "paused" ? "Paused" : "Focusing"}
            </span>
          </div>
        </div>

        {/* Task Label */}
        <p className="text-white/60 text-sm text-center max-w-sm truncate">{task}</p>

        {/* Controls */}
        <div className="flex items-center gap-4">
          {phase === "running" ? (
            <Button onClick={handlePause} variant="outline" className="border-white/20 text-white hover:bg-white/10 h-12 px-6">
              <Pause className="h-4 w-4 mr-2" /> Pause
            </Button>
          ) : (
            <Button onClick={handleResume} className="bg-amber-500 hover:bg-amber-600 text-white h-12 px-6">
              <Play className="h-4 w-4 mr-2" /> Resume
            </Button>
          )}
          <Button onClick={handleStop} variant="outline" className="border-white/20 text-white hover:bg-white/10 h-12 px-6">
            <Square className="h-4 w-4 mr-2" /> End
          </Button>
          <Button
            onClick={() => setAmbientOn(!ambientOn)}
            variant="ghost"
            size="icon"
            className="text-white/40 hover:text-white"
          >
            {ambientOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </Button>
        </div>
      </motion.div>
    );
  }

  // COMPLETE
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6 max-w-2xl mx-auto">
      <div className="text-center mb-6">
        <CheckCircle2 className="h-12 w-12 text-amber-400 mx-auto mb-3" />
        <h2 className="text-xl font-bold">Sprint Complete</h2>
        <p className="text-white/50 text-sm">Take a moment to reflect.</p>
      </div>

      <Card className="bg-white/[0.06] border-white/10 text-white">
        <CardContent className="p-5 space-y-5">
          <div>
            <p className="text-sm text-white/60 mb-3">Did you finish the task?</p>
            <div className="flex gap-3">
              <Button
                onClick={() => setFinished(true)}
                variant="outline"
                className={`flex-1 h-12 ${finished === true ? "border-emerald-400 bg-emerald-500/20 text-emerald-300" : "border-white/10 text-white/60"}`}
              >
                <CheckCircle2 className="h-4 w-4 mr-2" /> Yes, finished
              </Button>
              <Button
                onClick={() => setFinished(false)}
                variant="outline"
                className={`flex-1 h-12 ${finished === false ? "border-amber-400 bg-amber-500/20 text-amber-300" : "border-white/10 text-white/60"}`}
              >
                <XCircle className="h-4 w-4 mr-2" /> Not yet
              </Button>
            </div>
          </div>

          <div>
            <label className="text-xs text-white/50 mb-1 block">What interrupted you? (optional)</label>
            <Textarea
              value={interruptionNotes}
              onChange={(e) => setInterruptionNotes(e.target.value)}
              placeholder="Staff question, phone call, lost focus..."
              className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30 min-h-[60px]"
            />
          </div>

          <div>
            <label className="text-xs text-white/50 mb-1 block">What's the next step?</label>
            <Input
              value={nextStep}
              onChange={(e) => setNextStep(e.target.value)}
              placeholder="Continue with section 2, send to reviewer..."
              className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30"
            />
          </div>

          <Button onClick={handleFinish} className="w-full bg-amber-500 hover:bg-amber-600 text-white h-12">
            Save & Close <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}

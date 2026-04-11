import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { RotateCcw, Users, Cog, Smartphone, HeartPulse, ArrowRight, Timer, Zap, ChevronRight } from "lucide-react";

type Step = "identify" | "categorize" | "action" | "next-step" | "recovery";

const categories = [
  { id: "people", label: "People", icon: Users, color: "text-blue-400", desc: "Staff, calls, meetings" },
  { id: "process", label: "Process", icon: Cog, color: "text-amber-400", desc: "Unclear priorities" },
  { id: "product", label: "Product", icon: Smartphone, color: "text-emerald-400", desc: "Notifications, tools" },
  { id: "psychological", label: "Psychological", icon: HeartPulse, color: "text-rose-400", desc: "Stress, fatigue" },
];

const actions = [
  { id: "now", label: "Handle Now", desc: "It needs immediate attention", icon: Zap },
  { id: "later", label: "Handle Later", desc: "Schedule for a specific time", icon: Timer },
  { id: "delegate", label: "Delegate", desc: "Someone else can handle this", icon: Users },
  { id: "delete", label: "Let It Go", desc: "It doesn't actually need action", icon: RotateCcw },
];

export function RefocusNow() {
  const { user } = useAuth();
  const [step, setStep] = useState<Step>("identify");
  const [distraction, setDistraction] = useState("");
  const [category, setCategory] = useState("");
  const [action, setAction] = useState("");
  const [nextSmallStep, setNextSmallStep] = useState("");
  const [recoveryActive, setRecoveryActive] = useState(false);
  const [recoveryTime, setRecoveryTime] = useState(600); // 10 minutes

  const logInterruption = async () => {
    if (!user?.id) return;
    try {
      await supabase.from("focus_interruptions").insert({
        user_id: user.id,
        category,
        action_taken: action,
        notes: distraction,
      });
    } catch { /* ok */ }
  };

  const startRecovery = async () => {
    await logInterruption();

    if (!user?.id) { setRecoveryActive(true); return; }
    try {
      await supabase.from("focus_sessions").insert({
        user_id: user.id,
        task_description: nextSmallStep || "Recovery sprint",
        duration_minutes: 10,
        session_type: "recovery",
      });
    } catch { /* ok */ }

    setRecoveryActive(true);
    setStep("recovery");
    // Start countdown
    const interval = setInterval(() => {
      setRecoveryTime((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          toast.success("Recovery sprint complete! You're back on track.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const reset = () => {
    setStep("identify");
    setDistraction("");
    setCategory("");
    setAction("");
    setNextSmallStep("");
    setRecoveryActive(false);
    setRecoveryTime(600);
  };

  const slideIn = { initial: { opacity: 0, x: 30 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -30 } };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center mb-6">
        <RotateCcw className="h-10 w-10 text-amber-400 mx-auto mb-3" />
        <h2 className="text-xl font-bold">Refocus Now</h2>
        <p className="text-white/50 text-sm">Got pulled off track? Let's get you back in under 60 seconds.</p>
      </div>

      {/* Progress dots */}
      {step !== "recovery" && (
        <div className="flex justify-center gap-2 mb-4">
          {["identify", "categorize", "action", "next-step"].map((s, i) => (
            <div
              key={s}
              className={`h-2 rounded-full transition-all ${
                s === step ? "w-8 bg-amber-400" : i < ["identify", "categorize", "action", "next-step"].indexOf(step) ? "w-2 bg-amber-400/50" : "w-2 bg-white/20"
              }`}
            />
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        {step === "identify" && (
          <motion.div key="identify" {...slideIn}>
            <Card className="bg-white/[0.06] border-white/10 text-white">
              <CardContent className="p-5 space-y-4">
                <p className="text-lg font-medium">What pulled you off track?</p>
                <Input
                  value={distraction}
                  onChange={(e) => setDistraction(e.target.value)}
                  placeholder="e.g., Staff member called about scheduling conflict..."
                  className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30"
                  autoFocus
                />
                <Button
                  onClick={() => setStep("categorize")}
                  disabled={!distraction.trim()}
                  className="w-full bg-amber-500 hover:bg-amber-600 text-white"
                >
                  Next <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {step === "categorize" && (
          <motion.div key="categorize" {...slideIn}>
            <Card className="bg-white/[0.06] border-white/10 text-white">
              <CardContent className="p-5 space-y-4">
                <p className="text-lg font-medium">What type of distraction was it?</p>
                <div className="grid grid-cols-2 gap-3">
                  {categories.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => { setCategory(c.id); setStep("action"); }}
                      className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-all ${
                        category === c.id
                          ? "border-amber-400 bg-amber-500/20"
                          : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]"
                      }`}
                    >
                      <c.icon className={`h-5 w-5 ${c.color}`} />
                      <div>
                        <span className="text-sm font-medium text-white">{c.label}</span>
                        <p className="text-[10px] text-white/40">{c.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {step === "action" && (
          <motion.div key="action" {...slideIn}>
            <Card className="bg-white/[0.06] border-white/10 text-white">
              <CardContent className="p-5 space-y-4">
                <p className="text-lg font-medium">Does this need action now?</p>
                <div className="space-y-2">
                  {actions.map((a) => (
                    <button
                      key={a.id}
                      onClick={() => { setAction(a.id); setStep("next-step"); }}
                      className={`w-full flex items-center gap-3 p-4 rounded-xl border text-left transition-all ${
                        action === a.id
                          ? "border-amber-400 bg-amber-500/20"
                          : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]"
                      }`}
                    >
                      <a.icon className="h-4 w-4 text-amber-400" />
                      <div>
                        <span className="text-sm font-medium text-white">{a.label}</span>
                        <p className="text-[10px] text-white/40">{a.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {step === "next-step" && (
          <motion.div key="next-step" {...slideIn}>
            <Card className="bg-white/[0.06] border-white/10 text-white">
              <CardContent className="p-5 space-y-4">
                <p className="text-lg font-medium">What's the next smallest right step?</p>
                <Input
                  value={nextSmallStep}
                  onChange={(e) => setNextSmallStep(e.target.value)}
                  placeholder="e.g., Finish the training matrix row I was on..."
                  className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30"
                  autoFocus
                />
                <Button
                  onClick={startRecovery}
                  className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white h-12 text-base font-semibold"
                >
                  <Timer className="h-4 w-4 mr-2" /> Start 10-Min Recovery Sprint
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {step === "recovery" && (
          <motion.div key="recovery" {...slideIn} className="flex flex-col items-center justify-center min-h-[40vh] space-y-6">
            <div className="relative">
              <svg width="200" height="200" viewBox="0 0 200 200">
                <circle cx="100" cy="100" r="85" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
                <circle
                  cx="100" cy="100" r="85" fill="none"
                  stroke="#f59e0b" strokeWidth="6"
                  strokeDasharray={2 * Math.PI * 85}
                  strokeDashoffset={2 * Math.PI * 85 * (1 - (600 - recoveryTime) / 600)}
                  strokeLinecap="round"
                  transform="rotate(-90 100 100)"
                  style={{ transition: "stroke-dashoffset 1s linear" }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-mono font-bold text-white tabular-nums">
                  {String(Math.floor(recoveryTime / 60)).padStart(2, "0")}:{String(recoveryTime % 60).padStart(2, "0")}
                </span>
                <span className="text-xs text-amber-400 mt-1 uppercase tracking-widest">Recovery</span>
              </div>
            </div>

            <p className="text-white/50 text-sm text-center max-w-sm">
              {nextSmallStep || "Focus on getting back on track"}
            </p>

            {recoveryTime === 0 && (
              <Button onClick={reset} className="bg-amber-500 hover:bg-amber-600 text-white">
                <ArrowRight className="h-4 w-4 mr-2" /> Done — Back to Work
              </Button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {step !== "identify" && step !== "recovery" && (
        <Button
          variant="ghost"
          onClick={() => {
            const steps: Step[] = ["identify", "categorize", "action", "next-step"];
            const idx = steps.indexOf(step);
            if (idx > 0) setStep(steps[idx - 1]);
          }}
          className="text-white/40 hover:text-white"
        >
          ← Back
        </Button>
      )}
    </div>
  );
}

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  MapPin,
  Home,
  Phone,
  Fingerprint,
  CheckCircle2,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Clock,
} from "lucide-react";

interface Step {
  title: string;
  caption: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string; // tailwind text color
  bg: string;   // tailwind bg color
  visual: React.ReactNode;
}

const STEP_DURATION_MS = 4500;

export function EVVDemoWalkthrough({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  const steps: Step[] = [
    {
      title: "1. Pick a Client & Service",
      caption: "Choose the client you're visiting and the service type from the dropdowns.",
      icon: Clock,
      color: "text-primary",
      bg: "bg-primary/10",
      visual: (
        <div className="space-y-3 w-full max-w-sm">
          <div className="rounded-lg border border-primary/30 bg-card p-3 shadow-sm">
            <div className="text-xs text-muted-foreground mb-1">Client</div>
            <div className="font-medium">Jane Doe</div>
          </div>
          <div className="rounded-lg border border-primary/30 bg-card p-3 shadow-sm">
            <div className="text-xs text-muted-foreground mb-1">Service Type</div>
            <div className="font-medium">Homemaker / Personal Care</div>
          </div>
        </div>
      ),
    },
    {
      title: "2. GPS Method (Recommended)",
      caption: "Allow location access. Wait for the green accuracy badge, then tap Clock In.",
      icon: MapPin,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      visual: (
        <div className="space-y-3 w-full max-w-sm">
          <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-emerald-900">Live GPS</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-600 text-white font-medium">
                ±8m
              </span>
            </div>
            <div className="text-xs text-emerald-800">
              📍 39.9612, -82.9988
            </div>
            <div className="mt-2 text-xs text-emerald-800 flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Inside geofence (42m from client)
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "3. Manual Address (GPS Backup)",
      caption: "Use when GPS is denied or inaccurate. Type the full service address.",
      icon: Home,
      color: "text-blue-600",
      bg: "bg-blue-50",
      visual: (
        <div className="space-y-3 w-full max-w-sm">
          <div className="rounded-lg border border-blue-300 bg-card p-3 shadow-sm">
            <div className="text-xs text-muted-foreground mb-1">Service Address</div>
            <div className="font-mono text-sm text-slate-900">
              1234 Maple St, Apt 5B<br/>Columbus, OH 43215
            </div>
          </div>
          <div className="text-xs text-blue-700">
            📝 Saved as verification record on visit.
          </div>
        </div>
      ),
    },
    {
      title: "4. Telephony Verification",
      caption: "Call the EVV line from the client's home phone. Enter the IVR code you receive.",
      icon: Phone,
      color: "text-amber-600",
      bg: "bg-amber-50",
      visual: (
        <div className="space-y-3 w-full max-w-sm">
          <div className="rounded-lg border border-amber-300 bg-card p-3 shadow-sm text-center">
            <div className="text-xs text-muted-foreground mb-1">IVR Code</div>
            <div className="font-mono text-2xl tracking-widest text-slate-900">
              4 8 2 7 1 9
            </div>
          </div>
          <div className="text-xs text-amber-700">
            ☎ Caller-ID confirms presence at client's location.
          </div>
        </div>
      ),
    },
    {
      title: "5. Fixed Visit Verification (FVV)",
      caption: "Press the in-home device button. Enter the Device ID and 6-digit code.",
      icon: Fingerprint,
      color: "text-purple-600",
      bg: "bg-purple-50",
      visual: (
        <div className="space-y-3 w-full max-w-sm">
          <div className="rounded-lg border border-purple-300 bg-card p-3 shadow-sm">
            <div className="text-xs text-muted-foreground mb-1">Device ID</div>
            <div className="font-mono text-sm text-slate-900">SAND-04827</div>
          </div>
          <div className="rounded-lg border border-purple-300 bg-card p-3 shadow-sm text-center">
            <div className="text-xs text-muted-foreground mb-1">6-Digit Code</div>
            <div className="font-mono text-2xl tracking-widest text-slate-900">
              7 3 9 2 0 6
            </div>
          </div>
          <div className="text-xs text-purple-700">
            ✓ Codes valid up to 7 days after generation.
          </div>
        </div>
      ),
    },
    {
      title: "6. Clock Out & Done",
      caption: "Add visit notes, tap Clock Out — visit is auto-saved, audit-ready.",
      icon: CheckCircle2,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      visual: (
        <div className="space-y-3 w-full max-w-sm">
          <div className="rounded-lg border border-emerald-400 bg-emerald-50 p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              <span className="font-medium text-emerald-900">Visit Verified</span>
            </div>
            <div className="text-xs text-emerald-800 space-y-1">
              <div>Duration: 1h 14m</div>
              <div>Method: GPS + Geofence ✓</div>
              <div>Status: Ready for billing</div>
            </div>
          </div>
        </div>
      ),
    },
  ];

  // Auto-advance + progress
  useEffect(() => {
    if (!open || !playing) return;
    setProgress(0);
    const start = Date.now();
    const tick = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, (elapsed / STEP_DURATION_MS) * 100);
      setProgress(pct);
      if (elapsed >= STEP_DURATION_MS) {
        setStepIdx((i) => (i + 1) % steps.length);
      }
    }, 50);
    return () => clearInterval(tick);
  }, [stepIdx, playing, open, steps.length]);

  // Reset when reopened
  useEffect(() => {
    if (open) {
      setStepIdx(0);
      setPlaying(true);
      setProgress(0);
    }
  }, [open]);

  const current = steps[stepIdx];
  const Icon = current.icon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-2">
          <DialogTitle className="flex items-center gap-2">
            <Play className="h-5 w-5 text-primary" />
            EVV Demo — How to Clock In/Out
          </DialogTitle>
        </DialogHeader>

        {/* Progress bar */}
        <div className="px-6">
          <Progress value={progress} className="h-1" />
          <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
            <span>Step {stepIdx + 1} of {steps.length}</span>
            <span>~{Math.round((STEP_DURATION_MS * (steps.length - stepIdx)) / 1000)}s remaining</span>
          </div>
        </div>

        {/* Visual stage */}
        <div className={`relative min-h-[320px] flex items-center justify-center px-6 py-8 ${current.bg} transition-colors duration-500`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={stepIdx}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="flex flex-col items-center gap-4 w-full"
            >
              <div className={`rounded-full p-4 bg-white shadow-md ${current.color}`}>
                <Icon className="h-8 w-8" />
              </div>
              {current.visual}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Caption */}
        <div className="px-6 py-4 border-t bg-card">
          <h3 className="font-semibold text-base mb-1">{current.title}</h3>
          <p className="text-sm text-foreground">{current.caption}</p>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between px-6 py-3 border-t bg-muted/30">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setStepIdx((i) => (i - 1 + steps.length) % steps.length)}
          >
            <ChevronLeft className="h-4 w-4 mr-1" /> Prev
          </Button>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? (
                <><Pause className="h-4 w-4 mr-1" /> Pause</>
              ) : (
                <><Play className="h-4 w-4 mr-1" /> Play</>
              )}
            </Button>
            <div className="flex gap-1">
              {steps.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setStepIdx(i)}
                  className={`h-2 w-2 rounded-full transition-all ${
                    i === stepIdx ? "bg-primary w-6" : "bg-muted-foreground/30"
                  }`}
                  aria-label={`Go to step ${i + 1}`}
                />
              ))}
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setStepIdx((i) => (i + 1) % steps.length)}
          >
            Next <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

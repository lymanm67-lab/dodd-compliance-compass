import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SkipForward, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { RoleWalkthrough } from "@/data/roleWalkthroughs";

interface Props {
  walkthrough: RoleWalkthrough;
  onFinish: () => void;
}

/**
 * 30-second animated intro "cold open" for each role walkthrough.
 * Uses framer-motion + browser TTS. Auto-advances scenes; viewer can skip or mute.
 *
 * Timing (~30s total):
 *  0–4s   : Hook
 *  4–22s  : 3 bullets (~6s each)
 *  22–28s : Closer
 *  28–30s : Auto-finish
 */
export function WalkthroughIntro({ walkthrough, onFinish }: Props) {
  const Icon = walkthrough.icon;
  const [scene, setScene] = useState(0);
  const [muted, setMuted] = useState(false);
  const totalScenes = 2 + walkthrough.intro.bullets.length; // hook + bullets + closer

  // Scene timing in ms
  const sceneDurations = [
    4000, // hook
    ...walkthrough.intro.bullets.map(() => 6000),
    6000, // closer
  ];

  useEffect(() => {
    if (scene >= totalScenes) {
      const t = setTimeout(onFinish, 1200);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setScene((s) => s + 1), sceneDurations[scene]);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);

  // Audio element for ElevenLabs (Sarah - warm female voice) narration
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  };

  // Speak current scene via ElevenLabs welcome-tts (Sarah voice)
  useEffect(() => {
    if (muted) {
      stopAudio();
      return;
    }
    const text =
      scene === 0
        ? walkthrough.intro.hook
        : scene <= walkthrough.intro.bullets.length
          ? walkthrough.intro.bullets[scene - 1]
          : walkthrough.intro.closer;
    if (!text) return;
    // Spell out acronyms with hyphens for natural TTS (per project rules)
    const spoken = text
      .replace(/\bNMT\b/g, "N-M-T")
      .replace(/\bDODD\b/g, "D-O-D-D")
      .replace(/\bOAC\b/g, "O-A-C")
      .replace(/\bDSP\b/g, "D-S-P")
      .replace(/\bEVV\b/g, "E-V-V")
      .replace(/\bMUI\b/g, "M-U-I")
      .replace(/\bISP\b/g, "I-S-P")
      .replace(/\bIDD\b/g, "I-D-D");

    let cancelled = false;
    stopAudio();

    (async () => {
      try {
        const { data, error } = await supabase.functions.invoke("welcome-tts", {
          body: { text: spoken, voiceId: "EXAVITQu4vr4xnSDxMaL" }, // Sarah
        });
        if (cancelled || error || !data) return;
        const blob = data instanceof Blob ? data : new Blob([data], { type: "audio/mpeg" });
        const url = URL.createObjectURL(blob);
        objectUrlRef.current = url;
        const audio = new Audio(url);
        audioRef.current = audio;
        await audio.play().catch(() => {});
      } catch (err) {
        console.error("Walkthrough narration failed:", err);
      }
    })();

    return () => {
      cancelled = true;
      stopAudio();
    };
  }, [scene, muted, walkthrough]);

  // Cleanup on unmount
  useEffect(() => {
    return () => stopAudio();
  }, []);

  const handleSkip = () => {
    stopAudio();
    onFinish();
  };

  const renderScene = () => {
    if (scene === 0) {
      return (
        <motion.div
          key="hook"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <motion.div
            initial={{ scale: 0.5, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
          >
            <Icon className={`h-20 w-20 mx-auto mb-6 ${walkthrough.accent}`} />
          </motion.div>
          <p className="text-3xl sm:text-4xl font-bold leading-tight max-w-2xl mx-auto">
            {walkthrough.intro.hook}
          </p>
        </motion.div>
      );
    }
    if (scene <= walkthrough.intro.bullets.length) {
      const bullet = walkthrough.intro.bullets[scene - 1];
      return (
        <motion.div
          key={`bullet-${scene}`}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto"
        >
          <div className={`text-7xl font-bold mb-6 ${walkthrough.accent}`}>
            0{scene}
          </div>
          <p className="text-2xl sm:text-3xl font-semibold leading-tight">{bullet}</p>
        </motion.div>
      );
    }
    return (
      <motion.div
        key="closer"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <p className="text-3xl sm:text-4xl font-bold max-w-2xl mx-auto">
          {walkthrough.intro.closer}
        </p>
      </motion.div>
    );
  };

  return (
    <div className={`relative min-h-[60vh] rounded-2xl bg-gradient-to-br ${walkthrough.gradient} border-2 overflow-hidden`}>
      {/* Animated background blobs */}
      <motion.div
        className={`absolute -top-20 -right-20 w-96 h-96 rounded-full blur-3xl opacity-20 ${walkthrough.accent.replace("text-", "bg-")}`}
        animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
        transition={{ duration: 12, repeat: Infinity }}
      />
      <motion.div
        className={`absolute -bottom-20 -left-20 w-96 h-96 rounded-full blur-3xl opacity-10 ${walkthrough.accent.replace("text-", "bg-")}`}
        animate={{ scale: [1.2, 1, 1.2], rotate: [0, -90, 0] }}
        transition={{ duration: 14, repeat: Infinity }}
      />

      {/* Top-right controls */}
      <div className="absolute top-4 right-4 flex gap-2 z-10">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setMuted((m) => !m)}
          className="text-muted-foreground"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </Button>
        <Button variant="ghost" size="sm" onClick={handleSkip} className="text-muted-foreground">
          <SkipForward className="h-4 w-4 mr-1" /> Skip intro
        </Button>
      </div>

      {/* Progress dots */}
      <div className="absolute top-6 left-6 flex gap-1.5 z-10">
        {Array.from({ length: totalScenes }).map((_, i) => (
          <div
            key={i}
            className={`h-1.5 rounded-full transition-all ${
              i === scene
                ? `w-8 ${walkthrough.accent.replace("text-", "bg-")}`
                : i < scene
                  ? `w-4 ${walkthrough.accent.replace("text-", "bg-")} opacity-50`
                  : "w-4 bg-muted"
            }`}
          />
        ))}
      </div>

      {/* Scene content */}
      <div className="relative z-[1] flex items-center justify-center min-h-[60vh] px-6 py-16">
        <AnimatePresence mode="wait">{renderScene()}</AnimatePresence>
      </div>

      {/* Bottom label */}
      <div className="absolute bottom-4 left-0 right-0 text-center text-xs text-muted-foreground">
        30-second intro · {walkthrough.role}
      </div>
    </div>
  );
}

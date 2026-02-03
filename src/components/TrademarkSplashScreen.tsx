import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import focusOSLogo from "@/assets/focusos-logo.png";
import { PDF_BRANDING } from "@/lib/pdfBranding";
import { Shield, Award, Sparkles } from "lucide-react";

// Generate random particles for shimmer effect
const generateParticles = (count: number) => {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 4 + 1,
    duration: Math.random() * 3 + 2,
    delay: Math.random() * 2,
  }));
};

interface TrademarkSplashScreenProps {
  onComplete?: () => void;
  duration?: number;
}

export function TrademarkSplashScreen({ onComplete, duration = 1500 }: TrademarkSplashScreenProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [hasShown, setHasShown] = useState(false);
  const particles = useMemo(() => generateParticles(20), []);

  const dismissSplash = () => {
    setIsVisible(false);
    sessionStorage.setItem("splashShown", "true");
    setHasShown(true);
    onComplete?.();
  };

  useEffect(() => {
    // Check if splash has been shown this session
    const shown = sessionStorage.getItem("splashShown");
    if (shown) {
      setIsVisible(false);
      setHasShown(true);
      onComplete?.();
      return;
    }

    const timer = setTimeout(dismissSplash, duration);
    return () => clearTimeout(timer);
  }, [duration, onComplete]);

  if (hasShown && !isVisible) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={dismissSplash}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-gradient-hero cursor-pointer overflow-hidden"
        >
          {/* Shimmer particles background */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {particles.map((particle) => (
              <motion.div
                key={particle.id}
                className="absolute rounded-full bg-accent/30"
                style={{
                  left: `${particle.x}%`,
                  top: `${particle.y}%`,
                  width: particle.size,
                  height: particle.size,
                }}
                animate={{
                  opacity: [0, 0.8, 0],
                  scale: [0.5, 1.2, 0.5],
                  y: [0, -30, 0],
                }}
                transition={{
                  duration: particle.duration,
                  delay: particle.delay,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            ))}
            
            {/* Floating sparkle icons */}
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={`sparkle-${i}`}
                className="absolute text-accent/20"
                style={{
                  left: `${15 + i * 18}%`,
                  top: `${20 + (i % 3) * 25}%`,
                }}
                animate={{
                  opacity: [0.1, 0.4, 0.1],
                  rotate: [0, 180, 360],
                  scale: [0.8, 1.2, 0.8],
                }}
                transition={{
                  duration: 4 + i,
                  delay: i * 0.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <Sparkles className="w-4 h-4" />
              </motion.div>
            ))}
            
            {/* Gradient shimmer overlay */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"
              animate={{
                x: ["-100%", "100%"],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "linear",
              }}
            />
          </div>
          
          <div className="text-center p-8 max-w-2xl relative z-10">
            {/* Logo Animation */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="mb-8"
            >
              <div className="relative inline-block">
                {/* Animated glow ring */}
                <motion.div
                  animate={{ 
                    scale: [1, 1.1, 1],
                    opacity: [0.3, 0.6, 0.3]
                  }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute inset-0 w-32 h-32 rounded-2xl bg-accent/20 blur-xl"
                />
                <div className="relative w-32 h-32 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center border border-white/20 shadow-2xl overflow-hidden">
                  <motion.img 
                    src={focusOSLogo} 
                    alt="FocusOS Logo" 
                    className="w-28 h-28 object-cover rounded-xl"
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  />
                </div>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3, type: "spring", stiffness: 300 }}
                  className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-accent flex items-center justify-center shadow-lg"
                >
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
                  >
                    <Award className="w-5 h-5 text-white" />
                  </motion.div>
                </motion.div>
              </div>
            </motion.div>

            {/* Company Name */}
            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-2xl md:text-3xl font-bold text-white mb-2"
            >
              {PDF_BRANDING.companyName}
            </motion.h1>

            {/* App Name */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="mb-6"
            >
              <span className="text-xl text-accent font-semibold">
                {PDF_BRANDING.appName}
              </span>
            </motion.div>

            {/* Trademark Shield */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex items-center justify-center gap-2 mb-6"
            >
              <Shield className="w-5 h-5 text-accent" />
              <span className="text-sm text-primary-foreground/80">Protected Intellectual Property</span>
            </motion.div>

            {/* Trademark List */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8"
            >
              {Object.values(PDF_BRANDING.frameworks).map((framework, index) => (
                <motion.div
                  key={framework}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.4 + index * 0.05 }}
                  className="px-3 py-2 rounded-lg bg-primary-foreground/10 border border-primary-foreground/20 text-xs text-primary-foreground/90"
                >
                  {framework.replace(" Framework", "").replace(" Methodology", "").replace(" Blueprint", "")}
                </motion.div>
              ))}
            </motion.div>

            {/* Legal Notice */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="text-xs text-primary-foreground/60 max-w-md mx-auto leading-relaxed"
            >
              {PDF_BRANDING.trademarkNotice}
            </motion.p>

            {/* Copyright */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="text-xs text-primary-foreground/40 mt-4"
            >
              {PDF_BRANDING.copyrightNotice}
            </motion.p>

            {/* Click to skip hint */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-xs text-primary-foreground/50 mt-6"
            >
              Click anywhere to continue
            </motion.p>

            {/* Loading indicator */}
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ duration: duration / 1000 - 0.3, ease: "linear" }}
              className="h-1 bg-accent/50 rounded-full mt-4 max-w-xs mx-auto"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default TrademarkSplashScreen;

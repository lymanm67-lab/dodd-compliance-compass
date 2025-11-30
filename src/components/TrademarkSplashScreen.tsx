import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import fdcLogo from "@/assets/fdc-logo.png";
import { PDF_BRANDING } from "@/lib/pdfBranding";
import { Shield, Award } from "lucide-react";

interface TrademarkSplashScreenProps {
  onComplete?: () => void;
  duration?: number;
}

export function TrademarkSplashScreen({ onComplete, duration = 3000 }: TrademarkSplashScreenProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [hasShown, setHasShown] = useState(false);

  useEffect(() => {
    // Check if splash has been shown this session
    const shown = sessionStorage.getItem("splashShown");
    if (shown) {
      setIsVisible(false);
      setHasShown(true);
      onComplete?.();
      return;
    }

    const timer = setTimeout(() => {
      setIsVisible(false);
      sessionStorage.setItem("splashShown", "true");
      setHasShown(true);
      onComplete?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onComplete]);

  if (hasShown && !isVisible) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-gradient-to-br from-primary via-primary/95 to-primary/90"
        >
          <div className="text-center p-8 max-w-2xl">
            {/* Logo Animation */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="mb-8"
            >
              <div className="relative inline-block">
                <div className="w-32 h-32 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center border border-white/20 shadow-2xl">
                  <img src={fdcLogo} alt="FDC Logo" className="w-20 h-20 object-contain" />
                </div>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3 }}
                  className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center"
                >
                  <Award className="w-5 h-5 text-white" />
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
              transition={{ delay: 0.3 }}
              className="mb-8"
            >
              <span className="text-xl text-amber-300 font-semibold">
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
              <Shield className="w-5 h-5 text-amber-400" />
              <span className="text-sm text-white/80">Protected Intellectual Property</span>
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
                  transition={{ delay: 0.6 + index * 0.1 }}
                  className="px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-xs text-white/90"
                >
                  {framework.replace(" Framework", "").replace(" Methodology", "").replace(" Blueprint", "")}
                </motion.div>
              ))}
            </motion.div>

            {/* Legal Notice */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="text-xs text-white/60 max-w-md mx-auto leading-relaxed"
            >
              {PDF_BRANDING.trademarkNotice}
            </motion.p>

            {/* Copyright */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              className="text-xs text-white/40 mt-4"
            >
              {PDF_BRANDING.copyrightNotice}
            </motion.p>

            {/* Loading indicator */}
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ duration: duration / 1000 - 0.5, ease: "linear" }}
              className="h-1 bg-amber-400/50 rounded-full mt-8 max-w-xs mx-auto"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default TrademarkSplashScreen;

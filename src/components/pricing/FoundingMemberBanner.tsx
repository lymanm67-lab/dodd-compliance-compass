import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Crown, Clock, Gift, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface FoundingMemberBannerProps {
  isActive: boolean;
  expiresAt?: Date;
}

export function FoundingMemberBanner({ isActive, expiresAt }: FoundingMemberBannerProps) {
  const [timeLeft, setTimeLeft] = useState("");
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    if (!isActive || !expiresAt) return;

    const updateTimer = () => {
      const now = new Date().getTime();
      const end = expiresAt.getTime();
      const diff = end - now;

      if (diff <= 0) {
        setExpired(true);
        setTimeLeft("Expired");
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [isActive, expiresAt]);

  if (!isActive || expired) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-8"
    >
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-500/90 via-orange-500/90 to-red-500/90 p-6 text-white shadow-2xl">
        {/* Shimmer effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse" />
        
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Crown className="h-7 w-7 text-yellow-200" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-xl font-display font-bold">🎉 Founding Member Pricing</h3>
                <Badge className="bg-white/20 text-white border-white/30 text-xs">
                  <Sparkles className="h-3 w-3 mr-1" />
                  EXCLUSIVE
                </Badge>
              </div>
              <p className="text-white/90 text-sm">
                Webinar attendees get <strong>40% off for your entire first year</strong> + permanent Founding Member badge & perks
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-1 bg-black/20 rounded-xl px-6 py-3 backdrop-blur-sm min-w-[180px]">
            <div className="flex items-center gap-1 text-white/80 text-xs font-medium">
              <Clock className="h-3 w-3" />
              OFFER EXPIRES IN
            </div>
            <div className="text-2xl font-mono font-bold tracking-wider text-yellow-200">
              {timeLeft}
            </div>
          </div>
        </div>

        <div className="relative mt-4 flex flex-wrap items-center gap-3 text-xs text-white/80">
          <span className="flex items-center gap-1 bg-white/10 rounded-full px-3 py-1">
            <Gift className="h-3 w-3" /> 40% off consulting
          </span>
          <span className="flex items-center gap-1 bg-white/10 rounded-full px-3 py-1">
            <Gift className="h-3 w-3" /> 40% off Live Mock Audits
          </span>
          <span className="flex items-center gap-1 bg-white/10 rounded-full px-3 py-1">
            <Crown className="h-3 w-3" /> Permanent Founding Member badge
          </span>
          <span className="flex items-center gap-1 bg-white/10 rounded-full px-3 py-1">
            <Sparkles className="h-3 w-3" /> Exclusive event discounts
          </span>
        </div>

        <p className="relative mt-3 text-xs text-white/60">
          Use code <strong className="text-yellow-200">FOUNDING2026</strong> at checkout — auto-applied when using this link
        </p>
      </div>
    </motion.div>
  );
}

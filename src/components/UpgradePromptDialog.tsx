import { useState, createContext, useContext, useCallback, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lock, Sparkles, ArrowRight, CheckCircle2, Crown } from "lucide-react";
import { useSubscription, SUBSCRIPTION_TIERS, SubscriptionTier } from "@/hooks/useSubscription";
import { type FeatureTier, getTierLabel } from "@/config/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface UpgradePromptContextType {
  showUpgradePrompt: (featureName: string, requiredTier: FeatureTier) => void;
  hideUpgradePrompt: () => void;
}

const UpgradePromptContext = createContext<UpgradePromptContextType | undefined>(undefined);

export function useUpgradePrompt() {
  const context = useContext(UpgradePromptContext);
  if (!context) {
    throw new Error("useUpgradePrompt must be used within UpgradePromptProvider");
  }
  return context;
}

interface UpgradePromptProviderProps {
  children: ReactNode;
}

const tierConfig: Record<FeatureTier, { color: string; bgColor: string; features: string[] }> = {
  free: { 
    color: "text-traffic-green", 
    bgColor: "bg-traffic-green/10",
    features: [] 
  },
  growth: { 
    color: "text-green-600", 
    bgColor: "bg-green-500/10",
    features: [
      "Compliance Calendar",
      "AI Idea Evaluator", 
      "Saved Ideas",
      "90-Day Game Plan"
    ] 
  },
  professional: { 
    color: "text-primary", 
    bgColor: "bg-primary/10",
    features: [
      "Unlimited Snapshots",
      "Site Prep Checklist",
      "Certification Tracker",
      "PDF Exports",
      "Live DODD Sync"
    ] 
  },
  agency: { 
    color: "text-purple-600", 
    bgColor: "bg-purple-500/10",
    features: [
      "Document Vault",
      "POC Helper",
      "I WILL™ Tracker",
      "AI Compliance Assistant",
      "Decision Log"
    ] 
  },
};

export function UpgradePromptProvider({ children }: UpgradePromptProviderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [featureName, setFeatureName] = useState("");
  const [requiredTier, setRequiredTier] = useState<FeatureTier>("growth");
  const navigate = useNavigate();
  const { tier } = useSubscription();

  const showUpgradePrompt = useCallback((name: string, tier: FeatureTier) => {
    setFeatureName(name);
    setRequiredTier(tier);
    setIsOpen(true);
  }, []);

  const hideUpgradePrompt = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleUpgrade = () => {
    setIsOpen(false);
    navigate("/pricing");
  };

  const config = tierConfig[requiredTier];
  const tierDetails = SUBSCRIPTION_TIERS[requiredTier as keyof typeof SUBSCRIPTION_TIERS];

  return (
    <UpgradePromptContext.Provider value={{ showUpgradePrompt, hideUpgradePrompt }}>
      {children}
      
      <AnimatePresence>
        {isOpen && (
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="sm:max-w-md overflow-hidden">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <DialogHeader className="text-center pb-2">
                  <div className="mx-auto mb-4">
                    <motion.div 
                      className={cn("p-4 rounded-full", config.bgColor)}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
                    >
                      <Lock className={cn("h-8 w-8", config.color)} />
                    </motion.div>
                  </div>
                  <DialogTitle className="text-xl">
                    Unlock {featureName}
                  </DialogTitle>
                  <DialogDescription className="text-base">
                    This feature requires a <Badge variant="outline" className={cn("mx-1", config.color)}>{getTierLabel(requiredTier)}</Badge> plan or higher
                  </DialogDescription>
                </DialogHeader>

                <div className="py-4">
                  <div className={cn("rounded-lg p-4", config.bgColor)}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        {requiredTier === "agency" && <Crown className={cn("h-4 w-4", config.color)} />}
                        <span className={cn("font-semibold", config.color)}>
                          {getTierLabel(requiredTier)} Plan
                        </span>
                      </div>
                      {tierDetails && (
                        <span className="text-sm text-muted-foreground">
                          ${tierDetails.quarterlyPrice}/quarter
                        </span>
                      )}
                    </div>
                    <ul className="space-y-2">
                      {config.features.slice(0, 4).map((feature) => (
                        <motion.li 
                          key={feature}
                          className="flex items-center gap-2 text-sm"
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.2 }}
                        >
                          <CheckCircle2 className={cn("h-4 w-4 shrink-0", config.color)} />
                          <span className="text-foreground">{feature}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </div>

                  {/* Current tier indicator */}
                  <div className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <span>Your current plan:</span>
                    <Badge variant="outline" className="text-xs">
                      {tier.charAt(0).toUpperCase() + tier.slice(1)}
                    </Badge>
                  </div>
                </div>

                <DialogFooter className="flex-col gap-2 sm:flex-col">
                  <Button 
                    onClick={handleUpgrade} 
                    className="w-full gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-90"
                    size="lg"
                  >
                    <Sparkles className="h-4 w-4" />
                    View Plans & Upgrade
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    onClick={() => setIsOpen(false)}
                    className="w-full text-muted-foreground"
                  >
                    Maybe later
                  </Button>
                </DialogFooter>
              </motion.div>
            </DialogContent>
          </Dialog>
        )}
      </AnimatePresence>
    </UpgradePromptContext.Provider>
  );
}

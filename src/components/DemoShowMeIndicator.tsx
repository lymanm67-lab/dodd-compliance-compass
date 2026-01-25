import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { MousePointer2, X, ChevronRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface DemoShowMeIndicatorProps {
  visible: boolean;
  currentAction: {
    label: string;
    description: string;
    index: number;
    total: number;
  } | null;
  onSkip: () => void;
  onSkipAll: () => void;
}

export function DemoShowMeIndicator({ 
  visible, 
  currentAction, 
  onSkip, 
  onSkipAll 
}: DemoShowMeIndicatorProps) {
  if (!visible || !currentAction) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] max-w-md w-[calc(100%-2rem)]"
      >
        <div className="relative">
          {/* Glowing background effect */}
          <div className="absolute inset-0 bg-primary/20 rounded-2xl blur-xl" />
          
          {/* Main indicator card */}
          <div className="relative bg-background/95 backdrop-blur-md border-2 border-primary/50 rounded-2xl shadow-2xl overflow-hidden">
            {/* Progress bar */}
            <div className="h-1 bg-muted">
              <motion.div 
                className="h-full bg-primary"
                initial={{ width: 0 }}
                animate={{ 
                  width: `${((currentAction.index + 1) / currentAction.total) * 100}%` 
                }}
                transition={{ duration: 0.3 }}
              />
            </div>
            
            <div className="p-4">
              <div className="flex items-start gap-3">
                {/* Icon with pulse effect */}
                <div className="relative flex-shrink-0">
                  <div className="absolute inset-0 bg-primary/30 rounded-full animate-ping" />
                  <div className="relative w-10 h-10 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center">
                    <MousePointer2 className="h-5 w-5 text-primary" />
                  </div>
                </div>
                
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h4 className="font-semibold text-foreground truncate">
                      {currentAction.label}
                    </h4>
                    <span className="text-xs text-muted-foreground flex-shrink-0">
                      {currentAction.index + 1} of {currentAction.total}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {currentAction.description}
                  </p>
                </div>
              </div>
              
              {/* Action buttons */}
              <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-border/50">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onSkipAll}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4 mr-1" />
                  End Demo
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onSkip}
                  className="gap-1"
                >
                  <span>Skip</span>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

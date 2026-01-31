import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface CollapsiblePageSectionProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  headerExtra?: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
  headerClassName?: string;
}

export function CollapsiblePageSection({
  title,
  description,
  icon,
  headerExtra,
  children,
  defaultOpen = false,
  className,
  headerClassName,
}: CollapsiblePageSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <section className={cn("border-b border-border/30", className)}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full py-6 md:py-8 flex items-center justify-between gap-4 text-left transition-colors hover:bg-muted/30 px-4 md:px-8",
          headerClassName
        )}
      >
        <div className="flex items-center gap-4 flex-1 min-w-0">
          {icon && (
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center shrink-0">
              {icon}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg md:text-xl lg:text-2xl font-display font-bold text-foreground">
                {title}
              </h2>
              {headerExtra}
            </div>
            {description && (
              <p className="text-sm md:text-base text-muted-foreground mt-1">
                {description}
              </p>
            )}
          </div>
        </div>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="shrink-0"
        >
          <ChevronDown className="w-5 h-5 md:w-6 md:h-6 text-muted-foreground" />
        </motion.div>
      </button>
      
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="pb-8 md:pb-12">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

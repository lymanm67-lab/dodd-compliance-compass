import { motion } from "framer-motion";
import { Clock, ArrowRight, CheckCircle2, Shield, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaperworkWorkflowProps {
  activePhase: string;
  onPhaseSelect: (phase: string) => void;
}

const PHASES = [
  {
    id: "pre-launch",
    label: "Pre-Launch",
    icon: Clock,
    color: "amber",
    description: "Before your first individual",
    items: ["Provider Agreement", "Insurance", "Background Checks", "Policies & Procedures"]
  },
  {
    id: "day-1-30",
    label: "Day 1-30",
    icon: ArrowRight,
    color: "blue",
    description: "First month operations",
    items: ["Intake Assessments", "ISP Documentation", "Staff Orientation", "Initial Service Plans"]
  },
  {
    id: "ongoing",
    label: "Ongoing",
    icon: CheckCircle2,
    color: "emerald",
    description: "Regular operations",
    items: ["Monthly Documentation", "Quarterly Reviews", "Incident Reports", "Supervision Logs"]
  },
  {
    id: "audit-ready",
    label: "Audit-Ready",
    icon: Shield,
    color: "purple",
    description: "Survey preparation",
    items: ["Organized Files", "Quick Access Docs", "Compliance Checklist", "Staff Records"]
  }
];

const colorMap: Record<string, { bg: string; border: string; text: string; activeBg: string }> = {
  amber: {
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
    text: "text-amber-600",
    activeBg: "bg-amber-500/20"
  },
  blue: {
    bg: "bg-blue-500/10",
    border: "border-blue-500/30",
    text: "text-blue-600",
    activeBg: "bg-blue-500/20"
  },
  emerald: {
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
    text: "text-emerald-600",
    activeBg: "bg-emerald-500/20"
  },
  purple: {
    bg: "bg-purple-500/10",
    border: "border-purple-500/30",
    text: "text-purple-600",
    activeBg: "bg-purple-500/20"
  }
};

export function PaperworkWorkflow({ activePhase, onPhaseSelect }: PaperworkWorkflowProps) {
  return (
    <div className="relative">
      {/* Desktop: Horizontal Flow */}
      <div className="hidden lg:block">
        {/* Connection Line */}
        <div className="absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-amber-500/30 via-blue-500/30 via-emerald-500/30 to-purple-500/30 -translate-y-1/2 z-0 mx-20" />
        
        <div className="relative z-10 grid grid-cols-4 gap-4">
          {PHASES.map((phase, index) => {
            const colors = colorMap[phase.color];
            const isActive = activePhase === phase.id;
            const Icon = phase.icon;
            
            return (
              <motion.div
                key={phase.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => onPhaseSelect(phase.id)}
                className={cn(
                  "relative cursor-pointer rounded-xl border-2 p-4 transition-all hover:shadow-lg",
                  isActive ? `${colors.activeBg} ${colors.border} shadow-md` : `bg-card ${colors.border} hover:${colors.bg}`
                )}
              >
                {/* Phase Number */}
                <div className={cn(
                  "absolute -top-3 -left-3 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold",
                  isActive ? `${colors.activeBg} ${colors.text}` : "bg-muted text-muted-foreground"
                )}>
                  {index + 1}
                </div>
                
                {/* Icon */}
                <div className={cn(
                  "w-12 h-12 rounded-lg flex items-center justify-center mb-3",
                  colors.bg
                )}>
                  <Icon className={cn("h-6 w-6", colors.text)} />
                </div>
                
                {/* Content */}
                <h3 className={cn("font-semibold text-lg mb-1", isActive && colors.text)}>
                  {phase.label}
                </h3>
                <p className="text-xs text-muted-foreground mb-3">{phase.description}</p>
                
                {/* Sample Items */}
                <ul className="space-y-1">
                  {phase.items.slice(0, 3).map((item, i) => (
                    <li key={i} className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <ChevronRight className="h-3 w-3" />
                      {item}
                    </li>
                  ))}
                  {phase.items.length > 3 && (
                    <li className="text-xs text-primary">+{phase.items.length - 3} more</li>
                  )}
                </ul>

                {/* Arrow connector */}
                {index < PHASES.length - 1 && (
                  <div className="absolute -right-6 top-1/2 -translate-y-1/2 hidden lg:block">
                    <ArrowRight className="h-5 w-5 text-muted-foreground/50" />
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Mobile: Vertical Flow */}
      <div className="lg:hidden space-y-3">
        {PHASES.map((phase, index) => {
          const colors = colorMap[phase.color];
          const isActive = activePhase === phase.id;
          const Icon = phase.icon;
          
          return (
            <motion.div
              key={phase.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => onPhaseSelect(phase.id)}
              className={cn(
                "relative cursor-pointer rounded-xl border-2 p-4 transition-all",
                isActive ? `${colors.activeBg} ${colors.border}` : `bg-card ${colors.border}`
              )}
            >
              <div className="flex items-center gap-3">
                <div className={cn(
                  "w-10 h-10 rounded-lg flex items-center justify-center shrink-0",
                  colors.bg
                )}>
                  <Icon className={cn("h-5 w-5", colors.text)} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "text-xs font-medium px-2 py-0.5 rounded-full",
                      colors.bg, colors.text
                    )}>
                      Phase {index + 1}
                    </span>
                    <h3 className="font-semibold truncate">{phase.label}</h3>
                  </div>
                  <p className="text-xs text-muted-foreground">{phase.description}</p>
                </div>
                <ChevronRight className={cn(
                  "h-5 w-5 shrink-0 transition-transform",
                  isActive ? "rotate-90" : "",
                  colors.text
                )} />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

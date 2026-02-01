import { CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

interface Step {
  id: number;
  title: string;
  shortTitle: string;
}

interface IncidentStepperProps {
  steps: Step[];
  activeStep: number;
  completedSteps: number[];
  onStepClick: (stepId: number) => void;
}

export function IncidentStepper({ steps, activeStep, completedSteps, onStepClick }: IncidentStepperProps) {
  return (
    <div className="w-full">
      {/* Desktop Stepper */}
      <div className="hidden sm:flex items-center justify-between">
        {steps.map((step, index) => {
          const isCompleted = completedSteps.includes(step.id);
          const isActive = activeStep === step.id;
          const isClickable = isCompleted || step.id <= Math.max(...completedSteps, 0) + 1;
          
          return (
            <div key={step.id} className="flex items-center flex-1">
              <button
                onClick={() => isClickable && onStepClick(step.id)}
                disabled={!isClickable}
                className={`flex flex-col items-center gap-1.5 transition-all ${
                  isClickable ? "cursor-pointer" : "cursor-not-allowed opacity-50"
                }`}
              >
                <motion.div
                  whileHover={isClickable ? { scale: 1.1 } : {}}
                  whileTap={isClickable ? { scale: 0.95 } : {}}
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                    isCompleted
                      ? "bg-emerald-500 text-white"
                      : isActive
                      ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="h-5 w-5" /> : step.id}
                </motion.div>
                <span className={`text-xs text-center max-w-[80px] leading-tight ${
                  isActive ? "font-semibold text-foreground" : "text-muted-foreground"
                }`}>
                  {step.shortTitle}
                </span>
              </button>
              {index < steps.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 ${
                  completedSteps.includes(step.id) ? "bg-emerald-500" : "bg-muted"
                }`} />
              )}
            </div>
          );
        })}
      </div>

      {/* Mobile Stepper */}
      <div className="sm:hidden">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">
            Step {activeStep} of {steps.length}
          </span>
          <span className="text-sm text-muted-foreground">
            {completedSteps.length} completed
          </span>
        </div>
        <div className="flex gap-1">
          {steps.map((step) => {
            const isCompleted = completedSteps.includes(step.id);
            const isActive = activeStep === step.id;
            
            return (
              <button
                key={step.id}
                onClick={() => onStepClick(step.id)}
                className={`flex-1 h-2 rounded-full transition-all ${
                  isCompleted
                    ? "bg-emerald-500"
                    : isActive
                    ? "bg-primary"
                    : "bg-muted"
                }`}
              />
            );
          })}
        </div>
        <p className="text-center text-sm font-medium mt-2">
          {steps.find(s => s.id === activeStep)?.title}
        </p>
      </div>
    </div>
  );
}

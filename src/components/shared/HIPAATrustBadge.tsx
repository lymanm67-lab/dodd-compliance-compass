import { Lock, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface HIPAATrustBadgeProps {
  variant?: "inline" | "card" | "footer";
  className?: string;
}

/**
 * Persistent HIPAA trust signal. Drop into any page where PHI is entered
 * or where prospects need reassurance (pricing, auth, EHR, POC, incidents).
 */
export function HIPAATrustBadge({ variant = "inline", className }: HIPAATrustBadgeProps) {
  const content = (
    <div
      className={cn(
        "inline-flex items-center gap-2 text-xs font-medium",
        variant === "inline" &&
          "px-3 py-1.5 rounded-full bg-traffic-green/10 text-traffic-green border border-traffic-green/20",
        variant === "card" &&
          "px-4 py-2.5 rounded-lg bg-traffic-green/5 text-traffic-green border border-traffic-green/20 w-full justify-center",
        variant === "footer" && "text-muted-foreground",
        className
      )}
    >
      {variant === "footer" ? (
        <Lock className="h-3 w-3" />
      ) : (
        <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
      )}
      <span>HIPAA-Compliant • 256-bit AES • Audit Logged</span>
    </div>
  );

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Link to="/security-compliance" className={cn("inline-block", className)}>
            {content}
          </Link>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-xs text-xs">
          <p className="font-medium mb-1">Your data is protected</p>
          <p className="text-muted-foreground">
            All PHI is encrypted in transit and at rest. Every access is audit-logged.
            Click to view our full security & HIPAA documentation.
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

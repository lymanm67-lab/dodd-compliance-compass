import { cn } from "@/lib/utils";
import type { TrafficLight as TrafficLightType } from "@/complianceContent";

interface TrafficLightProps {
  status: TrafficLightType;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  animated?: boolean;
}

const statusConfig = {
  green: {
    label: "On Track",
    bgClass: "bg-traffic-green",
    ringClass: "ring-traffic-green/30",
  },
  yellow: {
    label: "Needs Attention",
    bgClass: "bg-traffic-yellow",
    ringClass: "ring-traffic-yellow/30",
  },
  red: {
    label: "At Risk",
    bgClass: "bg-traffic-red",
    ringClass: "ring-traffic-red/30",
  },
};

const sizeConfig = {
  sm: {
    light: "w-3 h-3",
    container: "gap-1",
    text: "text-xs",
  },
  md: {
    light: "w-4 h-4",
    container: "gap-2",
    text: "text-sm",
  },
  lg: {
    light: "w-6 h-6",
    container: "gap-3",
    text: "text-base",
  },
};

export function TrafficLight({
  status,
  size = "md",
  showLabel = false,
  animated = true,
}: TrafficLightProps) {
  const config = statusConfig[status];
  const sizes = sizeConfig[size];

  return (
    <div className={cn("flex items-center", sizes.container)}>
      <div className="relative">
        <div
          className={cn(
            "rounded-full",
            sizes.light,
            config.bgClass,
            animated && "animate-pulse-ring"
          )}
        />
        {animated && (
          <div
            className={cn(
              "absolute inset-0 rounded-full ring-4",
              config.ringClass,
              "animate-ping opacity-25"
            )}
            style={{ animationDuration: "2s" }}
          />
        )}
      </div>
      {showLabel && (
        <span className={cn("font-medium text-foreground", sizes.text)}>
          {config.label}
        </span>
      )}
    </div>
  );
}

export function TrafficLightLarge({
  status,
  animated = true,
}: {
  status: TrafficLightType;
  animated?: boolean;
}) {
  const config = statusConfig[status];

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        <div
          className={cn(
            "w-16 h-16 rounded-full shadow-lg",
            config.bgClass,
            animated && "animate-pulse"
          )}
          style={{ animationDuration: "2s" }}
        />
        {animated && (
          <div
            className={cn(
              "absolute inset-0 rounded-full ring-8",
              config.ringClass
            )}
          />
        )}
      </div>
      <span className="text-lg font-semibold text-foreground">
        {config.label}
      </span>
    </div>
  );
}

import { useState, useEffect } from "react";
import { differenceInDays, differenceInHours, differenceInMinutes, isPast } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Clock, AlertTriangle, XCircle } from "lucide-react";

interface ExpirationCountdownProps {
  expirationDate: string;
  showIcon?: boolean;
  size?: "sm" | "md" | "lg";
}

export function ExpirationCountdown({ 
  expirationDate, 
  showIcon = true,
  size = "md" 
}: ExpirationCountdownProps) {
  const [countdown, setCountdown] = useState(() => calculateCountdown(expirationDate));

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(calculateCountdown(expirationDate));
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [expirationDate]);

  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-2.5 py-1",
    lg: "text-base px-3 py-1.5"
  };

  const iconSizes = {
    sm: "h-3 w-3",
    md: "h-4 w-4",
    lg: "h-5 w-5"
  };

  if (countdown.isExpired) {
    return (
      <Badge 
        variant="outline" 
        className={`${sizeClasses[size]} border-[hsl(var(--traffic-red))] text-[hsl(var(--traffic-red))] bg-[hsl(var(--traffic-red))]/10 font-medium animate-pulse`}
      >
        {showIcon && <XCircle className={`${iconSizes[size]} mr-1`} />}
        Expired
      </Badge>
    );
  }

  const urgencyClass = countdown.days <= 7
    ? "border-[hsl(var(--traffic-red))] text-[hsl(var(--traffic-red))] bg-[hsl(var(--traffic-red))]/10"
    : countdown.days <= 30
    ? "border-orange-500 text-orange-500 bg-orange-500/10"
    : countdown.days <= 60
    ? "border-[hsl(var(--traffic-yellow))] text-[hsl(var(--traffic-yellow))] bg-[hsl(var(--traffic-yellow))]/10"
    : "border-[hsl(var(--traffic-green))] text-[hsl(var(--traffic-green))] bg-[hsl(var(--traffic-green))]/10";

  const Icon = countdown.days <= 7 ? AlertTriangle : Clock;

  return (
    <Badge 
      variant="outline" 
      className={`${sizeClasses[size]} ${urgencyClass} font-medium ${countdown.days <= 7 ? "animate-pulse" : ""}`}
    >
      {showIcon && <Icon className={`${iconSizes[size]} mr-1`} />}
      {countdown.display}
    </Badge>
  );
}

function calculateCountdown(expirationDate: string): {
  days: number;
  hours: number;
  minutes: number;
  display: string;
  isExpired: boolean;
} {
  const expDate = new Date(expirationDate);
  const now = new Date();

  if (isPast(expDate)) {
    return { days: 0, hours: 0, minutes: 0, display: "Expired", isExpired: true };
  }

  const days = differenceInDays(expDate, now);
  const totalHours = differenceInHours(expDate, now);
  const hours = totalHours % 24;
  const minutes = differenceInMinutes(expDate, now) % 60;

  let display: string;
  if (days > 7) {
    display = `${days}d`;
  } else if (days > 0) {
    display = `${days}d ${hours}h`;
  } else if (totalHours > 0) {
    display = `${totalHours}h ${minutes}m`;
  } else {
    display = `${minutes}m`;
  }

  return { days, hours, minutes, display, isExpired: false };
}

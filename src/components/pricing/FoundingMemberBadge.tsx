import { Crown } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface FoundingMemberBadgeProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function FoundingMemberBadge({ className = "", size = "md" }: FoundingMemberBadgeProps) {
  const sizeClasses = {
    sm: "text-[10px] px-2 py-0.5",
    md: "text-xs px-3 py-1",
    lg: "text-sm px-4 py-1.5",
  };

  return (
    <Badge
      className={`bg-gradient-to-r from-amber-500 to-orange-500 text-white border-amber-400/50 shadow-lg shadow-amber-500/20 ${sizeClasses[size]} ${className}`}
    >
      <Crown className={`mr-1 ${size === "sm" ? "h-2.5 w-2.5" : size === "lg" ? "h-4 w-4" : "h-3 w-3"}`} />
      Founding Member
    </Badge>
  );
}

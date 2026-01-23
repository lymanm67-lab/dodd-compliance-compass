import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { Check, X } from "lucide-react";

interface PasswordStrengthMeterProps {
  password: string;
}

interface StrengthCriteria {
  label: string;
  met: boolean;
}

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const { strength, criteria } = useMemo(() => {
    const checks: StrengthCriteria[] = [
      { label: "At least 6 characters", met: password.length >= 6 },
      { label: "Contains uppercase", met: /[A-Z]/.test(password) },
      { label: "Contains lowercase", met: /[a-z]/.test(password) },
      { label: "Contains number", met: /[0-9]/.test(password) },
      { label: "Contains special char", met: /[!@#$%^&*(),.?":{}|<>]/.test(password) },
    ];

    const metCount = checks.filter((c) => c.met).length;
    
    let strengthLevel: "weak" | "fair" | "good" | "strong" = "weak";
    if (metCount >= 5) strengthLevel = "strong";
    else if (metCount >= 4) strengthLevel = "good";
    else if (metCount >= 3) strengthLevel = "fair";

    return { strength: strengthLevel, criteria: checks };
  }, [password]);

  if (!password) return null;

  const strengthConfig = {
    weak: { color: "bg-red-500", text: "Weak", width: "w-1/4" },
    fair: { color: "bg-yellow-500", text: "Fair", width: "w-2/4" },
    good: { color: "bg-blue-500", text: "Good", width: "w-3/4" },
    strong: { color: "bg-green-500", text: "Strong", width: "w-full" },
  };

  const config = strengthConfig[strength];

  return (
    <div className="space-y-2 mt-2">
      {/* Strength bar */}
      <div className="flex items-center gap-2">
        <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-300",
              config.color,
              config.width
            )}
          />
        </div>
        <span className={cn("text-xs font-medium", {
          "text-red-400": strength === "weak",
          "text-yellow-400": strength === "fair",
          "text-blue-400": strength === "good",
          "text-green-400": strength === "strong",
        })}>
          {config.text}
        </span>
      </div>

      {/* Criteria checklist */}
      <div className="grid grid-cols-2 gap-x-2 gap-y-1">
        {criteria.map((item, idx) => (
          <div
            key={idx}
            className={cn(
              "flex items-center gap-1.5 text-[10px] transition-colors",
              item.met ? "text-green-400" : "text-white/40"
            )}
          >
            {item.met ? (
              <Check className="w-3 h-3" />
            ) : (
              <X className="w-3 h-3" />
            )}
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

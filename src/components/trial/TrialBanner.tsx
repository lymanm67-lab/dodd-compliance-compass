import { Link } from "react-router-dom";
import { useTrialAccess } from "@/hooks/useTrialAccess";
import { Sparkles, Users, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

export function TrialBanner() {
  const t = useTrialAccess();
  if (t.loading || !t.isTrialUser) return null;

  const urgent = t.daysRemaining <= 3;
  const warning = t.daysRemaining <= 7;
  const bg = urgent ? "bg-red-600" : warning ? "bg-amber-500" : "bg-teal-700";

  return (
    <div className={`${bg} text-white px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-sm`}>
      <div className="flex items-center gap-3 flex-wrap">
        <Sparkles className="w-4 h-4" />
        <span className="font-semibold">Enterprise Trial</span>
        <span className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          {t.daysRemaining} day{t.daysRemaining === 1 ? "" : "s"} left
        </span>
        <span className="flex items-center gap-1">
          <Users className="w-3.5 h-3.5" />
          {t.memberCount} member{t.memberCount === 1 ? "" : "s"}
        </span>
      </div>
      <div className="flex gap-2">
        {t.isTrialOwner && (
          <Button asChild size="sm" variant="secondary">
            <Link to="/trial/team">Invite team</Link>
          </Button>
        )}
        <Button asChild size="sm" variant="secondary">
          <Link to="/pricing">Upgrade to Enterprise</Link>
        </Button>
      </div>
    </div>
  );
}

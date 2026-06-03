import { Calendar, Clock } from "lucide-react";
import { daysUntil } from "@/hooks/usePausePrepConfig";

export function PauseCountdown({ liftDate }: { liftDate: string }) {
  const days = daysUntil(liftDate);
  const formatted = new Date(liftDate).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 p-6 text-white shadow-lg">
      <div className="flex items-center gap-2 mb-2 text-amber-100">
        <Clock className="h-4 w-4" />
        <span className="text-sm font-medium">Estimated DODD reopening</span>
      </div>
      <div className="text-5xl font-bold mb-1">{days}</div>
      <div className="text-amber-100 mb-3">days to be application-ready</div>
      <div className="flex items-center gap-2 text-sm text-amber-50 pt-3 border-t border-white/20">
        <Calendar className="h-4 w-4" />
        <span>Target date: {formatted}</span>
      </div>
    </div>
  );
}

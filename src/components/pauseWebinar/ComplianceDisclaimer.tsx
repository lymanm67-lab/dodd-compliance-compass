import { DISCLAIMER_TEXT } from "@/config/pauseWebinar";
import { Info } from "lucide-react";

export function ComplianceDisclaimer() {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 flex gap-2">
      <Info className="h-4 w-4 shrink-0 mt-0.5 text-slate-500" />
      <p>
        <span className="font-semibold text-slate-700">Disclaimer: </span>
        {DISCLAIMER_TEXT}
      </p>
    </div>
  );
}

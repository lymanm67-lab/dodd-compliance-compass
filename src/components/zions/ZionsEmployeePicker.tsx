import { Link } from "react-router-dom";
import { User, UserPlus } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import type { AgencyEmployee } from "@/hooks/useAgencyEmployees";

interface Props {
  employee: AgencyEmployee | null;
  allEmployees: AgencyEmployee[];
  onChange: (id: string) => void;
  isDemo: boolean;
}

export function ZionsEmployeePicker({ employee, allEmployees, onChange, isDemo }: Props) {
  if (!employee && allEmployees.length === 0) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 text-sm text-amber-900">
          <User className="h-4 w-4" />
          No caregivers yet — add one to start using the wizard for a real employee.
        </div>
        <Button asChild size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white">
          <Link to="/employee-records?action=add"><UserPlus className="h-4 w-4 mr-1" /> + New Hire</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white/80 backdrop-blur px-4 py-2.5 flex items-center justify-between gap-3 flex-wrap shadow-sm">
      <div className="flex items-center gap-3 min-w-0">
        <div className="rounded-lg bg-indigo-100 text-indigo-700 p-2 flex-shrink-0">
          <User className="h-4 w-4" />
        </div>
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Viewing for</span>
          <Select value={employee?.id ?? ""} onValueChange={onChange}>
            <SelectTrigger className="h-8 min-w-[200px] max-w-[280px] border-slate-300 bg-white text-slate-900 font-medium">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {allEmployees.map(e => (
                <SelectItem key={e.id} value={e.id}>
                  {e.first_name} {e.last_name}
                  {e.position ? ` · ${e.position}` : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {isDemo && <span className="text-[10px] uppercase font-semibold text-amber-600 bg-amber-100 rounded px-1.5 py-0.5">Demo</span>}
        </div>
      </div>
      <Button asChild size="sm" variant="outline" className="gap-1">
        <Link to="/employee-records?action=add"><UserPlus className="h-3.5 w-3.5" /> + New Hire</Link>
      </Button>
    </div>
  );
}

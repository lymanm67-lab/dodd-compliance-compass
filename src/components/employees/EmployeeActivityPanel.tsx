import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { FileText, Clock, CalendarDays, Upload, Activity as ActivityIcon } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface ActivityItem {
  id: string;
  kind: "form" | "pto" | "clock" | "evidence";
  title: string;
  meta?: string;
  at: string;
}

const kindIcon = {
  form: FileText,
  pto: CalendarDays,
  clock: Clock,
  evidence: Upload,
};

const kindLabel = {
  form: "Form",
  pto: "PTO",
  clock: "Time Clock",
  evidence: "Evidence",
};

const kindColor: Record<string, string> = {
  form: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  pto: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  clock: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  evidence: "bg-violet-500/10 text-violet-600 border-violet-500/20",
};

interface Props {
  employeeName: string;
  employeeEmail?: string;
}

export function EmployeeActivityPanel({ employeeName, employeeEmail }: Props) {
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      const collected: ActivityItem[] = [];

      // Forms by submitter name (best link for sample data without a user_id)
      const { data: forms } = await supabase
        .from("form_submissions")
        .select("id, form_title, category, submitted_at")
        .ilike("submitted_by_name", `%${employeeName}%`)
        .order("submitted_at", { ascending: false })
        .limit(10);
      forms?.forEach((f: any) =>
        collected.push({
          id: `f-${f.id}`,
          kind: "form",
          title: f.form_title,
          meta: f.category,
          at: f.submitted_at,
        })
      );

      // PTO / time clock / evidence are keyed by auth user_id. When the
      // employee has a linked auth account we'd fan those in; for now we
      // only surface streams we can attribute reliably.
      if (!cancelled) {
        collected.sort((a, b) => +new Date(b.at) - +new Date(a.at));
        setItems(collected.slice(0, 20));
        setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [employeeName, employeeEmail]);

  if (loading) {
    return <p className="text-sm text-muted-foreground py-6 text-center">Loading activity…</p>;
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-8 space-y-2">
        <ActivityIcon className="h-8 w-8 mx-auto text-muted-foreground/50" />
        <p className="text-sm text-muted-foreground">No recent activity for {employeeName}</p>
        <p className="text-xs text-muted-foreground/70">
          Form submissions, PTO requests, time clock punches, and evidence uploads will show here once recorded.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2 max-h-[360px] overflow-y-auto">
      {items.map((it) => {
        const Icon = kindIcon[it.kind];
        return (
          <div
            key={it.id}
            className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 border border-border"
          >
            <Icon className="h-4 w-4 text-primary mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-sm font-medium text-foreground truncate">{it.title}</p>
                <Badge variant="outline" className={kindColor[it.kind]}>
                  {kindLabel[it.kind]}
                </Badge>
              </div>
              {it.meta && <p className="text-xs text-muted-foreground">{it.meta}</p>}
              <p className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(it.at), { addSuffix: true })}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

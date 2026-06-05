import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Loader2, Users, AlertTriangle, Heart, Briefcase, GraduationCap, Scale, Phone } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { AdminOnly } from "@/components/AdminOnly";
import { supabase } from "@/integrations/supabase/client";
import { ATTENDANCE_REASONS } from "@/config/pauseWebinar";

interface Row {
  attendance_reason: string | null;
  provider_type: string | null;
  current_status: string | null;
  currently_certified: boolean | null;
  wants_readiness_call: boolean | null;
}

function Inner() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("pause_webinar_registrations")
        .select("attendance_reason, provider_type, current_status, currently_certified, wants_readiness_call");
      if (!error && data) setRows(data as Row[]);
      setLoading(false);
    })();
  }, []);

  const total = rows.length;
  const count = (fn: (r: Row) => boolean) => rows.filter(fn).length;

  const eliminationConcern = count((r) => r.attendance_reason === "I am concerned independent providers may be eliminated");
  const familyCaregivers = count((r) => r.attendance_reason === "I am a family caregiver and may be affected");
  const legislationConcern = count((r) => r.attendance_reason === "I want to understand proposed Ohio legislation");
  const currentProviders = count((r) => r.currently_certified === true || r.current_status === "Currently certified");
  const futureProviders = count(
    (r) => r.current_status === "Not certified yet" || r.current_status === "Application was planned" || r.current_status === "Application was submitted before the pause"
  );
  const readinessCallRequests = count((r) => r.wants_readiness_call === true);

  const reasonBreakdown = ATTENDANCE_REASONS.map((reason) => ({
    reason,
    count: count((r) => r.attendance_reason === reason),
  }));

  const metrics = [
    { label: "Concerned about elimination rumors", value: eliminationConcern, icon: AlertTriangle, color: "text-amber-600" },
    { label: "Family caregivers", value: familyCaregivers, icon: Heart, color: "text-rose-600" },
    { label: "Current independent providers", value: currentProviders, icon: Briefcase, color: "text-emerald-600" },
    { label: "Future providers", value: futureProviders, icon: GraduationCap, color: "text-sky-600" },
    { label: "Concerned about proposed legislation", value: legislationConcern, icon: Scale, color: "text-purple-600" },
    { label: "Readiness calls requested", value: readinessCallRequests, icon: Phone, color: "text-teal-600" },
  ];

  return (
    <div className="min-h-screen bg-background p-6">
      <Helmet><title>Webinar Insights — Admin</title></Helmet>
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Users className="h-7 w-7 text-primary" />
          <div>
            <h1 className="text-2xl font-bold">Webinar Insights</h1>
            <p className="text-sm text-muted-foreground">
              DODD Provider Pause Readiness — {total} total registrants
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin" /></div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {metrics.map((m) => (
                <Card key={m.label}>
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3">
                      <div className={`h-10 w-10 rounded-lg bg-muted flex items-center justify-center ${m.color}`}>
                        <m.icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <div className="text-2xl font-bold">{m.value}</div>
                        <div className="text-xs text-muted-foreground leading-tight">{m.label}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card>
              <CardContent className="p-6">
                <h2 className="font-bold mb-4">Reason for attending — full breakdown</h2>
                <div className="space-y-2">
                  {reasonBreakdown.map((r) => (
                    <div key={r.reason} className="flex items-center justify-between border-b py-2 text-sm">
                      <span>{r.reason}</span>
                      <span className="font-bold">{r.count}</span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between py-2 text-sm text-muted-foreground">
                    <span>Not specified</span>
                    <span className="font-bold">{count((r) => !r.attendance_reason)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}

export default function WebinarInsightsPage() {
  return <AdminOnly><Inner /></AdminOnly>;
}

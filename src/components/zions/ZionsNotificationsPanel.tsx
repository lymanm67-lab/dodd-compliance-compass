import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bell, Mail, MonitorSmartphone, Clock, LogOut, ClipboardList, CheckCheck } from "lucide-react";
import { ZionsNotificationSettings } from "./ZionsNotificationSettings";
import {
  getZionsLog,
  getZionsNotifSettings,
  ZIONS_NOTIF_LOG_EVT,
  type ZionsLogEntry,
} from "@/lib/zions/notifications";

const RANGES = {
  daily: 1,
  weekly: 7,
  monthly: 30,
  quarterly: 90,
} as const;

type RangeKey = keyof typeof RANGES;

const iconFor = (k: ZionsLogEntry["kind"]) =>
  k === "clockIn" ? Clock : k === "clockOut" ? LogOut : ClipboardList;

const colorFor = (k: ZionsLogEntry["kind"]) =>
  k === "clockIn"
    ? "bg-emerald-100 text-emerald-700"
    : k === "clockOut"
    ? "bg-amber-100 text-amber-700"
    : "bg-blue-100 text-blue-700";

function filterByRange(log: ZionsLogEntry[], days: number) {
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  return log.filter((e) => new Date(e.ts).getTime() >= cutoff);
}

export function ZionsNotificationsPanel() {
  const [log, setLog] = useState<ZionsLogEntry[]>(() => getZionsLog());
  const [range, setRange] = useState<RangeKey>("daily");
  const settings = getZionsNotifSettings();

  useEffect(() => {
    const refresh = () => setLog(getZionsLog());
    window.addEventListener(ZIONS_NOTIF_LOG_EVT, refresh);
    return () => window.removeEventListener(ZIONS_NOTIF_LOG_EVT, refresh);
  }, []);

  const filtered = filterByRange(log, RANGES[range]);
  const counts = {
    clockIn: filtered.filter((e) => e.kind === "clockIn").length,
    clockOut: filtered.filter((e) => e.kind === "clockOut").length,
    formSubmit: filtered.filter((e) => e.kind === "formSubmit").length,
  };

  return (
    <Card className="border-blue-200 bg-white">
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <Bell className="h-5 w-5 text-blue-600" /> Notifications for Devaner
            </CardTitle>
            <p className="text-sm text-slate-600 mt-1">
              {settings.primaryName || "Devaner Hamler"}
              {settings.designeeName && <> + {settings.designeeName} (designee)</>}
              {" "}is alerted by{" "}
              <span className="inline-flex items-center gap-1"><Mail className="h-3.5 w-3.5" /> email</span>{" "}
              and{" "}
              <span className="inline-flex items-center gap-1"><MonitorSmartphone className="h-3.5 w-3.5" /> in-app</span>{" "}
              whenever staff clock in, clock out, or submit forms.
            </p>
          </div>
          <ZionsNotificationSettings />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs value={range} onValueChange={(v) => setRange(v as RangeKey)}>
          <TabsList className="grid grid-cols-4 w-full">
            <TabsTrigger value="daily">Daily</TabsTrigger>
            <TabsTrigger value="weekly">Weekly</TabsTrigger>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
            <TabsTrigger value="quarterly">Quarterly</TabsTrigger>
          </TabsList>

          <div className="flex flex-wrap gap-2 mt-4">
            <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 border-0">
              <Clock className="h-3 w-3 mr-1" /> {counts.clockIn} clock-ins
            </Badge>
            <Badge variant="secondary" className="bg-amber-100 text-amber-700 border-0">
              <LogOut className="h-3 w-3 mr-1" /> {counts.clockOut} clock-outs
            </Badge>
            <Badge variant="secondary" className="bg-blue-100 text-blue-700 border-0">
              <ClipboardList className="h-3 w-3 mr-1" /> {counts.formSubmit} form submissions
            </Badge>
          </div>

          {(Object.keys(RANGES) as RangeKey[]).map((k) => (
            <TabsContent key={k} value={k} className="mt-4">
              {filtered.length === 0 ? (
                <div className="rounded-lg border border-dashed bg-slate-50 p-6 text-center text-sm text-slate-600">
                  No activity in the last {RANGES[k]} day{RANGES[k] === 1 ? "" : "s"}.
                </div>
              ) : (
                <div className="max-h-80 overflow-y-auto divide-y rounded-lg border">
                  {filtered.map((e) => {
                    const Icon = iconFor(e.kind);
                    return (
                      <div key={e.id} className="flex gap-3 p-3 hover:bg-slate-50">
                        <div className={`rounded-md p-1.5 h-fit ${colorFor(e.kind)}`}>
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium text-slate-900 truncate">{e.title}</div>
                          {e.detail && <div className="text-xs text-slate-600 truncate">{e.detail}</div>}
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] text-slate-500">{new Date(e.ts).toLocaleString()}</span>
                            {e.emailedTo && e.emailedTo.length > 0 && (
                              <span className="text-[10px] text-emerald-600 inline-flex items-center gap-0.5">
                                <CheckCheck className="h-2.5 w-2.5" /> emailed
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}

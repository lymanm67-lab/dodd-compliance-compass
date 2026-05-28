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

const DEMO_LOG: ZionsLogEntry[] = [
  { id: "d1", kind: "clockIn", title: "Aaliyah J. clocked in", detail: "GPS verified · 8455 Westwood, Whitehall", ts: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), read: false, emailedTo: ["devanerhamler@zionscaregivers.com"] },
  { id: "d2", kind: "clockOut", title: "Marcus T. clocked out", detail: "6.25 hr shift · HPC service", ts: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), read: false, emailedTo: ["devanerhamler@zionscaregivers.com"] },
  { id: "d3", kind: "formSubmit", title: "HPC Daily Log submitted", detail: "Client: J. Brown · 14 tasks · signed", ts: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), read: false, emailedTo: ["devanerhamler@zionscaregivers.com"] },
  { id: "d4", kind: "formSubmit", title: "Transportation Log submitted", detail: "22.4 mi · pickup → day program", ts: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(), read: true },
  { id: "d5", kind: "clockIn", title: "Brianna W. clocked in", detail: "GPS verified · Reynoldsburg", ts: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), read: true },
  { id: "d6", kind: "formSubmit", title: "MAR / TAR signed", detail: "Morning med-pass · 4 meds", ts: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), read: true },
  { id: "d7", kind: "clockOut", title: "Diego R. clocked out", detail: "7.5 hr shift · Transportation", ts: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(), read: true },
  { id: "d8", kind: "formSubmit", title: "HPC Daily Log submitted", detail: "Client: M. Coleman · 11 tasks", ts: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(), read: true },
  { id: "d9", kind: "clockIn", title: "Sade O. clocked in", detail: "GPS verified · Bexley", ts: new Date(Date.now() - 70 * 24 * 60 * 60 * 1000).toISOString(), read: true },
];

export function ZionsNotificationsPanel({ demo = false }: { demo?: boolean }) {
  const [log, setLog] = useState<ZionsLogEntry[]>(() => getZionsLog());
  const [range, setRange] = useState<RangeKey>("daily");
  const settings = getZionsNotifSettings();

  useEffect(() => {
    const refresh = () => setLog(getZionsLog());
    window.addEventListener(ZIONS_NOTIF_LOG_EVT, refresh);
    return () => window.removeEventListener(ZIONS_NOTIF_LOG_EVT, refresh);
  }, []);

  const sourceLog = demo ? [...DEMO_LOG, ...log] : log;
  const filtered = filterByRange(sourceLog, RANGES[range]);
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
              <Bell className="h-5 w-5 text-blue-600" /> Admin Notifications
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
            <p className="text-xs text-slate-500 mt-2">
              Live activity feed below updates instantly. Full history lives in the{" "}
              <a href="/activity-log" className="text-blue-600 hover:underline font-medium">Activity Log</a>{" "}
              page, and the in-app bell (top-right) shows new events in real time.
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

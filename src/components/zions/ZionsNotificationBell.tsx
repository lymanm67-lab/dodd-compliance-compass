import { useEffect, useState } from "react";
import { Bell, Clock, ClipboardList, LogOut, CheckCheck, Trash2, Settings as SettingsIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ZionsNotificationSettings } from "@/components/zions/ZionsNotificationSettings";
import {
  getZionsLog,
  unreadZionsCount,
  markAllZionsRead,
  clearZionsLog,
  ZIONS_NOTIF_LOG_EVT,
  type ZionsLogEntry,
} from "@/lib/zions/notifications";

const iconFor = (k: ZionsLogEntry["kind"]) =>
  k === "clockIn" ? Clock : k === "clockOut" ? LogOut : ClipboardList;

const colorFor = (k: ZionsLogEntry["kind"]) =>
  k === "clockIn"
    ? "bg-emerald-100 text-emerald-700"
    : k === "clockOut"
    ? "bg-amber-100 text-amber-700"
    : "bg-blue-100 text-blue-700";

export function ZionsNotificationBell() {
  const [log, setLog] = useState<ZionsLogEntry[]>(() => getZionsLog());
  const [unread, setUnread] = useState<number>(() => unreadZionsCount());
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const refresh = () => {
      setLog(getZionsLog());
      setUnread(unreadZionsCount());
    };
    window.addEventListener(ZIONS_NOTIF_LOG_EVT, refresh);
    return () => window.removeEventListener(ZIONS_NOTIF_LOG_EVT, refresh);
  }, []);

  useEffect(() => {
    if (open && unread > 0) {
      markAllZionsRead();
      setUnread(0);
    }
  }, [open, unread]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="relative gap-1">
          <Bell className="h-4 w-4" />
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between p-3 border-b">
          <div className="text-sm font-semibold">Recent activity</div>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs gap-1"
            onClick={() => {
              clearZionsLog();
              setLog([]);
            }}
            disabled={log.length === 0}
          >
            <Trash2 className="h-3 w-3" /> Clear
          </Button>
        </div>
        <div className="max-h-[360px] overflow-y-auto">
          {log.length === 0 ? (
            <div className="p-6 text-center text-xs text-muted-foreground">
              No activity yet. Clock-ins, clock-outs, and form submissions
              will appear here.
            </div>
          ) : (
            log.map((e) => {
              const Icon = iconFor(e.kind);
              return (
                <div
                  key={e.id}
                  className="flex gap-2 p-3 border-b last:border-b-0 hover:bg-slate-50"
                >
                  <div className={`rounded-md p-1.5 h-fit ${colorFor(e.kind)}`}>
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-slate-900 truncate">
                      {e.title}
                    </div>
                    {e.detail && (
                      <div className="text-xs text-slate-600 truncate">
                        {e.detail}
                      </div>
                    )}
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] text-slate-400">
                        {new Date(e.ts).toLocaleString()}
                      </span>
                      {e.emailedTo && e.emailedTo.length > 0 && (
                        <span className="text-[10px] text-emerald-600 inline-flex items-center gap-0.5">
                          <CheckCheck className="h-2.5 w-2.5" /> emailed
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
        <div className="border-t p-2 flex justify-end">
          <ZionsNotificationSettings />
        </div>
      </PopoverContent>
    </Popover>
  );
}

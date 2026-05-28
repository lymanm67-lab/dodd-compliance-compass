import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Square } from "lucide-react";
import { toast } from "sonner";

// =========================================================
// Demo Time Clock (localStorage-backed, no DB)
// Shared between Employee Portal and Zion's Caregivers pages.
// =========================================================
const LS_KEY = "demo_timeclock_v3";
type DemoShift = { date: string; clockIn: string; clockOut: string | null; breakMin: number };
type DemoState = { activeStart: string | null; activeBreakMin: number; shifts: DemoShift[] };

function loadDemoState(): DemoState {
  try {
    // Clear legacy seeded state from older versions
    localStorage.removeItem("demo_timeclock_v1");
    localStorage.removeItem("demo_timeclock_v2");
    const raw = localStorage.getItem(LS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { activeStart: null, activeBreakMin: 0, shifts: [] };
}

function saveDemoState(s: DemoState) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch {}
}

function fmtElapsed(ms: number) {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export function DemoTimeClock({ onGoTab, demo = false }: { onGoTab?: (t: string) => void; demo?: boolean }) {
  const [state, setState] = useState<DemoState>(() => {
    const loaded = demo ? { activeStart: null, activeBreakMin: 0, shifts: [] } : loadDemoState();
    if (demo) {
      const now = new Date();
      const mkShift = (daysAgo: number, startH: number, hours: number, breakMin = 30): DemoShift => {
        const d = new Date(now); d.setDate(d.getDate() - daysAgo); d.setHours(startH, 0, 0, 0);
        const out = new Date(d.getTime() + hours * 3600 * 1000);
        return { date: d.toISOString().slice(0, 10), clockIn: d.toISOString(), clockOut: out.toISOString(), breakMin };
      };
      return {
        activeStart: null,
        activeBreakMin: 0,
        shifts: [mkShift(1, 9, 8), mkShift(2, 9, 7.5), mkShift(3, 10, 6), mkShift(5, 9, 8)],
      };
    }
    return loaded;
  });
  const [now, setNow] = useState<number>(Date.now());

  useEffect(() => { if (!demo) saveDemoState(state); }, [state, demo]);
  useEffect(() => {
    if (!state.activeStart) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [state.activeStart]);

  const onClock = () => {
    if (state.activeStart) {
      const out = new Date().toISOString();
      const date = state.activeStart.slice(0, 10);
      const newShift: DemoShift = {
        date,
        clockIn: state.activeStart,
        clockOut: out,
        breakMin: state.activeBreakMin,
      };
      setState({ activeStart: null, activeBreakMin: 0, shifts: [newShift, ...state.shifts] });
      toast.success("Clocked out");
      window.dispatchEvent(new CustomEvent("focusos:clockEvent", { detail: { kind: "clockOut", source: "quick" } }));
    } else {
      setState({ ...state, activeStart: new Date().toISOString(), activeBreakMin: 0 });
      toast.success("Clocked in");
      window.dispatchEvent(new CustomEvent("focusos:clockEvent", { detail: { kind: "clockIn", source: "quick" } }));
    }
  };

  const addBreak = (mins: number) => {
    if (!state.activeStart) return;
    setState({ ...state, activeBreakMin: Math.max(0, state.activeBreakMin + mins) });
  };

  const elapsedMs = state.activeStart ? now - new Date(state.activeStart).getTime() : 0;
  const elapsedMin = Math.max(0, Math.floor(elapsedMs / 60000) - state.activeBreakMin);

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayShifts = state.shifts.filter(s => s.date === todayStr);
  const todayWorkedMin = todayShifts.reduce((acc, s) => {
    if (!s.clockOut) return acc;
    const mins = (new Date(s.clockOut).getTime() - new Date(s.clockIn).getTime()) / 60000 - s.breakMin;
    return acc + Math.max(0, mins);
  }, 0) + (state.activeStart ? elapsedMin : 0);
  const todayBreakMin = todayShifts.reduce((a, s) => a + s.breakMin, 0) + state.activeBreakMin;

  const periodStart = new Date(); periodStart.setDate(periodStart.getDate() - 13);
  const periodShifts = state.shifts.filter(s => new Date(s.date) >= periodStart);
  const periodMin = periodShifts.reduce((acc, s) => {
    if (!s.clockOut) return acc;
    const mins = (new Date(s.clockOut).getTime() - new Date(s.clockIn).getTime()) / 60000 - s.breakMin;
    return acc + Math.max(0, mins);
  }, 0);

  const flagShift = (s: DemoShift) => {
    const inH = new Date(s.clockIn).getHours() + new Date(s.clockIn).getMinutes() / 60;
    if (inH > 8.25) return { label: "Late in", color: "bg-amber-100 text-amber-700" };
    if (s.clockOut) {
      const outH = new Date(s.clockOut).getHours() + new Date(s.clockOut).getMinutes() / 60;
      if (outH < 16.75) return { label: "Early out", color: "bg-orange-100 text-orange-700" };
    }
    return null;
  };

  const recent = state.shifts.slice(0, 7);
  const flagCount = recent.filter(flagShift).length;

  return (
    <div className="space-y-4">
      {/* Clock In / Out hero */}
      <Card className="border-sky-200">
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <div className="text-sm text-muted-foreground">Current shift</div>
              <div className="text-3xl font-bold tabular-nums">
                {state.activeStart ? fmtElapsed(elapsedMs) : "—"}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {state.activeStart
                  ? `Started ${new Date(state.activeStart).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · Break ${state.activeBreakMin}m`
                  : "Not clocked in"}
              </div>
            </div>
            <div className="flex gap-2">
              {state.activeStart && (
                <>
                  <Button variant="outline" size="sm" onClick={() => addBreak(15)}>+15m break</Button>
                  <Button variant="outline" size="sm" onClick={() => addBreak(-15)} disabled={state.activeBreakMin <= 0}>-15m</Button>
                </>
              )}
              <Button
                size="lg"
                onClick={onClock}
                className={state.activeStart ? "bg-rose-600 hover:bg-rose-700" : "bg-emerald-600 hover:bg-emerald-700"}
              >
                {state.activeStart ? <><Square className="h-5 w-5 mr-2" /> Clock Out</> : <><Play className="h-5 w-5 mr-2" /> Clock In</>}
              </Button>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Demo only — state persists in this browser. Live shifts sync to payroll for signed-in employees.
          </p>
        </CardContent>
      </Card>

      {/* Today summary + Pay period */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Today</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between"><span className="text-muted-foreground text-sm">Hours worked</span><span className="font-semibold tabular-nums">{(todayWorkedMin / 60).toFixed(2)} h</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground text-sm">Break time</span><span className="tabular-nums">{todayBreakMin} min</span></div>
            <div className="flex justify-between items-center"><span className="text-muted-foreground text-sm">Status</span>
              <Badge variant={state.activeStart ? "default" : "secondary"}>{state.activeStart ? "On the clock" : "Off"}</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Pay period (14-day)</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Hours this period</span><span className="font-semibold tabular-nums">{(periodMin / 60).toFixed(2)} h</span></div>
            <div className="text-xs text-muted-foreground">
              Syncs to next paycheck →{" "}
              <button className="text-sky-600 hover:underline" onClick={() => onGoTab?.("paystubs")}>Pay Stubs</button>
            </div>
            <div className="flex justify-between pt-2 border-t"><span className="text-muted-foreground">PTO hours used (period)</span><span className="tabular-nums">0.0 h</span></div>
            <div className="text-xs text-muted-foreground">
              Manage time off →{" "}
              <button className="text-sky-600 hover:underline" onClick={() => onGoTab?.("pto")}>Time Off</button>
            </div>
            <div className="flex justify-between pt-2 border-t"><span className="text-muted-foreground">Late / early flags (7d)</span>
              <Badge variant={flagCount ? "destructive" : "secondary"}>{flagCount}</Badge>
            </div>
            <div className="text-xs text-muted-foreground">Rolls up to your attendance record.</div>
          </CardContent>
        </Card>
      </div>

      {/* Recent shifts */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Recent shifts (last 7)</CardTitle></CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="text-left px-4 py-2">Date</th>
                  <th className="text-left px-4 py-2">In</th>
                  <th className="text-left px-4 py-2">Out</th>
                  <th className="text-right px-4 py-2">Break</th>
                  <th className="text-right px-4 py-2">Total</th>
                  <th className="text-left px-4 py-2">Flag</th>
                </tr>
              </thead>
              <tbody>
                {recent.length === 0 && (
                  <tr><td colSpan={6} className="text-center text-muted-foreground py-6">No shifts yet — clock in to start.</td></tr>
                )}
                {recent.map((s, i) => {
                  const flag = flagShift(s);
                  const totalMin = s.clockOut
                    ? Math.max(0, (new Date(s.clockOut).getTime() - new Date(s.clockIn).getTime()) / 60000 - s.breakMin)
                    : 0;
                  return (
                    <tr key={i} className="border-t">
                      <td className="px-4 py-2">{new Date(s.date).toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })}</td>
                      <td className="px-4 py-2 tabular-nums">{new Date(s.clockIn).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</td>
                      <td className="px-4 py-2 tabular-nums">{s.clockOut ? new Date(s.clockOut).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—"}</td>
                      <td className="px-4 py-2 text-right tabular-nums">{s.breakMin}m</td>
                      <td className="px-4 py-2 text-right tabular-nums font-medium">{(totalMin / 60).toFixed(2)}h</td>
                      <td className="px-4 py-2">{flag ? <span className={`text-xs px-2 py-0.5 rounded ${flag.color}`}>{flag.label}</span> : <span className="text-xs text-muted-foreground">On time</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

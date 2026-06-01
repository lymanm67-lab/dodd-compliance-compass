import { useEffect, useState } from "react";
import { Clock, MapPin, Info, CalendarCheck2, X, FileDown, ChevronDown, ChevronUp } from "lucide-react";
import { DemoTimeClock } from "@/components/employee-portal/DemoTimeClock";
import { DemoEVVVisit } from "@/components/zions/DemoEVVVisit";
import { EVVClockInOut } from "@/components/evv/EVVClockInOut";
import { AddClientDialog } from "@/components/zions/AddClientDialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { getClients, type PortalClient } from "@/lib/zions/portalRoster";
import { downloadSandataCsv, downloadSandataVisitCsv } from "@/lib/zions/sandataExport";
import {
  getActiveShift,
  clearActiveShift,
  onActiveShiftChange,
  formatShiftLabel,
  type ActiveShift,
} from "@/lib/zions/activeShift";

/**
 * Unified clock with two modes:
 *  - "quick": simple in/out timestamp (non-billable / admin time)
 *  - "evv":   GPS + client + service verification (billable Medicaid visits)
 *
 * In Demo mode, EVV mode is shown as informational (no DB writes).
 * In Live mode, the EVV client list is sourced from a local roster
 * (managed via the "Add client" button), so stale demo names never appear.
 */
export function ZionsUnifiedClock({ live }: { live: boolean }) {
  const [mode, setMode] = useState<"quick" | "evv">("quick");
  const [clients, setClients] = useState<PortalClient[]>(() => getClients());
  const [activeShift, setLocalActiveShift] = useState<ActiveShift | null>(() => getActiveShift());
  const refreshClients = () => setClients(getClients());

  useEffect(() => onActiveShiftChange(() => setLocalActiveShift(getActiveShift())), []);

  // When a scheduled shift is loaded, default to EVV mode (it's billable).
  useEffect(() => {
    if (activeShift) setMode("evv");
  }, [activeShift?.shiftId]);

  return (
    <div className="space-y-4">
      {/* Active scheduled visit banner */}
      {activeShift && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2 min-w-0">
            <div className="rounded-lg bg-emerald-600 text-white p-1.5 mt-0.5 flex-shrink-0">
              <CalendarCheck2 className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-emerald-900 uppercase tracking-wide">
                Active scheduled visit
              </div>
              <div className="text-sm font-medium text-slate-900 truncate">
                {formatShiftLabel(activeShift)}
              </div>
              {activeShift.address && (
                <div className="text-xs text-slate-700 truncate">{activeShift.address}</div>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => clearActiveShift()}
            className="text-xs text-emerald-800 hover:text-emerald-900 inline-flex items-center gap-1 flex-shrink-0"
            aria-label="Clear active shift"
          >
            <X className="h-3.5 w-3.5" /> Clear
          </button>
        </div>
      )}

      {/* Mode toggle */}
      <div className="rounded-xl border bg-white p-1 inline-flex shadow-sm">
        <button
          type="button"
          onClick={() => setMode("quick")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
            mode === "quick"
              ? "bg-sky-600 text-white shadow"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          <Clock className="h-4 w-4" />
          Quick Clock
          <span className={`hidden sm:inline text-[11px] font-normal ${mode === "quick" ? "text-sky-100" : "text-slate-400"}`}>
            · non-billable
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMode("evv")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
            mode === "evv"
              ? "bg-emerald-600 text-white shadow"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          <MapPin className="h-4 w-4" />
          EVV Visit
          <span className={`hidden sm:inline text-[11px] font-normal ${mode === "evv" ? "text-emerald-100" : "text-slate-400"}`}>
            · billable
          </span>
        </button>
      </div>

      {/* Helper line */}
      <div className="flex items-start gap-2 text-xs text-slate-900 bg-white border border-slate-200 rounded-lg p-2.5">
        <Info className="h-3.5 w-3.5 mt-0.5 text-slate-500 flex-shrink-0" />
        {mode === "quick" ? (
          <span>
            <strong>Quick Clock</strong> records a simple timestamp for admin time, training,
            or non-billable work. No client or GPS required.
          </span>
        ) : (
          <span>
            <strong>EVV Visit</strong> captures GPS + client + service type as required by the
            21st Century Cures Act for Medicaid-billable services.
          </span>
        )}
      </div>

      {/* Active mode */}
      {mode === "quick" ? (
        <DemoTimeClock key={live ? "live-clock" : "demo-clock"} demo={!live} />
      ) : live ? (
        <div className="space-y-3">
          {/* HERO: Clock surface (or empty-state stub) */}
          {clients.length === 0 ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-start gap-2 min-w-0">
                <MapPin className="h-5 w-5 text-emerald-700 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-slate-900">
                  <div className="font-semibold text-emerald-900">No clients yet</div>
                  <div className="text-xs text-emerald-800/90">Add your first client to enable EVV Clock In / Clock Out.</div>
                </div>
              </div>
              <AddClientDialog onAdded={refreshClients} />
            </div>
          ) : (
            <EVVClockInOut
              key={`evv-${clients.length}-${activeShift?.shiftId ?? "none"}`}
              clientsOverride={clients}
              presetShift={activeShift ?? undefined}
            />
          )}

          {/* Roster meta row */}
          {clients.length > 0 && (
            <div className="flex items-center justify-between gap-2 flex-wrap text-xs text-slate-900">
              <span>
                {clients.length} client{clients.length === 1 ? "" : "s"} in your roster
              </span>
              <AddClientDialog onAdded={refreshClients} />
            </div>
          )}

          {/* How EVV works — single consolidated accordion */}
          <details className="group rounded-lg border border-violet-200 bg-violet-50 p-3 text-xs text-slate-900">
            <summary className="cursor-pointer font-semibold text-violet-900 flex items-center justify-between gap-1.5 list-none [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5" /> How EVV works
              </span>
              <ChevronDown className="h-4 w-4 transition-transform group-open:hidden" />
              <ChevronUp className="h-4 w-4 transition-transform hidden group-open:block" />
            </summary>
            <div className="mt-2 space-y-3 pl-5">
              <div>
                <div className="font-semibold text-violet-900 mb-0.5">Schedule → Clock → Visit</div>
                <p>
                  <strong>Schedule</strong> is the plan (clients, services, times, addresses).
                  <strong> Clock</strong> is the execution — pick the scheduled visit from the dropdown
                  and client, service, and address auto-fill. <strong>Quick Clock</strong> is for non-billable
                  admin, training, or travel time (no client needed).
                </p>
              </div>
              <div>
                <div className="font-semibold text-violet-900 mb-0.5">GPS / Telephony / FVV verification</div>
                <p>
                  EVV requires one of three verification methods at clock-in and clock-out:
                  <strong> GPS</strong> (preferred — automatic when location is enabled),
                  <strong> Telephony</strong> (call-in code from the client's landline), or
                  <strong> FVV</strong> (Fixed Visit Verification device in the client's home).
                  If you're more than 150m from the client's address, the visit is flagged
                  (not blocked) so QA can review.
                </p>
              </div>
              <div>
                <div className="font-semibold text-violet-900 mb-0.5">Billing handoff to Sandata</div>
                <p>
                  Each completed clock-in/out is stored as an EVV visit and synced to payroll
                  and billing. On your weekly billing cadence, an admin exports the visit
                  roster to Sandata (Ohio DODD's EVV aggregator) so claims can be paid.
                  See <em>Billing exports</em> below.
                </p>
              </div>
            </div>
          </details>

          {/* Admin: Billing exports */}
          <details className="group rounded-lg border border-sky-200 bg-sky-50 p-3 text-xs text-slate-900">
            <summary className="cursor-pointer font-semibold text-sky-900 flex items-center justify-between gap-1.5 list-none [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-1.5">
                <FileDown className="h-3.5 w-3.5" /> Billing exports (admin)
              </span>
              <ChevronDown className="h-4 w-4 transition-transform group-open:hidden" />
              <ChevronUp className="h-4 w-4 transition-transform hidden group-open:block" />
            </summary>
            <div className="mt-2 space-y-3 pl-5">
              <div>
                <div className="font-semibold text-sky-900">Export Clients</div>
                <p className="mt-0.5">
                  Downloads your client roster as a Sandata-formatted CSV (name, Medicaid #,
                  address, payer). Upload it in the Sandata EVV portal under{" "}
                  <em>Clients &gt; Import</em>. Run it whenever you add a new client or update
                  Medicaid info — Sandata won't accept visits for clients it doesn't know about.
                  Clients missing a Medicaid # are skipped.
                </p>
              </div>
              <div>
                <div className="font-semibold text-sky-900">Export Visits</div>
                <p className="mt-0.5">
                  Downloads your last 1,000 completed clock-in/out visits as a Sandata-formatted
                  EVV CSV (client, caregiver, service code, GPS, timestamps). Upload under{" "}
                  <em>Visits &gt; Import</em>. Run weekly <strong>before</strong> claims hit the
                  MCO — any visit not in Sandata gets denied. Visits without a client Medicaid #
                  are skipped.
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={clients.length === 0}
                  onClick={() => {
                    const { count, missing } = downloadSandataCsv(clients);
                    if (count === 0) {
                      toast.error("No clients with a Medicaid # to export");
                      return;
                    }
                    toast.success(
                      `Exported ${count} client${count === 1 ? "" : "s"} to Sandata CSV` +
                        (missing > 0 ? ` (${missing} skipped — missing Medicaid #)` : "")
                    );
                  }}
                  title={
                    clients.length === 0
                      ? "Add a client first, then export to Sandata"
                      : "Download Sandata-formatted client roster CSV"
                  }
                >
                  <FileDown className="h-4 w-4 mr-1" /> Export Clients
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    const { count, skipped, error } = await downloadSandataVisitCsv();
                    if (error) {
                      toast.error(`Visit export failed: ${error}`);
                      return;
                    }
                    if (count === 0) {
                      toast.error("No completed visits to export (need clock-in + client Medicaid #)");
                      return;
                    }
                    toast.success(
                      `Exported ${count} visit${count === 1 ? "" : "s"} to Sandata CSV` +
                        (skipped > 0 ? ` (${skipped} skipped — missing Medicaid #)` : "")
                    );
                  }}
                  title="Download Sandata-formatted EVV visit CSV (last 1,000 completed visits)"
                >
                  <FileDown className="h-4 w-4 mr-1" /> Export Visits
                </Button>
              </div>
            </div>
          </details>
        </div>

      ) : (
        <DemoEVVVisit />
      )}
    </div>
  );
}

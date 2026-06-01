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

      {/* How Schedule + Clock work together */}
      <details className="group rounded-lg border border-violet-200 bg-violet-50 p-3 text-xs text-slate-900">
        <summary className="cursor-pointer font-semibold text-violet-900 flex items-center justify-between gap-1.5 list-none [&::-webkit-details-marker]:hidden">
          <span>How Schedule and Clock work together</span>
          <ChevronDown className="h-4 w-4 transition-transform group-open:hidden" />
          <ChevronUp className="h-4 w-4 transition-transform hidden group-open:block" />
        </summary>
        <ol className="list-decimal list-inside space-y-0.5 mt-2">
          <li><strong>Schedule</strong> is your <em>plan</em> for the day — which clients, services, times, and addresses.</li>
          <li><strong>Clock → EVV Visit</strong> is the <em>execution</em> — pick a scheduled visit from the dropdown and client, service, and address auto-fill. Then verify with GPS, telephony, or FVV.</li>
          <li><strong>Quick Clock</strong> is for non-billable time (admin, training, travel) — no client needed.</li>
        </ol>
      </details>



      {/* Active mode */}
      {mode === "quick" ? (
        <DemoTimeClock key={live ? "live-clock" : "demo-clock"} demo={!live} />
      ) : live ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="text-xs text-slate-900">
              {clients.length === 0
                ? "No clients yet — add your first client to enable EVV clock-in."
                : `${clients.length} client${clients.length === 1 ? "" : "s"} in your roster`}
            </div>
            <div className="flex items-center gap-2">
              <AddClientDialog onAdded={refreshClients} />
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
                    : "Download Sandata-formatted client roster CSV for upload to the EVV portal"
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
                title="Download Sandata-formatted EVV visit CSV (clock-in/out events) for upload to the EVV portal"
              >
                <FileDown className="h-4 w-4 mr-1" /> Export Visits
              </Button>
            </div>

          </div>

          {/* How Export to Sandata works */}
          <details className="group rounded-lg border border-sky-200 bg-sky-50 p-3 text-xs text-slate-900">
            <summary className="cursor-pointer font-semibold text-sky-900 flex items-center justify-between gap-1.5 list-none [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5" /> How "Export to Sandata" works
              </span>
              <ChevronDown className="h-4 w-4 transition-transform group-open:hidden" />
              <ChevronUp className="h-4 w-4 transition-transform hidden group-open:block" />
            </summary>
            <div className="mt-2 space-y-2 pl-5">
              <p>
                Ohio DODD's EVV aggregator is <strong>Sandata</strong>. FocusOS doesn't
                push to Sandata's API directly (that requires Alt-EVV certification).
                Instead, we generate the same CSV files Sandata's portal accepts under
                <em> Clients &gt; Import</em> and <em>Visits &gt; Import</em>.
              </p>
              <ol className="list-decimal list-inside space-y-1">
                <li>
                  <strong>Export Clients</strong> → downloads <code>sandata-client-roster-YYYY-MM-DD.csv</code>
                  with Medicaid ID, DOB, address, UCI, waiver type, and SSA contact for every
                  client in your roster. Clients without a Medicaid # are skipped.
                </li>
                <li>
                  <strong>Export Visits</strong> → downloads <code>sandata-visits-YYYY-MM-DD.csv</code>
                  with each completed EVV clock-in/clock-out (GPS coords, verification method,
                  caregiver, service code, scheduled vs. actual times). Pulls your last 1,000
                  completed visits.
                </li>
                <li>
                  Log in to the <strong>Sandata EVV portal</strong> (credentials came in your
                  DODD Provider Welcome Kit) and upload the CSVs. Sandata validates and shows
                  any rejected rows you need to fix.
                </li>
              </ol>
              <p className="text-slate-700">
                Run client export whenever you add or change a client. Run visit export on
                your billing cadence (typically weekly) so Sandata stays in sync before claims
                hit MCOs.
              </p>
            </div>
          </details>

          {/* How Export Visits works */}
          <details className="group rounded-lg border border-violet-200 bg-violet-50 p-3 text-xs text-slate-900">
            <summary className="cursor-pointer font-semibold text-violet-900 flex items-center justify-between gap-1.5 list-none [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5" /> How "Export Visits" works
              </span>
              <ChevronDown className="h-4 w-4 transition-transform group-open:hidden" />
              <ChevronUp className="h-4 w-4 transition-transform hidden group-open:block" />
            </summary>
            <div className="mt-2 space-y-2 pl-5">
              <p>
                Every time a caregiver taps <strong>Clock In</strong> and <strong>Clock Out</strong>,
                FocusOS records an EVV visit in your database with GPS coordinates,
                timestamps, the client, the service code, and the verification method.
              </p>
              <ol className="list-decimal list-inside space-y-1">
                <li>
                  Click <strong>Export Visits</strong> — we pull your last <strong>1,000
                  completed visits</strong> (status = completed, with a clock-out time).
                </li>
                <li>
                  Each visit is formatted into a Sandata-compliant row:
                  <code>VisitID</code>, <code>MedicaidID</code>, <code>ServiceCode</code>,
                  <code>SchedStart/End</code>, <code>ActualStart/End</code>,
                  <code>GPS lat/long</code>, <code>VerificationMethod</code>
                  (GPS / FVV / phone), and <code>CaregiverID</code>.
                </li>
                <li>
                  A CSV file <code>sandata-visits-YYYY-MM-DD.csv</code> downloads to your
                  device. Visits missing a client Medicaid ID or clock-out time are
                  skipped and reported in the success toast.
                </li>
                <li>
                  Upload that CSV in the <strong>Sandata EVV portal</strong> under
                  <em> Visits &gt; Import</em>. Sandata validates each row and flags
                  any rejections (bad GPS, missing auth, etc.) for you to fix.
                </li>
              </ol>
              <p className="text-slate-700">
                Run this on your billing cadence (usually weekly) so all clock-in/out
                events reach Sandata before MCO claims are submitted — EVV-unverified
                visits get denied.
              </p>
            </div>
          </details>




          {clients.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-emerald-300 bg-emerald-50/60 p-6 text-center">
              <MapPin className="h-8 w-8 text-emerald-600 mx-auto mb-2" />
              <div className="font-semibold text-emerald-900 mb-1">
                Add a client to enable EVV Clock In / Clock Out
              </div>
              <p className="text-sm text-emerald-800/90 mb-3">
                EVV visits require a client + service + GPS (or alternative) verification.
                Tap <strong>Add client</strong> above to get started — then the green
                Clock In button will appear here.
              </p>
              <AddClientDialog onAdded={refreshClients} />
            </div>
          ) : (
            <EVVClockInOut
              key={`evv-${clients.length}-${activeShift?.shiftId ?? "none"}`}
              clientsOverride={clients}
              presetShift={activeShift ?? undefined}
            />
          )}
        </div>
      ) : (
        <DemoEVVVisit />
      )}
    </div>
  );
}

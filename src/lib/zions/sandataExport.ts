// Sandata EVV Aggregator — Client Roster CSV export
// Format follows Sandata's standard Client Import template used by Ohio DODD
// providers (columns based on the Sandata "Client" data element spec). Agencies
// upload this file in the Sandata EVV portal under Clients > Import.
//
// Note: Sandata occasionally adjusts column names per payer. The header set
// below matches the most common Ohio DODD payer template. Agencies should
// confirm against their current Sandata Provider Welcome Kit before upload.

import type { PortalClient } from "./portalRoster";
import { supabase } from "@/integrations/supabase/client";

const HEADERS = [
  "ClientMedicaidID",
  "ClientFirstName",
  "ClientLastName",
  "ClientDateOfBirth",
  "ClientPayerID",
  "ClientPayerType",
  "ClientProgram",
  "ClientAddressLine1",
  "ClientAddressCity",
  "ClientAddressState",
  "ClientAddressZip",
  "ClientCountyCode",
  "ClientUCI",
  "ClientWaiverType",
  "ClientPrimaryDiagnosis",
  "ClientCoordinatorName",
  "ClientCoordinatorPhone",
] as const;

function csvEscape(v: string | number | undefined | null): string {
  if (v === undefined || v === null) return "";
  const s = String(v);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function clientToRow(c: PortalClient): string {
  const cells = [
    c.medicaid_number ?? "",
    c.first_name ?? "",
    c.last_name ?? "",
    c.date_of_birth ?? "", // YYYY-MM-DD — Sandata accepts ISO
    "OHDODD", // Payer ID for Ohio DODD
    "MEDICAID",
    c.waiver_type === "IO"
      ? "IO Waiver"
      : c.waiver_type === "Level One"
        ? "Level One Waiver"
        : c.waiver_type === "SELF"
          ? "SELF Waiver"
          : "State Plan",
    c.address ?? "",
    c.city ?? "",
    c.state ?? "OH",
    c.zip_code ?? "",
    c.county_board ?? "",
    c.dodd_uci ?? "",
    c.waiver_type ?? "",
    c.primary_diagnosis ?? "",
    c.ssa_name ?? "",
    c.ssa_phone ?? "",
  ];
  return cells.map(csvEscape).join(",");
}

export function buildSandataCsv(clients: PortalClient[]): string {
  const lines = [HEADERS.join(","), ...clients.map(clientToRow)];
  return lines.join("\r\n") + "\r\n";
}

export function downloadSandataCsv(clients: PortalClient[]): { count: number; missing: number } {
  const valid = clients.filter((c) => c.medicaid_number && c.first_name && c.last_name);
  const missing = clients.length - valid.length;
  const csv = buildSandataCsv(valid);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `sandata-client-roster-${stamp}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return { count: valid.length, missing };
}

// ============================================================
// Sandata Visit Import CSV
// ============================================================
// Columns follow Sandata's standard "Visit Import" template used by Ohio
// DODD providers. Agencies upload under Visits > Import in the Sandata
// portal. Confirm headers against your current Sandata Provider Welcome
// Kit — payer-specific tweaks happen occasionally.

const VISIT_HEADERS = [
  "ClientMedicaidID",
  "ClientFirstName",
  "ClientLastName",
  "EmployeeID",
  "EmployeeFirstName",
  "EmployeeLastName",
  "ServiceCode",
  "VisitDate",
  "ScheduledStartTime",
  "ScheduledEndTime",
  "ActualClockIn",
  "ActualClockOut",
  "ClockInMethod",
  "ClockOutMethod",
  "ClockInLatitude",
  "ClockInLongitude",
  "ClockOutLatitude",
  "ClockOutLongitude",
  "VisitStatus",
  "VisitNotes",
] as const;

function isoToSandataDate(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${mm}/${dd}/${d.getFullYear()}`;
}

function isoToSandataTime(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

interface VisitRow {
  client?: {
    medicaid_number?: string | null;
    first_name?: string | null;
    last_name?: string | null;
  } | null;
  caregiver?: {
    employee_id?: string | null;
    first_name?: string | null;
    last_name?: string | null;
  } | null;
  service_type: string;
  scheduled_start?: string | null;
  scheduled_end?: string | null;
  actual_clock_in?: string | null;
  actual_clock_out?: string | null;
  clock_in_method?: string | null;
  clock_out_method?: string | null;
  clock_in_latitude?: number | null;
  clock_in_longitude?: number | null;
  clock_out_latitude?: number | null;
  clock_out_longitude?: number | null;
  status?: string | null;
  visit_notes?: string | null;
}

function visitToRow(v: VisitRow): string {
  const visitDate = v.actual_clock_in ?? v.scheduled_start ?? "";
  const cells = [
    v.client?.medicaid_number ?? "",
    v.client?.first_name ?? "",
    v.client?.last_name ?? "",
    v.caregiver?.employee_id ?? "",
    v.caregiver?.first_name ?? "",
    v.caregiver?.last_name ?? "",
    v.service_type ?? "",
    isoToSandataDate(visitDate),
    isoToSandataTime(v.scheduled_start),
    isoToSandataTime(v.scheduled_end),
    isoToSandataTime(v.actual_clock_in),
    isoToSandataTime(v.actual_clock_out),
    v.clock_in_method ?? "",
    v.clock_out_method ?? "",
    v.clock_in_latitude ?? "",
    v.clock_in_longitude ?? "",
    v.clock_out_latitude ?? "",
    v.clock_out_longitude ?? "",
    v.status ?? "",
    v.visit_notes ?? "",
  ];
  return cells.map(csvEscape).join(",");
}

export function buildSandataVisitCsv(visits: VisitRow[]): string {
  const lines = [VISIT_HEADERS.join(","), ...visits.map(visitToRow)];
  return lines.join("\r\n") + "\r\n";
}

export async function downloadSandataVisitCsv(): Promise<{
  count: number;
  skipped: number;
  error?: string;
}> {
  const { data, error } = await supabase
    .from("evv_visits")
    .select(
      `service_type, scheduled_start, scheduled_end, actual_clock_in, actual_clock_out,
       clock_in_method, clock_out_method, clock_in_latitude, clock_in_longitude,
       clock_out_latitude, clock_out_longitude, status, visit_notes,
       client:evv_clients ( medicaid_number, first_name, last_name ),
       caregiver:evv_caregivers ( employee_id, first_name, last_name )`
    )
    .not("actual_clock_in", "is", null)
    .order("actual_clock_in", { ascending: false })
    .limit(1000);

  if (error) return { count: 0, skipped: 0, error: error.message };

  const rows = (data ?? []) as unknown as VisitRow[];
  const valid = rows.filter((v) => v.client?.medicaid_number && v.actual_clock_in);
  const skipped = rows.length - valid.length;

  const csv = buildSandataVisitCsv(valid);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `sandata-visits-${stamp}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return { count: valid.length, skipped };
}

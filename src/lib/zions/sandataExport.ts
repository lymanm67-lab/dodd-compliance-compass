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

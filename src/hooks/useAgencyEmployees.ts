import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface AgencyEmployee {
  id: string;
  owner_user_id?: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  department: string | null;
  position: string | null;
  status: "active" | "inactive" | "onboarding" | "terminated";
  hire_date: string | null;
  location: string | null;
  manager: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  ssn_masked: string | null;
  filing_status: string | null;
  dependents_amount: number | null;
  extra_withholding: number | null;
  created_at?: string;
  updated_at?: string;
}

export const DEMO_AGENCY_EMPLOYEES: AgencyEmployee[] = [
  { id: "demo-jamie", first_name: "Jamie", last_name: "Davis", email: "jamie.davis@example.com", phone: "(614) 555-0142", department: "Direct Care", position: "Direct Support Professional", status: "active", hire_date: "2024-03-15", location: "Columbus HQ", manager: "Sarah Johnson", address: null, city: null, state: null, zip: null, ssn_masked: null, filing_status: null, dependents_amount: null, extra_withholding: null },
  { id: "demo-maria", first_name: "Maria", last_name: "Gonzalez", email: "maria@agency.com", phone: "(614) 555-0101", department: "Direct Care", position: "DSP Lead", status: "active", hire_date: "2024-03-15", location: "Columbus HQ", manager: "Sarah Johnson", address: null, city: null, state: null, zip: null, ssn_masked: null, filing_status: null, dependents_amount: null, extra_withholding: null },
  { id: "demo-james", first_name: "James", last_name: "Williams", email: "james@agency.com", phone: "(614) 555-0102", department: "Direct Care", position: "DSP", status: "active", hire_date: "2024-06-01", location: "Columbus HQ", manager: "Maria Gonzalez", address: null, city: null, state: null, zip: null, ssn_masked: null, filing_status: null, dependents_amount: null, extra_withholding: null },
  { id: "demo-aisha", first_name: "Aisha", last_name: "Patel", email: "aisha@agency.com", phone: "(614) 555-0103", department: "Administration", position: "QA Lead", status: "active", hire_date: "2023-11-20", location: "Cleveland Office", manager: "Sarah Johnson", address: null, city: null, state: null, zip: null, ssn_masked: null, filing_status: null, dependents_amount: null, extra_withholding: null },
  { id: "demo-david", first_name: "David", last_name: "Chen", email: "david@agency.com", phone: "(614) 555-0104", department: "Direct Care", position: "DSP", status: "onboarding", hire_date: "2026-04-01", location: "Columbus HQ", manager: "Maria Gonzalez", address: null, city: null, state: null, zip: null, ssn_masked: null, filing_status: null, dependents_amount: null, extra_withholding: null },
  { id: "demo-lisa", first_name: "Lisa", last_name: "Thompson", email: "lisa@agency.com", phone: "(614) 555-0105", department: "Finance", position: "Billing Specialist", status: "active", hire_date: "2024-01-10", location: "Columbus HQ", manager: "Sarah Johnson", address: null, city: null, state: null, zip: null, ssn_masked: null, filing_status: null, dependents_amount: null, extra_withholding: null },
];

const LEGACY_LS_KEY = "employee_records_v1";
const MIGRATION_FLAG = "agency_employees_migrated_v1";

interface UseAgencyEmployeesOpts {
  live: boolean;
}

export function useAgencyEmployees({ live }: UseAgencyEmployeesOpts) {
  const [employees, setEmployees] = useState<AgencyEmployee[]>(live ? [] : DEMO_AGENCY_EMPLOYEES);
  const [isLoading, setIsLoading] = useState<boolean>(live);
  const [userId, setUserId] = useState<string | null>(null);

  const fetchEmployees = useCallback(async () => {
    if (!live) {
      setEmployees(DEMO_AGENCY_EMPLOYEES);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    setUserId(user?.id ?? null);
    if (!user) {
      setEmployees([]);
      setIsLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from("agency_employees")
      .select("*")
      .order("last_name", { ascending: true });
    if (error) {
      toast.error("Failed to load caregivers");
      setEmployees([]);
    } else {
      setEmployees((data ?? []) as AgencyEmployee[]);
      // One-time localStorage migration
      try {
        if (
          (data?.length ?? 0) === 0 &&
          !localStorage.getItem(MIGRATION_FLAG) &&
          localStorage.getItem(LEGACY_LS_KEY)
        ) {
          const legacy = JSON.parse(localStorage.getItem(LEGACY_LS_KEY) || "[]");
          if (Array.isArray(legacy) && legacy.length > 0) {
            const rows = legacy.map((e: any) => ({
              owner_user_id: user.id,
              first_name: e.firstName || "Unknown",
              last_name: e.lastName || "Unknown",
              email: e.email || null,
              phone: e.phone || null,
              department: e.department || null,
              position: e.position || null,
              status: ["active", "inactive", "onboarding", "terminated"].includes(e.status) ? e.status : "onboarding",
              hire_date: e.hireDate || null,
              location: e.location || null,
              manager: e.manager || null,
            }));
            const { error: insErr } = await supabase.from("agency_employees").insert(rows);
            if (!insErr) {
              toast.success(`Migrated ${rows.length} caregiver${rows.length === 1 ? "" : "s"} to the cloud.`);
              localStorage.setItem(MIGRATION_FLAG, "1");
              localStorage.removeItem(LEGACY_LS_KEY);
              const { data: refreshed } = await supabase
                .from("agency_employees")
                .select("*")
                .order("last_name", { ascending: true });
              setEmployees((refreshed ?? []) as AgencyEmployee[]);
            }
          } else {
            localStorage.setItem(MIGRATION_FLAG, "1");
          }
        }
      } catch {
        // ignore migration errors
      }
    }
    setIsLoading(false);
  }, [live]);

  useEffect(() => { void fetchEmployees(); }, [fetchEmployees]);

  return { employees, isLoading, refetch: fetchEmployees, userId, isDemo: !live };
}

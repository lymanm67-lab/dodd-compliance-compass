import { useEffect, useMemo, useState } from "react";
import { useAgencyEmployees, type AgencyEmployee, DEMO_AGENCY_EMPLOYEES } from "@/hooks/useAgencyEmployees";

const LS_ACTIVE = "zions_active_employee_id";

export function useZionsActiveEmployee({ live }: { live: boolean }) {
  const { employees, isLoading, refetch } = useAgencyEmployees({ live });
  const [activeId, setActiveIdState] = useState<string | null>(() => {
    try { return localStorage.getItem(LS_ACTIVE); } catch { return null; }
  });

  // Pick a sensible default when none is saved or the saved one isn't present
  useEffect(() => {
    if (employees.length === 0) return;
    const exists = activeId && employees.some(e => e.id === activeId);
    if (!exists) {
      const firstActive = employees.find(e => e.status === "active") ?? employees[0];
      setActiveIdState(firstActive.id);
      try { localStorage.setItem(LS_ACTIVE, firstActive.id); } catch { /* ignore */ }
    }
  }, [employees, activeId]);

  const setEmployeeId = (id: string) => {
    setActiveIdState(id);
    try { localStorage.setItem(LS_ACTIVE, id); } catch { /* ignore */ }
  };

  const employee: AgencyEmployee | null = useMemo(() => {
    if (employees.length === 0) {
      return live ? null : DEMO_AGENCY_EMPLOYEES[0];
    }
    return employees.find(e => e.id === activeId) ?? employees[0] ?? null;
  }, [employees, activeId, live]);

  return { employee, allEmployees: employees, setEmployeeId, isLoading, refetch, isDemo: !live };
}

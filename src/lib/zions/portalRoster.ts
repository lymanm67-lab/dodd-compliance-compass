// Local-only roster for the Zion's Caregivers employee portal.
// Persists employees + clients in the browser (no DB writes).

const EMP_KEY = "zions_portal_employees_v1";
const CLI_KEY = "zions_portal_clients_v1";

export type PortalEmployee = {
  id: string;
  name: string;
  role?: string; // DSP, RN, LPN, Manager, etc.
};

export type PortalClient = {
  id: string;
  first_name: string;
  last_name: string;
  address?: string;
  city?: string;
  state?: string;
  zip_code?: string;
};

function read<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}
function write<T>(key: string, list: T[]) {
  try { localStorage.setItem(key, JSON.stringify(list)); } catch {}
}

/* ---------- Employees ---------- */
export const getEmployees = (): PortalEmployee[] => read<PortalEmployee>(EMP_KEY);

export const addEmployee = (name: string, role?: string): PortalEmployee => {
  const e: PortalEmployee = { id: crypto.randomUUID(), name: name.trim(), role: role?.trim() || undefined };
  const list = [...getEmployees(), e];
  write(EMP_KEY, list);
  return e;
};

export const removeEmployee = (id: string) => {
  write(EMP_KEY, getEmployees().filter((e) => e.id !== id));
};

/* ---------- Clients ---------- */
export const getClients = (): PortalClient[] => read<PortalClient>(CLI_KEY);

export const addClient = (c: Omit<PortalClient, "id">): PortalClient => {
  const newC: PortalClient = { id: crypto.randomUUID(), ...c };
  const list = [...getClients(), newC];
  write(CLI_KEY, list);
  return newC;
};

export const removeClient = (id: string) => {
  write(CLI_KEY, getClients().filter((c) => c.id !== id));
};

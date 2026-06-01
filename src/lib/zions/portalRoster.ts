// Zion's portal roster — now a thin adapter over the global Employee Records store.
// Employees are the SAME data the global /employee-records page reads/writes
// (localStorage key: "employee_records_v1"). Adding someone in the Zion's portal
// now shows up in Employee Records with full fields, and vice-versa.
//
// Clients remain local to the Zion's portal (no global clients store yet).

const EMPLOYEES_STORAGE_KEY = "employee_records_v1";
const CLI_KEY = "zions_portal_clients_v1";

/** Lightweight shape consumed by the Zion's portal UI. */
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
  // DODD / Medicaid required identifiers
  medicaid_number?: string; // 12-digit MCD ID
  dodd_uci?: string; // DODD Unique Client Identifier
  date_of_birth?: string; // YYYY-MM-DD
  waiver_type?: "IO" | "Level One" | "SELF" | "None";
  county_board?: string; // Ohio County Board of DD
  ssa_name?: string; // Service & Support Administrator
  ssa_phone?: string;
  primary_diagnosis?: string;
};

/** Full Employee Record shape (mirrors EmployeeRecordsPage). */
type EmployeeRecord = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  status: "active" | "inactive" | "onboarding" | "terminated";
  hireDate: string;
  location: string;
  manager: string;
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

function readEmployees(): EmployeeRecord[] {
  return read<EmployeeRecord>(EMPLOYEES_STORAGE_KEY);
}
function writeEmployees(list: EmployeeRecord[]) {
  write(EMPLOYEES_STORAGE_KEY, list);
}

function toPortal(e: EmployeeRecord): PortalEmployee {
  const name = `${e.firstName ?? ""} ${e.lastName ?? ""}`.trim();
  return { id: e.id, name: name || "(unnamed)", role: e.position || undefined };
}

function splitName(full: string): { firstName: string; lastName: string } {
  const parts = full.trim().split(/\s+/);
  if (parts.length === 0) return { firstName: "", lastName: "" };
  if (parts.length === 1) return { firstName: parts[0], lastName: "" };
  return { firstName: parts[0], lastName: parts.slice(1).join(" ") };
}

/* ---------- Employees (shared with global Employee Records) ---------- */
export const getEmployees = (): PortalEmployee[] => readEmployees().map(toPortal);

export const addEmployee = (name: string, role?: string): PortalEmployee => {
  const { firstName, lastName } = splitName(name);
  const rec: EmployeeRecord = {
    id: `emp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    firstName,
    lastName,
    email: "",
    phone: "",
    department: "Direct Care",
    position: role?.trim() || "DSP",
    status: "active",
    hireDate: new Date().toISOString().slice(0, 10),
    location: "",
    manager: "",
  };
  writeEmployees([...readEmployees(), rec]);
  return toPortal(rec);
};

export const removeEmployee = (id: string) => {
  writeEmployees(readEmployees().filter((e) => e.id !== id));
};

/* ---------- Clients (Zion's portal local-only) ---------- */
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

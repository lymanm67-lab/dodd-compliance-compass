import {
  SitePrepItemState,
  StaffTrainingStatus,
  LogEntry,
  sampleStaff,
  trainingRequirements,
} from "@/complianceModels";
import { addMonths, format } from "date-fns";

const KEYS = {
  SITE_PREP: "fdc_sitePrep",
  TRAINING_STATUS: "fdc_trainingStatus",
  LOGS: "fdc_logs",
} as const;

// Generate seed training data for demo
const generateSeedTrainingStatus = (): StaffTrainingStatus[] => {
  const seed: StaffTrainingStatus[] = [];
  const today = new Date();
  
  sampleStaff.forEach((staff, staffIndex) => {
    trainingRequirements.forEach((training, trainingIndex) => {
      // Only add if training applies to this role
      if (training.appliesToRoles.includes(staff.role) || training.appliesToRoles.includes("DSP")) {
        // Vary the completion dates to create different statuses
        const monthsAgo = ((staffIndex + trainingIndex) % 3) * 6 + 1;
        const completedOn = new Date(today);
        completedOn.setMonth(completedOn.getMonth() - monthsAgo);
        
        seed.push({
          staffId: staff.id,
          trainingId: training.id,
          completedOn: format(completedOn, "yyyy-MM-dd"),
          expiresOn: format(addMonths(completedOn, training.renewalMonths), "yyyy-MM-dd"),
        });
      }
    });
  });
  
  return seed;
};

// Site Prep States
export function getSitePrepStates(): SitePrepItemState[] {
  try {
    const stored = localStorage.getItem(KEYS.SITE_PREP);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function setSitePrepStates(states: SitePrepItemState[]): void {
  try {
    localStorage.setItem(KEYS.SITE_PREP, JSON.stringify(states));
  } catch (error) {
    console.error("Error saving site prep states:", error);
  }
}

// Training Status
export function getTrainingStatuses(): StaffTrainingStatus[] {
  try {
    const stored = localStorage.getItem(KEYS.TRAINING_STATUS);
    if (stored) {
      return JSON.parse(stored);
    }
    // Return seed data if nothing stored
    const seed = generateSeedTrainingStatus();
    setTrainingStatuses(seed);
    return seed;
  } catch {
    return generateSeedTrainingStatus();
  }
}

export function setTrainingStatuses(statuses: StaffTrainingStatus[]): void {
  try {
    localStorage.setItem(KEYS.TRAINING_STATUS, JSON.stringify(statuses));
  } catch (error) {
    console.error("Error saving training statuses:", error);
  }
}

// Log Entries
export function getLogEntries(): LogEntry[] {
  try {
    const stored = localStorage.getItem(KEYS.LOGS);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function setLogEntries(entries: LogEntry[]): void {
  try {
    localStorage.setItem(KEYS.LOGS, JSON.stringify(entries));
  } catch (error) {
    console.error("Error saving log entries:", error);
  }
}

export function addLogEntry(entry: LogEntry): void {
  const entries = getLogEntries();
  setLogEntries([entry, ...entries]);
}

export function deleteLogEntry(id: string): void {
  const entries = getLogEntries();
  setLogEntries(entries.filter(e => e.id !== id));
}

// Migrate old keys to new keys (for existing users)
export function migrateStorageKeys(): void {
  const oldKeys = {
    sitePrepStates: "sitePrepStates",
    trainingStatuses: "trainingStatuses",
    complianceLogs: "complianceLogs",
  };

  // Migrate site prep
  if (!localStorage.getItem(KEYS.SITE_PREP)) {
    const old = localStorage.getItem(oldKeys.sitePrepStates);
    if (old) {
      localStorage.setItem(KEYS.SITE_PREP, old);
    }
  }

  // Migrate training
  if (!localStorage.getItem(KEYS.TRAINING_STATUS)) {
    const old = localStorage.getItem(oldKeys.trainingStatuses);
    if (old) {
      localStorage.setItem(KEYS.TRAINING_STATUS, old);
    }
  }

  // Migrate logs
  if (!localStorage.getItem(KEYS.LOGS)) {
    const old = localStorage.getItem(oldKeys.complianceLogs);
    if (old) {
      localStorage.setItem(KEYS.LOGS, old);
    }
  }
}

// Storage keys for reference
export { KEYS as STORAGE_KEYS };

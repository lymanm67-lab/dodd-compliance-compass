/**
 * Utility functions for managing demo data separately from user data
 * All demo records include an `isDemo: true` flag to allow selective clearing
 */

/**
 * Filters out demo records from an array, preserving user-entered data
 */
export function filterDemoRecords<T extends { isDemo?: boolean }>(records: T[]): T[] {
  return records.filter(record => !record.isDemo);
}

/**
 * Clears demo records from a localStorage key while preserving user data
 * Returns the filtered array of user-only records
 */
export function clearDemoRecordsFromStorage<T extends { isDemo?: boolean }>(
  key: string
): T[] {
  try {
    const stored = localStorage.getItem(key);
    if (!stored) return [];
    
    const records: T[] = JSON.parse(stored);
    const userRecords = filterDemoRecords(records);
    
    if (userRecords.length > 0) {
      localStorage.setItem(key, JSON.stringify(userRecords));
    } else {
      localStorage.removeItem(key);
    }
    
    return userRecords;
  } catch (error) {
    console.error(`Error clearing demo records from ${key}:`, error);
    return [];
  }
}

/**
 * Marks a record as demo data
 */
export function markAsDemo<T>(record: T): T & { isDemo: true } {
  return { ...record, isDemo: true as const };
}

/**
 * Marks multiple records as demo data
 */
export function markAllAsDemo<T>(records: T[]): (T & { isDemo: true })[] {
  return records.map(record => markAsDemo(record));
}

/**
 * List of localStorage keys that contain array data with demo/user mixing
 * These will be filtered rather than completely cleared
 */
export const MIXED_DATA_KEYS = [
  "billing-claims",
  "billing-calendar-events",
  "evv-records",
  "evv-discrepancies",
  "onboarding-new-hires",
  "documentVault",
  "pocTemplates",
  "complianceLogs",
  "consultantActivityLogs",
  "compliance-logs",
] as const;

/**
 * List of localStorage keys that only contain demo data
 * These can be safely removed entirely when clearing demo data
 */
export const DEMO_ONLY_KEYS = [
  "complianceResults",
  "complianceAnswers", 
  "snapshotDate",
  "qualifyingAnswers",
  "fdc-site-prep",
  "fdc-site-visit-date",
  "fdc-training-status",
  "ideaEvaluations",
  "demoIdeaEvaluatorData",
  "demoIdeaFormData",
  "sitePrep-checklist",
  "training-matrix",
  "mindset-journal-entries",
  "staff-onboarding",
  "agencyStartupProgress",
  "demo-settings",
  "demo-scenario",
  "demo_tts_autoplay_done",
  "mits-submissions",
  // Agency Lifecycle Demo Data
  "sustaining-agency-checklist",
  "sustaining-agency-assessment",
  "succession-planning-checklist",
  "agency-lifecycle-progress",
] as const;

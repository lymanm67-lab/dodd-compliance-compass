/**
 * CSV/Excel Bulk Import Validation Pipeline (#13)
 * Validates rows before insertion, providing clear error messages per row.
 */

export interface ValidationRule {
  field: string;
  required?: boolean;
  pattern?: RegExp;
  patternMessage?: string;
  minLength?: number;
  maxLength?: number;
  type?: "email" | "date" | "number" | "phone";
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[\d\-().+\s]{7,20}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function validateRow(
  record: Record<string, string>,
  rules: ValidationRule[],
  rowIndex: number
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const rowLabel = `Row ${rowIndex}`;

  for (const rule of rules) {
    const value = (record[rule.field] || "").trim();

    // Required check
    if (rule.required && !value) {
      errors.push(`${rowLabel}: "${rule.field}" is required`);
      continue;
    }

    if (!value) continue; // Skip optional empty fields

    // Length checks
    if (rule.minLength && value.length < rule.minLength) {
      errors.push(`${rowLabel}: "${rule.field}" must be at least ${rule.minLength} characters`);
    }
    if (rule.maxLength && value.length > rule.maxLength) {
      errors.push(`${rowLabel}: "${rule.field}" must be at most ${rule.maxLength} characters`);
    }

    // Type checks
    if (rule.type === "email" && !EMAIL_REGEX.test(value)) {
      errors.push(`${rowLabel}: "${rule.field}" is not a valid email address`);
    }
    if (rule.type === "date" && !DATE_REGEX.test(value)) {
      errors.push(`${rowLabel}: "${rule.field}" must be in YYYY-MM-DD format`);
    }
    if (rule.type === "number" && isNaN(parseFloat(value))) {
      errors.push(`${rowLabel}: "${rule.field}" must be a number`);
    }
    if (rule.type === "phone" && !PHONE_REGEX.test(value)) {
      warnings.push(`${rowLabel}: "${rule.field}" may not be a valid phone number`);
    }

    // Custom pattern
    if (rule.pattern && !rule.pattern.test(value)) {
      errors.push(`${rowLabel}: "${rule.field}" ${rule.patternMessage || "has invalid format"}`);
    }
  }

  return { valid: errors.length === 0, errors, warnings };
}

/** Validation rules per import type */
export const IMPORT_VALIDATION_RULES: Record<string, ValidationRule[]> = {
  clients: [
    { field: "first_name", required: true, minLength: 1, maxLength: 100 },
    { field: "last_name", required: true, minLength: 1, maxLength: 100 },
    { field: "medicaid_id", maxLength: 20 },
    { field: "date_of_birth", type: "date" },
    { field: "phone", type: "phone" },
    { field: "state", maxLength: 2 },
    { field: "zip_code", pattern: /^\d{5}(-\d{4})?$/, patternMessage: "must be a 5-digit ZIP code" },
  ],
  staff: [
    { field: "first_name", required: true, minLength: 1, maxLength: 100 },
    { field: "last_name", required: true, minLength: 1, maxLength: 100 },
    { field: "email", type: "email" },
    { field: "phone", type: "phone" },
    { field: "hire_date", type: "date" },
    { field: "hourly_rate", type: "number" },
  ],
  certifications: [
    { field: "staff_name", required: true, minLength: 1 },
    { field: "certification_name", required: true, minLength: 1 },
    { field: "issue_date", type: "date" },
    { field: "expiration_date", required: true, type: "date" },
  ],
  consultant_clients: [
    { field: "agency_name", required: true, minLength: 1 },
    { field: "contact_name", required: true, minLength: 1 },
    { field: "contact_email", type: "email" },
    { field: "contact_phone", type: "phone" },
    { field: "compliance_score", type: "number" },
    { field: "revenue", type: "number" },
  ],
};

/** Validate entire CSV data and return summary */
export function validateCSV(
  headers: string[],
  dataRows: string[][],
  importType: string
): { rowResults: ValidationResult[]; totalErrors: number; totalWarnings: number } {
  const rules = IMPORT_VALIDATION_RULES[importType] || [];
  const rowResults: ValidationResult[] = [];
  let totalErrors = 0;
  let totalWarnings = 0;

  for (let i = 0; i < dataRows.length; i++) {
    const row = dataRows[i];
    const record: Record<string, string> = {};
    headers.forEach((h, idx) => {
      record[h] = row[idx] || "";
    });
    const result = validateRow(record, rules, i + 2); // +2 for 1-indexed + header row
    rowResults.push(result);
    totalErrors += result.errors.length;
    totalWarnings += result.warnings.length;
  }

  return { rowResults, totalErrors, totalWarnings };
}
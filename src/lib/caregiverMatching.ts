/**
 * AI Caregiver Matching — pure scoring module.
 *
 * Ranks available caregivers against an open shift using weighted criteria:
 *   - Proximity     30
 *   - Certifications 25 (hard-fail if any required cert is missing)
 *   - Availability  20 (hard-fail if the caregiver is already booked over the window)
 *   - Performance   15
 *   - OT risk       10 (penalty if assignment pushes weekly hours > 40)
 *
 * Pure functions only — no React, no fetches, no side effects.
 */

import { haversineMeters } from "./geo";

export type Certification =
  | "CPR"
  | "First Aid"
  | "MUI"
  | "DSP"
  | "Med Admin"
  | "Driver's License"
  | "BLS";

export type ServiceLine =
  | "HPC"
  | "On-Site/On-Call"
  | "Vocational Habilitation"
  | "Adult Day Support"
  | "NMT"
  | "Home Health";

export interface AvailabilityWindow {
  /** ISO day-of-week 1=Mon … 7=Sun */
  dayOfWeek: number;
  /** "08:00" 24h */
  startTime: string;
  /** "17:00" 24h */
  endTime: string;
}

export interface BookedShift {
  startISO: string;
  endISO: string;
}

export interface Caregiver {
  id: string;
  name: string;
  lat: number;
  lng: number;
  city?: string;
  certifications: Certification[];
  /** 1–5 stars */
  performanceRating: number;
  /** Hours already scheduled this week (Mon–Sun, current week) */
  hoursThisWeek: number;
  availability: AvailabilityWindow[];
  bookedShifts?: BookedShift[];
  gender?: "female" | "male" | "nonbinary" | "no-preference";
  languages?: string[];
  serviceLines?: ServiceLine[];
}

export interface OpenShift {
  clientName: string;
  address: string;
  /** Geocoded; if omitted, proximity score is treated as neutral (15/30) */
  lat?: number;
  lng?: number;
  /** ISO datetime for shift start */
  startISO: string;
  /** ISO datetime for shift end */
  endISO: string;
  requiredCerts: Certification[];
  serviceLine: ServiceLine;
  preferredGender?: "female" | "male" | "nonbinary" | "no-preference";
  preferredLanguage?: string;
  /** Max miles caregiver may travel; default 25 */
  maxMiles?: number;
}

export interface ScoreBreakdown {
  proximity: number;     // 0–30
  certifications: number; // 0–25
  availability: number;   // 0–20
  performance: number;    // 0–15
  overtimeRisk: number;   // 0–10
}

export interface MatchResult {
  caregiver: Caregiver;
  score: number;            // 0–100
  breakdown: ScoreBreakdown;
  flags: string[];          // human-readable wins/issues
  distanceMiles?: number;
  projectedWeeklyHours: number;
  disqualified: boolean;
  disqualifyReason?: string;
}

const METERS_PER_MILE = 1609.34;

function shiftLengthHours(shift: OpenShift): number {
  const ms = new Date(shift.endISO).getTime() - new Date(shift.startISO).getTime();
  return Math.max(0, ms / (1000 * 60 * 60));
}

function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + (m || 0);
}

function isoToDow(iso: string): number {
  // Convert JS Sunday=0 to ISO Monday=1..Sunday=7
  const d = new Date(iso).getDay();
  return d === 0 ? 7 : d;
}

function isoToMinutes(iso: string): number {
  const d = new Date(iso);
  return d.getHours() * 60 + d.getMinutes();
}

function hasAvailability(cg: Caregiver, shift: OpenShift): boolean {
  const dow = isoToDow(shift.startISO);
  const startMin = isoToMinutes(shift.startISO);
  const endMin = isoToMinutes(shift.endISO);
  return cg.availability.some(w => {
    if (w.dayOfWeek !== dow) return false;
    return timeToMinutes(w.startTime) <= startMin && timeToMinutes(w.endTime) >= endMin;
  });
}

function hasBookingConflict(cg: Caregiver, shift: OpenShift): boolean {
  if (!cg.bookedShifts?.length) return false;
  const s = new Date(shift.startISO).getTime();
  const e = new Date(shift.endISO).getTime();
  return cg.bookedShifts.some(b => {
    const bs = new Date(b.startISO).getTime();
    const be = new Date(b.endISO).getTime();
    return bs < e && be > s;
  });
}

export function scoreCaregivers(shift: OpenShift, caregivers: Caregiver[]): MatchResult[] {
  const length = shiftLengthHours(shift);
  const maxMiles = shift.maxMiles ?? 25;

  const results: MatchResult[] = caregivers.map(cg => {
    const flags: string[] = [];
    const breakdown: ScoreBreakdown = {
      proximity: 0,
      certifications: 0,
      availability: 0,
      performance: 0,
      overtimeRisk: 0,
    };

    // ---- Certifications (hard-fail) ----
    const missing = shift.requiredCerts.filter(c => !cg.certifications.includes(c));
    if (missing.length > 0) {
      return {
        caregiver: cg,
        score: 0,
        breakdown,
        flags: [`Missing: ${missing.join(", ")}`],
        projectedWeeklyHours: cg.hoursThisWeek + length,
        disqualified: true,
        disqualifyReason: `Missing required certs: ${missing.join(", ")}`,
      };
    }
    breakdown.certifications = 25;
    flags.push("All required certs ✓");

    // ---- Availability (hard-fail on conflict, soft on window) ----
    if (hasBookingConflict(cg, shift)) {
      return {
        caregiver: cg,
        score: 0,
        breakdown,
        flags: ["Already booked during this window"],
        projectedWeeklyHours: cg.hoursThisWeek + length,
        disqualified: true,
        disqualifyReason: "Booking conflict",
      };
    }
    if (hasAvailability(cg, shift)) {
      breakdown.availability = 20;
      flags.push("Available in window");
    } else {
      breakdown.availability = 8;
      flags.push("Outside stated availability — may need confirmation");
    }

    // ---- Proximity ----
    let distanceMiles: number | undefined;
    if (shift.lat != null && shift.lng != null) {
      const meters = haversineMeters(
        { lat: cg.lat, lng: cg.lng },
        { lat: shift.lat, lng: shift.lng },
      );
      distanceMiles = meters / METERS_PER_MILE;
      if (distanceMiles <= 3) {
        breakdown.proximity = 30;
        flags.push(`${distanceMiles.toFixed(1)} mi — very close`);
      } else if (distanceMiles <= maxMiles) {
        // Linear decay from 30 → 5 across 3..maxMiles
        const ratio = (distanceMiles - 3) / (maxMiles - 3);
        breakdown.proximity = Math.round(30 - ratio * 25);
        flags.push(`${distanceMiles.toFixed(1)} mi away`);
      } else {
        breakdown.proximity = 0;
        flags.push(`${distanceMiles.toFixed(1)} mi — beyond ${maxMiles} mi radius`);
      }
    } else {
      breakdown.proximity = 15; // neutral if no geocode
      flags.push("No address geocode — neutral proximity");
    }

    // ---- Performance ----
    const perf = Math.max(0, Math.min(5, cg.performanceRating));
    breakdown.performance = Math.round((perf / 5) * 15);
    if (perf >= 4.5) flags.push("Top performer");

    // ---- OT risk ----
    const projected = cg.hoursThisWeek + length;
    if (projected <= 32) {
      breakdown.overtimeRisk = 10;
    } else if (projected <= 40) {
      breakdown.overtimeRisk = 7;
    } else if (projected <= 45) {
      breakdown.overtimeRisk = 3;
      flags.push(`Pushes to ${projected.toFixed(0)} hrs — OT risk`);
    } else {
      breakdown.overtimeRisk = 0;
      flags.push(`Pushes to ${projected.toFixed(0)} hrs — heavy OT`);
    }

    // ---- Soft preference bonuses (small, fold into existing buckets) ----
    if (shift.preferredGender && shift.preferredGender !== "no-preference" && cg.gender === shift.preferredGender) {
      flags.push("Gender preference match");
    }
    if (shift.preferredLanguage && cg.languages?.includes(shift.preferredLanguage)) {
      flags.push(`Speaks ${shift.preferredLanguage}`);
    }
    if (cg.serviceLines && !cg.serviceLines.includes(shift.serviceLine)) {
      // small penalty via flags only — keep weights clean
      flags.push(`Has not served ${shift.serviceLine} before`);
    }

    const score =
      breakdown.proximity +
      breakdown.certifications +
      breakdown.availability +
      breakdown.performance +
      breakdown.overtimeRisk;

    return {
      caregiver: cg,
      score,
      breakdown,
      flags,
      distanceMiles,
      projectedWeeklyHours: projected,
      disqualified: false,
    };
  });

  return results.sort((a, b) => {
    if (a.disqualified !== b.disqualified) return a.disqualified ? 1 : -1;
    return b.score - a.score;
  });
}

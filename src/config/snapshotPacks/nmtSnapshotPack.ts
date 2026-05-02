import type { SnapshotPack } from "./types";

/**
 * Non-Medical Transportation (NMT) Compliance Snapshot
 * Maps to OAC 5123-9-18 (transportation) and DODD provider standards.
 */
export const NMT_SNAPSHOT_PACK: SnapshotPack = {
  id: "nmt-v1",
  serviceLine: "NMT",
  label: "Non-Medical Transportation (NMT) Snapshot",
  description:
    "13-question readiness check covering vehicle safety, driver qualifications, documentation, and billing for NMT services.",
  questions: [
    // ── COMPLIANCE ───────────────────────────────────────────────
    {
      id: "nmt_dodd_certified",
      text: "Is your agency currently DODD-certified to provide Non-Medical Transportation?",
      helpText: "Active certification visible on the DODD provider lookup.",
      citation: "OAC 5123-2-08",
      domainWeights: { compliance: 1.0 },
    },
    {
      id: "nmt_auto_insurance",
      text: "Do all transportation vehicles carry minimum $1M commercial auto liability insurance?",
      helpText: "DODD requires minimum coverage for paid passenger transport.",
      citation: "OAC 5123-9-18(D)",
      domainWeights: { compliance: 0.5, safety: 0.5 },
    },
    {
      id: "nmt_pucov_compliance",
      text: "Are you compliant with PUCO/ODOT regulations for the vehicle classes you operate?",
      helpText: "Required if transporting for hire across jurisdictions.",
      domainWeights: { compliance: 0.7, safety: 0.3 },
    },

    // ── SAFETY ───────────────────────────────────────────────────
    {
      id: "nmt_vehicle_inspections",
      text: "Are documented daily/weekly vehicle inspections completed and logged?",
      helpText: "Pre-trip checks: tires, lights, brakes, fluids, accessibility equipment.",
      domainWeights: { safety: 0.6, documentation: 0.4 },
    },
    {
      id: "nmt_wheelchair_securement",
      text: "If transporting individuals using wheelchairs, do you have certified WC-19 compliant securement systems and trained staff?",
      helpText: "Applies only if you serve wheelchair users.",
      domainWeights: { safety: 0.7, staff_readiness: 0.3 },
    },
    {
      id: "nmt_emergency_kit",
      text: "Does every vehicle carry a current first aid kit, fire extinguisher, and emergency contact info?",
      domainWeights: { safety: 1.0 },
    },
    {
      id: "nmt_seatbelt_policy",
      text: "Is there a written policy enforcing seatbelt/child restraint use for all passengers?",
      domainWeights: { safety: 0.6, documentation: 0.4 },
    },

    // ── STAFF READINESS ──────────────────────────────────────────
    {
      id: "nmt_driver_mvr",
      text: "Do all drivers have current MVR (Motor Vehicle Record) checks within the last 12 months?",
      citation: "OAC 5123-9-18(C)(2)",
      domainWeights: { staff_readiness: 0.7, compliance: 0.3 },
    },
    {
      id: "nmt_driver_bci",
      text: "Have all drivers passed BCI/FBI background checks before transporting individuals?",
      citation: "ORC 5123.081",
      domainWeights: { staff_readiness: 0.6, compliance: 0.4 },
    },
    {
      id: "nmt_driver_training",
      text: "Have drivers completed required training: defensive driving, passenger assistance, and abuse/neglect prevention?",
      domainWeights: { staff_readiness: 0.8, safety: 0.2 },
    },

    // ── DOCUMENTATION ────────────────────────────────────────────
    {
      id: "nmt_trip_logs",
      text: "Are individual trip logs maintained with date, mileage, pickup/dropoff times, and individual signature?",
      helpText: "Required for billing audit defense.",
      domainWeights: { documentation: 0.7, billing: 0.3 },
    },

    // ── BILLING ──────────────────────────────────────────────────
    {
      id: "nmt_billing_code_t2003",
      text: "Are NMT services billed using the correct HCPCS code (T2003) with units matching trip logs?",
      helpText: "Mismatches between logs and claims trigger DODD recoupment.",
      domainWeights: { billing: 0.7, documentation: 0.3 },
    },
    {
      id: "nmt_prior_auth",
      text: "Are NMT services pre-authorized on each individual's ISP / waiver budget before billing?",
      domainWeights: { billing: 0.6, compliance: 0.4 },
    },
  ],
};

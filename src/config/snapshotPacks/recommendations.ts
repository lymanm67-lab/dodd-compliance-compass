/**
 * Plain-language recommendations per domain × status.
 * Each recommendation links to the most relevant advisor service
 * and the matching pillar in the SCALE Effect Blueprint.
 *
 * SCALE = Systems · Compliance · Accountability · Leadership · Execution
 */

import type { SnapshotDomain } from "./types";

export type Status = "green" | "amber" | "red";

export interface DomainRecommendation {
  /** One-sentence plain-language headline */
  headline: string;
  /** 2-3 concrete next steps */
  actions: string[];
  /** Advisor service to book */
  advisor: { label: string; href: string };
  /** SCALE Effect Blueprint pillar */
  scale: { pillar: "Systems" | "Compliance" | "Accountability" | "Leadership" | "Execution"; href: string };
}

const SCALE_HREF = "/scale-effect-blueprint";
const ADVISOR_HREF = "/consulting";
const CONSULT_BOOK = "/consultation";

export const DOMAIN_RECOMMENDATIONS: Record<SnapshotDomain, Record<Status, DomainRecommendation>> = {
  compliance: {
    green: {
      headline: "You're audit-ready on the basics — protect that lead.",
      actions: [
        "Schedule a quarterly self-audit using the Mock Audit tool.",
        "Subscribe to DODD regulatory monitoring so changes don't surprise you.",
      ],
      advisor: { label: "Quarterly Compliance Review", href: ADVISOR_HREF },
      scale: { pillar: "Compliance", href: `${SCALE_HREF}#compliance` },
    },
    amber: {
      headline: "A few rules are slipping — fix them before your next site visit.",
      actions: [
        "Run a full Mock Audit to surface every gap.",
        "Assign a Compliance Lead and a 30-day cleanup plan.",
        "Pull DODD certifications and re-verify expiration dates.",
      ],
      advisor: { label: "Book a Compliance Tune-Up", href: CONSULT_BOOK },
      scale: { pillar: "Compliance", href: `${SCALE_HREF}#compliance` },
    },
    red: {
      headline: "You have material compliance gaps — get help this week.",
      actions: [
        "Book a 1:1 advisor session today; do not wait for a citation.",
        "Pause new admissions in affected service lines until controls are restored.",
        "Open the Site Visit Prep checklist and start at the top.",
      ],
      advisor: { label: "Emergency Compliance Triage", href: CONSULT_BOOK },
      scale: { pillar: "Compliance", href: `${SCALE_HREF}#compliance` },
    },
  },
  safety: {
    green: {
      headline: "Safety controls look solid — keep the muscle memory.",
      actions: [
        "Run one tabletop drill per quarter (vehicle, evacuation, or MUI).",
        "Refresh first-aid and CPR rosters before any expirations.",
      ],
      advisor: { label: "Safety Program Audit", href: ADVISOR_HREF },
      scale: { pillar: "Systems", href: `${SCALE_HREF}#systems` },
    },
    amber: {
      headline: "Safety is uneven — tighten the protocols staff actually use.",
      actions: [
        "Re-train DSPs on incident reporting and MUI thresholds.",
        "Walk every vehicle/site against your safety checklist this month.",
      ],
      advisor: { label: "Risk & Safety Coaching", href: CONSULT_BOOK },
      scale: { pillar: "Systems", href: `${SCALE_HREF}#systems` },
    },
    red: {
      headline: "Safety risk is unacceptable — act before someone gets hurt.",
      actions: [
        "Stand down the affected service today; brief all staff.",
        "Engage an advisor to rebuild your safety SOPs from scratch.",
        "File any overdue MUIs immediately; document remediation.",
      ],
      advisor: { label: "Urgent Safety Intervention", href: CONSULT_BOOK },
      scale: { pillar: "Systems", href: `${SCALE_HREF}#systems` },
    },
  },
  documentation: {
    green: {
      headline: "Your records would survive an audit — keep the rhythm.",
      actions: [
        "Spot-check 5 random charts each month for completeness.",
        "Confirm retention windows match DODD/HIPAA in the Data Retention Policy.",
      ],
      advisor: { label: "Documentation QA Review", href: ADVISOR_HREF },
      scale: { pillar: "Execution", href: `${SCALE_HREF}#execution` },
    },
    amber: {
      headline: "Charts are inconsistent — fix the templates, not the people.",
      actions: [
        "Standardize ISP, trip log, and progress note templates.",
        "Set a same-day documentation rule and enforce it for two weeks.",
      ],
      advisor: { label: "Documentation Cleanup Sprint", href: CONSULT_BOOK },
      scale: { pillar: "Execution", href: `${SCALE_HREF}#execution` },
    },
    red: {
      headline: "Missing records will cost you money and your license.",
      actions: [
        "Stop billing on undocumented services until charts are reconstructed.",
        "Bring in an advisor for a full documentation rescue.",
        "Move to digital forms with required fields to prevent recurrence.",
      ],
      advisor: { label: "Documentation Rescue Engagement", href: CONSULT_BOOK },
      scale: { pillar: "Execution", href: `${SCALE_HREF}#execution` },
    },
  },
  staff_readiness: {
    green: {
      headline: "Your team is credentialed and ready — invest in retention.",
      actions: [
        "Publish a 12-month training calendar.",
        "Track turnover in DSP Analytics and celebrate tenure milestones.",
      ],
      advisor: { label: "Workforce Strategy Session", href: ADVISOR_HREF },
      scale: { pillar: "Leadership", href: `${SCALE_HREF}#leadership` },
    },
    amber: {
      headline: "Training and credentials are drifting — close the loop.",
      actions: [
        "Pull a credential expiration report and assign owners this week.",
        "Schedule make-up trainings for any staff out of compliance.",
      ],
      advisor: { label: "Training & HR Coaching", href: CONSULT_BOOK },
      scale: { pillar: "Leadership", href: `${SCALE_HREF}#leadership` },
    },
    red: {
      headline: "Staff are working out of compliance — that's a billing risk.",
      actions: [
        "Pull anyone with expired BCI/MVR/training off direct service today.",
        "Engage an advisor for an HR & onboarding overhaul.",
        "Stand up a weekly credentialing huddle until the backlog clears.",
      ],
      advisor: { label: "HR Compliance Intervention", href: CONSULT_BOOK },
      scale: { pillar: "Leadership", href: `${SCALE_HREF}#leadership` },
    },
  },
  billing: {
    green: {
      headline: "Revenue cycle is clean — start optimizing margin.",
      actions: [
        "Review denial trends monthly; aim for <2% denial rate.",
        "Forecast cash flow in Financial Reports each quarter.",
      ],
      advisor: { label: "Revenue Optimization Review", href: ADVISOR_HREF },
      scale: { pillar: "Accountability", href: `${SCALE_HREF}#accountability` },
    },
    amber: {
      headline: "Money is leaking — find the denials before the year closes.",
      actions: [
        "Run the Denial Prevention report and sort by dollar impact.",
        "Reconcile EVV exceptions weekly, not monthly.",
      ],
      advisor: { label: "Billing Cleanup Coaching", href: CONSULT_BOOK },
      scale: { pillar: "Accountability", href: `${SCALE_HREF}#accountability` },
    },
    red: {
      headline: "Billing errors are putting your agency at risk.",
      actions: [
        "Pause batch submission until claims pass a pre-bill scrub.",
        "Engage an advisor for a full revenue cycle audit.",
        "Reconcile every claim against EVV and service authorization.",
      ],
      advisor: { label: "Revenue Cycle Rescue", href: CONSULT_BOOK },
      scale: { pillar: "Accountability", href: `${SCALE_HREF}#accountability` },
    },
  },
};

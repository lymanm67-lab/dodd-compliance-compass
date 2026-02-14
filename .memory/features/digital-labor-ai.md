# Memory: features/digital-labor-ai
Updated: 2026-02-14

## Overview
The 'Digital Labor AI' module introduces an AI-powered Audit Readiness Specialist that continuously monitors compliance data across all Compass modules and identifies gaps before official reviews.

## Architecture

### Database Tables
- `digital_labor_digests` — Weekly/on-demand risk digests with ready scores, risk areas, missing evidence
- `digital_labor_tasks` — AI-generated compliance tasks with severity, confidence, draft fixes, escalation
- `digital_labor_audit_log` — Full audit trail of all AI actions (scan, check_record, task_created)

### Edge Function: `audit-readiness`
- Actions: `scan` (full compliance scan), `check_record` (single record completeness), `generate_digest`
- Pulls from: staff_certifications, certification_types, compliance_events, documents, billing_claims, ehr_individuals, ehr_assessments, ehr_care_plans, ehr_progress_notes
- Demo fallbacks: When a module has no live data, uses realistic demo snapshots so scans still produce useful output
- Uses Lovable AI Gateway (google/gemini-3-flash-preview) for analysis
- PHI minimization: redacts SSN, Medicaid/Medicare IDs before AI processing
- Rate limited via shared rate-limiter utility
- Returns `dataSourceInfo` with lists of live vs demo modules
- Rate limited via shared rate-limiter utility

### UI: `/digital-labor` route
- Page: `src/pages/DigitalLaborPage.tsx`
- Components in `src/components/digital-labor/`:
  - `DigitalLaborOverview` — Ready Score, per-module scores, stats, risk areas, recommendations
  - `DigitalLaborTaskList` — Filterable task list with draft fix copy/edit/apply actions
  - `DigitalLaborMissingEvidence` — Missing evidence grouped by source with suggested actions
  - `DigitalLaborAuditLog` — Full audit trail display
  - `DigitalLaborApprovals` — Act with Approval mode: approve/reject AI-suggested actions
  - `DigitalLaborRoadmap` — 90-day rollout roadmap with milestone tracking
  - `DigitalLaborPricing` — Productized offer with setup, ongoing, guarantee, and CTA
- Navigation: Under "Operations" in sidebar, labeled "Digital Labor AI" with Bot icon
- Tabs: Overview, Tasks, Approvals, Evidence, Audit Log, Roadmap, Offer

### Hooks
- `useAuditReadiness` — Scan execution and record checking
- `useDigitalLaborTasks` — Task CRUD with status updates
- `useDigitalLaborDigests` — Digest fetching

## AI Workflow: Trigger → Intake → Verify → Decide → Draft → Assign → Confirm → Log → Escalate
- Confidence-based escalation: items below threshold flagged for human review
- Draft fixes provided for each identified gap
- OAC 5123 rule references cited in findings

## Security
- All tables use RLS scoped to `auth.uid() = user_id`
- PHI fields stripped before AI processing
- Full audit logging with confidence levels and source references
- Rate limiting on AI operations

## Phases
- Phase 1 (Complete): Dashboard, scan engine, task creation, audit trail
- Phase 2 (Complete): Draft Fixes engine, Missing Evidence grouping, per-module Ready Scores, enhanced AI prompt
- Phase 3 (Complete): Act with Approval mode, 90-day roadmap, QA test suite (4 tests passing), pricing/offer page
- Future: Weekly cadence automation, evidence packet export, multi-agency support

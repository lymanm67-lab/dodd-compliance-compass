# Memory: features/digital-labor-ai
Updated: 2026-02-14

## Overview
The 'Digital Labor AI' module introduces an AI-powered Audit Readiness Specialist that continuously monitors compliance data across all Compass modules and identifies gaps before official reviews.

## Architecture

### Database Tables
- `digital_labor_digests` — Weekly/on-demand risk digests with ready scores, risk areas, missing evidence
- `digital_labor_tasks` — AI-generated compliance tasks with severity, confidence, draft fixes, escalation
- `digital_labor_audit_log` — Full audit trail of all AI actions (scan, check_record, task_created)
- `golden_library_items` — Tiered knowledge base (T1: Gold Standards, T2: Compass Workflows, T3: Agency Context, T4: Rule References) with versioning, approval status, citations
- `evidence_requirements` — Structured evidence requirements by rule area, linked to Golden Library items
- `digital_labor_runs` — Trackable worker run history with trigger type, duration, results
- `digital_labor_metrics` — Weekly metrics snapshots for trend tracking (ready score, closure rate, hours saved)

### Edge Function: `audit-readiness`
- Actions: `scan` (full compliance scan), `check_record` (single record completeness), `generate_digest`
- Pulls from: staff_certifications, certification_types, compliance_events, documents, billing_claims, ehr_individuals, ehr_assessments, ehr_care_plans, ehr_progress_notes
- Demo fallbacks: When a module has no live data, uses realistic demo snapshots so scans still produce useful output
- Uses Lovable AI Gateway (google/gemini-3-flash-preview) for analysis
- PHI minimization: redacts SSN, Medicaid/Medicare IDs before AI processing
- Rate limited via shared rate-limiter utility
- Returns `dataSourceInfo` with lists of live vs demo modules

### UI: `/digital-labor` route
- Page: `src/pages/DigitalLaborPage.tsx`
- Components in `src/components/digital-labor/`:
  - `DigitalLaborOverview` — Ready Score, per-module scores, stats, risk areas, recommendations, live/demo indicators
  - `DigitalLaborTaskList` — Filterable task list with draft fix copy/edit/apply actions
  - `DigitalLaborMissingEvidence` — Missing evidence grouped by source with suggested actions
  - `DigitalLaborAuditLog` — Full audit trail display
  - `DigitalLaborApprovals` — Act with Approval mode: approve/reject AI-suggested actions
  - `DigitalLaborGoldenLibrary` — Admin UI for managing 4-tier knowledge base with versioning, approve/retire
  - `DigitalLaborEvidenceRequirements` — Define required evidence by rule area, link to Golden Library templates
  - `DigitalLaborEvaluation` — Scoreboard metrics, CSV export (Risk Digest + Missing Evidence), run history, weekly trends
  - `DigitalLaborRoadmap` — 90-day rollout roadmap with milestone tracking
  - `DigitalLaborPricing` — Productized offer with live agency metrics, setup, guarantee, and CTA
- Navigation: Under "Operations" in sidebar, labeled "Digital Labor AI" with Bot icon
- Tabs: Overview, Tasks, Approvals, Evidence, Library, Requirements, Metrics, Audit Log, Roadmap, Offer

### Hooks
- `useAuditReadiness` — Scan execution and record checking
- `useDigitalLaborTasks` — Task CRUD with status updates
- `useDigitalLaborDigests` — Digest fetching
- `useGoldenLibrary` — Golden Library CRUD with approve/retire
- `useEvidenceRequirements` — Evidence requirements CRUD
- `useWorkerRuns` — Run history and weekly metrics

## AI Workflow: Trigger → Intake → Verify → Decide → Draft → Assign → Confirm → Log → Escalate
- Confidence-based escalation: items below threshold flagged for human review
- Draft fixes provided for each identified gap
- OAC 5123 rule references cited in findings
- Golden Library items provide citation sources for AI outputs

## Security
- All tables use RLS scoped to `auth.uid() = user_id`
- PHI fields stripped before AI processing
- Full audit logging with confidence levels and source references
- Rate limiting on AI operations

## Phases
- Phase 1 (Complete): Dashboard, scan engine, task creation, audit trail
- Phase 2 (Complete): Draft Fixes engine, Missing Evidence grouping, per-module Ready Scores, enhanced AI prompt
- Phase 3 (Complete): Act with Approval mode, 90-day roadmap, QA test suite, pricing/offer page, Golden Library, Evidence Requirements, Evaluation Dashboard, CSV exports, Worker Run tracking
- Phase 4 (Complete): Document ingestion pipeline — `ingest-document` edge function accepts file uploads (txt/md/csv/pdf/json/xml), extracts text, uses AI (gemini-2.5-flash-lite) to auto-title/summarize/tag, stores in Golden Library as draft items with file backup in storage. UI: "Ingest Document" button in Golden Library tab.
- Future: Multi-agency support, advanced PDF parsing library, doc/docx text extraction

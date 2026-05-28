# Live/Demo Toggle Rollout Plan

## Audit results
- **65 pages** currently show a demo badge.
- **~50** static (always-on demo badge, no toggle).
- **~12** already conditionally render based on `isDemoMode` from `src/contexts/DemoContext.tsx`.
- **~3** use a pill-style `DemoDataIndicator`.
- A global `useDemo()` context already exists with `isDemoMode` + `enableDemoMode`.

## The reusable piece (Step 1 — build once)

Create `src/components/LiveDemoToggle.tsx`:
- Pill-style segmented toggle: `[ Live | Demo ]`, matching the Employee Records style.
- Props: `storageKey: string`, `value`, `onChange`.
- Internally uses `localStorage` keyed by `storageKey` so each page remembers its own mode (per-page persistence, like Employee Records).
- Default = Demo (to preserve current UX — no surprises).

Also create a tiny hook `useLiveMode(storageKey)` returning `{ liveMode, setLiveMode }`.

## The per-page change (Step 2 — applied to each page)

For every page with a demo badge:
1. Replace the static `<DemoDataBadge />` with `{!liveMode && <DemoDataBadge />}`.
2. Add `<LiveDemoToggle />` to the page header (next to existing action buttons).
3. Swap the data array: `const data = liveMode ? [] : DEMO_DATA;` (Live shows empty state with a "no records yet" message; Demo shows existing sample data).

Pages with add/edit forms (Employee Records pattern) additionally persist new entries to localStorage in Live mode. That's only ~5–8 pages; the rest are read-only dashboards where Live = empty state.

## Recommended rollout (this is the important decision)

Doing all 65 pages in one shot would be expensive and most of them are read-only dashboards where "Live" just means a blank table — low value for many. I recommend **batching by priority** so you only spend credits where it matters:

**Batch A — High value (pages with real input/data flow) — ~8 pages**
- Employee Records (done)
- Employee Portal
- PTO Management
- Payroll Processing
- Incident Reporting
- MUI Reporting
- Org Chart
- HR Hub / HR Lifecycle

**Batch B — Operations dashboards — ~15 pages**
- EVV, Billing, Scheduling, Route Optimization, OASIS Clinical, MCO Credentialing, OTS Tracking, Outreach Pipeline, Marketplace, Referral Management, Report Builder, Document E-Signatures, Caregiver Matcher, Group Coaching, ODH Licensure.

**Batch C — Analytics / "view-only" pages — ~25 pages**
- Executive Dashboard, Progress Analytics, Achievements, Compliance Calendar, Command Dashboard, Certification Tracker, Snapshot, Site Prep, Document Vault, Affiliate Dashboard, etc.

**Batch D — Already-gated pages (just add the toggle, no logic change) — ~12 pages**
- Waiver Comparison, Training Matrix, Staff Onboarding, Sustaining Agency, Succession Planning, Card Swap, Game Plan, Idea Evaluator, etc.

## What I need from you

1. Confirm rollout order — recommend **Batch A first** (highest value, ~8 pages, one message).
2. Confirm the "Live mode = empty state with prompt to add data" behavior for read-only pages, or skip Batches B/C entirely if you'd rather keep them as demo-only.
3. Default mode: **Demo** (recommended, no UX change for existing users) or **Live**?

## Technical notes
- Reuses existing `useDemo` context indirectly — but per-page `localStorage` overrides keep each page independent (matches your "per-page like Employee Records" choice).
- No DB / migration changes.
- One new file (`LiveDemoToggle.tsx`); rest are surgical edits to page headers.
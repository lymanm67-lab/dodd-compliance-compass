# Zion's Caregivers Employee Portal

## Thoughts on your idea

Yes — Zion's deserves its own portal. The Employee Portal already has the right pattern (`ESSWizardChrome` + 7 guided steps + demo mode). Today Zion's page only exposes 4 raw tabs and a short clock walkthrough, so caregivers miss the guided flow. Cleanest path: a new `/zions/portal` route that **reuses the existing wizard chrome** but swaps in Zion's branding and Zion's forms (HPC, Transport, MAR) where appropriate.

## What gets built

**1. New route: `/zions/portal` → `ZionsEmployeePortalPage.tsx`**

Same 7-step `ESSWizardChrome` wizard as `EmployeePortalPage`, Zion's-branded header (blue, agency name, provider #), demo-mode always on (no auth needed — it's a public showcase).

Step map (reuses existing pieces, no rebuilds):

```text
1. Profile        → DemoProfileTab (existing)
2. Clock In/Out   → ZionsClockInWalkthrough (existing) + DemoTimeClock fallback
3. Schedule       → DemoScheduleTab (existing)
4. Log Visit      → Tabbed: HPC | Transport | MAR  (Zion's forms)
5. Incident       → DemoIncidentTab (existing)
6. Forms          → ZIONS_AGENCY forms list (existing component)
7. Pay            → DemoPayTab (existing)
```

The clock-in step gets the same scene-image "Try it live" treatment Zion's page already uses, so it visually matches the screenshot you shared.

**2. Update existing `/zions-caregivers` page**

Add a prominent "Open Employee Portal" CTA card at the top linking to `/zions/portal`. Keep the existing 4-tab quick-access layout below for power users — no behavior change there.

**3. Navigation**

Add "Zion's Employee Portal" as a sub-item under the existing "Zion's Caregivers (Demo)" nav entry. No new top-level entry.

## What does NOT change

- `EmployeePortalPage` itself — untouched.
- `ESSWizardChrome`, demo tabs, `ZionsClockInWalkthrough`, HPC/Transport/MAR forms — reused as-is.
- No DB, no auth, no edge functions, no new dependencies.

## Files touched

- **New:** `src/pages/ZionsEmployeePortalPage.tsx` (~250 lines, mostly composition)
- **Edit:** `src/App.tsx` — add lazy route `/zions/portal`
- **Edit:** `src/pages/ZionsCaregiversPage.tsx` — add CTA card linking to the portal
- **Edit:** `src/config/navigation.ts` — add sub-nav entry

## Scope classification

**Medium** — 1 new page, 3 small edits, no logic risk, all composition of existing components. No new images needed (reuses the 4 scene images already generated).

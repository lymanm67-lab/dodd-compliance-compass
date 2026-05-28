# Zion's → FocusOS Globalization Audit

## What I found

There **is** a Zion's-branded suite (your earlier "tenant-specific data only" answer wasn't quite right):

```text
src/pages/ZionsCaregiversPage.tsx          (139 LOC)
src/pages/ZionsEmployeePortalPage.tsx      (269 LOC)
src/components/zions/  → 17 files, ~3,700 LOC
src/lib/zions/         → agencyProfile, portalRoster, useIsZionsAgency
src/assets/zions/      → branded scene images
```

Gated by `useIsZionsAgency` + `requiresZions: true` in sidebar nav, so other tenants never see it. But several pieces inside are **universally valuable HCBS workflows** every provider needs.

Note: the Employee Records unification we just shipped already covers the roster portion (`portalRoster` now writes to the global `employee_records_v1` store).

## Per-component verdict

| Component | Today | Recommendation |
|---|---|---|
| `ZionsHPCLogForm` (305 LOC) | Zion's-only | **Generalize.** Every HPC provider needs daily logs. |
| `ZionsTransportLogForm` (134 LOC) | Zion's-only | **Generalize.** NMT + group-home transport. |
| `ZionsMARForm` (282 LOC) | Zion's-only | **Generalize.** Med pass is universal. |
| `ZionsIncidentForm` (350 LOC) | Zion's-only | **Merge** with existing generic `src/components/incident/*`. Keep the better fields from each. |
| `ZionsSignOffsForm` (401 LOC) | Zion's-only | **Generalize.** Policy acknowledgments are universal. |
| `ZionsPayDocumentsForm` (527 LOC) | Zion's-only | **Generalize.** Pairs with the W-4 work in Employee Records. |
| `ZionsProfileForm` (143 LOC) | Zion's-only | **Generalize.** |
| `ZionsScheduleForm` (260 LOC) | Zion's-only | **Generalize.** Fits Staff Scheduling. |
| `ZionsUnifiedClock` + `ZionsClockInWalkthrough` | Zion's-only | **Generalize** — wraps existing `EVVClockInOut` with better UX. |
| `FormsLibraryDrawer`, `DynamicFormRenderer`, `ScanFormButton`, `ConvertToTemplateDialog` | Zion's-only | **Generalize.** This is the engine, not the brand. Highest leverage. |
| `ScheduledVisitPicker`, `AddEmployeeDialog`, `AddClientDialog` | Zion's-only | **Generalize.** |
| `ZIONS_AGENCY` constant, scene images, "Zion's Caregivers" titles | Zion's-only | **Keep tenant-scoped.** Legitimate branding wrapper. |
| `ZionsCaregiversPage`, `ZionsEmployeePortalPage` | Routes at `/agency/zions-caregivers/*` | **Keep,** but slim down to ~60 lines that consume generalized components + agency profile. |

**Net:** ~3,400 LOC of useful workflow is locked behind a tenant flag today. Branding/scenes (~300 LOC) stays tenant-scoped.

## Plan (5 phases, independently shippable)

### Phase 1 — Foundation (~6 files)
1. Create `src/lib/tenant/agencyProfile.ts` — generic shape (`name`, `ownerName`, `providerNumber`, `county`, `address`, `logoUrl`, `themeAccent`). Defaults to signed-in user's org; Zion's profile becomes one seed row.
2. Create `src/hooks/useAgencyProfile.ts`. Keep `useIsZionsAgency` as a thin alias for backwards compat.
3. Move forms engine to `src/components/forms-engine/`: `FormsLibraryDrawer`, `DynamicFormRenderer`, `ScanFormButton`, `ConvertToTemplateDialog`, `ScheduledVisitPicker`. Drop `Zions` prefix. No logic changes.

### Phase 2 — Generalize core workflow forms (~3 files per form, batchable)
For each of HPC, Transport, MAR/TAR, Sign-offs, Pay Docs, Profile, Schedule:
- Move `src/components/zions/ZionsXForm.tsx` → `src/components/field-forms/XForm.tsx`.
- Replace `ZIONS_AGENCY` reads with `useAgencyProfile()`.
- Replace hardcoded `bg-blue-600` / slate colors with `<Card variant phase>` + semantic tokens (per Visual Primitives core rule).
- Wire into the global `/employee-portal` and into `EmployeeRecordsPage` Documents tab where relevant.

### Phase 3 — Consolidate Incident Reporting (~4 files)
Compare `ZionsIncidentForm` (350 LOC) vs `src/components/incident/IncidentStepper.tsx`. Keep the richer of the two, port missing fields, retire the other.

### Phase 4 — Promote the portal shell (~4 files)
- Lift `ESSWizardChrome` 7-step structure from `ZionsEmployeePortalPage` into `EmployeePortalPage` as the default (better UX than current).
- Rewrite `ZionsEmployeePortalPage` as `<EmployeePortalPage agencyProfile={ZIONS_AGENCY} sceneImages={...} />` (~60 lines).
- Same treatment for `ZionsCaregiversPage`.

### Phase 5 — Sidebar cleanup (1 file)
Drop `requiresZions: true` from items that no longer need it; keep it only on the truly branded landing pages.

## Out of scope

- Backend tenancy / data partitioning — already exists.
- Zion's seed data, demo content, agency profile values, scene images — stay.
- Visual redesign of any form — pure mechanical generalization.

## Estimate

| Phase | Files | Risk |
|---|---|---|
| 1 — Foundation | ~6 | Low |
| 2 — Forms (×7) | ~21 (batchable 2–3 per PR) | Low, mechanical |
| 3 — Incident merge | ~4 | Medium (reconcile two impls) |
| 4 — Portal shell lift | ~4 | Medium (touches global portal) |
| 5 — Nav cleanup | 1 | Low |
| **Total** | **~36 files** | Medium overall |

Each phase is independently revertible. Highest-leverage start: **Phase 1 alone** — it unblocks every other phase and is low-risk.

## Recommendation

Per your credit-discipline rules, this is a **Large** scope. I suggest:
- **Approve Phase 1 only** now (~6 files, ~30 min of work). It generalizes the agency profile + forms engine without touching any form internals or routes. Zion's pages keep working unchanged.
- After Phase 1 is verified, decide on Phase 2 batch-by-batch.

Reply **"Phase 1"** to proceed, **"All phases"** to go end-to-end, or name a subset.
## Clock In/Out page — full redesign

Reorganize `src/components/zions/ZionsUnifiedClock.tsx` (and one block in `src/pages/ZionsEmployeePortalPage.tsx`) so the page serves the caregiver's daily flow first, with billing/admin tools moved out of the way.

### 1. New caregiver-first layout (in `ZionsUnifiedClock.tsx`)

Reorder the EVV-mode block to:

```
1. Active scheduled visit banner (unchanged)
2. Mode toggle: Quick Clock | EVV Visit (unchanged)
3. Helper line (unchanged)
4. Clock surface — <EVVClockInOut /> (hero)
   - If roster is empty: inline "Pick a client to clock in" stub with Add Client button (small, not the big dashed card)
5. Roster meta row: "X clients in roster" + small [Add client] secondary button
6. One collapsed accordion: "How EVV works" (consolidated)
7. Admin tools accordion: "Billing exports (admin)" — contains Export Clients + Export Visits buttons + their explanation, all in one place
```

### 2. Consolidate the four explainers into one

Today there are four overlapping "How..." panels:
- "How to use EVV" (lives on portal page)
- "How Schedule and Clock work together"
- "How 'Export to Sandata' works"
- "How 'Export Visits' works"

Replace with **one** collapsed-by-default accordion titled **"How EVV works"** with three short subsections:
- **Schedule → Clock → Visit** (the daily flow)
- **GPS / Telephony / FVV verification** (the three methods)
- **Billing handoff to Sandata** (one-paragraph summary — full export details live in the admin accordion)

Delete:
- "How to use EVV" block in `ZionsEmployeePortalPage.tsx` (lines ~217–236)
- "How Schedule and Clock work together" block in `ZionsUnifiedClock.tsx` (~lines 123–136)
- "How 'Export to Sandata' works" block (~lines 203–243)
- "How 'Export Visits' works" block (~lines 245–289)

### 3. Move exports out of the caregiver toolbar

Remove `Export Clients` and `Export Visits` buttons from the roster meta row (lines ~150–199). Put them inside a new collapsed **"Billing exports (admin)"** accordion at the bottom of EVV mode, alongside a short explanation paragraph (compressed from the two current explainer blocks). Caregivers won't see them unless they expand it.

### 4. Drop the redundant empty-state card

The big dashed `Add a client to enable EVV Clock In / Clock Out` card (lines ~294–306) duplicates what the toolbar already says. Replace with a small inline empty-state inside the `<EVVClockInOut />` slot:

```
[ 📍  No clients yet. Add your first client to start EVV clock-in. ]  [+ Add client]
```

Single line, one button, no duplication.

### 5. Fix the empty walkthrough `<details>` on the portal page

`src/pages/ZionsEmployeePortalPage.tsx` line ~237 has `<details>` with a `<summary>` but no body. Remove the empty `<details>` element entirely (its content is now covered by the consolidated "How EVV works" accordion).

### Scope guardrails

- **Files touched:** `src/components/zions/ZionsUnifiedClock.tsx`, `src/pages/ZionsEmployeePortalPage.tsx` only.
- **No changes** to: `EVVClockInOut`, `AddClientDialog`, `sandataExport.ts`, Quick Clock mode, mode toggle, active-shift banner, scheduling, or any data/RLS logic.
- **No new files**, no new components, no new dependencies.
- All export functionality preserved — just relocated under the admin accordion.
- Colors stay within existing palette (violet/sky/emerald per project Visual Presentation rules).

### Out of scope (not doing)

- Role-gating exports behind RBAC (`owner`/`qa_lead`) — flagged as a follow-up if you want it later.
- Mobile-specific layout tweaks beyond what the current responsive classes already do.
- Copy rewrites beyond consolidation.

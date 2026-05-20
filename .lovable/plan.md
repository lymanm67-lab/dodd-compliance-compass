# Employee Self Service — Sequential Wizard Refactor

Restructure `EmployeePortalPage.tsx` (1,197 lines) into a clean step-by-step flow that mirrors a real shift: clock in → see your day → log work → handle exceptions → paperwork → pay → profile.

## New flow (7 steps)

1. **Clock In/Out** — Time Clock (start of shift gate)
2. **Today's Schedule** — Assignments, clients, locations for today
3. **Log Visit** — EVV / HPC / NMT entry (locked until clocked in)
4. **Incident Reporting** — MUI / UI submission
5. **Forms & Acknowledgments** — Outstanding forms to sign
6. **Pay & Documents** — Paystubs, W-2, tax docs
7. **Profile & Training** — Personal info, certifications, training status

## Gating rules

- Steps 3 (Log Visit) requires user to be clocked in
- If not clocked in, show a clear locked state with an **"Override (supervisor reason required)"** button → opens a small dialog asking for justification (free-text + supervisor name); reason is saved with the visit log
- All other steps freely navigable
- Top progress bar shows current step + completion count

## Layout

```text
┌──────────────────────────────────────────────────────┐
│  PageHeader: "Employee Self Service"                 │
│  Progress: Step 3 of 7 ████████░░░░░░░░ 43%         │
├──────────────────────────────────────────────────────┤
│  [1 Clock] [2 Schedule] [3 Log] [4 Incident] ...     │  ← step pills (clickable)
├──────────────────────────────────────────────────────┤
│                                                      │
│   <Active Step Card>                                 │
│   Heading + description                              │
│   Step-specific content                              │
│                                                      │
├──────────────────────────────────────────────────────┤
│  [← Back]                    [Skip] [Next →]         │
└──────────────────────────────────────────────────────┘
```

- Desktop: horizontal step pills + framer-motion slide between steps
- Mobile: dropdown step selector + bottom-fixed Next/Back

## Files

- **Edit** `src/pages/EmployeePortalPage.tsx` — replace current tab/section layout with `<ESSWizard>` shell; keep all existing data-loading hooks intact, just relocate sections into step components
- **Create** `src/components/employee-portal/ESSWizard.tsx` — wizard shell (progress bar, step pills, navigation, framer-motion transitions)
- **Create** `src/components/employee-portal/steps/Step1Clock.tsx`
- **Create** `src/components/employee-portal/steps/Step2Schedule.tsx`
- **Create** `src/components/employee-portal/steps/Step3LogVisit.tsx` (with `ClockInGate` wrapper + override dialog)
- **Create** `src/components/employee-portal/steps/Step4Incident.tsx`
- **Create** `src/components/employee-portal/steps/Step5Forms.tsx`
- **Create** `src/components/employee-portal/steps/Step6Pay.tsx`
- **Create** `src/components/employee-portal/steps/Step7Profile.tsx`
- **Create** `src/components/employee-portal/ClockInOverrideDialog.tsx`
- **Create** `src/hooks/useEssWizard.ts` — local state for current step, clock-in status, override reason; persists to localStorage so refresh keeps user on the same step
- **No backend changes** — uses existing tables and edge functions; override reason is stored as a column already present on visit logs (or appended to notes if not)

## Out of scope

- New tables or RLS changes
- Reworking individual sub-features (EVV form fields, paystub renderer, etc.) — those are lifted in place
- Mobile bottom tab bar changes
- Audio/TTS narration

## Technical notes

- Reuse existing data-loading hooks from current `EmployeePortalPage` — move them into the wizard root and pass data down via props
- Use `<PageHeader />` + `getPhaseTheme('sustain')` + `<Card variant="..." phase="sustain" />` per visual primitives rule
- `framer-motion` `<AnimatePresence mode="wait">` for step transitions
- `sonner` for override confirmations and step-complete toasts
- Clock-in state derived from existing time-clock data (single source of truth, not duplicated in wizard state)

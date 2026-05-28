## Goal (Path B)

Move the **+ New Hire** roster off `localStorage` onto Supabase, then wire that roster into the Employee Portal wizard so **Profile & Training**, **Today's Schedule**, **Clock In/Out**, and **Pay & Documents** auto-populate from the selected caregiver. Also fix the duplicate Notifications buttons on the Admin toolbar.

## Database — new table `public.agency_employees`

Why a new table (not `employee_profiles`): the existing `employee_profiles` table models *an employee == a logged-in Supabase user* (`user_id NOT NULL`, RLS scopes to `auth.uid() = user_id`). Our roster is *owner-managed records of caregivers who are NOT logged in as Supabase users* — they have W-4s, hire dates, addresses, etc. but no `auth.users` row. Mixing them would break the existing RLS model.

```
agency_employees
├── id                 uuid pk (default gen_random_uuid())
├── owner_user_id      uuid not null         -- the agency owner who manages this caregiver
├── first_name         text not null
├── last_name          text not null
├── email              text
├── phone              text
├── department         text
├── position           text                  -- e.g. "Direct Support Professional"
├── status             text not null default 'onboarding'   -- active | inactive | onboarding | terminated
├── hire_date          date
├── location           text
├── manager            text
├── address, city, state, zip   text
├── ssn_masked         text                  -- last-4 only
├── filing_status      text
├── dependents_amount  numeric
├── extra_withholding  numeric
├── created_at         timestamptz not null default now()
├── updated_at         timestamptz not null default now()
```

**Indexes:** `(owner_user_id, status)`, `(owner_user_id, last_name)`.
**Trigger:** `set_updated_at` (already exists in the project).
**Validation trigger:** length caps on text fields + status enum check (mirrors existing project pattern).

**RLS (auth-only):**
- SELECT/INSERT/UPDATE/DELETE: `owner_user_id = auth.uid()`.

**GRANTs (mandatory — Data API):**
- `GRANT SELECT, INSERT, UPDATE, DELETE ON public.agency_employees TO authenticated;`
- `GRANT ALL ON public.agency_employees TO service_role;`
- No `anon` grant.

## Frontend wiring

### 1. New hook `useAgencyEmployees()`
- Live mode: queries `agency_employees` where `owner_user_id = auth.uid()` via the Supabase JS client, returns `{ employees, isLoading, refetch }`.
- Demo mode: returns the existing sample caregivers (Maria, James, Aisha, David, Lisa + Jamie Davis demo).
- One-time **localStorage migration**: on first load in Live mode, if `agency_employees` is empty AND `localStorage[employee_records_v1]` has records, bulk-insert them into Supabase, then clear the key. Toast: "Migrated N caregivers to the cloud."

### 2. New hook `useZionsActiveEmployee()`
- Reads the roster from `useAgencyEmployees`.
- Persists the selected employee id in `localStorage[zions_active_employee_id]`.
- Defaults to the first `active` employee; falls back to the Jamie Davis demo record when roster is empty or `demo=true`.
- Exposes `{ employee, allEmployees, setEmployeeId, isDemo }`.

### 3. New component `ZionsEmployeePicker`
Mounted at the top of the wizard, visible on every step:
> 👤 **Viewing for:** [Jamie Davis ▾]  ·  Direct Support Professional  ·  `+ New Hire`

Empty-state in Live mode: "No caregivers yet — add one with + New Hire."

### 4. Refactor `EmployeeRecordsPage`
- Replace localStorage CRUD with Supabase calls (`from('agency_employees')`).
- Keep the Add dialog UI; on submit `insert` with `owner_user_id = user.id`.
- Keep CSV roster import + W-4 import — they now write to Supabase.
- Keep Demo/Live toggle behavior (Live = real rows, Demo = sample list).

### 5. Auto-populate the four wizard step forms
- **`ZionsProfileForm`** — accept `employee` prop; prefill Full Name, Title/Role, Email, Phone, Address (read-only with lock + "Edit in Employee Records →" link). Cert/training fields stay editable.
- **`ZionsScheduleForm` / `AdvancedScheduler`** — pre-select the active employee in the staff filter.
- **`ZionsUnifiedClock`** (and downstream `DemoTimeClock` / `EVVClockInOut`) — prefill the caregiver name and id in the clock card.
- **`ZionsPayDocumentsForm`** — scope pay stubs / W-4 / tax docs to `employee.id`. (Live pay records will come from the existing `employee_pay_stubs` table; if there are none for this employee yet, show "No pay stubs yet" empty state.)

All four forms still render the demo record when no employee is selected.

### 6. Fix the duplicate Notifications buttons
Root cause: both `ZionsNotificationBell` and `ZionsNotificationSettings` render their own button + "Notifications" label; the toolbar wrapper added a third label. The screenshot shows three.

Fix:
- Remove the outer "Notifications" label wrapper from the admin toolbar.
- Keep **only the bell** in the toolbar (it opens the live feed).
- Move the settings gear into the bell popover as a "Notification settings →" footer link.

## Files

**Migration (new):**
- One migration: `agency_employees` table + indexes + validation trigger + `updated_at` trigger + RLS + GRANTs.

**New code:**
- `src/hooks/useAgencyEmployees.ts`
- `src/hooks/useZionsActiveEmployee.ts`
- `src/components/zions/ZionsEmployeePicker.tsx`

**Edited code:**
- `src/pages/EmployeeRecordsPage.tsx` — Supabase CRUD + one-time localStorage migration on mount.
- `src/pages/ZionsEmployeePortalPage.tsx` — mount picker, pass `employee` down, remove duplicate Notifications label/wrapper.
- `src/components/zions/ZionsProfileForm.tsx` — accept `employee`, prefill, lock identity fields.
- `src/components/zions/ZionsScheduleForm.tsx` (+ `AdvancedScheduler` filter) — filter by employee.
- `src/components/zions/ZionsUnifiedClock.tsx` (and downstream clock components) — prefill caregiver.
- `src/components/zions/ZionsPayDocumentsForm.tsx` — scope mock/live pay records by employee id.
- `src/components/zions/ZionsNotificationBell.tsx` — add settings link in popover footer.

## Out of scope
- No changes to `employee_profiles` or any existing `employee_*` table.
- No auth invite flow for caregivers (they don't sign in).
- Incident, Forms, and Forms & Sign-offs steps stay untouched.

## Order of operations
1. Run the migration (asks for your approval first — separate step).
2. After you approve and it executes, write all the frontend code in one batch.
3. Verify build, then ask you to test: Add a hire → it appears in the picker → wizard steps prefill.

## Acceptance
- Adding a hire via "+ New Hire" persists to Supabase and survives a hard refresh.
- Picker lists all active roster employees scoped to the logged-in owner.
- Selecting an employee prefills Profile/Schedule/Clock/Pay across the wizard.
- Existing localStorage roster (if any) is migrated automatically on first load.
- Admin toolbar shows exactly one Notifications button (the bell, with settings inside it).
- Demo mode still works with no roster / no auth.

# Employee Self-Service → Real Data

## Outcome
Logged-in employees can view and edit their own pay stubs, PTO, benefits, personal info, and time clock entries. Demo data still shows for signed-out previews.

## Database (1 migration, 6 new tables)

All tables use `user_id uuid NOT NULL` scoped to `auth.users(id)`, RLS enabled, self-only read/write policies (`auth.uid() = user_id`), validation triggers for length limits, `updated_at` triggers.

| Table | Key fields |
|-------|------------|
| `employee_profiles` | display_name, employee_id, job_title, department, hire_date, phone, address, emergency_contact_name, emergency_contact_phone |
| `employee_pay_stubs` | period_start, period_end, paid_date, gross_amount, net_amount, deductions jsonb, pdf_url |
| `employee_pto_balances` | pto_type (vacation/sick/personal), available_hours, used_hours, total_hours, accrual_rate |
| `employee_pto_requests` | pto_type, start_date, end_date, hours, reason, status (pending/approved/denied), approver_note |
| `employee_benefits` | plan_type (health/dental/vision/401k/life), plan_name, provider, monthly_cost, coverage_start, status |
| `employee_time_clock` | clock_in_at, clock_out_at, break_minutes, total_minutes (generated), notes, location |

## Frontend (`src/pages/EmployeePortalPage.tsx` + 5 new dialog components)

1. **Auth gate**: if not signed in → keep demo banner + sample data (current behavior). If signed in → load real rows via `useDataFetch`, show empty states with "Add your first ___" CTAs.
2. **New "Time Clock" tab** (5th tab) — big Clock In/Out button with live elapsed timer; today's hours; last 7 shifts.
3. **Dialogs** (Zod-validated forms, sonner toasts):
   - `AddPersonalInfoDialog` — first time setup + edit
   - `RequestPtoDialog` — wires existing UI to insert real row
   - `AddBenefitDialog` — enroll/edit plan
   - `LogPayStubDialog` — manual entry (until payroll auto-sync)
   - Clock In/Out inline (no dialog)
4. **Top stat cards** recompute from live data (YTD earnings = sum gross; PTO Balance = available hours; Next Pay Date = next period_end; Benefits Cost = sum monthly_cost).

## Files
- 1 migration (tables + RLS + triggers)
- `src/pages/EmployeePortalPage.tsx` (rewrite tabs/data)
- `src/components/employee-portal/AddPersonalInfoDialog.tsx`
- `src/components/employee-portal/RequestPtoDialog.tsx`
- `src/components/employee-portal/AddBenefitDialog.tsx`
- `src/components/employee-portal/LogPayStubDialog.tsx`
- `src/components/employee-portal/TimeClockTab.tsx`

## Out of scope (next iteration)
- HR/admin view of other employees' records
- Auto-sync from QuickBooks/Gusto into `employee_pay_stubs`
- Approver workflow for PTO requests (status stays editable by employee for now)
- Geofenced clock-in / EVV integration

Approve to proceed — I'll run the migration first, then wire the UI.
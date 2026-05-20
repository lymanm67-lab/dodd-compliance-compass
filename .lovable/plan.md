## Full Employee Scheduler — Plan

Replace the demo-only `/scheduling` page with a real, database-backed scheduler tied to your existing employees.

### What you'll be able to do
- See all your real employees in a "Staff" tab (pulled from `employee_profiles`)
- Add new employees inline if missing
- Create / edit / delete shifts on a 7-day week grid
- Assign a real employee to each shift (or leave "Open")
- Drag-and-drop shifts between days → saves to DB
- Save shift templates that persist per account
- AI Auto-Fill still works, but now matches against your real staff

### Database changes (1 migration)
New tables (all RLS-scoped to `user_id = auth.uid()`):

1. **`schedule_shifts`** — date, start_time, end_time, role, location, client_name, status, employee_profile_id (nullable = open shift), match_score, notes
2. **`schedule_shift_templates`** — name, role, start_time, end_time, location, days_of_week (int[])

Both with standard validation triggers (length limits, status enum, end > start).

### Frontend changes
- **Rewrite** `src/components/scheduling/AdvancedScheduler.tsx` to fetch from Supabase instead of hardcoded `DEMO_STAFF` / `DEMO_SHIFTS`
- **New** `src/components/scheduling/ShiftEditorDialog.tsx` — create/edit a shift, employee dropdown
- **New** `src/components/scheduling/TemplateEditorDialog.tsx` — create/edit a template
- **Reuse** existing `employee_profiles` table for the staff list (no duplicate employee table)
- Keep the existing demo data as a fallback when the user has zero shifts (so empty state isn't blank) — gated by `useDemo`

### Out of scope (ask separately if you want)
- Time-clock / EVV integration with shifts
- Payroll export from shifts
- Client-side conflict detection (double-booking warnings) — easy follow-up
- Mobile-specific shift card redesign — current grid is responsive enough
- Notifications to employees when assigned

### Effort
~1 migration + 1 rewrite + 2 new dialog components. Medium-large build.

Approve and I'll execute.
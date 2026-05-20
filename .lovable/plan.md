# Advanced Scheduling: AI Assist + Sample Templates

Two additions to the existing scheduler at `/scheduling` (AdvancedScheduler.tsx). No schema changes — uses existing `schedule_shift_templates`, `schedule_shifts`, `schedule_staff` tables.

## 1. Seed sample shift templates

Migration inserts ~14 starter templates into `schedule_shift_templates` (scoped per workspace on first load via a "Load Sample Templates" button so we don't pollute every account). Templates:

**By shift block**
- 1st Shift – Day (DSP, 7:00a–3:00p, Mon–Fri)
- 2nd Shift – Evening (DSP, 3:00p–11:00p, Mon–Fri)
- 3rd Shift – Overnight (DSP, 11:00p–7:00a, Sun–Sat)
- Weekend Day (DSP, 7:00a–7:00p, Sat–Sun)
- Weekend Overnight (DSP, 7:00p–7:00a, Sat–Sun)

**By length**
- 4-Hour Split AM (DSP, 7:00a–11:00a)
- 4-Hour Split PM (DSP, 4:00p–8:00p)
- 8-Hour Standard (DSP, 8:00a–4:00p, M–F)
- 10-Hour Compressed (DSP, 6:00a–4:00p, Mon–Thu)
- 12-Hour Day (RN/LPN, 7:00a–7:00p)
- 12-Hour Night (RN/LPN, 7:00p–7:00a)

**By role**
- QIDP Office Hours (QIDP, 9:00a–5:00p, M–F)
- Manager On-Call (Manager, 8:00a–6:00p, M–F)
- Driver / NMT (Driver, 6:00a–10:00a + 2:00p–6:00p, M–F)

**Pre-clearance**
- Remote Training – Pre-Background (role "Trainee", 9:00a–1:00p, M–F, location "Remote / LMS only — no client contact")

The "Load Sample Templates" button appears on the Templates tab when the list is empty (and is also re-runnable from a small menu). Each insert sets `user_id = auth.uid()` so RLS continues to scope to the agency.

## 2. AI Schedule Assistant

New panel on the Scheduler tab: "Ask the AI Scheduler" with a prompt box and 4 quick-action chips:
- "Fill open shifts for next week"
- "Suggest coverage for [staff name] callout"
- "Build a 7-day schedule from my templates"
- "Flag overtime risk this week"

Wired to a new edge function `schedule-ai-assist` that:
- Receives: user prompt + current week's shifts + staff list + templates (server-side fetched, scoped by JWT)
- Calls Lovable AI Gateway (`google/gemini-3-flash-preview`) with a tool-calling schema returning structured shift proposals: `[{ staff_id, date, start_time, end_time, role, location, rationale }]`
- Returns proposals to the client for review

Client renders proposals in a "Suggested Shifts" review card with per-row Accept / Skip and an "Accept All" button. Accepted rows insert into `schedule_shifts` via existing pattern. Nothing auto-commits.

Guardrails baked into the system prompt:
- No double-booking the same staff member
- Respect max 40 hrs/week unless prompt says otherwise (flag OT)
- Trainees flagged pre-background = remote only, never assigned to client locations
- Use only existing staff IDs and template roles passed in context

## Files

- `supabase/migrations/<ts>_seed_schedule_templates.sql` — inserts sample templates keyed off a `seed_key` (added as a nullable column so re-seeding is idempotent per user)
- `supabase/functions/schedule-ai-assist/index.ts` — new edge function (JWT verified, uses LOVABLE_API_KEY)
- `supabase/config.toml` — register function (default verify_jwt = true)
- `src/components/scheduling/AISchedulerAssist.tsx` — new panel
- `src/components/scheduling/AdvancedScheduler.tsx` — mount AI panel on Scheduler tab; add "Load Sample Templates" button on Templates tab when empty

## Technical notes

- One small schema add: `schedule_shift_templates.seed_key TEXT NULL` + unique `(user_id, seed_key)` partial index so the seeder is idempotent.
- AI proposals never write directly — always reviewed first (matches the project's "never auto-commit AI output" pattern).
- Edge function enforces `staff_id` and `user_id` belong to caller before returning suggestions.
- Errors (429 rate limit / 402 credits) surfaced via sonner toast per project convention.

Estimated: 1 medium build message after approval.

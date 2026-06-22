## Goal
Send 4 reminder waves for the **DODD Pause Readiness Webinar (Tue June 23, 11:00 AM EST)**.

| # | When (EST) | When (UTC) | Audience | Tone |
|---|---|---|---|---|
| 1 | **Now** (Mon ~afternoon) | immediate | Registered (26) + Subscribers-not-registered | "Webinar is tomorrow" |
| 2 | **Tonight 7:00 PM** Mon | 23:00 UTC Mon | Registered + Subscribers-not-registered | "Last chance to register / see you tomorrow" |
| 3 | **Tue 8:00 AM** | 12:00 UTC Tue | **Registered only** | "Today at 11 — here's your join link" |
| 4 | **Tue 10:00 AM** (1 hr before) | 14:00 UTC Tue | **Registered only** | "Starting in 1 hour — join link" |

> Assumption: waves 1 & 2 go to both groups (broad awareness, still time to register); waves 3 & 4 go to **registered only** because they carry the join link. Tell me if you'd rather blast all 4 waves to both groups, or restrict waves 1 & 2 to registrants too.

## What exists
- `webinar-weekly-reminder` edge fn → targets *subscribers-not-registered* only. Variants: `monday`, `dayof`. Idempotency-keyed by date.
- `pause_webinar_registrations` table → 26 rows.
- `send-transactional-email` + template `webinar-pause-reminder` (prospect tone).
- No cron scheduled yet.

## What's missing
1. No path to email **registered attendees** (current fn excludes them).
2. No attendee-tone template with the **join link**.
3. No scheduled triggers for the 3 future sends.

## Plan

### 1. New attendee template
`supabase/functions/_shared/transactional-email-templates/webinar-pause-attendee-reminder.tsx`
- Reuses brand styles from existing `webinar-pause-reminder.tsx`
- Variant-aware via `templateData.variant` ∈ `{ dayBefore, morningOf, oneHour }` → subject + headline + urgency line
- Includes `joinUrl`, add-to-calendar link, `name` personalization
- Registered in `registry.ts`

### 2. New edge function
`supabase/functions/webinar-attendee-reminder/index.ts`
- Pulls all `pause_webinar_registrations`, invokes `send-transactional-email` per row
- Query params: `?variant=dayBefore|eveningBefore|morningOf|oneHour` and `?dry=1`
- Idempotency key: `webinar-attendee-${variant}-${YYYY-MM-DD}-${registration.id}`
- Hard-stops sending after webinar end (same guard as existing fn)

### 3. Extend `webinar-weekly-reminder`
Add 2 variants to the existing subject/urgency/headline maps:
- `monday` (already exists) — used for "now" send
- `eveningBefore` — "Last call — DODD Pause Readiness webinar tomorrow at 11 AM EST"
- (Keep existing `dayof`; unused in this plan but harmless.)

### 4. Send waves 1 (NOW) immediately after deploy
Dry-run first to show counts, then live:
- `webinar-attendee-reminder?variant=dayBefore` → 26
- `webinar-weekly-reminder?variant=monday` → subscribers-not-registered count

### 5. Schedule waves 2, 3, 4 via pg_cron
Inserted with `supabase--insert` (not migration — contains project-specific URL + anon key).

```sql
-- Wave 2: Mon 7 PM EST = 23:00 UTC Mon June 22
select cron.schedule('webinar-evening-attendees-2026-06-22', '0 23 22 6 *', $$ ... attendee ?variant=eveningBefore $$);
select cron.schedule('webinar-evening-subs-2026-06-22',     '0 23 22 6 *', $$ ... weekly   ?variant=eveningBefore $$);

-- Wave 3: Tue 8 AM EST = 12:00 UTC Tue June 23
select cron.schedule('webinar-morning-attendees-2026-06-23', '0 12 23 6 *', $$ ... attendee ?variant=morningOf $$);

-- Wave 4: Tue 10 AM EST = 14:00 UTC Tue June 23
select cron.schedule('webinar-onehour-attendees-2026-06-23', '0 14 23 6 *', $$ ... attendee ?variant=oneHour $$);
```

(Each `net.http_post` carries the project's anon key + Content-Type, body `{}`.)

### 6. After webinar
Unschedule the 4 cron jobs (one-line `cron.unschedule(...)` calls) to keep cron clean.

## Files touched
- **New:** `supabase/functions/_shared/transactional-email-templates/webinar-pause-attendee-reminder.tsx`
- **New:** `supabase/functions/webinar-attendee-reminder/index.ts`
- **Edited:** `supabase/functions/_shared/transactional-email-templates/registry.ts`
- **Edited:** `supabase/functions/webinar-weekly-reminder/index.ts` (add `eveningBefore` variant)
- **DB:** 4 cron jobs inserted via `supabase--insert`

## One question before I build
**What's the join link?** (Zoom / webinar URL.) Waves 3 & 4 are useless without it. If you don't have it yet I can:
- (a) use a placeholder `https://focusosapp.com/webinar/join` and you swap before 8 AM tomorrow, or
- (b) read it from a config table you maintain, or
- (c) pause waves 3 & 4 until you paste the link.

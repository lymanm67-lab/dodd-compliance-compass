# 15-Day Enterprise Trial Flow

Reuses existing `prepaid_access` table (`tier='enterprise'`, `expires_at`, `status`) and existing `check-subscription` function.

## Locked-in decisions

- **Access:** Full Enterprise features. **No admin/owner-only tools** (Command Center, role management, billing config, SEO admin, affiliate admin stay locked).
- **Seats:** **Unlimited multi-user seats** during trial — primary signer invites unlimited employees; all share the trial workspace.
- **Day 15:** Hard lock for **every user on the trial workspace** simultaneously. No grace period.
- **One trial per agency** (deduped by primary email + agency name). Re-signup blocked → "Contact sales".

---

## 1. Schema (1 migration)

**New table: `enterprise_trials`** (workspace-level, since `prepaid_access` is per-email)
- `id`, `agency_name`, `primary_email`, `primary_user_id`
- `trial_start`, `trial_end` (now + 15d)
- `status`: `trialing | expired | converted | revoked`
- `converted_at`, `converted_subscription_id`
- `metadata jsonb` (reminders_sent, etc.)
- Unique index on `lower(primary_email)` and `lower(agency_name)` where `status='trialing'`

**New table: `enterprise_trial_members`**
- `trial_id` FK → enterprise_trials
- `user_id` FK → auth.users
- `role`: `owner | member`
- `invited_email`, `invited_at`, `joined_at`
- Unique `(trial_id, user_id)` and `(trial_id, lower(invited_email))`

**RLS:** members can read their own trial row; only owner can invite/remove. Security definer `get_user_trial(uuid)` returns active trial for any member.

## 2. Edge functions

**`start-enterprise-trial`** (public, zod, honeypot, 3/hr IP rate limit)
- Input: `{ email, full_name, agency_name, phone, county }`
- Creates auth user + `enterprise_trials` row + `enterprise_trial_members` (owner)
- Sends magic-link welcome email + Calendly kickoff
- CCs `lymanm67@gmail.com` + `info@focuseddriven.com`

**`invite-trial-member`** (JWT, owner only)
- Input: `{ emails: string[] }` (no cap)
- For each: create auth user (or link existing) + insert `enterprise_trial_members` + send invite email with magic link
- Rejects if trial expired

**`expire-trials`** (cron daily 6am ET)
- `trialing` → `expired` when `trial_end < now()`
- Reminder emails at day 8 / 14 / 1 / expired → **sent to all members**, idempotent via `metadata.reminders_sent`

**`convert-trial-to-paid`** (JWT, owner only)
- Wraps Stripe checkout with seat count = current member count, `metadata.trial_id`
- Webhook flips trial → `converted`, mirrors members into paid subscription

**Edit `check-subscription`**
- After Stripe check, call `get_user_trial(auth.uid())`
- `trialing` → `{ subscribed: true, tier: 'enterprise', is_trial: true, trial_role, days_remaining, trial_end, member_count }`
- `expired` → `{ subscribed: false, tier: 'free', trial_expired: true }`
- Paid sub always wins

**Cron:** pg_cron daily → `expire-trials` via `supabase--insert`

## 3. Access gating (Enterprise without admin)

`useTrialAccess()` hook surfacing `isTrialUser`, `isTrialOwner`, `trialExpired`, `daysRemaining`.

Blocked for **all trial users** (admin-only):
- `/admin/*` (Command Center, SEO, affiliate, user management)
- Billing config, role/seat assignment outside trial invites, white-label
- Outbound real email/SMS sends (view templates OK)

Owner-only within trial:
- Invite/remove members
- Convert to paid

`<TrialGate blockAdmin>` wrapper hides admin features with "Available after upgrade" card.

## 4. Frontend

**`/enterprise-trial`** — `EnterpriseTrialPage.tsx`
- Public AIDA landing: hero, what's included (incl. "Invite your whole team — unlimited seats during trial"), FAQ, signup form
- POSTs `start-enterprise-trial`, success state "Check your email"

**`/trial/team`** — `TrialTeamPage.tsx` (owner only)
- Invite by email (bulk paste supported), see member list, resend invite, remove member
- "Unlimited seats during trial" callout

**`TrialBanner`** — mounted in `ConditionalLayout` when `is_trial`
- Days remaining + member count + escalating color at 7d/3d/1d
- "Invite team" (owner) + "Convert to Enterprise" CTAs

**`TrialConversionModal`** — auto-opens at 2d remaining (once/session)
- Shows seat-priced quote (current member count × Enterprise seat price)
- "Convert" → Stripe checkout in new tab
- "Talk to Sales" → mailto + Calendly

**`TrialExpiredScreen`** — full-screen overlay when `trial_expired`
- Shown to every member on the workspace
- Two CTAs: Subscribe / Talk to Sales + logout

**Edits:**
- `AuthContext.tsx` — surface trial fields incl. role/member count
- `App.tsx` — lazy routes `/enterprise-trial`, `/trial/team` + global `TrialExpiredScreen`
- `ConditionalLayout` — mount `TrialBanner`
- Admin route files — wrap in `<TrialGate blockAdmin>`

## 5. Emails (5 templates, all branded FocusOS™, CC required addresses)

- `trial-welcome.tsx` (owner) — magic link + kickoff + "invite your team" CTA
- `trial-member-invite.tsx` — invited member magic link + workspace context
- `trial-reminder-day8.tsx` — halfway check-in (all members)
- `trial-reminder-day14.tsx` — 24h warning + convert CTA (all members)
- `trial-expired.tsx` — locked out (all members)

## 6. Out of scope

- No grace period
- No card-on-file at signup
- No auto-charge day 16
- No per-seat trial usage analytics
- Member self-removal (owner only manages roster)

## File summary

**New:** 1 migration · 4 edge functions · 5 email templates · 2 pages · 5 components · 1 hook
**Edited:** `check-subscription/index.ts` · `AuthContext.tsx` · `App.tsx` · `ConditionalLayout.tsx` · admin route wrappers
**Cron:** 1 pg_cron job

Toggle Plan Mode off and say "go" to build.

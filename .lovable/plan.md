## Post-Webinar Consultation Page — Shareable Link

Single shareable URL you reveal at the end of your presentation. Includes financing + credit qualifying questions.

### Access
- **Public shareable URL:** `https://focusosapp.com/webinar/thank-you`
- No per-attendee tokens. One link, share on screen / in chat.
- Lightweight abuse protection: honeypot field + rate limiting on the submit edge function + simple "source" tag (`pause-webinar-YYYY-MM-DD`) so submissions are attributable to the session.
- Optional (off by default): a `?code=` query parameter you mention verbally (e.g. `?code=pause623`). If present and matches a configured value, the form unlocks immediately; if absent, form still works but flagged as "no-code" in the internal email. You can flip the requirement on later if you want stricter gating — ask and I'll switch it.

### Route
- New public route `/webinar/thank-you`, registered in `App.tsx` via `ConditionalLayout` (no auth required).

### Page structure
1. **Thank-you hero** — "Thanks for joining today's Pause Webinar."
2. **Step 1 — Qualifying form**
   - Name, email, phone, agency name
   - Agency stage: Aspiring / Newly licensed / Established / In pause or sanctions
   - Topics (multi): Compliance, Site visit prep, Policies, Billing, Other
   - **Financing block**
     - Do you need financing? Yes / No / Not sure
     - If Yes/Not sure: Amount needed (<$10k / $10k–$25k / $25k–$50k / $50k+) and Timeline (ASAP / 30 days / 60–90 days / Exploring)
   - **Credit qualifying block**
     - Personal credit score: **Above 680 / Below 680 / Not sure**
     - If Below 680 or Not sure: **"Would you be interested in rebuilding your credit so you can qualify for funding?"** → Yes / No / Tell me more
     - Helper text when Below 680 + Yes: "We'll include credit rebuilding options in your consultation."
   - Free-text: "Biggest thing you want help with"
   - Honeypot + zod validation
3. **Step 2 — Scheduler** (revealed after submit, uses existing `meeting_availability` / `meeting_bookings` Calendly-style flow, linked via `consultation_id`)

### Backend
- **New table** `consultation_requests` (full GRANTs + RLS, writes via edge function only, admin/owner SELECT/UPDATE):
  - name, email, phone, agency_name, agency_stage, topics[]
  - financing_interest, financing_amount, financing_timeline
  - credit_score_band (`above_680` | `below_680` | `not_sure`)
  - credit_rebuild_interest (`yes` | `no` | `tell_me_more` | null)
  - message, source, meeting_booking_id, ip, user_agent, status
- **Edge function** `submit-consultation-request` (`verify_jwt = false`): zod validate, honeypot, rate-limit, insert row, send both emails.

### Emails (new templates, registered in `registry.ts`)
- **Internal** → lymanm67@gmail.com + CC info@focuseddriven.com. Surfaces credit band + rebuild interest prominently for routing.
- **Confirmation to lead** → branded; if Below 680 + interested in rebuild, adds a one-line note that credit rebuilding will be covered on the call.

### Files
- New: `src/pages/WebinarThankYou.tsx`, `src/components/webinar/ConsultationForm.tsx`, `src/components/webinar/ConsultationScheduler.tsx`
- New: 1 edge function, 2 email templates + registry update, 1 migration
- Edited: `src/App.tsx`

### Out of scope
- Per-attendee tokens / attendance verification
- Admin UI for browsing leads
- SMS notifications
- Changes to pre-webinar reminder emails

Approve and I'll build it.
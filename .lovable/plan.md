## Split of work

**In THIS project (FocusOS) — one small task:**
Export the 10,445 eligible `email_contacts` (subscribed=true, status='active', not in `suppressed_emails`) to a CSV at `/mnt/documents/focusos-contacts-for-coach-lyman.csv` with columns: `email, first_name, last_name, source_tag`. `source_tag` = `"focusos-import"` so it's easy to filter/segment/suppress later. You download it, then in the next step it gets imported into Coach Lyman App's `broadcast_contacts`.

**In Coach Lyman App — the actual send (after you switch projects):**

1. **Import the FocusOS CSV** into `broadcast_contacts` with tag `focusos-import` — dedupes by email against existing rows. Skips anyone already unsubscribed in Coach Lyman.

2. **Create the SharonAnn campaign** using the existing broadcast infrastructure:
   - New row in `broadcast_campaigns`: name "SharonAnn Hamilton — Freedom Friday intro", subject "A quieter question for your next chapter", from `Dr. Lyman Montgomery <lyman@[coach-lyman-verified-domain]>`, reply-to `lymanm67@gmail.com`
   - HTML + plaintext versions of your letter, `{{first_name}}` merge tag with "there" fallback
   - Includes standard unsubscribe footer + `List-Unsubscribe` headers
   - Tags campaign to both segments: existing Coach Lyman audience + newly-imported `focusos-import` tag

3. **Preview page (`/admin/campaigns/sharonann/preview`):**
   - Rendered email as it will appear
   - Total recipient count (Coach Lyman + FocusOS combined, deduped, minus suppressions)
   - Two buttons:
     - **Send preview** → one copy each to `lymanm67@gmail.com` and `sharonann@hamiltonguides.com`
     - **Send to full list** → kicks off the broadcast

4. **Send worker** — uses Coach Lyman App's existing Resend setup (I'll confirm which edge function pattern it uses once I'm in the project — likely `broadcast-send` or similar). Throttled to 8/sec, retries 429s once, logs each send. Lyman + SharonAnn get ONE preview copy each — not one per subscriber.

## Deliverability guardrails

- **Warm-up if needed.** If the FocusOS 10,445 addresses have never received mail from the Coach Lyman domain, sending all 12k+ at once will spike your bounce rate and hurt reputation. I'll check Coach Lyman's current daily volume — if it's normally low, I'll recommend splitting the send across 3 days (Coach Lyman list first, then FocusOS in two batches).
- Skips anyone in Coach Lyman's suppression list
- One-click unsubscribe headers so Gmail/Yahoo compliance is met
- Tags in Resend (`campaign=sharonann-intro`, `segment=coachlyman|focusos-import`) so you can see engagement per segment after
- You review the preview and approve before anything goes out

## What I need from you before touching Coach Lyman App

1. **Approve this plan** — I'll do the FocusOS CSV export now
2. **Switch projects** to [Coach Lyman App](/projects/5df1ead5-ecbf-4aa8-8148-a4fe5c89c565) and message me there — I'll pick up from step 1 (import CSV)
3. **Confirm the from-domain / from-name** you want on Coach Lyman branding (I'll suggest options based on what's already configured there)

## Out of scope

- Not sending from FocusOS domain — that list stays untouched by this campaign except for the CSV export
- Not building new broadcast infrastructure in Coach Lyman App — reusing what's there
- Not modifying Coach Lyman's existing suppression / unsubscribe logic

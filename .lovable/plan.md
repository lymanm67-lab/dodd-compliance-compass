## What I'll send

A single branded email to **Zionscaregiversllc@gmail.com** (DeVaner Hamler) with **info@focuseddriven.com** on CC, covering both:

1. **Sign-in instructions** — fresh magic link to the trial workspace + sign-in URL fallback (`https://focusosapp.com/auth`).
2. **Mobile install instructions** — open `https://focusosapp.com` on phone, then:
   - **iPhone:** Share → "Add to Home Screen"
   - **Android:** Browser menu → "Install app" / "Add to Home Screen"
   - Then sign in with the same email.

Includes trial status (15-day Enterprise trial, end date) and a "Talk to us" line pointing to info@focuseddriven.com.

## How

- Generate a new magic link for `Zionscaregiversllc@gmail.com` via the admin auth API (so the link is fresh).
- Invoke `send-transactional-email` with the existing `trial-onboarding` template, passing:
  - `recipientEmail: "Zionscaregiversllc@gmail.com"`
  - `cc: ["info@focuseddriven.com"]`
  - `templateData`: full_name, agency_name, magic_link, sign_in_url, trial_end_date, plus a new `mobile_install_url` ("https://focusosapp.com") and short install steps.
  - Unique `idempotencyKey` (e.g. `trial-resend-zions-<timestamp>`) so it actually sends instead of dedup-blocking.

## Verification

- Check the edge function response is `{ ok: true }`.
- Confirm the send appears in `email_send_log` as `pending` → `sent`.
- Report back the send status; ask DeVaner to check Inbox + Promotions/Spam.

## Notes / risks

- The `trial-onboarding` template currently doesn't render mobile-install steps. I'll either (a) append the install steps via a new `templateData.mobile_steps` block the template already supports, or (b) if it doesn't, fall back to invoking `send-transactional-email` with a one-off rendered body. I'll confirm by reading the template before sending — no template edits unless required, and if an edit is required I'll redeploy `send-transactional-email`.
- CC support: I'll verify `send-transactional-email` accepts a `cc` field; if not, I'll send two copies (one to DeVaner, one to info@focuseddriven.com) with the same content and clearly-labeled subject.

Approve and I'll send it.
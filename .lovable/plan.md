
# Devaner Follow-Up: Zion's Demo Guide + ADP Integration

Scope: **Large**. Recommending Plan Mode was the right call — this touches PDF generation, image assets, email infrastructure, secrets, and an edge function.

## Deliverables

1. **PDF guide** (`/mnt/documents/zions-caregivers-onboarding-v1.pdf`) — branded walkthrough with mixed visuals
2. **Transactional email** sent to Devaner with the PDF link + short summary
3. **ADP integration scaffold** — edge function + secret slots so you can plug in his org-specific keys

## PDF Contents

Five sections, each with a hero image:

| Section | Image source |
|---|---|
| 1. Accessing the Zion's Demo & Employee Portal (URL + `?zions=1` override) | Real screenshot of `/` with Zion's card |
| 2. Setting Up the Agency (profile, branding, locations) | Real screenshot of agency setup screen |
| 3. Adding Employees & Roles (DSP, RN, Manager) | Real screenshot of `ZionsRequestsHub` + Add Employee dialog |
| 4. Notifications (in-app + email setup) | AI-generated illustration |
| 5. Using the Employee Portal on Mobile (install PWA, bottom tab bar, time off, docs, inbox) | AI-generated illustration of phone mockup |
| 6. ADP Integration — what Devaner requests from ADP + what we need from him | AI-generated illustration |

Real screenshots captured via headless browser against the preview URL with `?zions=1`.

## Email Delivery

- Check email domain status; if no domain configured, surface the email setup dialog first
- Assuming domain exists: register a new `zions-onboarding-followup` template in `supabase/functions/_shared/transactional-email-templates/`
- Upload PDF to Supabase Storage (`email-assets` bucket, public)
- Send via `send-transactional-email` to Devaner's address (need you to confirm: `devaner@zionscaregivers.com`?)
- CC `lymanm67@gmail.com` per project memory

## ADP Integration Scaffold

ADP uses **OAuth 2.0 client_credentials + mTLS client certificate** (Workforce Now / Marketplace APIs). Setup:

1. New edge function `adp-sync` (Deno) with:
   - `ADP_CLIENT_ID`, `ADP_CLIENT_SECRET`, `ADP_CERT_PEM`, `ADP_KEY_PEM` as secrets
   - Token fetch from `https://accounts.adp.com/auth/oauth/v2/token`
   - Sample `GET /hr/v2/workers` call with cert-pinned fetch
2. `secrets--add_secret` prompt for the 4 ADP secrets (you forward to Devaner's ADP admin to generate in ADP Developer Portal → Marketplace app)
3. PDF section includes the exact steps Devaner's team takes in ADP Marketplace:
   - Register app → request Worker/Payroll scopes → download cert + key → share client_id/secret with you
4. Code snippet (TypeScript) inside the PDF showing the token + worker fetch so his dev can review

## Technical Notes

- PDF built with Python `reportlab` Platypus (matches existing FocusOS PDF branding via `src/lib/pdfBranding.ts` palette — Navy primary)
- Real screenshots via `browser--screenshot` against `https://id-preview--5fee2fa3-b5ed-4c77-a25f-5425e457197e.lovable.app/?zions=1`
- AI illustrations via `imagegen--generate_image` (fast tier, 1024x640, flat editorial style matching FocusOS brand)
- All images saved to `/tmp/`, embedded into PDF, PDF copied to `/mnt/documents/`
- Mandatory PDF QA pass: render each page to JPEG, inspect for clipping/contrast issues, fix, re-render

## What I Need From You Before Building

1. **Devaner's email address** (confirm `devaner@zionscaregivers.com` or provide actual)
2. **ADP secrets** — I'll trigger the secret-entry form; you paste the values once his ADP admin provides them. If he hasn't generated them yet, I'll scaffold the edge function and leave the secrets empty; you add them later.
3. **Email domain** — confirmed already set up? If not, I'll surface the setup dialog first.

Reply with the email + whether ADP secrets are ready, and I'll switch to build mode.

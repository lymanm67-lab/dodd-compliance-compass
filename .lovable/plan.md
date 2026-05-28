## Recommendation on storage

**Pre-generate to `/src/assets`** — and here's why over on-demand:

| | Pre-bake to assets | Generate on-demand |
|---|---|---|
| Credit cost | One-time (~60 images) | Every cache miss = more credits |
| Load speed | Instant (Vite hashed + CDN) | 5–15 s per image, spinner UX |
| Reliability | Always there | Edge function / gateway can fail |
| Already the pattern | Yes (day-life, focusos-tour, hiring-lifecycle all use this) | No |
| Right for "demo" content | Yes — content is static | Only if personalized per user |

Demo screenshots don't change per viewer, so paying credits at runtime is pure waste. We'll generate once with the agent-side `generate_image` tool (premium tier for UI text legibility) and commit the JPGs/PNGs.

## What gets AI-imaged

**1. Role demos (biggest win — 54 missing unique images today)**
`src/data/roleDemoSteps.ts` currently reuses the same 10 `day-life` photos across all 6 role demos (NMT, DSP, QIDP, QA, Scheduler, Billing). Step 1 has a unique cover; steps 2-10 are shared/generic.

→ Generate **9 unique scene images per role × 6 roles = 54 images**, replacing the `shared1…shared10` reuse with role-specific imports (e.g. `nmt-02-pretrip.jpg`, `dsp-04-medpass.jpg`, `billing-07-denial.jpg`). Each image is a realistic mock of the relevant FocusOS screen or field moment for that step.

**2. Zion's Caregivers page (`/agency/zions-caregivers`)**
Currently shows only the video + 4 live working forms (Clock In, HPC, Transport, MAR). The forms are real, so no screenshot needed there.

→ Add a **"Scenes" strip above the video** with 4 AI-generated phone-in-hand images branded for Zion's:
- DSP clocking in from a client's home (blue header, "Zion's Caregivers")
- HPC log being filled on phone
- Mileage capture mid-route
- MAR med-pass with signature

Each scene image sits in a card with a "Try it live →" button that jumps to the matching tab below — so it's both an interesting screenshot **and** a link to actually perform the task (the form is right there).

## Plan

```text
1. Generate 54 role-demo step images
   src/assets/role-demos/
     nmt-02-pretrip.jpg     dsp-02-handoff.jpg     qidp-02-isp.jpg
     nmt-03-evv.jpg         dsp-03-isp.jpg         …
     …                      (9 per role × 6 roles)
   Premium tier, 1280×800, prompt template:
   "Realistic UI screenshot of FocusOS healthcare app showing
    [step-specific scene], clean light theme, blue accent #2563eb,
    phone or laptop frame, photorealistic."

2. Refactor src/data/roleDemoSteps.ts
   - Drop shared1…shared10 imports
   - Add per-role image imports
   - Each *_STEPS array passes its own image[] into withImages helper
   (keeps DemoPlayer + narration untouched)

3. Generate 4 Zion's scene images
   src/assets/zions/
     scene-clockin.jpg  scene-hpc.jpg  scene-transport.jpg  scene-mar.jpg
   Premium tier, branded with "Zion's Caregivers" blue header.

4. Update src/pages/ZionsCaregiversPage.tsx
   - Add <ScenesStrip /> above the video card: 4 image cards in a grid
   - Each card: image, label, "Try it live →" button that calls setTab(tabId)
   - Existing video + tabs untouched

5. Visual QA: load /demo/nmt-driver and /agency/zions-caregivers,
   confirm images render and tab-jump works.
```

## Files touched

- New: `src/assets/role-demos/*.jpg` (54), `src/assets/zions/*.jpg` (4)
- Edit: `src/data/roleDemoSteps.ts`, `src/pages/ZionsCaregiversPage.tsx`

## Scope guardrails

- Narrative demos (day-life, focusos-tour, hiring-lifecycle) already have unique images — **not touched**.
- DemoPlayer component, video, narration text, tabs, forms — **not touched**.
- No new routes, no schema, no auth changes.

## Credit note

This is image-heavy: 58 premium image generations. If that's a concern, we can do it in two passes — start with the 6 role demos' "hero" steps (steps 2-4, the most viewed) = 18 images, ship, then fill in the rest later. Tell me "phased" if you want that.

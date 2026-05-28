## Going full — 54 role-demo scene images

Confirmed approach: generate 9 unique scene images per role × 6 roles. Refactor `src/data/roleDemoSteps.ts` to point each step at its own image.

### Cost-discipline tweaks

- **Quality tier:** `standard` (not premium) for all 54 — these are photoreal field/office scenes, not text-dense UI screens like the Zion's mockups. Standard cuts cost meaningfully and tests showed it's plenty for over-the-shoulder app shots.
- **Size:** 1280 × 800 (Vite-bundled, lazy-loaded in `DemoPlayer`).
- **No retries:** if any image lands flat, I'll note it and move on — re-running individual ones is cheap later.

### Image style spec (all 54)

- Hyper-realistic photo with the FocusOS app screen clearly visible.
- Light theme, blue accent `#2563eb`, header reads "FocusOS".
- Photographic context matches the role:
  - **NMT** → driver, vehicle, road, fuel station, dashboard mount
  - **DSP** → caregiver in client home, scrubs, med organizer, signature
  - **QIDP** → laptop at desk, ISP binder, video call thumbnail
  - **QA** → multi-monitor compliance dashboard, sticky notes, audit checklist
  - **Scheduler** → ops command center, calendar grid on screen, headset
  - **Billing** → finance desk, claim spreadsheets, dual monitors, coffee
- Step 1 (cover) of each role is already on disk — **not regenerated**.

### File layout

```text
src/assets/role-demos/
  nmt-driver-cover.jpg          (already exists)
  nmt-02-route.jpg              nmt-03-clockin.jpg     nmt-04-pickup.jpg
  nmt-05-incident.jpg           nmt-06-handoff.jpg     nmt-07-fuel.jpg
  nmt-08-afternoon.jpg          nmt-09-posttrip.jpg    nmt-10-endshift.jpg

  dsp-cover.jpg                 (already exists)
  dsp-02-handoff.jpg            dsp-03-meds.jpg        dsp-04-isp.jpg
  dsp-05-community.jpg          dsp-06-incident.jpg    dsp-07-activity.jpg
  dsp-08-training.jpg           dsp-09-endnotes.jpg    dsp-10-clockout.jpg

  qidp-cover.jpg                (already exists)
  qidp-02-ui.jpg                qidp-03-isp.jpg        qidp-04-team.jpg
  qidp-05-county.jpg            qidp-06-medicaid.jpg   qidp-07-supervision.jpg
  qidp-08-outcomes.jpg          qidp-09-audit.jpg      qidp-10-endday.jpg

  qa-cover.jpg                  (already exists)
  qa-02-mui.jpg                 qa-03-training.jpg     qa-04-records.jpg
  qa-05-evv.jpg                 qa-06-regulatory.jpg   qa-07-cap.jpg
  qa-08-policy.jpg              qa-09-mock.jpg         qa-10-endday.jpg

  scheduler-cover.jpg           (already exists)
  sched-02-callout.jpg          sched-03-confirm.jpg   sched-04-evv.jpg
  sched-05-route.jpg            sched-06-overtime.jpg  sched-07-newclient.jpg
  sched-08-trades.jpg           sched-09-nextweek.jpg  sched-10-endday.jpg

  billing-cover.jpg             (already exists)
  bill-02-evvpull.jpg           bill-03-priorauth.jpg  bill-04-denial.jpg
  bill-05-837p.jpg              bill-06-remit.jpg      bill-07-appeals.jpg
  bill-08-mco.jpg               bill-09-payroll.jpg    bill-10-endday.jpg
```

### Code refactor

`src/data/roleDemoSteps.ts`:

- Remove the 10 `shared1…shared10` imports and the `SHARED` constant.
- Add a typed `IMAGES_BY_ROLE: Record<RoleKey, string[10]>` map with the imports above.
- Change `withImagesAndAccents(steps, cover)` to `withImagesAndAccents(steps, images)` and pull `image: images[i]`. Each `export const *DemoSteps` call passes its full 10-image array; step 0 stays the cover.
- Keep narration, presenter notes, policy refs, accents — all untouched.

### Execution order

1. Generate all 54 images in 6 parallel batches (one per role × 9 images = 9 parallel `generate_image` calls per batch).
2. Refactor `roleDemoSteps.ts` per above.
3. Verify a build doesn't break (TS will catch missing imports).
4. Spot-check `/demo/nmt-driver` and `/demo/billing` in preview.

### Files touched

- New: 54 `.jpg` files in `src/assets/role-demos/`
- Edit: `src/data/roleDemoSteps.ts`
- Not touched: `DemoPlayer.tsx`, narration text, narrative demos, Zion's page (already shipped).

### Out of scope

- The "clock in/out walkthrough demo" you mentioned in the composer (separate request — flag it as its own message when ready).
- Re-generating the 6 existing covers.

Approve and I'll execute.

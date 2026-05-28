
## Zion's Caregivers Module + 60s Remotion Demo MP4

Combines both deliverables on a single branded page at `/agency/zions-caregivers`.

### Part 1 — 60s Remotion MP4 (split-screen, 16:9)

7 scenes × ~8s + 4s outro, owner desktop (left) ↔ staff phone (right), all branded to **Zion's Caregivers LLC / Devaner Hamler**, individual John Garretson II, Provider #7720020.

| # | Scene | Showing |
|---|---|---|
| 1 | Invite + install | Owner emails invite + mobile install link → staff Adds to Home Screen → magic-link sign in |
| 2 | Clock In | Staff opens app → picks John → taps Clock In → geo-pin + selfie EVV |
| 3 | Daily Tasks | ISP tasks checked off on phone, live on owner dashboard |
| 4 | Shift Notes | Voice-to-text shift note appears in owner feed |
| 5 | Mileage | All staff roles (DSP / QIDP / NMT) log trips with auto-distance |
| 6 | MAR | Scheduled dose + witness + refusal on phone → MAR dashboard on desktop |
| 7 | **Form uploads — HPC log, Transportation log, MAR sheet** | Three colored pulses (green/blue/red) flow phone → laptop as staff snaps each doc |

Outro: "Zion's Caregivers · Paperless in one afternoon".

Rendered to `public/videos/zions-staff-walkthrough.mp4`, embedded at the top of the new page.

### Part 2 — Zion's Caregivers branded module

New page `/agency/zions-caregivers` with provider pre-filled. Below the MP4, 4 large mobile tiles:

1. **Clock In/Out walkthrough** — animated framer-motion 5-step phone mock with "Try it" deep-link to `/scheduling` EVV
2. **HPC Service Delivery digital form** — single-shift entry; auto-units; signature; monthly grid + PDF export matching paper layout
3. **Transportation Log digital form** — trip entry; auto-mileage; passenger key with Medicaid #; driver signature
4. **MAR/TAR digital form** — meds list, per-day initials grid, vitals row, PRN log, S/H/W/P legend

Each form has a **"Scan paper form" button** → camera/file upload → `zions-form-ocr` edge function (Lovable AI Gemini-2.5-flash vision) → returns JSON → pre-fills the digital form for review/save.

### Files (~17 new + 2 modified)

**Remotion (~10 files):**
- `remotion/src/zions-walkthrough/Root.tsx`, `MainVideo.tsx`
- `remotion/src/zions-walkthrough/components/{LaptopFrame,PhoneFrame,SplitStage,DocUploadCard}.tsx`
- 7 scene files + `SceneOutro.tsx`
- Update `remotion/src/Root.tsx` to register `zionsWalkthrough`
- Update `remotion/scripts/render.mjs` to accept `--id` arg

**App (~9 files):**
- `src/pages/ZionsCaregiversPage.tsx`
- `src/components/zions/{ZionsClockInWalkthrough,ZionsHPCLogForm,ZionsTransportLogForm,ZionsMARForm,ZionsMARGridView,ScanFormButton}.tsx`
- `src/lib/zions/{agencyProfile,pdfExport}.ts`
- `src/App.tsx` — add route
- `public/videos/zions-staff-walkthrough.mp4` (rendered output)

**Backend:**
- `supabase/functions/zions-form-ocr/index.ts` — Gemini vision OCR with form-specific prompts
- 3 migrations: `zions_hpc_logs`, `zions_transport_logs`, `zions_mar_records` + `zions_mar_entries`, all with RLS scoped to `auth.uid() = user_id` and proper GRANTs

### Render workflow

`cd remotion && bun install` → patch musl compositor + symlink ffmpeg/ffprobe → `node scripts/render.mjs --id zionsWalkthrough --out ../public/videos/zions-staff-walkthrough.mp4`. Fallback to 720p if it nears 600s.

### Credit & risk

Large build. Heaviest single cost is the Remotion render (~3–6 min `code--exec`). If render fails twice I stop and surface the error. OCR parses are always editable before save so a bad scan can't corrupt records.

### Out of scope

Multi-tenant agency framework, billing/837P generation, native Capacitor camera plugin (browser `<input capture>` is enough on PWA).

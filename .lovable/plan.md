## Scope
Edit only `src/pages/ZionsCaregiversPage.tsx` plus 2 small new components. Frontend-only — no schema or business logic changes. Reuses existing `ZionsNotificationSettings`, `ZionsNotificationBell`, and existing routes.

## 1. "Install on Your Phone" card (above the video)
New section with a single button that triggers the PWA install prompt (captured via `beforeinstallprompt`) with iOS fallback instructions.
- Card title: "📱 Get the app on your phone"
- Button: **Install on this Phone**
  - Android/Chrome: fires saved `deferredPrompt`
  - iOS Safari: opens a small dialog with "Share → Add to Home Screen" steps + screenshot-style instruction list
  - Desktop: shows QR code to the current preview URL so staff can scan
- New file: `src/components/zions/ZionsInstallCard.tsx`

## 2. "Notifications for Devaner" card
New collapsible card that:
- Explains in plain English: Devaner (+ optional designee) is alerted by **email and in-app** whenever staff clock in, clock out, or submit forms.
- Embeds the existing `<ZionsNotificationSettings />` (recipient, designee, per-event toggles, channels) inline so setup happens in one place.
- Adds a "Recent activity log" panel showing the in-app log grouped by **Daily / Weekly / Monthly / Quarterly** review tabs (filters the existing `getZionsLog()` entries — no new storage). Each tab lists timestamped clock/form events with email-sent indicator.
- New file: `src/components/zions/ZionsNotificationsPanel.tsx`

## 3. Quick-links strip
A 2-button row under the notifications card:
- **Reporting Center** → `/report-builder`
- **Forms Library** → opens the existing `<FormsLibraryDrawer />` trigger
Rendered as outline buttons with icons.

## 4. New "Add Employees" tab — inserted BEFORE Clock In/Out
Update `TabsList` from `grid-cols-4` to `grid-cols-5` and add a new first tab.

Tab content explains three setup paths with clear step lists + CTA buttons (no new backend):
- **Add an employee** — short how-to + button → `/employee-records`
- **Upload employee roster (CSV)** — instructions + button → `/employee-records` (existing import lives there)
- **Connect payroll** — instructions + button → `/payroll-integrations`
- **Set up schedule** — instructions + button → `/scheduling`

Each path uses a small numbered checklist (1-2-3 style) so it reads like a guide, not a wall of text.

## Technical notes
- All new content is presentational; reuses existing components/routes.
- PWA install: capture `beforeinstallprompt` once at mount in `ZionsInstallCard`; gracefully degrade when not available.
- Daily/Weekly/Monthly/Quarterly filters: simple date-range filter over `getZionsLog()` (last 1d / 7d / 30d / 90d).
- Keep current blue/sky palette; use semantic Tailwind tokens for text where the user previously flagged contrast issues.
- No DB migrations, no edge functions, no new dependencies.

## Files touched
- ✏️ `src/pages/ZionsCaregiversPage.tsx` — add new sections, add 5th tab
- 🆕 `src/components/zions/ZionsInstallCard.tsx`
- 🆕 `src/components/zions/ZionsNotificationsPanel.tsx`

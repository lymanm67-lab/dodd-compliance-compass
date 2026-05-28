## Goal

Fix two related issues on `/agency/zions-caregivers/portal`:
1. Header is congested (Add Employee, Notifications bell, Notification settings, Forms Library, Back to Zion's all jammed on one row).
2. "Add Employee" and "Profile & Training" look like overlapping concepts — users can't tell which is for admins (onboarding a new hire) vs. caregivers (today's shift).

## Approach

Split the header into **two clear zones** and add inline labels so the purpose of each surface is obvious.

### 1. Restructure the header into two rows

**Row A — Context + mode (left/right):**
- Left: Zion's title, owner, county
- Right: Live/Demo toggle only

**Row B — Action toolbar (single right-aligned cluster):**
- **Caregiver actions** (grouped, labeled "For caregivers"): no buttons here — the wizard below already is the caregiver surface.
- **Admin actions** (grouped, labeled "Admin"):
  - `+ New Hire` (renamed from "Add Employee", primary green) → `/employee-records?action=add`
  - `Forms Library` (icon + label, outline)
  - `Notifications` (single button that opens a popover combining the bell feed + settings — collapses 2 buttons into 1)
  - `Back to Zion's` (ghost variant, smaller, de-emphasized)

Result: 5 header controls → 4, visually grouped, with a clear "Admin" mini-label so nothing competes with the wizard.

### 2. Clarify the wizard step

Under the "Profile & Training" step heading, add a one-line helper:
> "Editing the caregiver assigned to this shift. To onboard a new hire, use **+ New Hire** above."

Mirror it: at the top of the Employee Records add dialog, add:
> "Use this to add a brand-new caregiver to the agency roster."

### 3. Rename for clarity

- Header button: "Add Employee" → **"+ New Hire"**
- Wizard Step 1: "Profile & Training" → **"Caregiver Profile & Training"** (makes it obvious it's about *an existing* caregiver)

### 4. Mobile / narrow viewport

- Action toolbar collapses into a single **"Actions"** dropdown (`MoreHorizontal` icon) containing New Hire, Forms Library, Notifications, Back to Zion's. Live/Demo toggle stays visible.

## Files to edit (frontend only)

- `src/pages/ZionsEmployeePortalPage.tsx` — restructure header into two rows, group admin cluster, rename button, combine notification bell + settings into one popover trigger, add mobile dropdown, add wizard helper line.
- `src/pages/EmployeeRecordsPage.tsx` — add the "brand-new caregiver" helper line inside the Add dialog header.
- (Optional) `src/components/zions/ZionsNotificationBell.tsx` / `ZionsNotificationsPanel.tsx` — expose a combined trigger if not already supported; otherwise wrap both in a single popover in the page.

## Out of scope

- No route changes, no business-logic changes, no schema changes.
- Wizard step order and step IDs stay the same (just the label changes).

## Acceptance

- Header fits on one visual row at ≥1080px without horizontal scroll, and collapses cleanly on mobile.
- A first-time admin can tell at a glance that "New Hire" creates a roster entry and the wizard below edits the current shift's caregiver.
- No two buttons sit adjacent without grouping/labeling.

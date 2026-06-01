## Reorder roster action buttons

In `src/components/zions/ZionsUnifiedClock.tsx` (the EVV Visit mode toolbar, ~line 150), change the button order from:

`[Export Clients] [Export Visits] [Add Client]`

to:

`[Add Client] [Export Clients] [Export Visits]`

### Why
- **Add Client is the primary CTA** — solid button, only enabled action when roster is empty, and the helper text right beside it says "add your first client to enable EVV clock-in."
- **Exports are secondary** — outline buttons, weekly billing task, disabled until clients exist.
- Putting the primary action first matches the visual weight already in the code (solid vs. outline) and the empty-state messaging.

### Scope
- One file: `src/components/zions/ZionsUnifiedClock.tsx`
- Move the `<AddClientDialog />` JSX above the two Export `<Button>`s inside the existing `<div className="flex items-center gap-2">` wrapper.
- No styling, copy, or logic changes.
- No changes to the mobile/portal page layout, the "How to use EVV" panel, or the Sandata explanation panels.

# Memory: features/agency-lifecycle/gamification-and-reminders
Updated: 2026-02-01

## Overview
The application incentivizes compliance through a point-based gamification system: Daily (10), Weekly (15), Monthly (25), Quarterly (50), and Annual (100) tasks. Users can earn additional points (10-50) by configuring 'Smart Reminders' at 60, 30, 15, 7, and 0-day intervals for critical deadlines. Interactive popovers in the 'Progress & Rewards' section provide task examples and direct navigation to corresponding modules.

## Database Tables (v1.4.7)
Three new tables store gamification data for logged-in users:
- `user_points` - Total points, category breakdowns, streak tracking
- `user_achievements` - Unlocked badges with category, icon, color, points
- `reward_redemptions` - Future feature for redeeming points
- `lifecycle_progress` - Has UNIQUE constraint on (user_id, progress_type) to prevent 409 conflicts

## Hooks
- `useUserPoints` - Load/save points, update streaks, add category points
- `useUserAchievements` - Load/unlock achievements, check earned badges
- `useLifecycleProgress` - Checklist and streak persistence with race condition protection

## Data Persistence
Progress is stored in the `lifecycle_progress` database table (for logged-in users) with localStorage fallback:
- `sustaining-checklist` - Completed checklist items for Sustaining Agency page
- `succession-checklist` - Completed checklist items for Succession Planning page  
- `streak` - Current day streak count and last activity date

Legacy localStorage keys (still whitelisted in cache manager for offline support):
- `sustaining-agency-checklist`
- `succession-planning-checklist`
- `lifecycle-streak`
- `lifecycle-last-activity`

## Points Calculation
Points are calculated dynamically from `cycleProgress` in the LifecycleGamification component:
- Points are NOT persisted directly - they're recalculated from completed checklist items
- Streak bonuses are added: 3-day (+25), 7-day (+75), 14-day (+150), 30-day (+500)

## Race Condition Fix (v1.4.7)
- Added UNIQUE constraint on `lifecycle_progress(user_id, progress_type)`
- `useLifecycleProgress` now uses check-then-insert/update pattern instead of upsert
- Added 500ms debounce on saves to prevent rapid concurrent writes
- Mutex protection on `syncStreakToDatabase()` to prevent overlapping calls
- Fallback handling: if insert fails with 23505 (unique violation), performs update instead

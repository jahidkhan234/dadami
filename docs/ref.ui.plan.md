# Referral Mobile-First Redesign Plan

## Goals

1. Deliver an app-like referral flow optimized for 360–430px widths (single column, thumb-friendly tap targets).
2. Keep all primary actions (share, transfer, filters) within easy reach; avoid hover-only states entirely.
3. Simplify visuals (neutral backgrounds, subtle elevation) so the UI matches a native mobile wallet vibe.

## Steps

1. **Audit current layout on iPhone widths**

   - Measure hero, stat cards, and history scroll heights.
   - Identify overflow/spacing issues and note what must collapse/stack.

2. **Rebuild hero + wallet**

   - Stack headline, chips, and share actions vertically with 16px gutters.
   - Convert metric cards to a horizontal scroll (snap) instead of a 3-column grid.
   - Introduce a sticky bottom CTA (transfer + share) with safe-area padding.

3. **History experience**

   - Replace the pill row with a horizontally scrollable segmented control.
   - Card layout becomes compact list items (avatar, info, badge) set on plain surfaces.
   - Add “Load more”/“View older referrals” to reduce infinite scroll.

4. **Supporting panels**

   - Turn “How it works” into a numbered list with icons left-aligned for easy scanning.
   - Move FAQ/benefits into accordions so content collapses on small screens.

5. **Page composition**

   - Keep everything inside a 16px container, use `gap-4` vertical spacing, ensure no gradient backgrounds extend edge-to-edge.
   - Remove hover effects and switch to tactile pressed states.

6. **Testing**
   - Manual passes on 390px & 320px widths ensuring no horizontal scroll.
   - Verify sticky CTAs don’t hide content, share modal opens cleanly, and keyboard-safe areas are respected.

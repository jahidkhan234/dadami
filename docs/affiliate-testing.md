# Affiliate Chain Testing Setup

## Quick Start

### 1. Install Playwright

```bash
pnpm add -D @playwright/test
npx playwright install chromium
```

### 2. Run Test Data Setup

```bash
pnpm test:setup
# OR
npx tsx scripts/test-affiliate-hierarchy.ts
```

This creates:

- **TL (Team Leader)**: testtl2026
- **Manager**: testmgr2026 (under TL)
- **Affiliate**: testaff2026 (under Manager)
- **3 Test Users** (under Affiliate):
  - casinouser01 (Casino Bonus) - ~৳950 loss
  - sportsuser01 (Sports Bonus) - ~৳1020 loss
  - nobonususer01 (No Bonus) - ~৳1080 loss

### 3. Run UI Tests

```bash
pnpm test:e2e
# OR with UI mode
pnpm test:e2e:ui
```

---

## Login Credentials

### TL Portal (`/tl/login`)

- Username: `testtl2026`
- Password: `TestTL@123`

### Manager Portal (`/partner/login`)

- Username: `testmgr2026`
- Password: `TestMgr@123`

### Affiliate Portal (login via `/auth/login`)

- Username: `testaff2026`
- Password: `TestAff@123`

### Test Users

- Username: `casinouser01`, `sportsuser01`, `nobonususer01`
- Password: `Test@123`

---

## Expected Commission Distribution

| Level          | Commission % | From ৳3050 loss |
| -------------- | ------------ | --------------- |
| Affiliate      | 25%          | ৳762.50         |
| Manager (team) | 3%           | ৳91.50          |
| TL (team)      | 5%           | ৳152.50         |

---

## Test Pages

| Portal    | Page       | URL                     |
| --------- | ---------- | ----------------------- |
| TL        | Dashboard  | `/tl/dashboard`         |
| TL        | Managers   | `/tl/managers`          |
| TL        | Affiliates | `/tl/affiliates`        |
| TL        | Reports    | `/tl/reports`           |
| Manager   | Dashboard  | `/partner/dashboard`    |
| Manager   | Affiliates | `/partner/affiliates`   |
| Manager   | Reports    | `/partner/reports`      |
| Affiliate | Dashboard  | `/affiliate/dashboard`  |
| Affiliate | Referrals  | `/affiliate/referrals`  |
| Affiliate | Users      | `/affiliate/users`      |
| Affiliate | Earnings   | `/affiliate/earnings`   |
| Admin     | Affiliates | `/dashboard/affiliates` |

---

## Verification Checklist

### Data Integrity

- [ ] TL has 1 manager
- [ ] Manager has 1 affiliate
- [ ] Affiliate has 3 referrals
- [ ] All referrals link to correct promo code
- [ ] Net loss = BET - WIN calculated correctly
- [ ] Commission percentages applied correctly

### UI Display

- [ ] No "Failed to load" errors
- [ ] Numbers match database
- [ ] Tables show correct data
- [ ] Copy buttons work
- [ ] Dropdown menus functional

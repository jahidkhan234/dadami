# Referral System Rules & Testing

## Business Rules

- Each user gets a unique referral code; friends register with it.
- When a referred friend makes their **first deposit ≥ ৳500**, the referrer earns **৳50**.
- Rewards accumulate inside a dedicated **Referral Wallet** (not the main wallet).
- Once the referral wallet balance reaches **৳300**, the user can transfer the full balance to their main wallet (recorded as a bonus transaction).
- Transfer clears pending referrals by marking them as `CLAIMED` and resets the referral wallet balance.

## Data Model Notes

- `ReferralWallet` tracks `balance`, `totalEarned`, `totalTransferred`, and timestamps.
- `ReferralConfig` stores `minDepositAmount`, `rewardAmount`, and `transferThreshold` (defaults: 500 / 50 / 300).
- `Referral` rows move from `PENDING → REWARDED` when a qualifying deposit hits; they flip to `CLAIMED` after the wallet transfer.

## Backend Flow

1. **Qualifying deposit** (manual or verified via HevenPay) calls `processReferralReward(userId, amount)`.
2. The action checks:
   - Referral exists and is still `PENDING`.
   - Deposit amount ≥ `minDepositAmount`.
3. On success:
   - Referral is updated to `REWARDED` with `rewardAmount = config.rewardAmount`.
   - The referrer’s referral wallet balance and `totalEarned` increase by the reward amount.
4. **Transfer action** `transferReferralWalletBalance()`:
   - Requires referral wallet balance ≥ `transferThreshold`.
   - Creates a BONUS transaction, increments the main wallet balance, zeroes out the referral wallet (tracking `totalTransferred`), and marks rewarded referrals as `CLAIMED`.

## UI Flow

- Referral page shows:
  - Referral wallet balance, goal progress, and quick transfer CTA (disabled until threshold).
  - Stats for total/pending/active referrals.
  - Rules reminder (deposit ≥ ৳500 → earn ৳50; transfer at ৳300).
  - Referral history list.
- Transfer button triggers the new server action and refreshes the page/summary chips.

## Suggested Tests

1. **Reward Accrual**
   - Seed referrer/referral pair with status `PENDING`.
   - Call `processReferralReward` with deposit `< 500` → ensure nothing changes.
   - Call with deposit `≥ 500` → referral becomes `REWARDED`, wallet balance increases by 50.
2. **Transfer Threshold**
   - With wallet balance `< 300`, calling `transferReferralWalletBalance` returns `threshold_not_met`.
   - After summing rewards to ≥ 300, the action succeeds, referral wallet resets to 0, and referrer’s main wallet increments by the transferred amount.
3. **Idempotency**
   - Re-running `processReferralReward` for the same referral after it’s `REWARDED` should be a no-op.
   - Concurrent transfer attempts keep only one success because the wallet balance decrements atomically inside the transaction.
4. **UI Smoke**
   - Referral page shows disabled transfer CTA when balance < threshold and enabled state (with toast) when ≥ threshold.
   - “Recent Activity” reflects pending rewards vs. empty state after transfer.

These notes should help future contributors understand the referral incentive pipeline and craft additional automated tests or analytics on top of it.

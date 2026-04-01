# Turnover Enforcement

This document outlines the turnover tracking system that gates user
withdrawals until required gameplay volume has been completed.

## Requirements

To complete turnover, users must meet **BOTH** conditions:

1. **Amount requirement**: Fulfill the required gameplay amount (deposit × multiplier)
2. **Distinct matches requirement**: Bet on at least **4 different live sports matches**

**Important**: Only **live sports bets** (stage=2) count towards turnover. Casino/slot games do NOT count.

## Data model

- `TurnoverRequirement` links directly to a successful deposit transaction and
  stores the required amount, fulfilled amount, multiplier, status, and basic
  audit fields.
  - `distinctEventIds` - JSON array of unique live sports event IDs
  - `distinctEventsCount` - Count of distinct events bet on
  - `minDistinctEvents` - Minimum required (default: 4)
- `TurnoverLedger` keeps a detailed record of every wager that contributes to a
  requirement (and any reversing adjustments) so turnover progress is fully
  auditable.
  - `eventId` - The sports event ID for this wager

## Lifecycle

1. **Deposit success** – whenever a deposit transition hits `SUCCESS`, we call
   `ensureTurnoverRequirementForDeposit` inside the same database transaction.
   It creates (or upserts) the requirement at `deposit.amount * multiplier`
   (default 1×).
2. **Gameplay** – **Only turbosports** (live sports) bet handlers call
   `applyTurnoverProgress` after creating a bet transaction. The helper:
   - Validates the bet is a live sports bet (metadata.stage === 2)
   - Extracts unique event IDs from the bet metadata
   - Walks the user's pending requirements in FIFO order
   - Increments `fulfilledAmount` and tracks distinct event IDs
   - Marks requirements as `COMPLETED` only when BOTH amount AND 4+ distinct events are satisfied
3. **Refunds / rollbacks** – when a bet is voided (refund/rollback), we call
   `revertTurnoverProgress`, which:
   - Replays the ledger entries
   - Subtracts the applied amounts
   - Recalculates distinct events from remaining ledger entries
   - Writes balancing adjustments so the ledger stays consistent
4. **Withdrawal guard** – `requestWithdrawal` refuses to run if any turnover
   requirement still has a remaining balance OR insufficient distinct events.

## UI

- `/menu/turnover` now shows:
  - Amount progress bar (green)
  - Distinct matches progress bar (amber/orange)
  - Per-deposit breakdown with event counts
- The withdraw form displays the remaining turnover and matches needed (if any),
  disables the CTA, and links to the turnover details for clarity.

## Manual test checklist

1. Create a deposit, mark it `SUCCESS`, and confirm a matching row appears in
   `turnover_requirements` with `distinctEventsCount=0`.
2. Place a **casino/slot bet** – verify turnover does NOT increase.
3. Place a **live sports bet** (stage=2) via turbosports; observe
   `fulfilledAmount` increase and `distinctEventsCount` increase by 1.
4. Place bets on 3 more different live matches – verify `distinctEventsCount=4`.
5. Verify turnover only completes when BOTH amount fulfilled AND 4 distinct events.
6. Send a refund/rollback callback and verify distinct events recalculates properly.
7. Attempt a withdrawal while requirements remain – the form is disabled.
8. Complete turnover and ensure withdrawals submit successfully.

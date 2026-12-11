# STRATEGY.md — mr100 mean reversion

## Rule

For each asset (ETH, SOL, RAY vs BTC), compare this 15-minute candle's close
with the previous candle's close for the same asset, in exact integer basis
points:

- **Buy 100%** when the close fell by more than 100bp versus the previous
  close and the bot currently holds nothing.
- **Sell 100%** when the close has recovered to more than 100bp above the
  dip that triggered the buy (the buy candle's close).
- **Hold** otherwise.

One position at a time; the bot is either fully in one asset or fully in BTC.

## Why

- The fee is 30bp per trade and a typical 15-minute move is only 31–46bp,
  so unthresholded trading bleeds fees. A 100bp threshold keeps trades rare
  and only takes moves large enough to pay the fee and leave an edge.
- 15-minute ETH/SOL returns show negative lag-1 autocorrelation, i.e. a sharp
  drop tends to bounce and a sharp rise tends to fade — hence mean reversion
  (buy the drop, sell the rise), not momentum.
- Full-size trades and a single position keep the equity curve simple and
  the worst drawdown shallow: the score is final BTC × (1 − drawdown), so a
  deep drawdown costs as much as lost BTC.
- No future data: every decision uses only closes already received. No
  fitted times, no practice-window schedule, no randomness — the bot is
  deterministic, so its two grading runs agree.

## Practice-window result (official grade-local, process driver)

- Score 1,043,911,444,078 pBTC; final BTC 1.0565; worst drawdown 1.20%;
  14 trades (ETH 6, SOL 2, RAY 6); fees 0.0433 BTC. Baseline hold scores
  1,000,000,000,000 pBTC with no trades. Two grade-local executions
  reproduced byte for byte.
- Variants tested and rejected on the same window: exit on a single-candle
  rise over 100bp scored 1,024,036,441,079 pBTC with only 3 trades and a
  4.42% drawdown — a higher-variance, less robust profile, so it was not kept.

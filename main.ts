// mr100: full-size mean reversion on 15-minute candles, ETH/SOL/RAY vs BTC.
// A candle-to-candle move over 100bp is the only trigger; anything smaller
// is noise against the 30bp fee, so the bot holds. The move is measured
// inside the candle itself (close vs open), which is the move the next
// candle's open fill can still catch. One position at a time,
// bought whole and sold whole, so total holdings stay in BTC between trades.
// Fills happen at the next candle's open, so a buy decided here is only
// marked held after the decision; the engine rejects a second full-size
// buy while BTC is already deployed, which keeps this one-position rule
// honest even if a fill is skipped (no next candle for the asset).
// No future data is used: every decision reads only closes already seen.
import * as readline from "node:readline";

const THRESHOLD_BP = 100n;

const prevClose = new Map<string, bigint>();
const held = new Set<string>();

function answer(decision: { action: string; pct?: number }): void {
  process.stdout.write(JSON.stringify(decision) + "\n");
}

const rl = readline.createInterface({ input: process.stdin, terminal: false });

rl.on("line", (line: string) => {
  let candle: { asset?: unknown; close?: unknown };
  try {
    candle = JSON.parse(line) as { asset?: unknown; close?: unknown };
  } catch {
    answer({ action: "hold" });
    return;
  }
  const asset = String(candle.asset ?? "");
  const open = BigInt(String(candle.open ?? "0"));
  const close = BigInt(String(candle.close ?? "0"));
  const prev = prevClose.get(asset);
  prevClose.set(asset, close);
  if (prev === undefined || prev === 0n || close === 0n || open === 0n) {
    answer({ action: "hold" });
    return;
  }
  // Integer basis points of this candle's own move, close vs open.
  const moveBp = (close * 10000n) / open - 10000n;
  if (moveBp <= -THRESHOLD_BP && held.size === 0) {
    held.add(asset);
    answer({ action: "buy", pct: 100 });
    return;
  }
  if (moveBp >= THRESHOLD_BP && held.has(asset)) {
    held.delete(asset);
    answer({ action: "sell", pct: 100 });
    return;
  }
  answer({ action: "hold" });
});

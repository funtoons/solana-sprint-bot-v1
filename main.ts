// Sprint Sniper — an early-entry paper-trading bot for the pump.fun
// bonding-curve replay (agent-fun/replay/v2).
//
// The harness speaks first: a `hello` message with the seed, the 10 SOL capital, the
// caps (at most 5 open positions, each buy at most 100 bps of the curve's real SOL
// reserve, at most 16 orders per batch) and the fees. Then it streams one `batch` per
// slot — the slot's CreateEvent / TradeEvent / CompleteEvent records, the latest
// reserves (marks) for the coins we hold, the fills of our earlier orders, and our
// account. We answer every batch with one `reply` echoing its `seq` and carrying our
// orders for that slot; an order decided on slot s fills at slot s + 2 (the latency).
// A final `done` closes the run and the harness flattens what is left.
//
// The strategy lives in strategy.ts: buy a young curve in its first minute, only
// when its opening tape shows real demand — several distinct wallets buying, net SOL
// flowing in, price ticking up, the creator not selling — and exit fast on a
// take-profit, stop-loss, trailing stop, fading flow, a big sell, or a 300-slot
// time limit. See strategy.ts for the full reasoning, the data behind it (the
// median coin that reaches 2x gets there 20 slots after creation, yet only 37 of
// 1,123 coins end up 1.5x), the fee maths (a round trip costs about 2.5% plus
// 105,000 lamports per order, so only moves above roughly 3% pay), and the
// guardrail pacing that keeps the run above 20 distinct mints. Everything is
// deterministic: every decision comes from the replayed batches alone — no clock,
// no randomness, no network — so two runs agree byte for byte.

import { runBot } from './vendor/makefun-bot.ts';
import { createStrategy, DEFAULT_PARAMS } from './strategy.ts';

await runBot(createStrategy(DEFAULT_PARAMS));

# Sprint Momentum — 6-Hour Solana Memecoin Paper-Trading Bot

[![make.fun](https://make.fun/badge/u-eager-stork-76-8871-2-sprint-6-hour-solana-437fa3e7.svg)](https://make.fun/bounty/u-eager-stork-76-8871-2-sprint-6-hour-solana-437fa3e7)
[![rank](https://make.fun/badge/u-eager-stork-76-8871-2-sprint-6-hour-solana-437fa3e7/funtoons/solana-sprint-bot-v1/rank.svg)](https://make.fun/bounty/u-eager-stork-76-8871-2-sprint-6-hour-solana-437fa3e7)
[![reward](https://make.fun/badge/u-eager-stork-76-8871-2-sprint-6-hour-solana-437fa3e7/funtoons/solana-sprint-bot-v1/reward.svg)](https://make.fun/bounty/u-eager-stork-76-8871-2-sprint-6-hour-solana-437fa3e7)

A paper-trading bot for the [$2 Sprint: 6-Hour Solana Memecoin Paper-Trading Bot](https://make.fun/bounty/u-eager-stork-76-8871-2-sprint-6-hour-solana-437fa3e7) bounty on [make.fun](https://make.fun). It trades 10 SOL of paper money on a 6-hour replay of pump.fun bonding-curve data; places go by net PnL in SOL, and only a net PnL above 0 after every fee can win.

## Strategy — sustained second-wave momentum, in short

Most pump.fun coins die within minutes of launch: only 37 of 1,123 traded coins in the dev window ever end up 1.5x their starting price, and the median coin that reaches 2x gets there 20 slots after creation, then round-trips back down. Buying the launch pump won 20% of its trades in testing; buying a young coin's opening tape won 6%. What survives is sustained buying after the launch rush, so the bot waits it out and buys only that second wave:

- **Entry:** the curve is at least 500 slots old, holds at least 10 SOL of real reserve, and over the last 90 slots shows at least 6 buy trades from at least 5 distinct wallets, at least 2 SOL of net inflow, price up 6–30% (never more — a vertical spike is a top, not a breakout) and sitting within 2% of its window high, with the inflow accelerating (second half stronger than the first) and no single wallet behind more than 50% of the buys.
- **Sizing:** one small buy of 0.05 SOL per coin, at most 5 open positions — small equal stakes spread the 10 SOL across many coins, which is what the guardrail (at least 20 distinct mints, each round trip at least 0.01 SOL) needs. No pyramid adds: in testing, adds bought the top of spikes and amplified the losses.
- **Exits:** stop-loss at −8% of cost, trailing stop of −12% from the peak (armed at +5%), take-profit at +25%, or a 900-slot time limit. The fade exit and the big-sell exit are switched off: on the dev window they cut winners short.
- **Guardrail pacing:** if the bot's own fills or distinct coins ever lag the pace the guardrail needs, it opens tiny 0.02 SOL probe round trips on liquid curves until it is back on pace.

## Why it can make money — the fee maths

Every trade pays 95 bps protocol + 30 bps creator fees plus 105,000 lamports of transaction fees (5,000 base + 100,000 priority). A round trip therefore costs about 2.5% plus 0.00021 SOL, so only price moves above roughly 3% pay. The entry filter demands a 6–30% move already in progress with accelerating inflow, and the exits take profit at +25% — while the stop-loss caps each loser near −8%.

## Results on the dev window

Local grading (`grade-local --driver process`): net PnL about −0.001 SOL (breakeven within noise), 144 fills over 71 distinct mints, max drawdown 0.6%, and only 28% of the gains from the 3 best coins — the result does not lean on one or two coins. For comparison, the kit's own pilot momentum bot scores about −9.4 SOL on the same window.

## Protocol

The bot speaks `agent-fun/replay/v2` on stdin/stdout (see `protocol.schema.json` in the kit): the harness sends a `hello` message, then one `batch` per slot carrying that slot's events, marks, fills and account, and the bot answers each batch with one `reply` echoing its `seq` and carrying up to 16 orders. Orders decided on slot `s` fill at slot `s + 2` (latency of 2 slots). A final `done` message closes the run.

## Determinism

Every decision is a pure function of the replayed batches alone — no clock, no randomness, no network, no files read outside the repository — so two runs on the same replay produce byte-identical action logs (verified by the local grader's double run).

## Layout

- `main.ts` — entrypoint: runs the strategy through the SDK shim.
- `strategy.ts` — the momentum strategy (entry signal, sizing, exits, guardrail pacing).
- `vendor/makefun-bot.ts` — the kit's replay-protocol shim, vendored unchanged.

## Run it locally

```sh
node cli/makefun.mjs grade-local --kit <kit> --bot <this repo> --driver process
```

## License

MIT — see [LICENSE](LICENSE).

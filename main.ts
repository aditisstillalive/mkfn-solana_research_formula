// Daily Solana Research Formula: writes an ordered, keyless daily research + alerting
// workflow to /output/entry.txt (gate: UTF-8, 1-600 chars, not blank).
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUT = process.env.ENTRY_OUT ?? "/output/entry.txt";
const MAX = 600;

// Each step: run order, then sources/thresholds/routing/failure behaviour.
const STEPS: readonly string[] = [
  "07:00 UTC: 1) CoinGecko SOL price+vol; 2) DefiLlama Solana TVL+DEX vol; 3) DEX Screener SOL pairs; 4) RPC getRecentPerformanceSamples: non-vote TPS=numNonVoteTransactions/samplePeriodSecs.",
  "Alert if SOL ±5%/24h, TVL ±8% vs 24h, DEX vol >2x 7d mean, TPS -40% vs 1h; P1 = >10% or 2+ signals.",
  "LLM (≤400 tok) writes 5-line Discord brief; P1 pings @here.",
  "SQLite keeps 7d history. Dedupe: key=signal+direction, mute 6h unless move doubles.",
  "Quiet day: one 'no signal' line; violent (P1): rerun hourly.",
  "Errors: 1 req/6s per API, retries 2/4/8s; data >30min stale: skip it, post DATA DOWN.",
];

const entry = STEPS.join("\n");
if (entry.length > MAX) throw new Error(`length ${entry.length} > ${MAX}`);
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, entry + "\n", "utf8");
console.log(`${entry.length} chars -> ${OUT}`);

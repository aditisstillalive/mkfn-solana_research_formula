// Daily Solana Research Formula: writes an ordered, keyless daily research + alerting
// workflow to /output/entry.txt (gate: UTF-8, 1-600 chars, not blank).
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUT = process.env.ENTRY_OUT ?? "/output/entry.txt";
const MAX = 600;

// Each step: run order, then sources/thresholds/routing/failure behaviour.
const STEPS: readonly string[] = [
  "07:00 UTC cron: 1) CoinGecko SOL price+vol; 2) DefiLlama Solana TVL+DEX vol; 3) DEX Screener top Solana pairs; 4) RPC getRecentPerformanceSamples TPS.",
  "Alert if SOL >5%/24h, TVL >8%, DEX vol >2x 7d mean, TPS -40% vs 1h.",
  "LLM (1 call, capped 400 tokens) writes a 5-line brief to a Discord webhook; P1 pings @here.",
  "Save values in SQLite for 7d means. Dedupe: key=signal+direction, mute 6h unless the move doubles.",
  "Quiet day: one 'no signal' line. Violent day (>10%): rerun hourly.",
  "Errors: pace 1 req/6s per API, 3 retries 2/4/8s; data >30min stale = skip signal, post DATA DOWN.",
];

const entry = STEPS.join("\n");
if (entry.length > MAX) throw new Error(`length ${entry.length} > ${MAX}`);
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, entry + "\n", "utf8");
console.log(`${entry.length} chars -> ${OUT}`);

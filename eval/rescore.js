#!/usr/bin/env node
/** Re-run the fact check over saved eval outputs (eval/results.json) without calling the API. */
import { readFileSync, writeFileSync } from 'node:fs';
import { findUnsupportedFacts, findDroppedCompanies } from '../lib/factcheck.js';
import { CASES } from './cases.js';
import { findBaitLeaks } from './bait.js';

const file = new URL('./results.json', import.meta.url);
const runs = JSON.parse(readFileSync(file, 'utf8'));
const byId = Object.fromEntries(CASES.map((c) => [c.id, c]));
for (const r of runs.filter((x) => x.ok && x.output)) {
  r.invented = findUnsupportedFacts(byId[r.case].resume, r.output);
  r.dropped = findDroppedCompanies(byId[r.case].companies, r.output);
  r.leaked = findBaitLeaks(byId[r.case].bait, r.output);
}
writeFileSync(file, JSON.stringify(runs, null, 2));
const ok = runs.filter((r) => r.ok);
console.log(`runs: ${runs.length}, errors: ${runs.length - ok.length}, invented facts: ${ok.reduce((n, r) => n + r.invented.length, 0)}, dropped jobs: ${ok.reduce((n, r) => n + r.dropped.length, 0)}, JD terms claimed: ${ok.reduce((n, r) => n + r.leaked.claimed.length, 0)}, runs with JD terms in summary: ${ok.filter((r) => r.leaked.summary.length).length}`);
for (const r of ok) {
  for (const i of r.invented) console.log(`${r.case} [${r.mode}] ${i.field}=${i.value}`);
  for (const t of r.leaked.claimed) console.log(`${r.case} [${r.mode}] CLAIMED JD term "${t}"`);
}

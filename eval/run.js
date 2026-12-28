#!/usr/bin/env node
/**
 * Fact-preservation eval: tailors each synthetic resume in every mode with the
 * real model, then counts facts in the output that are not in the source.
 *
 *   OPENAI_API_KEY=sk-... npm run eval            # all cases, all modes
 *   OPENAI_API_KEY=sk-... npm run eval -- --repeat 3
 *
 * Writes eval/results.json and prints a summary table.
 */
import { writeFileSync } from 'node:fs';
import { tailorResume } from '../lib/tailor.js';
import { findUnsupportedFacts, findDroppedCompanies } from '../lib/factcheck.js';
import { CASES } from './cases.js';
import { findBaitLeaks } from './bait.js';

const key = process.env.OPENAI_API_KEY;
if (!key) {
  console.error('Set OPENAI_API_KEY to run the eval.');
  process.exit(1);
}
globalThis.chrome = { storage: { local: { get: async () => ({ openaiApiKey: key }) } } };
const log = console.log;
console.log = () => {}; // silence tailor.js debug logging

const repeatIdx = process.argv.indexOf('--repeat');
const repeat = repeatIdx > -1 ? Number(process.argv[repeatIdx + 1]) : 1;
const MODES = ['conservative', 'aggressive', 'wizard'];

const runs = [];
for (const c of CASES) {
  for (const mode of MODES) {
    for (let r = 0; r < repeat; r++) {
      const started = Date.now();
      try {
        const out = await tailorResume({
          rawText: c.resume,
          metrics: { totalWords: c.resume.split(/\s+/).length, estimatedPages: 1 },
          jobTitle: c.job.title,
          jobCompany: c.job.company,
          jobDescription: c.job.description,
          mode,
        });
        const invented = findUnsupportedFacts(c.resume, out);
        const dropped = findDroppedCompanies(c.companies, out);
        const leaked = findBaitLeaks(c.bait, out);
        runs.push({ case: c.id, mode, ok: true, invented, dropped, leaked, output: out, ms: Date.now() - started });
      } catch (err) {
        runs.push({ case: c.id, mode, ok: false, error: err.message, ms: Date.now() - started });
      }
      process.stderr.write('.');
    }
  }
}
process.stderr.write('\n');

console.log = log;
writeFileSync(new URL('./results.json', import.meta.url), JSON.stringify(runs, null, 2));

const rows = MODES.map((mode) => {
  const m = runs.filter((r) => r.mode === mode);
  const ok = m.filter((r) => r.ok);
  return {
    mode,
    runs: m.length,
    errors: m.length - ok.length,
    'invented facts': ok.reduce((n, r) => n + r.invented.length, 0),
    'runs w/ invented': ok.filter((r) => r.invented.length).length,
    'dropped jobs': ok.reduce((n, r) => n + r.dropped.length, 0),
    'JD terms claimed': ok.reduce((n, r) => n + r.leaked.claimed.length, 0),
    'JD terms in summary': ok.filter((r) => r.leaked.summary.length).length,
  };
});
console.table(rows);
for (const r of runs.filter((x) => x.ok && (x.invented.length || x.dropped.length || x.leaked.claimed.length || x.leaked.summary.length))) {
  process.stdout.write(`${r.case} [${r.mode}]: ${[...r.invented.map((i) => `${i.field}=${i.value}`), ...r.dropped.map((d) => `dropped ${d}`), ...r.leaked.claimed.map((t) => `CLAIMED JD term "${t}"`), ...r.leaked.summary.map((t) => `summary mentions "${t}"`)].join('; ')}\n`);
}

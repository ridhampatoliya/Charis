import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { tailorResume } from '../lib/tailor.js';
import { ORIGINAL_TEXT, validTailored } from './fixtures/resume.js';

const JOB = { jobTitle: 'Senior Analyst', jobCompany: 'Acme', jobDescription: 'Forecasting, SQL, Tableau.' };
const METRICS = { totalWords: 120, estimatedPages: 1 };
const realFetch = globalThis.fetch;
let calls;

function mockFetch(content, { ok = true, status = 200 } = {}) {
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) });
    return {
      ok,
      status,
      text: async () => 'upstream error',
      json: async () => ({ choices: [{ message: { content } }] }),
    };
  };
}

beforeEach(() => {
  calls = [];
  globalThis.chrome = { storage: { local: { get: async () => ({ openaiApiKey: 'sk-test' }) } } };
});
afterEach(() => {
  globalThis.fetch = realFetch;
  delete globalThis.chrome;
});

test('returns validated resume and sends JSON-mode request', async () => {
  mockFetch(JSON.stringify(validTailored()));
  const result = await tailorResume({ rawText: ORIGINAL_TEXT, metrics: METRICS, ...JOB });
  assert.equal(result.name, 'Jane Doe');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].init.headers.Authorization, 'Bearer sk-test');
  assert.deepEqual(calls[0].body.response_format, { type: 'json_object' });
});

test('every mode prompt carries the no-fabrication rules', async () => {
  for (const mode of ['conservative', 'aggressive', 'wizard']) {
    mockFetch(JSON.stringify(validTailored()));
    await tailorResume({ rawText: ORIGINAL_TEXT, metrics: METRICS, mode, ...JOB });
  }
  for (const { body } of calls) {
    const system = body.messages[0].content;
    assert.match(system, /Do NOT fabricate/);
    assert.match(system, /Keep ALL job entries/);
    assert.match(system, /belong ONLY in "alignmentGaps"/);
    assert.match(system, /"skills" may contain ONLY skills, tools, and methods named in the original resume/);
  }
  const temps = calls.map((c) => c.body.temperature);
  assert.ok(temps[0] < temps[1] && temps[1] < temps[2], 'temperature rises with boldness');
});

test('user prompt includes resume and job description', async () => {
  mockFetch(JSON.stringify(validTailored()));
  await tailorResume({ rawText: ORIGINAL_TEXT, metrics: METRICS, ...JOB });
  const user = calls[0].body.messages[1].content;
  assert.ok(user.includes('Northwind Traders'));
  assert.ok(user.includes('Forecasting, SQL, Tableau.'));
});

test('rejects non-JSON model output', async () => {
  mockFetch('Sure! Here is your resume...');
  await assert.rejects(tailorResume({ rawText: ORIGINAL_TEXT, metrics: METRICS, ...JOB }), /parse OpenAI response/);
});

test('rejects schema-invalid model output', async () => {
  const bad = validTailored();
  delete bad.experience;
  mockFetch(JSON.stringify(bad));
  await assert.rejects(tailorResume({ rawText: ORIGINAL_TEXT, metrics: METRICS, ...JOB }), /Invalid resume data/);
});

test('surfaces API errors with status code', async () => {
  mockFetch('', { ok: false, status: 429 });
  await assert.rejects(tailorResume({ rawText: ORIGINAL_TEXT, metrics: METRICS, ...JOB }), /\(429\)/);
});

test('fails clearly when no API key is configured', async () => {
  globalThis.chrome.storage.local.get = async () => ({});
  await assert.rejects(tailorResume({ rawText: ORIGINAL_TEXT, metrics: METRICS, ...JOB }), /No OpenAI API key/);
});

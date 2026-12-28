import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findUnsupportedFacts, findDroppedCompanies, extractNumbers, experienceSpanYears } from '../lib/factcheck.js';
import { ORIGINAL_TEXT, validTailored } from './fixtures/resume.js';

test('faithful rewrite has no unsupported facts', () => {
  assert.deepEqual(findUnsupportedFacts(ORIGINAL_TEXT, validTailored()), []);
});

test('flags an invented employer', () => {
  const t = validTailored();
  t.experience[0].company = 'Globex Corporation';
  const issues = findUnsupportedFacts(ORIGINAL_TEXT, t);
  assert.equal(issues.length, 1);
  assert.equal(issues[0].field, 'experience[0].company');
});

test('flags a shifted employment year', () => {
  const t = validTailored();
  t.experience[1].dates = 'Jun 2017 – Feb 2021';
  const issues = findUnsupportedFacts(ORIGINAL_TEXT, t);
  assert.deepEqual(issues.map((i) => i.reason), ['year 2017 not in original resume']);
});

test('flags an inflated metric', () => {
  const t = validTailored();
  t.experience[0].bullets[1] = 'Automated SQL pipelines, cutting close time by 50%';
  const issues = findUnsupportedFacts(ORIGINAL_TEXT, t);
  assert.deepEqual(issues.map((i) => i.value), ['50%']);
});

test('flags a new dollar figure in the summary', () => {
  const t = validTailored();
  t.summary = 'Analyst who drove $10M in savings.';
  assert.deepEqual(findUnsupportedFacts(ORIGINAL_TEXT, t).map((i) => i.value), ['$10M']);
});

test('flags an invented degree and certification', () => {
  const t = validTailored();
  t.education[1].degree = 'MBA, Finance';
  t.certifications.push({ name: 'CFA Level II' });
  const fields = findUnsupportedFacts(ORIGINAL_TEXT, t).map((i) => i.field);
  assert.deepEqual(fields.sort(), ['certifications[1].name', 'education[1].degree']);
});

test('tolerates formatting changes: dashes, thousands separators, case', () => {
  const t = validTailored();
  t.experience[0].company = 'NORTHWIND TRADERS';
  t.experience[1].bullets[0] = 'Owned 1,200 SKU pricing model';
  assert.deepEqual(findUnsupportedFacts(ORIGINAL_TEXT, t), []);
});

test('detects dropped job entries', () => {
  const t = validTailored();
  t.experience.pop();
  assert.deepEqual(findDroppedCompanies(['Northwind Traders', 'Contoso Ltd'], t), ['Contoso Ltd']);
});

test('extractNumbers skips bare years', () => {
  assert.deepEqual(extractNumbers('In 2021 grew revenue 35% to $2.5M across 1,200 SKUs, 3x faster'), ['35%', '$2.5M', '1,200', '3x']);
});

const NOW = { now: new Date('2026-12-27') };

test('experience span runs from earliest range start to Present', () => {
  // Jun 2018 - Present, as of 2026 -> 8 years; education years are not ranges.
  assert.equal(experienceSpanYears(ORIGINAL_TEXT, NOW.now), 8);
});

test('allows years-of-experience claims supported by dates', () => {
  const t = validTailored();
  t.summary = 'Analyst with 6+ years of forecasting and 8 years in data.';
  assert.deepEqual(findUnsupportedFacts(ORIGINAL_TEXT, t, NOW), []);
});

test('flags years-of-experience claims longer than the dates support', () => {
  const t = validTailored();
  t.summary = 'Analyst with 12+ years of forecasting experience.';
  assert.deepEqual(findUnsupportedFacts(ORIGINAL_TEXT, t, NOW).map((i) => i.value), ['12+']);
});

test('a bare unsupported number is still flagged', () => {
  const t = validTailored();
  t.summary = 'Analyst who managed 7+ direct reports.';
  assert.deepEqual(findUnsupportedFacts(ORIGINAL_TEXT, t, NOW).map((i) => i.value), ['7+']);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateResumeData, countResumeWords } from '../lib/schema.js';
import { validTailored } from './fixtures/resume.js';

test('accepts a complete resume', () => {
  const result = validateResumeData(validTailored());
  assert.equal(result.valid, true);
});

test('rejects non-objects', () => {
  assert.equal(validateResumeData(null).valid, false);
  assert.equal(validateResumeData('resume').valid, false);
});

for (const field of ['name', 'contact', 'summary', 'experience', 'education', 'skills', 'alignmentGaps', 'totalWords', 'changes']) {
  test(`rejects missing ${field}`, () => {
    const data = validTailored();
    delete data[field];
    const result = validateResumeData(data);
    assert.equal(result.valid, false);
    assert.match(result.error, new RegExp(field));
  });
}

test('rejects experience entry without bullets', () => {
  const data = validTailored();
  data.experience[1].bullets = [];
  assert.match(validateResumeData(data).error, /experience\[1\]\.bullets/);
});

test('rejects experience entry without dates', () => {
  const data = validTailored();
  data.experience[0].dates = '  ';
  assert.match(validateResumeData(data).error, /experience\[0\]\.dates/);
});

test('rejects skills given as an array', () => {
  const data = validTailored();
  data.skills = ['SQL'];
  assert.match(validateResumeData(data).error, /skills/);
});

test('rejects non-numeric totalWords', () => {
  const data = validTailored();
  data.totalWords = 'about 500';
  assert.match(validateResumeData(data).error, /totalWords/);
});

test('countResumeWords counts nested strings', () => {
  assert.equal(countResumeWords({ a: 'one two', b: ['three', { c: 'four five' }] }), 5);
  assert.equal(countResumeWords(null), 0);
});

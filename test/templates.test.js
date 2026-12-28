import { test } from 'node:test';
import assert from 'node:assert/strict';
import { jsPDF } from 'jspdf';
import { renderClassic } from '../lib/templates/classic.js';
import { renderModern } from '../lib/templates/modern.js';
import { renderCompact } from '../lib/templates/compact.js';
import { renderExecutive } from '../lib/templates/executive.js';
import { validTailored } from './fixtures/resume.js';

const TEMPLATES = { classic: renderClassic, modern: renderModern, compact: renderCompact, executive: renderExecutive };

/** Visible text of an uncompressed jsPDF document (justified text is emitted word by word). */
function pdfText(doc) {
  const runs = doc.output().match(/\((?:[^()\\]|\\.)*\) Tj/g) || [];
  return runs.map((r) => r.slice(1, -4).replace(/\\([()\\])/g, '$1')).join(' ').replace(/\s+/g, ' ').toLowerCase();
}

function render(fn, data) {
  const doc = new jsPDF({ unit: 'pt', format: 'letter', orientation: 'portrait' });
  fn(doc, data, 1);
  return doc;
}

for (const [name, fn] of Object.entries(TEMPLATES)) {
  test(`${name}: renders a one-page PDF containing the candidate's facts`, () => {
    const doc = render(fn, validTailored());
    assert.equal(doc.getNumberOfPages(), 1);
    assert.ok(doc.output().startsWith('%PDF-'));
    const text = pdfText(doc);
    for (const fact of ['Jane Doe', 'Northwind Traders', 'Contoso Ltd', 'Texas A&M University', '35%', '$2.5M']) {
      assert.ok(text.includes(fact.toLowerCase()), `missing "${fact}"`);
    }
  });

  test(`${name}: still fits one page with a long resume`, () => {
    const data = validTailored();
    for (const exp of data.experience) {
      exp.bullets = Array.from({ length: 6 }, (_, i) => `${exp.bullets[i % exp.bullets.length]} and partnered cross-functionally on delivery`);
    }
    assert.equal(render(fn, data).getNumberOfPages(), 1);
  });
}

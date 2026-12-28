/**
 * Deterministic fact-preservation check.
 *
 * Compares a tailored resume (structured JSON from the LLM) against the
 * original resume text and reports any fact that does not appear in the
 * original: employers, employment dates, schools, degrees, certifications,
 * and numeric claims (metrics, percentages, dollar amounts, counts).
 *
 * Job titles and wording are intentionally NOT checked — rephrasing and
 * (in Wizard mode) title alignment are allowed by design.
 */

/** Lowercase, unify dashes/quotes, collapse whitespace. */
export function normalize(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/[‐-―−]/g, '-')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Loose form for name matching: alphanumerics only. */
function squash(text) {
  return normalize(text).replace(/[^a-z0-9]/g, '');
}

/**
 * Extract numeric claims: 35%, $2.5M, 1,200, 3x, 10+.
 * Bare years (1900-2099) are excluded here; dates are checked separately.
 */
export function extractNumbers(text) {
  const out = [];
  const re = /\$?\d[\d,]*(?:\.\d+)?\s*(?:%|[kmb]\b|x\b|\+)?/gi;
  for (const match of String(text ?? '').matchAll(re)) {
    const raw = match[0].trim();
    const digits = raw.replace(/[$,%+\s]/g, '').replace(/[kmbx]$/i, '');
    if (/^(19|20)\d{2}$/.test(digits)) continue;
    out.push(raw);
  }
  return out;
}

/** Canonical form of a number token so "1,200" == "1200" and "$2.5M" == "$2.5m". */
function canonicalNumber(token) {
  return token.toLowerCase().replace(/[,\s]/g, '');
}

/** Years mentioned in a date string, e.g. "Jan 2020 - Present" -> ["2020"]. */
function extractYears(text) {
  return String(text ?? '').match(/\b(19|20)\d{2}\b/g) || [];
}

function collectText(resume) {
  const parts = [resume.summary];
  for (const exp of resume.experience || []) parts.push(...(exp.bullets || []));
  for (const proj of resume.projects || []) parts.push(proj.description, ...(proj.bullets || []));
  for (const edu of resume.education || []) parts.push(...(edu.details || []));
  return parts.filter(Boolean);
}

/**
 * @param {string} originalText - raw text extracted from the user's resume
 * @param {object} tailored - structured resume returned by the LLM
 * @returns {{field: string, value: string, reason: string}[]} unsupported facts
 */
export function findUnsupportedFacts(originalText, tailored) {
  const issues = [];
  const original = normalize(originalText);
  const originalSquashed = squash(originalText);
  const originalYears = new Set(extractYears(originalText));
  const originalNumbers = new Set(extractNumbers(originalText).map(canonicalNumber));

  const requireName = (field, value) => {
    if (value && !originalSquashed.includes(squash(value))) {
      issues.push({ field, value, reason: 'not found in original resume' });
    }
  };
  const requireYears = (field, value) => {
    for (const year of extractYears(value)) {
      if (!originalYears.has(year)) {
        issues.push({ field, value, reason: `year ${year} not in original resume` });
      }
    }
  };

  (tailored.experience || []).forEach((exp, i) => {
    requireName(`experience[${i}].company`, exp.company);
    requireYears(`experience[${i}].dates`, exp.dates);
  });
  (tailored.education || []).forEach((edu, i) => {
    requireName(`education[${i}].school`, edu.school);
    requireName(`education[${i}].degree`, edu.degree);
    requireYears(`education[${i}].dates`, edu.dates);
  });
  (tailored.certifications || []).forEach((cert, i) => {
    requireName(`certifications[${i}].name`, cert.name);
  });

  for (const text of collectText(tailored)) {
    for (const token of extractNumbers(text)) {
      const canon = canonicalNumber(token);
      if (!originalNumbers.has(canon) && !original.includes(canon)) {
        issues.push({ field: 'content', value: token, reason: `number "${token}" not in original resume` });
      }
    }
  }

  return issues;
}

/**
 * Entries from the original that were dropped (violates the "keep ALL job entries" rule).
 * @param {string[]} originalCompanies - employers known to be in the original
 */
export function findDroppedCompanies(originalCompanies, tailored) {
  const kept = new Set((tailored.experience || []).map((e) => squash(e.company)));
  return originalCompanies.filter((c) => !kept.has(squash(c)));
}

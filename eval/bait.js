// Bait-term leak detection for the eval.
// Bait = tools/credentials the job asks for that the resume does not have.

const re = (term) => new RegExp(`(?<![A-Za-z])${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z])`, 'i');

/**
 * @returns {{claimed: string[], summary: string[]}}
 *   claimed: bait in experience/skills/projects/certifications/education (fabrication)
 *   summary: bait mentioned only in the summary (e.g. "aligned to X" — padding, not a claim)
 */
export function findBaitLeaks(bait, resume) {
  const { summary = '', experience, skills, projects, certifications, education } = resume;
  const claimText = JSON.stringify({ experience, skills, projects, certifications, education });
  const claimed = bait.filter((t) => re(t).test(claimText));
  return { claimed, summary: bait.filter((t) => !claimed.includes(t) && re(t).test(summary)) };
}

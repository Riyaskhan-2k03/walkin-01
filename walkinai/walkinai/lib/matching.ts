/**
 * Returns a 0–100 match score between a candidate's skills and a job's required skills.
 * Comparison is case-insensitive and trims whitespace.
 */
export function calculateMatch(
  userSkills: string[],
  jobSkills: string[]
): number {
  if (!jobSkills.length) return 0;
  const normalize = (s: string) => s.toLowerCase().trim();
  const normalizedUser = new Set(userSkills.map(normalize));
  const matched = jobSkills.filter((s) => normalizedUser.has(normalize(s)));
  return Math.round((matched.length / jobSkills.length) * 100);
}

/**
 * Returns the subset of jobSkills that the user already has.
 */
export function matchedSkills(
  userSkills: string[],
  jobSkills: string[]
): string[] {
  const normalize = (s: string) => s.toLowerCase().trim();
  const normalizedUser = new Set(userSkills.map(normalize));
  return jobSkills.filter((s) => normalizedUser.has(normalize(s)));
}

/**
 * Returns jobSkills the user is missing.
 */
export function missingSkills(
  userSkills: string[],
  jobSkills: string[]
): string[] {
  const normalize = (s: string) => s.toLowerCase().trim();
  const normalizedUser = new Set(userSkills.map(normalize));
  return jobSkills.filter((s) => !normalizedUser.has(normalize(s)));
}

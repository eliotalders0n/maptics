/**
 * Verification — Name Matching Algorithm
 *
 * Compares names using Levenshtein distance for fuzzy matching.
 * Used by identity verification providers to validate names.
 */

const BUSINESS_SUFFIXES = [
  " LIMITED", " LTD", " LLC", " INC", " INCORPORATED",
  " PLC", " CO", " COMPANY", " CORPORATION", " CORP",
];

/**
 * Normalize a name for comparison.
 */
function normalizeName(name) {
  if (!name) return "";

  let normalized = name.toUpperCase().trim();

  for (const suffix of BUSINESS_SUFFIXES) {
    if (normalized.endsWith(suffix)) {
      normalized = normalized.slice(0, -suffix.length).trim();
    }
  }

  normalized = normalized.replace(/[^A-Z0-9 ]/g, "");
  normalized = normalized.replace(/\s+/g, " ").trim();

  return normalized;
}

/**
 * Levenshtein distance between two strings.
 */
function levenshteinDistance(str1, str2) {
  const len1 = str1.length;
  const len2 = str2.length;

  if (len1 === 0) return len2;
  if (len2 === 0) return len1;

  const matrix = [];

  for (let i = 0; i <= len2; i++) matrix[i] = [i];
  for (let j = 0; j <= len1; j++) matrix[0][j] = j;

  for (let i = 1; i <= len2; i++) {
    for (let j = 1; j <= len1; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1,
        );
      }
    }
  }

  return matrix[len2][len1];
}

/**
 * Similarity percentage between two names (0–100).
 */
function calculateSimilarity(name1, name2) {
  const n1 = normalizeName(name1);
  const n2 = normalizeName(name2);

  if (n1 === n2) return 100;

  const maxLen = Math.max(n1.length, n2.length);
  if (maxLen === 0) return 0;

  const distance = levenshteinDistance(n1, n2);
  return Math.round(((maxLen - distance) / maxLen) * 100);
}

/**
 * Match a verified name against a user-provided name.
 *
 * @param {string} verifiedName — name from the authority/provider
 * @param {string} userName     — user-provided name
 * @param {object} [thresholds] — { strong: 85, review: 70 }
 * @returns {{ status: string, confidence: number, reason: string }}
 */
function matchName(verifiedName, userName, thresholds) {
  const { strong = 85, review = 70 } = thresholds || {};

  if (!verifiedName || !userName) {
    return { status: "failed", confidence: 0, reason: "Missing name data" };
  }

  const similarity = calculateSimilarity(verifiedName, userName);

  if (similarity >= strong) {
    return { status: "verified", confidence: similarity, reason: "Strong name match" };
  }
  if (similarity >= review) {
    return { status: "manual_review", confidence: similarity, reason: "Close match — requires manual review" };
  }
  return { status: "failed", confidence: similarity, reason: "Name mismatch" };
}

/**
 * Match a verified name against multiple name sources and return the best.
 *
 * @param {string} verifiedName
 * @param {{ userName: string, documentName?: string }} sources
 * @param {object} [thresholds]
 */
function matchNames(verifiedName, sources, thresholds) {
  const { userName, documentName } = sources;

  const userMatch = matchName(verifiedName, userName, thresholds);

  if (!documentName) {
    return { ...userMatch, matchedAgainst: "userName" };
  }

  const docMatch = matchName(verifiedName, documentName, thresholds);

  if (userMatch.confidence >= docMatch.confidence) {
    return { ...userMatch, matchedAgainst: "userName" };
  }
  return { ...docMatch, matchedAgainst: "documentName" };
}

module.exports = {
  normalizeName,
  levenshteinDistance,
  calculateSimilarity,
  matchName,
  matchNames,
};

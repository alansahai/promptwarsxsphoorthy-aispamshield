function initMatrix(lenA: number, lenB: number): Int32Array {
  const cols = lenB + 1;
  const dp = new Int32Array((lenA + 1) * cols);
  for (let i = 0; i <= lenA; i += 1) dp[i * cols] = i;
  for (let j = 0; j <= lenB; j += 1) dp[j] = j;
  return dp;
}

function stepCell(
  dp: Int32Array,
  cols: number,
  coords: { i: number; j: number; sameChar: boolean; transposed: boolean },
): number {
  const { i, j, sameChar, transposed } = coords;
  const cost = sameChar ? 0 : 1;
  const best = Math.min(
    (dp[(i - 1) * cols + j] ?? 0) + 1,
    (dp[i * cols + (j - 1)] ?? 0) + 1,
    (dp[(i - 1) * cols + (j - 1)] ?? 0) + cost,
  );
  if (!transposed) return best;
  return Math.min(best, (dp[(i - 2) * cols + (j - 2)] ?? 0) + 1);
}

/**
 * Computes Damerau-Levenshtein edit distance between two lowercase strings.
 * Treats adjacent character transpositions (e.g. "hdfc" -> "hfcd") as a single edit.
 */
export function damerauLevenshtein(source: string, target: string): number {
  const a = source.toLowerCase();
  const b = target.toLowerCase();
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const cols = b.length + 1;
  const dp = initMatrix(a.length, b.length);

  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const transposed = i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1];
      dp[i * cols + j] = stepCell(dp, cols, { i, j, sameChar: a[i - 1] === b[j - 1], transposed });
    }
  }
  return dp[a.length * cols + b.length] ?? Math.max(a.length, b.length);
}

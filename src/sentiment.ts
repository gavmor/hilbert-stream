const posWords = new Set([
  'good', 'great', 'awesome', 'excellent', 'love', 'best', 'happy', 'agree', 'thanks',
  'cool', 'nice', 'yes', 'right', 'better', 'interesting', 'valuable', 'smart', 'fix',
]);
const negWords = new Set([
  'bad', 'terrible', 'hate', 'worst', 'sad', 'disagree', 'wrong', 'fail', 'stupid',
  'error', 'bug', 'issue', 'no', 'never', 'worse', 'problem', 'awful', 'broken', 'false',
]);

export function analyzeSentiment(text: string): number {
  const words = text.toLowerCase().match(/\b\w+\b/g) || [];
  let score = 0;
  let totalAnalyzed = 0;
  words.forEach((w) => {
    if (posWords.has(w)) {
      score += 1;
      totalAnalyzed++;
    } else if (negWords.has(w)) {
      score -= 1;
      totalAnalyzed++;
    }
  });
  if (totalAnalyzed === 0) return 0;
  // Map slightly to ensure we use the full spectrum, clamped between -1 and 1
  const finalScore = score / Math.max(1, Math.sqrt(words.length) * 0.5);
  return Math.max(-1, Math.min(1, finalScore));
}

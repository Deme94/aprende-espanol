const ACCENT_MAP: Record<string, string> = {
  á: 'a',
  é: 'e',
  í: 'i',
  ó: 'o',
  ú: 'u',
  ü: 'u',
  à: 'a',
  è: 'e',
  ì: 'i',
  ò: 'o',
  ù: 'u',
};

export function stripAccentsPreservingNtilde(text: string): string {
  return text.replace(/[áéíóúüàèìòù]/gi, (ch) => {
    const lower = ch.toLowerCase();
    const mapped = ACCENT_MAP[lower] ?? lower;
    return ch === lower ? mapped : mapped.toUpperCase();
  });
}

export function normalizeSpanish(text: string, keepAccents = false): string {
  let result = text
    .toLowerCase()
    .replace(/[¿?¡!.,;:"""'’`´«»()[\]{}—–\-_/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!keepAccents) {
    result = stripAccentsPreservingNtilde(result);
  }
  return result;
}

export interface AnswerCheckResult {
  isCorrect: boolean;
  accentWarning: boolean;
  expected: string;
}

export function checkWrittenAnswer(input: string, accepted: string[]): AnswerCheckResult {
  const safeExpected = accepted[0] ?? '';
  const strictInput = normalizeSpanish(input, true);
  const looseInput = normalizeSpanish(input, false);

  if (!looseInput) {
    return { isCorrect: false, accentWarning: false, expected: safeExpected };
  }

  for (const candidate of accepted) {
    if (normalizeSpanish(candidate, true) === strictInput) {
      return { isCorrect: true, accentWarning: false, expected: candidate };
    }
  }

  for (const candidate of accepted) {
    if (normalizeSpanish(candidate, false) === looseInput) {
      return { isCorrect: true, accentWarning: true, expected: candidate };
    }
  }

  return { isCorrect: false, accentWarning: false, expected: safeExpected };
}

export interface SpokenWordDiff {
  word: string;
  matched: boolean;
}

export interface SpokenEvaluationResult {
  bestTranscript: string;
  score: number;
  passed: boolean;
  wordDiff: SpokenWordDiff[];
}

function similarityTokens(text: string): string[] {
  return normalizeSpanish(text, false)
    .split(' ')
    .filter(Boolean);
}

export function evaluateSpokenSpanish(
  expected: string,
  transcripts: string[]
): SpokenEvaluationResult {
  const expectedDisplayWords = expected
    .replace(/[¿?¡!.,;:"""«»()]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const expectedTokens = similarityTokens(expected);

  if (expectedTokens.length === 0) {
    return {
      bestTranscript: transcripts[0] ?? '',
      score: 100,
      passed: true,
      wordDiff: [],
    };
  }

  const candidates = transcripts.filter((t) => t.trim().length > 0);
  if (candidates.length === 0) {
    return {
      bestTranscript: '',
      score: 0,
      passed: false,
      wordDiff: expectedDisplayWords.map((word) => ({ word, matched: false })),
    };
  }

  let bestResult: SpokenEvaluationResult | null = null;

  for (const raw of candidates) {
    const spokenTokens = similarityTokens(raw);
    const remaining = new Map<string, number>();
    for (const tok of spokenTokens) {
      remaining.set(tok, (remaining.get(tok) ?? 0) + 1);
    }

    let matchedCount = 0;
    const wordDiff: SpokenWordDiff[] = expectedDisplayWords.map((displayWord, idx) => {
      const token = expectedTokens[idx] ?? normalizeSpanish(displayWord, false);
      const count = remaining.get(token) ?? 0;
      if (count > 0) {
        remaining.set(token, count - 1);
        matchedCount += 1;
        return { word: displayWord, matched: true };
      }
      return { word: displayWord, matched: false };
    });

    const score = Math.round((matchedCount / expectedTokens.length) * 100);
    const candidateResult: SpokenEvaluationResult = {
      bestTranscript: raw.trim(),
      score,
      passed: score >= 75,
      wordDiff,
    };

    if (!bestResult || candidateResult.score > bestResult.score) {
      bestResult = candidateResult;
    }
  }

  return bestResult!;
}

export function deterministicShuffle<T>(items: T[], seed: string): T[] {
  const arr = [...items];
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const rand = () => {
    hash += 0x6d2b79f5;
    let t = hash;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Avoid returning identical order when > 1 element
  if (arr.length > 1 && arr.every((v, idx) => v === items[idx])) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

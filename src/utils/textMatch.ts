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

export type SpokenMatchStatus = 'exact' | 'near' | 'miss';

export interface SpokenSyllableDiff {
  text: string;
  status: SpokenMatchStatus;
}

export interface SpokenWordDiff {
  word: string;
  matched: boolean;
  status: SpokenMatchStatus;
  heard?: string;
  syllables: SpokenSyllableDiff[];
}

export interface SpokenEvaluationResult {
  bestTranscript: string;
  score: number;
  passed: boolean;
  wordDiff: SpokenWordDiff[];
  summaryZh: string;
}

const STRONG_VOWELS = new Set(['a', 'e', 'o', 'á', 'é', 'ó']);
const ACCENTED_WEAK_VOWELS = new Set(['í', 'ú']);
const ALL_VOWELS = new Set(['a', 'e', 'i', 'o', 'u', 'á', 'é', 'í', 'ó', 'ú', 'ü']);
const INSEPARABLE_CLUSTERS = new Set([
  'bl', 'br', 'cl', 'cr', 'dr', 'fl', 'fr', 'gl', 'gr', 'pl', 'pr', 'tr',
]);

interface SpanishAtom {
  text: string;
  isVowel: boolean;
}

function tokenizeSpanishAtoms(word: string): SpanishAtom[] {
  const atoms: SpanishAtom[] = [];
  let i = 0;
  while (i < word.length) {
    const ch = word[i];
    const lo = ch.toLowerCase();
    const nextLo = word[i + 1]?.toLowerCase() ?? '';
    const thirdLo = word[i + 2]?.toLowerCase() ?? '';

    if (
      (lo === 'c' && nextLo === 'h') ||
      (lo === 'l' && nextLo === 'l') ||
      (lo === 'r' && nextLo === 'r')
    ) {
      atoms.push({ text: word.slice(i, i + 2), isVowel: false });
      i += 2;
      continue;
    }

    if ((lo === 'q' || lo === 'g') && nextLo === 'u' && (thirdLo === 'e' || thirdLo === 'i' || thirdLo === 'é' || thirdLo === 'í')) {
      atoms.push({ text: word.slice(i, i + 2), isVowel: false });
      i += 2;
      continue;
    }

    atoms.push({ text: ch, isVowel: ALL_VOWELS.has(lo) });
    i += 1;
  }
  return atoms;
}

export function splitSpanishSyllables(word: string): string[] {
  const clean = word.replace(/[¿?¡!.,;:"""'’`´«»()[\]{}—–\-_/]/g, '').trim();
  if (!clean) return [];
  const atoms = tokenizeSpanishAtoms(clean);
  const vowelIdx: number[] = [];
  atoms.forEach((a, idx) => {
    if (a.isVowel) vowelIdx.push(idx);
  });
  if (vowelIdx.length <= 1) return [clean];

  const splits = new Set<number>();
  for (let k = 0; k < vowelIdx.length - 1; k++) {
    const v1 = vowelIdx[k];
    const v2 = vowelIdx[k + 1];
    const cCount = v2 - v1 - 1;

    if (cCount === 0) {
      const a = atoms[v1].text.toLowerCase();
      const b = atoms[v2].text.toLowerCase();
      const isHiatus =
        (STRONG_VOWELS.has(a) && STRONG_VOWELS.has(b)) ||
        ACCENTED_WEAK_VOWELS.has(a) ||
        ACCENTED_WEAK_VOWELS.has(b);
      if (isHiatus) splits.add(v2);
    } else if (cCount === 1) {
      splits.add(v1 + 1);
    } else if (cCount === 2) {
      const pair = `${atoms[v1 + 1].text}${atoms[v1 + 2].text}`.toLowerCase();
      if (INSEPARABLE_CLUSTERS.has(pair)) {
        splits.add(v1 + 1);
      } else {
        splits.add(v1 + 2);
      }
    } else {
      const lastTwo = `${atoms[v2 - 2].text}${atoms[v2 - 1].text}`.toLowerCase();
      if (INSEPARABLE_CLUSTERS.has(lastTwo)) {
        splits.add(v2 - 2);
      } else {
        splits.add(v2 - 1);
      }
    }
  }

  const syllables: string[] = [];
  let buf = '';
  atoms.forEach((a, idx) => {
    if (splits.has(idx) && buf) {
      syllables.push(buf);
      buf = '';
    }
    buf += a.text;
  });
  if (buf) syllables.push(buf);
  return syllables;
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) => {
    const row = new Array<number>(n + 1).fill(0);
    row[0] = i;
    return row;
  });
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function normalizedSimilarity(a: string, b: string): number {
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;
  return 1 - levenshtein(a, b) / maxLen;
}

function alignSyllablesForNearWord(expectedWord: string, spokenWord: string): SpokenSyllableDiff[] {
  const expSyls = splitSpanishSyllables(expectedWord);
  const spkSyls = splitSpanishSyllables(spokenWord);
  if (expSyls.length === 0) return [];
  if (spkSyls.length === 0) return expSyls.map((text) => ({ text, status: 'miss' }));

  const m = expSyls.length;
  const n = spkSyls.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  const dir: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    dp[i][0] = i * -10;
    dir[i][0] = 1;
  }
  for (let j = 1; j <= n; j++) {
    dp[0][j] = j * -10;
    dir[0][j] = 2;
  }

  const pairScore = (e: string, s: string): { status: SpokenMatchStatus; score: number } => {
    const en = normalizeSpanish(e, false);
    const sn = normalizeSpanish(s, false);
    if (en === sn) return { status: 'exact', score: 100 };
    if (normalizedSimilarity(en, sn) >= 0.5) return { status: 'near', score: 50 };
    return { status: 'miss', score: -20 };
  };

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const p = pairScore(expSyls[i - 1], spkSyls[j - 1]);
      const diag = dp[i - 1][j - 1] + p.score;
      const up = dp[i - 1][j] - 10;
      const left = dp[i][j - 1] - 10;
      if (diag >= up && diag >= left) {
        dp[i][j] = diag;
        dir[i][j] = 3;
      } else if (up >= left) {
        dp[i][j] = up;
        dir[i][j] = 1;
      } else {
        dp[i][j] = left;
        dir[i][j] = 2;
      }
    }
  }

  const out: SpokenSyllableDiff[] = [];
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && dir[i][j] === 3) {
      const p = pairScore(expSyls[i - 1], spkSyls[j - 1]);
      out.push({ text: expSyls[i - 1], status: p.status });
      i -= 1;
      j -= 1;
    } else if (i > 0 && (j === 0 || dir[i][j] === 1)) {
      out.push({ text: expSyls[i - 1], status: 'miss' });
      i -= 1;
    } else {
      j -= 1;
    }
  }
  return out.reverse();
}

function similarityTokens(text: string): string[] {
  return normalizeSpanish(text, false)
    .split(' ')
    .filter(Boolean);
}

function buildSummaryZh(wordDiff: SpokenWordDiff[]): string {
  const issues = wordDiff.filter((w) => w.status !== 'exact');
  if (issues.length === 0) {
    return '发音非常准确，所有音节都清晰到位！';
  }
  const highlighted = issues
    .slice(0, 4)
    .map((w) => {
      const badSyls = w.syllables.filter((s) => s.status !== 'exact').map((s) => s.text);
      return badSyls.length > 0 && badSyls.length < w.syllables.length
        ? `${w.word}（${badSyls.join('·')}）`
        : w.word;
    })
    .join('、');
  return `重点重读标黄/标红音节：${highlighted}`;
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
      summaryZh: '发音非常准确，所有音节都清晰到位！',
    };
  }

  const candidates = transcripts.filter((t) => t.trim().length > 0);
  if (candidates.length === 0) {
    const missed: SpokenWordDiff[] = expectedDisplayWords.map((word) => ({
      word,
      matched: false,
      status: 'miss',
      syllables: splitSpanishSyllables(word).map((text) => ({ text, status: 'miss' })),
    }));
    return {
      bestTranscript: '',
      score: 0,
      passed: false,
      wordDiff: missed,
      summaryZh: buildSummaryZh(missed),
    };
  }

  let bestResult: SpokenEvaluationResult | null = null;
  const GAP_PENALTY = -10;

  for (const raw of candidates) {
    const spokenDisplayWords = raw
      .replace(/[¿?¡!.,;:"""«»()]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);
    const spokenTokens = similarityTokens(raw);
    const m = expectedTokens.length;
    const n = spokenTokens.length;

    const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
    const dir: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));

    for (let i = 1; i <= m; i++) {
      dp[i][0] = i * GAP_PENALTY;
      dir[i][0] = 1;
    }
    for (let j = 1; j <= n; j++) {
      dp[0][j] = j * GAP_PENALTY;
      dir[0][j] = 2;
    }

    const evalPair = (eTok: string, sTok: string): { status: SpokenMatchStatus; credit: number; dpScore: number } => {
      if (eTok === sTok) return { status: 'exact', credit: 1.0, dpScore: 100 };
      const sim = normalizedSimilarity(eTok, sTok);
      if (sim >= 0.55) return { status: 'near', credit: 0.6, dpScore: Math.round(sim * 80) };
      return { status: 'miss', credit: 0.0, dpScore: -20 };
    };

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const p = evalPair(expectedTokens[i - 1], spokenTokens[j - 1]);
        const diag = dp[i - 1][j - 1] + p.dpScore;
        const up = dp[i - 1][j] + GAP_PENALTY;
        const left = dp[i][j - 1] + GAP_PENALTY;
        if (diag >= up && diag >= left) {
          dp[i][j] = diag;
          dir[i][j] = 3;
        } else if (up >= left) {
          dp[i][j] = up;
          dir[i][j] = 1;
        } else {
          dp[i][j] = left;
          dir[i][j] = 2;
        }
      }
    }

    const wordDiff: SpokenWordDiff[] = [];
    let totalCredit = 0;
    let i = m;
    let j = n;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && dir[i][j] === 3) {
        const displayWord = expectedDisplayWords[i - 1] ?? expectedTokens[i - 1];
        const heardWord = spokenDisplayWords[j - 1] ?? spokenTokens[j - 1];
        const p = evalPair(expectedTokens[i - 1], spokenTokens[j - 1]);
        totalCredit += p.credit;
        const syls =
          p.status === 'exact'
            ? splitSpanishSyllables(displayWord).map((text) => ({ text, status: 'exact' as const }))
            : p.status === 'near'
              ? alignSyllablesForNearWord(displayWord, heardWord)
              : splitSpanishSyllables(displayWord).map((text) => ({ text, status: 'miss' as const }));
        wordDiff.push({
          word: displayWord,
          matched: p.status === 'exact',
          status: p.status,
          heard: p.status === 'exact' ? undefined : heardWord,
          syllables: syls,
        });
        i -= 1;
        j -= 1;
      } else if (i > 0 && (j === 0 || dir[i][j] === 1)) {
        const displayWord = expectedDisplayWords[i - 1] ?? expectedTokens[i - 1];
        wordDiff.push({
          word: displayWord,
          matched: false,
          status: 'miss',
          syllables: splitSpanishSyllables(displayWord).map((text) => ({ text, status: 'miss' })),
        });
        i -= 1;
      } else {
        j -= 1;
      }
    }

    wordDiff.reverse();
    const score = Math.round((totalCredit / expectedTokens.length) * 100);
    const candidateResult: SpokenEvaluationResult = {
      bestTranscript: raw.trim(),
      score,
      passed: score >= 75,
      wordDiff,
      summaryZh: buildSummaryZh(wordDiff),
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

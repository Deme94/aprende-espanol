import { ALL_LESSONS } from '../data/curriculum';
import { ALL_VOCAB_BANK_ITEMS } from '../data/vocabBank';
import type {
  CefrLevel,
  Exercise,
  FillBlankExercise,
  Lesson,
  ListeningChoiceExercise,
  MatchingExercise,
  MultipleChoiceExercise,
  ProgressState,
  VocabItem,
  WordOrderExercise,
} from '../types/curriculum';
import { deterministicShuffle } from './textMatch';

function getPrimaryTerm(vocab: VocabItem): string {
  return vocab.es.split('/')[0].replace(/\(.*?\)/g, '').trim();
}

function getSpeakableTerm(vocab: VocabItem): string {
  if (vocab.es.includes('/')) {
    return vocab.es;
  }
  return vocab.article ? `${vocab.article} ${vocab.es}` : vocab.es;
}

function pickDistractors<T extends { es: string; zh: string }>(
  pool: T[],
  excludeEs: string,
  excludeZh: string,
  count: number,
  seed: string
): T[] {
  const seenEs = new Set([excludeEs.toLowerCase()]);
  const seenZh = new Set([excludeZh.toLowerCase()]);
  const candidates: T[] = [];
  for (const item of pool) {
    const e = item.es.toLowerCase();
    const z = item.zh.toLowerCase();
    if (!seenEs.has(e) && !seenZh.has(z)) {
      seenEs.add(e);
      seenZh.add(z);
      candidates.push(item);
    }
  }
  return deterministicShuffle(candidates, seed).slice(0, count);
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function makeClozeFromVocab(
  vocab: VocabItem,
  pool: { es: string; zh: string }[],
  id: string,
  withWordBank: boolean
): FillBlankExercise | null {
  const term = getPrimaryTerm(vocab);
  if (!term || term.split(' ').length > 3 || term.length < 2) return null;
  const regex = new RegExp(`(^|[^\\p{L}])(${escapeRegex(term)})([^\\p{L}]|$)`, 'iu');
  const match = vocab.exampleEs.match(regex);
  if (!match) return null;

  const matchedWord = match[2];
  const sentenceWithBlank = vocab.exampleEs.replace(regex, `$1___$3`);
  if (!sentenceWithBlank.includes('___')) return null;

  const distractors = pickDistractors(pool, term, vocab.zh, 5, `${id}-d`).map((d) =>
    d.es.split('/')[0].replace(/\(.*?\)/g, '').trim()
  );
  const wordBank = withWordBank
    ? deterministicShuffle(Array.from(new Set([matchedWord, ...distractors])), `${id}-wb`).slice(0, 6)
    : undefined;

  return {
    id,
    type: 'fill-blank',
    sentenceWithBlank,
    translationZh: vocab.exampleZh,
    acceptedAnswers: [matchedWord, term],
    wordBank,
    hintZh: `对应中文意思：${vocab.zh}（${vocab.zhPhoneticHint || vocab.pos}）`,
    explanationZh: `完整句子：${vocab.exampleEs}。其中 “${matchedWord}” 的意思是“${vocab.zh}”。`,
    explanationEs: vocab.exampleEs,
  };
}

function makeVocabRecallMc(
  vocab: VocabItem,
  pool: { es: string; zh: string }[],
  id: string
): MultipleChoiceExercise {
  const distractors = pickDistractors(pool, vocab.es, vocab.zh, 5, `${id}-mc`);
  const optionsRaw = [vocab.es, ...distractors.map((d) => d.es)];
  const options = deterministicShuffle(optionsRaw, `${id}-opt`);
  return {
    id,
    type: 'multiple-choice',
    promptEs: 'Elige la palabra española correcta:',
    promptZh: `选择“${vocab.zh}”对应的西班牙语：`,
    options,
    correctIndex: options.indexOf(vocab.es),
    explanationZh: `${getSpeakableTerm(vocab)} — ${vocab.zh}。例句：${vocab.exampleEs}`,
    explanationEs: vocab.exampleEs,
  };
}

function makeVocabListeningMc(
  vocab: VocabItem,
  pool: { es: string; zh: string }[],
  id: string
): ListeningChoiceExercise {
  const speakText = getSpeakableTerm(vocab);
  const distractors = pickDistractors(pool, vocab.es, vocab.zh, 5, `${id}-lis`);
  const optionsRaw = [vocab.zh, ...distractors.map((d) => d.zh)];
  const options = deterministicShuffle(optionsRaw, `${id}-lopt`);
  return {
    id,
    type: 'listening-choice',
    audioText: speakText,
    promptZh: '听西班牙原生发音，从 6 个意思中选出正确的一项：',
    options,
    correctIndex: options.indexOf(vocab.zh),
    explanationZh: `听到的是 “${speakText}”（${vocab.zh}）。`,
    explanationEs: vocab.exampleEs,
  };
}

function makeMatchingFromVocab(items: VocabItem[], id: string): MatchingExercise {
  return {
    id,
    type: 'matching',
    promptZh: '听发音并快速将 5 组西语词和中文配对：',
    pairs: items.slice(0, 5).map((v) => ({
      left: getSpeakableTerm(v),
      right: v.zh,
      speakLeft: true,
    })),
    explanationZh: '把发音和意思直接绑定，不要只盯着汉字记忆！',
  };
}

function makeWordOrderFromSentence(
  esSentence: string,
  zhTranslation: string,
  id: string
): WordOrderExercise | null {
  const words = esSentence.trim().split(/\s+/).filter(Boolean);
  if (words.length < 4 || words.length > 9) return null;
  return {
    id,
    type: 'word-order',
    translationZh: zhTranslation,
    words,
    explanationZh: `自然西语语序：${esSentence}`,
    explanationEs: esSentence,
  };
}

export function getLevelDistractorPool(level: CefrLevel): { es: string; zh: string }[] {
  const lessonPool = ALL_LESSONS.filter((l) => l.level === level).flatMap((l) =>
    l.vocab.map((v) => ({ es: v.es, zh: v.zh }))
  );
  const bankPool = ALL_VOCAB_BANK_ITEMS.filter((b) => b.level === level).map((b) => ({
    es: b.es,
    zh: b.zh,
  }));
  return [...lessonPool, ...bankPool];
}

export function buildLessonRound(
  lesson: Lesson,
  round: 1 | 2 | 3,
  seedSalt = ''
): Exercise[] {
  const seed = `${lesson.id}-r${round}-${seedSalt}`;
  const pool = getLevelDistractorPool(lesson.level);
  const shuffledVocab = deterministicShuffle(lesson.vocab, `${seed}-v`);
  const exercises: Exercise[] = [];

  if (round === 1) {
    // Ronda 1: Descubrir y Reconocer (listening + 6-choice recall + matching + 6-choice cloze)
    shuffledVocab.slice(0, 3).forEach((v, idx) => {
      exercises.push(makeVocabListeningMc(v, pool, `${seed}-lis-${idx}`));
    });
    shuffledVocab.slice(3, 6).forEach((v, idx) => {
      exercises.push(makeVocabRecallMc(v, pool, `${seed}-mc-${idx}`));
    });
    exercises.push(makeMatchingFromVocab(shuffledVocab.slice(0, 5), `${seed}-match`));

    let clozeAdded = 0;
    for (const v of shuffledVocab) {
      if (clozeAdded >= 3) break;
      const cloze = makeClozeFromVocab(v, pool, `${seed}-cloze-${clozeAdded}`, true);
      if (cloze) {
        exercises.push(cloze);
        clozeAdded += 1;
      }
    }
    if (clozeAdded < 2) {
      shuffledVocab.slice(6, 8).forEach((v, idx) => {
        exercises.push(makeVocabRecallMc(v, pool, `${seed}-mc-extra-${idx}`));
      });
    }
    return deterministicShuffle(exercises, `${seed}-order`);
  }

  if (round === 2) {
    // Ronda 2: Gramática y Construcción de Frases
    const baseExercises = lesson.exercises.filter((e) => e.type !== 'speaking');
    baseExercises.forEach((ex, idx) => {
      exercises.push({ ...ex, id: `${ex.id}-r2-${idx}` });
    });

    const sentenceCandidates = [
      ...lesson.dialogue.lines.map((l) => ({ es: l.es, zh: l.zh })),
      ...lesson.vocab.map((v) => ({ es: v.exampleEs, zh: v.exampleZh })),
    ];
    let woCount = 0;
    for (const cand of deterministicShuffle(sentenceCandidates, `${seed}-sc`)) {
      if (woCount >= 3) break;
      const wo = makeWordOrderFromSentence(cand.es, cand.zh, `${seed}-wo-${woCount}`);
      if (wo) {
        exercises.push(wo);
        woCount += 1;
      }
    }

    let clozeCount = 0;
    for (const v of shuffledVocab) {
      if (clozeCount >= 2) break;
      const cloze = makeClozeFromVocab(v, pool, `${seed}-cloze-${clozeCount}`, true);
      if (cloze) {
        exercises.push(cloze);
        clozeCount += 1;
      }
    }
    return deterministicShuffle(exercises, `${seed}-order`);
  }

  // Ronda 3: Dominio Total + Repaso Espiral (30% from earlier lessons!)
  const dictSource = deterministicShuffle(
    lesson.vocab.filter((v) => v.exampleEs.split(/\s+/).length <= 7),
    `${seed}-dict`
  );
  dictSource.slice(0, 2).forEach((v, idx) => {
    exercises.push({
      id: `${seed}-dict-${idx}`,
      type: 'dictation',
      audioText: v.exampleEs,
      translationZh: v.exampleZh,
      acceptedAnswers: [v.exampleEs],
      hintZh: `核心词提示：${v.es}（${v.zh}）`,
      explanationZh: `原文：${v.exampleEs}（${v.exampleZh}）`,
    });
  });

  // Typed cloze WITHOUT word bank for real recall
  let hardCloze = 0;
  for (const v of shuffledVocab) {
    if (hardCloze >= 2) break;
    const cloze = makeClozeFromVocab(v, pool, `${seed}-hcloze-${hardCloze}`, false);
    if (cloze) {
      exercises.push(cloze);
      hardCloze += 1;
    }
  }

  // Speaking from lesson
  const speakingBase = lesson.exercises.find((e) => e.type === 'speaking');
  if (speakingBase) {
    exercises.push({ ...speakingBase, id: `${seed}-spk-0` });
  }
  if (lesson.dialogue.lines[0]) {
    exercises.push({
      id: `${seed}-spk-1`,
      type: 'speaking',
      targetEs: lesson.dialogue.lines[0].es,
      targetZh: lesson.dialogue.lines[0].zh,
      phoneticTipZh: '不看中文提示，用自然西班牙语语调脱口而出！',
      explanationZh: '主动开口是把被动知识转化为真实水平的最后一步！',
    });
  }

  // Spiral Review: pull 4 items from earlier lessons!
  const lessonIdx = ALL_LESSONS.findIndex((l) => l.id === lesson.id);
  const earlierLessons = lessonIdx > 0 ? ALL_LESSONS.slice(0, lessonIdx) : [lesson];
  const earlierVocab = deterministicShuffle(
    earlierLessons.flatMap((l) => l.vocab.map((v) => ({ v, level: l.level }))),
    `${seed}-spiral`
  );
  earlierVocab.slice(0, 2).forEach((entry, idx) => {
    const spPool = getLevelDistractorPool(entry.level);
    exercises.push(makeVocabListeningMc(entry.v, spPool, `${seed}-sp-lis-${idx}`));
  });
  earlierVocab.slice(2, 4).forEach((entry, idx) => {
    const spPool = getLevelDistractorPool(entry.level);
    exercises.push(makeVocabRecallMc(entry.v, spPool, `${seed}-sp-mc-${idx}`));
  });

  // Extra handcrafted MC or dialogue-complete to reach ~10–12 drills
  const bonus = lesson.exercises.find(
    (e) => e.type === 'dialogue-complete' || e.type === 'multiple-choice'
  );
  if (bonus) {
    exercises.push({ ...bonus, id: `${seed}-bonus` });
  }

  return deterministicShuffle(exercises, `${seed}-order`);
}

export function buildAdaptiveCoursePractice(
  level: CefrLevel,
  state: ProgressState,
  count = 15
): Exercise[] {
  const seed = `${level}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const courseLessons = ALL_LESSONS.filter((l) => l.level === level);
  const pool = getLevelDistractorPool(level);
  const exercises: Exercise[] = [];

  // 1. Prioritize recorded mistakes in this level
  const levelMistakeIds = new Set(
    Object.values(state.mistakes)
      .filter((m) => m.level === level)
      .map((m) => m.exerciseId)
  );
  const mistakeExercises = courseLessons
    .flatMap((l) => l.exercises)
    .filter((ex) => levelMistakeIds.has(ex.id));
  for (const ex of deterministicShuffle(mistakeExercises, `${seed}-m`).slice(0, 3)) {
    exercises.push({ ...ex, id: `${seed}-mist-${ex.id}` });
  }

  // 2. Prioritize SRS vocab cards from this level
  const allLevelVocab = courseLessons.flatMap((l) => l.vocab);
  const dueIds = new Set(
    Object.values(state.srsCards)
      .filter((c) => c.level === level && c.dueAt <= Date.now())
      .map((c) => c.vocabId)
  );
  const prioritizedVocab = [
    ...deterministicShuffle(
      allLevelVocab.filter((v) => dueIds.has(v.id)),
      `${seed}-due`
    ),
    ...deterministicShuffle(
      allLevelVocab.filter((v) => !dueIds.has(v.id)),
      `${seed}-rest`
    ),
  ];

  // 3. Mix listening, 6-choice recall, 6-choice cloze, word-order, matching, and grammar
  prioritizedVocab.slice(0, 3).forEach((v, idx) => {
    exercises.push(makeVocabListeningMc(v, pool, `${seed}-lis-${idx}`));
  });
  prioritizedVocab.slice(3, 6).forEach((v, idx) => {
    exercises.push(makeVocabRecallMc(v, pool, `${seed}-mc-${idx}`));
  });
  let clozeAdded = 0;
  for (const v of prioritizedVocab.slice(6)) {
    if (clozeAdded >= 3) break;
    const cl = makeClozeFromVocab(v, pool, `${seed}-cl-${clozeAdded}`, true);
    if (cl) {
      exercises.push(cl);
      clozeAdded += 1;
    }
  }
  if (prioritizedVocab.length >= 5) {
    exercises.push(makeMatchingFromVocab(prioritizedVocab.slice(0, 5), `${seed}-match`));
  }

  const handcrafted = deterministicShuffle(
    courseLessons.flatMap((l) => l.exercises.filter((e) => e.type !== 'speaking')),
    `${seed}-hc`
  );
  let hcIdx = 0;
  while (exercises.length < count && hcIdx < handcrafted.length) {
    exercises.push({ ...handcrafted[hcIdx], id: `${seed}-hc-${hcIdx}` });
    hcIdx += 1;
  }

  return deterministicShuffle(exercises.slice(0, count), `${seed}-final`);
}

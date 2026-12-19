import type { CefrLevel, SrsCard, VocabItem } from '../types/curriculum';

export type SrsQuality = 0 | 3 | 4 | 5;

const DAY_MS = 24 * 60 * 60 * 1000;

export function createSrsCard(
  vocab: VocabItem,
  lessonId: string,
  level: CefrLevel,
  now = Date.now(),
  starred = false
): SrsCard {
  return {
    id: vocab.id,
    vocabId: vocab.id,
    level,
    lessonId,
    es: vocab.es,
    article: vocab.article,
    zh: vocab.zh,
    ipa: vocab.ipa,
    zhPhoneticHint: vocab.zhPhoneticHint,
    exampleEs: vocab.exampleEs,
    exampleZh: vocab.exampleZh,
    repetitions: 0,
    intervalDays: 0,
    easeFactor: 2.5,
    dueAt: now,
    starred,
  };
}

export function reviewSrsCard(card: SrsCard, quality: SrsQuality, now = Date.now()): SrsCard {
  let { repetitions, intervalDays, easeFactor } = card;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
    easeFactor = Math.max(1.3, Number((easeFactor - 0.2).toFixed(2)));
    return {
      ...card,
      repetitions,
      intervalDays,
      easeFactor,
      dueAt: now + 10 * 60 * 1000, // Retry in 10 minutes
      lastReviewedAt: now,
    };
  }

  if (repetitions === 0) {
    intervalDays = quality === 5 ? 4 : quality === 4 ? 1 : 1;
  } else if (repetitions === 1) {
    intervalDays = quality === 5 ? 8 : quality === 4 ? 6 : 3;
  } else {
    const multiplier = quality === 3 ? 0.8 : quality === 5 ? 1.3 : 1.0;
    intervalDays = Math.max(1, Math.round(intervalDays * easeFactor * multiplier));
  }

  repetitions += 1;

  const qDelta = 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02);
  easeFactor = Math.max(1.3, Number((easeFactor + qDelta).toFixed(2)));

  return {
    ...card,
    repetitions,
    intervalDays,
    easeFactor,
    dueAt: now + intervalDays * DAY_MS,
    lastReviewedAt: now,
  };
}

export function isCardDue(card: SrsCard, now = Date.now()): boolean {
  return card.dueAt <= now;
}

export function previewIntervalLabel(card: SrsCard, quality: SrsQuality): string {
  if (quality < 3) return '10 min';
  const next = reviewSrsCard(card, quality, 0);
  const days = next.intervalDays;
  if (days < 30) return `${days}d`;
  const months = Math.round(days / 30);
  return `${months}m`;
}

import { describe, expect, it } from 'vitest';
import { createSrsCard, isCardDue, reviewSrsCard } from '../utils/srs';

const sampleVocab = {
  id: 'v-test',
  es: 'hola',
  pos: 'interj.',
  ipa: '/ola/',
  zhPhoneticHint: '欧-拉',
  zh: '你好',
  exampleEs: '¡Hola!',
  exampleZh: '你好！',
};

describe('SM-2 SRS algorithm', () => {
  it('creates card due immediately', () => {
    const now = 1_000_000;
    const card = createSrsCard(sampleVocab, 'a0-u1-l1', 'A0', now);
    expect(card.repetitions).toBe(0);
    expect(isCardDue(card, now)).toBe(true);
  });

  it('progresses intervals on Good reviews', () => {
    const now = 1_000_000;
    const c0 = createSrsCard(sampleVocab, 'a0-u1-l1', 'A0', now);
    const c1 = reviewSrsCard(c0, 4, now);
    expect(c1.repetitions).toBe(1);
    expect(c1.intervalDays).toBe(1);
    expect(isCardDue(c1, now + 1000)).toBe(false);

    const c2 = reviewSrsCard(c1, 4, now);
    expect(c2.repetitions).toBe(2);
    expect(c2.intervalDays).toBe(6);

    const c3 = reviewSrsCard(c2, 5, now);
    expect(c3.repetitions).toBe(3);
    expect(c3.intervalDays).toBeGreaterThan(6);
  });

  it('resets repetitions on Again (quality 0)', () => {
    const now = 1_000_000;
    const c0 = createSrsCard(sampleVocab, 'a0-u1-l1', 'A0', now);
    const c1 = reviewSrsCard(c0, 5, now);
    const cReset = reviewSrsCard(c1, 0, now);
    expect(cReset.repetitions).toBe(0);
    expect(cReset.easeFactor).toBeLessThan(c1.easeFactor);
  });
});

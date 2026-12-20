import { describe, expect, it } from 'vitest';
import {
  checkWrittenAnswer,
  deterministicShuffle,
  evaluateSpokenSpanish,
  normalizeSpanish,
  splitSpanishSyllables,
} from '../utils/textMatch';

describe('normalizeSpanish', () => {
  it('strips punctuation and extra spaces', () => {
    expect(normalizeSpanish('  ¡Hola, qué tal!  ', true)).toBe('hola qué tal');
  });

  it('strips tildes while preserving ñ', () => {
    expect(normalizeSpanish('Español rápido', false)).toBe('español rapido');
    expect(normalizeSpanish('¿Mañana?', false)).toBe('mañana');
  });
});

describe('checkWrittenAnswer', () => {
  it('accepts exact match without accent warning', () => {
    const res = checkWrittenAnswer('¿Cómo estás?', ['cómo estás']);
    expect(res.isCorrect).toBe(true);
    expect(res.accentWarning).toBe(false);
  });

  it('accepts missing tilde with accentWarning', () => {
    const res = checkWrittenAnswer('musica', ['música']);
    expect(res.isCorrect).toBe(true);
    expect(res.accentWarning).toBe(true);
    expect(res.expected).toBe('música');
  });

  it('rejects wrong answer', () => {
    const res = checkWrittenAnswer('casa', ['mesa']);
    expect(res.isCorrect).toBe(false);
  });
});

describe('evaluateSpokenSpanish', () => {
  it('picks highest scoring recognition alternative and produces word diff', () => {
    const res = evaluateSpokenSpanish('Hola, buenos días', [
      'ola bueno dia',
      'hola buenos días',
    ]);
    expect(res.score).toBe(100);
    expect(res.passed).toBe(true);
    expect(res.wordDiff.every((d) => d.matched)).toBe(true);
  });

  it('handles partial match accurately', () => {
    const res = evaluateSpokenSpanish('Me encanta viajar por España', [
      'me encanta viajar',
    ]);
    expect(res.score).toBe(60);
    expect(res.passed).toBe(false);
    expect(res.wordDiff.filter((d) => d.matched)).toHaveLength(3);
  });

  it('highlights individual syllables inside near-matched Spanish words', () => {
    const res = evaluateSpokenSpanish('buenos trabajar', ['bueno trabaja']);
    expect(res.wordDiff).toHaveLength(2);
    expect(res.wordDiff[0].status).toBe('near');
    expect(res.wordDiff[0].syllables).toEqual([
      { text: 'bue', status: 'exact' },
      { text: 'nos', status: 'near' },
    ]);
    expect(res.wordDiff[1].status).toBe('near');
    expect(res.wordDiff[1].syllables).toEqual([
      { text: 'tra', status: 'exact' },
      { text: 'ba', status: 'exact' },
      { text: 'jar', status: 'near' },
    ]);
    expect(res.summaryZh).toContain('buenos');
  });
});

describe('splitSpanishSyllables', () => {
  it('splits standard Spanish words including hiatus and clusters', () => {
    expect(splitSpanishSyllables('hola')).toEqual(['ho', 'la']);
    expect(splitSpanishSyllables('español')).toEqual(['es', 'pa', 'ñol']);
    expect(splitSpanishSyllables('restaurante')).toEqual(['res', 'tau', 'ran', 'te']);
    expect(splitSpanishSyllables('día')).toEqual(['dí', 'a']);
    expect(splitSpanishSyllables('trabajar')).toEqual(['tra', 'ba', 'jar']);
    expect(splitSpanishSyllables('mañana')).toEqual(['ma', 'ña', 'na']);
  });
});

describe('deterministicShuffle', () => {
  it('produces reproducible non-identical order for >1 items', () => {
    const src = ['a', 'b', 'c', 'd'];
    const first = deterministicShuffle(src, 'seed-1');
    const second = deterministicShuffle(src, 'seed-1');
    expect(first).toEqual(second);
    expect(first).not.toEqual(src);
    expect([...first].sort()).toEqual(src);
  });
});

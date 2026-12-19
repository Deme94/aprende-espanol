import { describe, expect, it } from 'vitest';
import { rankSpanishVoices, scoreSpanishVoice, normalizeAudioKey } from '../utils/speech';

describe('speech voice ranking and normalization', () => {
  it('ranks neural es-ES voices above es-MX and espeak voices', () => {
    const voices = [
      { name: 'English US', lang: 'en-US' },
      { name: 'espeak Spanish', lang: 'es-ES' },
      { name: 'Paulina', lang: 'es-MX' },
      { name: 'Microsoft Alvaro Online (Natural)', lang: 'es-ES' },
      { name: 'Google español', lang: 'es_ES' },
    ];
    const ranked = rankSpanishVoices(voices);
    expect(ranked.map((v) => v.name)).toEqual([
      'Google español',
      'Microsoft Alvaro Online (Natural)',
      'Paulina',
      'espeak Spanish',
    ]);
  });

  it('returns empty list when only non-Spanish voices exist (never falls back to English)', () => {
    const voices = [
      { name: 'Samantha', lang: 'en-US' },
      { name: 'Daniel', lang: 'en-GB' },
      { name: 'Ting-Ting', lang: 'zh-CN' },
    ];
    expect(rankSpanishVoices(voices)).toEqual([]);
    expect(scoreSpanishVoice(voices[0])).toBeLessThan(0);
  });

  it('normalizes whitespace for audio manifest keys', () => {
    expect(normalizeAudioKey('  Hola   mundo  ')).toBe('Hola mundo');
  });
});

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  createSpanishRecognizer,
  normalizeAudioKey,
  rankSpanishVoices,
  scoreSpanishVoice,
  type RecognitionErrorCode,
} from '../utils/speech';

class MockSpeechRecognition {
  static instances: MockSpeechRecognition[] = [];
  lang = '';
  continuous = false;
  interimResults = false;
  maxAlternatives = 1;
  onstart: (() => void) | null = null;
  onaudiostart: (() => void) | null = null;
  onspeechstart: (() => void) | null = null;
  onnomatch: (() => void) | null = null;
  onresult: ((ev: unknown) => void) | null = null;
  onerror: ((ev: { error: string }) => void) | null = null;
  onend: (() => void) | null = null;
  started = 0;
  stopped = 0;
  aborted = 0;

  constructor() {
    MockSpeechRecognition.instances.push(this);
  }

  start() {
    this.started += 1;
  }

  stop() {
    this.stopped += 1;
  }

  abort() {
    this.aborted += 1;
  }
}

const g = globalThis as unknown as { window?: Record<string, unknown> };
const originalWindow = g.window;

describe('speech voice ranking and recognition lifecycle', () => {
  beforeEach(() => {
    MockSpeechRecognition.instances = [];
    g.window = {
      isSecureContext: true,
      SpeechRecognition: MockSpeechRecognition,
    };
  });

  afterEach(() => {
    g.window = originalWindow;
  });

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

  it('aborts previously active recognizer when starting a second one', () => {
    const r1 = createSpanishRecognizer({ onResult: () => {} });
    const r2 = createSpanishRecognizer({ onResult: () => {} });

    r1.start();
    r2.start();

    expect(MockSpeechRecognition.instances[0].aborted).toBe(1);
    expect(MockSpeechRecognition.instances[1].started).toBe(1);
    r2.abort();
  });

  it('reports start-failed when onend fires without onstart', () => {
    const errors: RecognitionErrorCode[] = [];
    const r = createSpanishRecognizer({
      onResult: () => {},
      onError: (code) => errors.push(code),
    });

    r.start();
    MockSpeechRecognition.instances[0].onend?.();

    expect(errors).toEqual(['start-failed']);
  });

  it('reports start-failed when aborted error fires before onstart', () => {
    const errors: RecognitionErrorCode[] = [];
    const r = createSpanishRecognizer({
      onResult: () => {},
      onError: (code) => errors.push(code),
    });

    r.start();
    MockSpeechRecognition.instances[0].onerror?.({ error: 'aborted' });

    expect(errors).toEqual(['start-failed']);
  });

  it('delivers interim transcript on onend when no final result arrived', () => {
    const results: string[][] = [];
    const r = createSpanishRecognizer({
      onResult: (alts) => results.push(alts),
    });

    r.start();
    const inst = MockSpeechRecognition.instances[0];
    inst.onresult?.({
      resultIndex: 0,
      results: {
        length: 1,
        0: {
          isFinal: false,
          length: 1,
          0: { transcript: 'hola buenos dias' },
        },
      },
    });
    inst.onend?.();

    expect(results).toEqual([['hola buenos dias']]);
  });

  it('reports insecure-context when page is not served over HTTPS', () => {
    g.window = {
      isSecureContext: false,
      SpeechRecognition: MockSpeechRecognition,
    };
    const errors: RecognitionErrorCode[] = [];
    const r = createSpanishRecognizer({
      onResult: () => {},
      onError: (code) => errors.push(code),
    });

    r.start();

    expect(errors).toEqual(['insecure-context']);
    expect(MockSpeechRecognition.instances[0].started).toBe(0);
  });

  it('reports no-speech when onend fires after onstart with no transcript', () => {
    const errors: RecognitionErrorCode[] = [];
    const r = createSpanishRecognizer({
      onResult: () => {},
      onError: (code) => errors.push(code),
    });

    r.start();
    const inst = MockSpeechRecognition.instances[0];
    inst.onstart?.();
    inst.onend?.();

    expect(errors).toEqual(['no-speech']);
  });

  it('reports no-match when onnomatch fires before onend', () => {
    const errors: RecognitionErrorCode[] = [];
    const r = createSpanishRecognizer({
      onResult: () => {},
      onError: (code) => errors.push(code),
    });

    r.start();
    const inst = MockSpeechRecognition.instances[0];
    inst.onstart?.();
    inst.onnomatch?.();
    inst.onend?.();

    expect(errors).toEqual(['no-match']);
  });

  it('combines multi-segment final results cleanly without dropping earlier clauses', () => {
    const results: string[][] = [];
    const r = createSpanishRecognizer({
      onResult: (alts) => results.push(alts),
    });

    r.start();
    const inst = MockSpeechRecognition.instances[0];
    inst.onresult?.({
      resultIndex: 1,
      results: {
        length: 2,
        0: { isFinal: true, length: 1, 0: { transcript: 'Hola' } },
        1: { isFinal: true, length: 1, 0: { transcript: 'buenos días' } },
      },
    });

    expect(results).toEqual([['Hola buenos días']]);
  });
});

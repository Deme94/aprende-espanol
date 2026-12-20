import { AUDIO_MANIFEST } from '../data/audioManifest';

export interface SpeechOptions {
  rate?: number;
  voiceURI?: string;
  engine?: 'native' | 'browser';
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: string) => void;
}

export type RecognitionErrorCode =
  | 'not-allowed'
  | 'service-not-allowed'
  | 'audio-capture'
  | 'no-speech'
  | 'no-match'
  | 'network'
  | 'language-not-supported'
  | 'insecure-context'
  | 'unsupported'
  | 'aborted'
  | 'start-failed'
  | 'unknown';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  onaudiostart?: (() => void) | null;
  onspeechstart?: (() => void) | null;
  onnomatch?: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  }
}

export function normalizeAudioKey(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

export function hasNativeAudio(text: string): boolean {
  return Boolean(AUDIO_MANIFEST[normalizeAudioKey(text)]);
}

let activeAudioEl: HTMLAudioElement | null = null;

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function normalizeLangTag(lang: string): string {
  return lang.replace('_', '-').toLowerCase();
}

const NEURAL_NAME_HINTS = [
  'neural',
  'natural',
  'online',
  'google',
  'elvira',
  'alvaro',
  'álvaro',
  'helena',
  'pablo',
  'lucia',
  'lucía',
  'mónica',
  'monica',
  'jorge',
  'conchita',
  'dario',
  'darío',
  'irene',
  'laura',
  'triana',
];

export function scoreSpanishVoice(voice: Pick<SpeechSynthesisVoice, 'name' | 'lang'>): number {
  const lang = normalizeLangTag(voice.lang || '');
  if (!lang.startsWith('es')) return -1;

  const name = (voice.name || '').toLowerCase();
  let score = lang === 'es-es' ? 70 : 40;

  if (NEURAL_NAME_HINTS.some((hint) => name.includes(hint))) {
    score += 40;
  }
  if (name.includes('espeak') || name.includes('festival')) {
    score -= 35;
  }
  return score;
}

export function rankSpanishVoices<T extends Pick<SpeechSynthesisVoice, 'name' | 'lang'>>(
  voices: T[]
): T[] {
  return voices
    .filter((v) => scoreSpanishVoice(v) >= 0)
    .sort((a, b) => {
      const diff = scoreSpanishVoice(b) - scoreSpanishVoice(a);
      if (diff !== 0) return diff;
      return a.name.localeCompare(b.name);
    });
}

export function getSpanishVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSynthesisSupported()) return [];
  return rankSpanishVoices(window.speechSynthesis.getVoices());
}

export function pickBestEsVoice(preferredURI?: string): SpeechSynthesisVoice | null {
  const voices = getSpanishVoices();
  if (voices.length === 0) return null;
  if (preferredURI) {
    const found = voices.find((v) => v.voiceURI === preferredURI);
    if (found) return found;
  }
  return voices[0];
}

export function subscribeToVoices(callback: (voices: SpeechSynthesisVoice[]) => void): () => void {
  if (!isSpeechSynthesisSupported()) return () => {};
  const handler = () => callback(getSpanishVoices());
  handler();
  window.speechSynthesis.addEventListener?.('voiceschanged', handler);
  return () => {
    window.speechSynthesis.removeEventListener?.('voiceschanged', handler);
  };
}

export function stopSpeaking(): void {
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudioEl = null;
  }
  if (isSpeechSynthesisSupported()) {
    try {
      const synth = window.speechSynthesis;
      if (synth.speaking || synth.pending) {
        synth.cancel();
      }
    } catch {
      // ignore
    }
  }
}

function speakWithBrowserFallback(text: string, options: SpeechOptions): void {
  if (!isSpeechSynthesisSupported()) {
    options.onError?.('unsupported');
    return;
  }

  const voice = pickBestEsVoice(options.voiceURI);
  // CRITICAL: NEVER fall back to an English/non-Spanish voice!
  if (!voice) {
    options.onError?.('no-es-voice');
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = normalizeLangTag(voice.lang || 'es-ES');
  utterance.rate = options.rate ?? 1.0;
  utterance.pitch = 1.0;

  utterance.onstart = () => options.onStart?.();
  utterance.onend = () => options.onEnd?.();
  utterance.onerror = (e) => {
    if (e.error === 'interrupted' || e.error === 'canceled') {
      options.onEnd?.();
      return;
    }
    options.onError?.(e.error || 'unknown');
  };

  try {
    window.speechSynthesis.speak(utterance);
  } catch {
    options.onError?.('unknown');
  }
}

export function speakSpanish(text: string, options: SpeechOptions = {}): void {
  stopSpeaking();

  const engine = options.engine ?? 'native';
  const manifestFile = AUDIO_MANIFEST[normalizeAudioKey(text)];

  if (engine !== 'browser' && manifestFile && typeof Audio !== 'undefined') {
    const base = import.meta.env.BASE_URL || '/';
    const url = `${base.endsWith('/') ? base : `${base}/`}audio/${manifestFile}`;
    const audio = new Audio(url);
    audio.playbackRate = options.rate ?? 1.0;
    if ('preservesPitch' in audio) {
      audio.preservesPitch = true;
    }
    activeAudioEl = audio;

    audio.onplay = () => options.onStart?.();
    audio.onended = () => {
      if (activeAudioEl === audio) activeAudioEl = null;
      options.onEnd?.();
    };
    audio.onerror = () => {
      if (activeAudioEl === audio) activeAudioEl = null;
      speakWithBrowserFallback(text, options);
    };

    audio.play().catch(() => {
      if (activeAudioEl === audio) activeAudioEl = null;
      speakWithBrowserFallback(text, options);
    });
    return;
  }

  speakWithBrowserFallback(text, options);
}

export function isIosNonSafariBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /CriOS|FxiOS|EdgiOS|OPiOS/i.test(navigator.userAgent);
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export interface RecognizerCallbacks {
  onStart?: () => void;
  onInterim?: (text: string) => void;
  onResult: (alternatives: string[]) => void;
  onError?: (code: RecognitionErrorCode, rawError?: string) => void;
  onEnd?: () => void;
}

export interface RecognizerController {
  start: () => void;
  stop: () => void;
  abort: () => void;
}

export async function requestMicrophonePermission(): Promise<
  'granted' | 'denied' | 'no-mic' | 'unsupported'
> {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    return 'unsupported';
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((track) => {
      try {
        track.stop();
      } catch {
        // ignore
      }
    });
    return 'granted';
  } catch (err) {
    const name =
      err && typeof err === 'object' && 'name' in err ? String((err as { name: unknown }).name) : '';
    if (
      name === 'NotFoundError' ||
      name === 'DevicesNotFoundError' ||
      name === 'NotReadableError' ||
      name === 'OverconstrainedError'
    ) {
      return 'no-mic';
    }
    return 'denied';
  }
}

let activeRecognizer: RecognizerController | null = null;

function mapRecognitionError(raw: string): RecognitionErrorCode {
  if (
    raw === 'not-allowed' ||
    raw === 'service-not-allowed' ||
    raw === 'audio-capture' ||
    raw === 'no-speech' ||
    raw === 'network' ||
    raw === 'language-not-supported' ||
    raw === 'aborted'
  ) {
    return raw;
  }
  return 'unknown';
}

export function createSpanishRecognizer(callbacks: RecognizerCallbacks): RecognizerController {
  if (!isSpeechRecognitionSupported()) {
    return {
      start: () => callbacks.onError?.('unsupported'),
      stop: () => {},
      abort: () => {},
    };
  }

  const Ctor = window.SpeechRecognition ?? window.webkitSpeechRecognition!;
  const rec = new Ctor();
  rec.lang = 'es-ES';
  rec.continuous = false;
  rec.interimResults = true;
  rec.maxAlternatives = 1;

  let started = false;
  let delivered = false;
  let hadError = false;
  let noMatch = false;
  let userStopped = false;
  let lastTranscript = '';
  let stopTimer: ReturnType<typeof setTimeout> | null = null;

  const clearStopTimer = () => {
    if (stopTimer !== null) {
      clearTimeout(stopTimer);
      stopTimer = null;
    }
  };

  const markStarted = () => {
    if (!started) {
      started = true;
      callbacks.onStart?.();
    }
  };

  const finalizeWithoutResult = () => {
    clearStopTimer();
    if (activeRecognizer === controller) activeRecognizer = null;
    if (!delivered && lastTranscript.trim().length > 0) {
      delivered = true;
      callbacks.onResult([lastTranscript.trim()]);
    } else if (started && !delivered && !hadError) {
      hadError = true;
      callbacks.onError?.(noMatch ? 'no-match' : 'no-speech');
    } else if (!started && !hadError && !delivered && !userStopped) {
      hadError = true;
      callbacks.onError?.('start-failed');
    }
    callbacks.onEnd?.();
  };

  rec.onstart = markStarted;
  rec.onaudiostart = markStarted;
  rec.onspeechstart = markStarted;
  rec.onnomatch = () => {
    noMatch = true;
  };

  rec.onresult = (event: SpeechRecognitionEventLike) => {
    markStarted();
    const finalParts: string[] = [];
    const interimParts: string[] = [];
    let hasNewFinal = false;

    for (let i = 0; i < event.results.length; i++) {
      const result = event.results[i];
      const text = result[0]?.transcript?.trim() ?? '';
      if (!text) continue;
      if (result.isFinal) {
        finalParts.push(text);
        if (i >= event.resultIndex) hasNewFinal = true;
      } else {
        interimParts.push(text);
      }
    }

    const combined = [...finalParts, ...interimParts].join(' ').trim();
    if (combined) {
      lastTranscript = combined;
      callbacks.onInterim?.(combined);
    }

    if (hasNewFinal && interimParts.length === 0 && finalParts.length > 0) {
      const primary = finalParts.join(' ');
      const alts = new Set<string>([primary]);
      const lastRes = event.results[event.results.length - 1];
      if (event.results.length === 1 && lastRes?.isFinal) {
        for (let j = 0; j < lastRes.length; j++) {
          const alt = lastRes[j]?.transcript?.trim();
          if (alt) alts.add(alt);
        }
      }
      delivered = true;
      clearStopTimer();
      callbacks.onResult([...alts]);
    }
  };

  rec.onerror = (event: SpeechRecognitionErrorEventLike) => {
    clearStopTimer();
    const raw = event.error || 'unknown';
    const mapped = mapRecognitionError(raw);
    if (mapped === 'aborted' && userStopped) {
      return;
    }
    hadError = true;
    if (mapped === 'aborted' && !started && !userStopped) {
      callbacks.onError?.('start-failed', raw);
      return;
    }
    callbacks.onError?.(mapped, raw);
  };

  const controller: RecognizerController = {
    start: () => {
      if (typeof window !== 'undefined' && window.isSecureContext === false) {
        callbacks.onError?.('insecure-context');
        return;
      }

      stopSpeaking();
      if (activeRecognizer && activeRecognizer !== controller) {
        activeRecognizer.abort();
      }
      activeRecognizer = controller;

      clearStopTimer();
      started = false;
      delivered = false;
      hadError = false;
      noMatch = false;
      userStopped = false;
      lastTranscript = '';

      try {
        rec.start();
      } catch (err) {
        if (activeRecognizer === controller) activeRecognizer = null;
        hadError = true;
        const raw = err instanceof Error ? err.message : undefined;
        callbacks.onError?.('start-failed', raw);
      }
    },
    stop: () => {
      userStopped = true;
      clearStopTimer();
      stopTimer = setTimeout(() => {
        if (!delivered && !hadError) {
          finalizeWithoutResult();
        }
      }, 3500);
      try {
        rec.stop();
      } catch {
        finalizeWithoutResult();
      }
    },
    abort: () => {
      clearStopTimer();
      userStopped = true;
      if (activeRecognizer === controller) activeRecognizer = null;
      try {
        rec.abort();
      } catch {
        // ignore
      }
    },
  };

  rec.onend = finalizeWithoutResult;

  return controller;
}

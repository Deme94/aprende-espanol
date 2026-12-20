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
  | 'network'
  | 'language-not-supported'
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
      window.speechSynthesis.cancel();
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

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export interface RecognizerCallbacks {
  onStart?: () => void;
  onInterim?: (text: string) => void;
  onResult: (alternatives: string[]) => void;
  onError?: (code: RecognitionErrorCode) => void;
  onEnd?: () => void;
}

export interface RecognizerController {
  start: () => void;
  stop: () => void;
  abort: () => void;
}

let activeRecognizer: RecognizerController | null = null;
let cloudSttUnavailable = false;

export function isCloudSttFallbackError(code: RecognitionErrorCode): boolean {
  return (
    code === 'network' ||
    code === 'service-not-allowed' ||
    code === 'unsupported' ||
    code === 'language-not-supported' ||
    code === 'start-failed'
  );
}

export function isCloudSttMarkedUnavailable(): boolean {
  return cloudSttUnavailable;
}

export function markCloudSttUnavailable(): void {
  cloudSttUnavailable = true;
}

export function resetCloudSttAvailability(): void {
  cloudSttUnavailable = false;
}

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
  rec.maxAlternatives = 3;

  let started = false;
  let delivered = false;
  let hadError = false;
  let userStopped = false;
  let lastInterim = '';
  let startTimer: ReturnType<typeof setTimeout> | null = null;

  const clearWatchdog = () => {
    if (startTimer !== null) {
      clearTimeout(startTimer);
      startTimer = null;
    }
  };

  const markStarted = () => {
    clearWatchdog();
    if (!started) {
      started = true;
      callbacks.onStart?.();
    }
  };

  rec.onstart = markStarted;
  rec.onaudiostart = markStarted;

  rec.onresult = (event: SpeechRecognitionEventLike) => {
    markStarted();
    let interim = '';
    const finalAlternatives: string[] = [];

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      if (result.isFinal) {
        for (let j = 0; j < result.length; j++) {
          const alt = result[j]?.transcript?.trim();
          if (alt) finalAlternatives.push(alt);
        }
      } else {
        interim += result[0]?.transcript ?? '';
      }
    }

    const cleanInterim = interim.trim();
    if (cleanInterim) {
      lastInterim = cleanInterim;
      callbacks.onInterim?.(cleanInterim);
    }
    if (finalAlternatives.length > 0) {
      delivered = true;
      callbacks.onResult(finalAlternatives);
    }
  };

  rec.onerror = (event: SpeechRecognitionErrorEventLike) => {
    clearWatchdog();
    const mapped = mapRecognitionError(event.error || 'unknown');
    if (mapped === 'aborted' && userStopped) {
      return;
    }
    hadError = true;
    if (mapped === 'aborted' && !started && !userStopped) {
      callbacks.onError?.('start-failed');
      return;
    }
    callbacks.onError?.(mapped);
  };

  const controller: RecognizerController = {
    start: () => {
      stopSpeaking();
      if (activeRecognizer && activeRecognizer !== controller) {
        activeRecognizer.abort();
      }
      activeRecognizer = controller;

      started = false;
      delivered = false;
      hadError = false;
      userStopped = false;
      lastInterim = '';
      clearWatchdog();

      startTimer = setTimeout(() => {
        if (!started && !hadError && !userStopped) {
          hadError = true;
          try {
            rec.abort();
          } catch {
            // ignore
          }
          if (activeRecognizer === controller) activeRecognizer = null;
          callbacks.onError?.('start-failed');
        }
      }, 2500);

      try {
        rec.start();
      } catch {
        clearWatchdog();
        if (activeRecognizer === controller) activeRecognizer = null;
        hadError = true;
        callbacks.onError?.('start-failed');
      }
    },
    stop: () => {
      userStopped = true;
      clearWatchdog();
      try {
        rec.stop();
      } catch {
        // ignore
      }
    },
    abort: () => {
      userStopped = true;
      clearWatchdog();
      if (activeRecognizer === controller) activeRecognizer = null;
      try {
        rec.abort();
      } catch {
        // ignore
      }
    },
  };

  rec.onend = () => {
    clearWatchdog();
    if (activeRecognizer === controller) activeRecognizer = null;
    if (!delivered && lastInterim.trim().length > 0) {
      delivered = true;
      callbacks.onResult([lastInterim.trim()]);
    } else if (!started && !hadError && !delivered && !userStopped) {
      hadError = true;
      callbacks.onError?.('start-failed');
    }
    callbacks.onEnd?.();
  };

  return controller;
}

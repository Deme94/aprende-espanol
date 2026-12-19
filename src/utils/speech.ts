export interface SpeechOptions {
  rate?: number;
  voiceURI?: string;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: string) => void;
}

export type RecognitionErrorCode = 'not-allowed' | 'no-speech' | 'network' | 'unsupported' | 'aborted' | 'unknown';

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

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function getSpanishVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSynthesisSupported()) return [];
  const all = window.speechSynthesis.getVoices();
  const esVoices = all.filter((v) => v.lang.toLowerCase().startsWith('es'));
  return esVoices.sort((a, b) => {
    const aSpain = a.lang.toLowerCase() === 'es-es' ? 0 : 1;
    const bSpain = b.lang.toLowerCase() === 'es-es' ? 0 : 1;
    if (aSpain !== bSpain) return aSpain - bSpain;
    const aLocal = a.localService ? 0 : 1;
    const bLocal = b.localService ? 0 : 1;
    if (aLocal !== bLocal) return aLocal - bLocal;
    return a.name.localeCompare(b.name);
  });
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
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

export function speakSpanish(text: string, options: SpeechOptions = {}): void {
  if (!isSpeechSynthesisSupported()) {
    options.onError?.('unsupported');
    return;
  }

  stopSpeaking();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'es-ES';
  utterance.rate = options.rate ?? 1.0;
  utterance.pitch = 1.0;

  const voice = pickBestEsVoice(options.voiceURI);
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang || 'es-ES';
  }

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

  rec.onstart = () => callbacks.onStart?.();

  rec.onresult = (event: SpeechRecognitionEventLike) => {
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

    if (interim.trim()) {
      callbacks.onInterim?.(interim.trim());
    }
    if (finalAlternatives.length > 0) {
      callbacks.onResult(finalAlternatives);
    }
  };

  rec.onerror = (event: SpeechRecognitionErrorEventLike) => {
    const code = event.error;
    if (code === 'not-allowed' || code === 'service-not-allowed') {
      callbacks.onError?.('not-allowed');
    } else if (code === 'no-speech') {
      callbacks.onError?.('no-speech');
    } else if (code === 'network') {
      callbacks.onError?.('network');
    } else if (code === 'aborted') {
      callbacks.onError?.('aborted');
    } else {
      callbacks.onError?.('unknown');
    }
  };

  rec.onend = () => callbacks.onEnd?.();

  return {
    start: () => {
      try {
        rec.start();
      } catch {
        callbacks.onError?.('unknown');
      }
    },
    stop: () => {
      try {
        rec.stop();
      } catch {
        // ignore
      }
    },
    abort: () => {
      try {
        rec.abort();
      } catch {
        // ignore
      }
    },
  };
}

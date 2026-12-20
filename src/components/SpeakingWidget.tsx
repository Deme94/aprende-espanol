import { useEffect, useRef, useState } from 'react';
import { Mic, Square, RotateCcw, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import {
  createSpanishRecognizer,
  isCloudSttFallbackError,
  isCloudSttMarkedUnavailable,
  isSpeechRecognitionSupported,
  markCloudSttUnavailable,
  stopSpeaking,
  type RecognizerController,
} from '../utils/speech';
import {
  createMicRecorder,
  isMicRecordingSupported,
  type MicRecorderController,
} from '../utils/micRecorder';
import { evaluateSpokenSpanish, type SpokenEvaluationResult } from '../utils/textMatch';
import { SpeakButton } from './SpeakButton';

type MicPhase = 'idle' | 'starting' | 'listening' | 'recording-local';

interface SpeakingWidgetProps {
  targetEs: string;
  targetZh?: string;
  phoneticTipZh?: string;
  onResult?: (passed: boolean, score: number) => void;
}

export function SpeakingWidget({
  targetEs,
  targetZh,
  phoneticTipZh,
  onResult,
}: SpeakingWidgetProps) {
  const sttSupported = isSpeechRecognitionSupported();
  const localSupported = isMicRecordingSupported();
  const anyMicSupported = sttSupported || localSupported;

  const [phase, setPhase] = useState<MicPhase>('idle');
  const [micMode, setMicMode] = useState<'stt' | 'local'>(() =>
    sttSupported && !isCloudSttMarkedUnavailable() ? 'stt' : 'local'
  );
  const [interim, setInterim] = useState('');
  const [audioLevel, setAudioLevel] = useState(0);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<SpokenEvaluationResult | null>(null);
  const [selfChecked, setSelfChecked] = useState(false);

  const controllerRef = useRef<RecognizerController | null>(null);
  const recorderRef = useRef<MicRecorderController | null>(null);
  const recordedUrlRef = useRef<string | null>(null);

  const replaceRecordedUrl = (nextUrl: string | null) => {
    if (recordedUrlRef.current && recordedUrlRef.current !== nextUrl) {
      try {
        URL.revokeObjectURL(recordedUrlRef.current);
      } catch {
        // ignore
      }
    }
    recordedUrlRef.current = nextUrl;
    setRecordedUrl(nextUrl);
  };

  useEffect(() => {
    setPhase('idle');
    setInterim('');
    setAudioLevel(0);
    setFallbackNotice(null);
    setErrorMsg(null);
    setEvaluation(null);
    setSelfChecked(false);
    replaceRecordedUrl(null);
    return () => {
      controllerRef.current?.abort();
      recorderRef.current?.abort();
      if (recordedUrlRef.current) {
        try {
          URL.revokeObjectURL(recordedUrlRef.current);
        } catch {
          // ignore
        }
        recordedUrlRef.current = null;
      }
    };
  }, [targetEs]);

  const startLocalRecording = (notice?: string) => {
    stopSpeaking();
    setErrorMsg(null);
    setEvaluation(null);
    setInterim('');
    setAudioLevel(0);
    replaceRecordedUrl(null);
    if (notice) setFallbackNotice(notice);
    setPhase('starting');

    const recorder = createMicRecorder({
      onStart: () => setPhase('recording-local'),
      onLevel: (lvl) => setAudioLevel(lvl),
      onComplete: (url) => {
        replaceRecordedUrl(url);
        setAudioLevel(0);
        setPhase('idle');
      },
      onError: (code) => {
        setAudioLevel(0);
        setPhase('idle');
        if (code === 'not-allowed') {
          setErrorMsg('麦克风权限被拒绝，请在浏览器地址栏左侧允许麦克风。');
        } else if (code === 'no-mic') {
          setErrorMsg('未检测到可用麦克风，或麦克风正被其他应用占用。');
        } else if (code === 'unsupported') {
          setErrorMsg('当前浏览器不支持麦克风本地录音。');
        } else {
          setErrorMsg('无法启动录音，请检查麦克风后重试。');
        }
      },
      onEnd: () => {
        setAudioLevel(0);
        setPhase((prev) => (prev === 'recording-local' || prev === 'starting' ? 'idle' : prev));
      },
    });

    recorderRef.current = recorder;
    void recorder.start();
  };

  const startRecording = () => {
    if (phase !== 'idle') return;
    setErrorMsg(null);
    setInterim('');
    setEvaluation(null);
    setFallbackNotice(null);
    replaceRecordedUrl(null);

    if (micMode === 'local' || !sttSupported || isCloudSttMarkedUnavailable()) {
      startLocalRecording();
      return;
    }

    setPhase('starting');
    const rec = createSpanishRecognizer({
      onStart: () => setPhase('listening'),
      onInterim: (text) => setInterim(text),
      onResult: (alts) => {
        const res = evaluateSpokenSpanish(targetEs, alts);
        setEvaluation(res);
        setPhase('idle');
        onResult?.(res.passed, res.score);
      },
      onError: (code) => {
        if (isCloudSttFallbackError(code)) {
          markCloudSttUnavailable();
          setMicMode('local');
          if (localSupported) {
            startLocalRecording('当前浏览器暂不支持云端语音评分，已自动切换为本地录音回放，方便对比原声跟读。');
            return;
          }
          setPhase('idle');
          setErrorMsg('当前浏览器暂不支持语音识别服务。请听示范原声跟读并点击下方自评按钮。');
          return;
        }

        setPhase('idle');
        if (code === 'not-allowed') {
          setErrorMsg('麦克风权限被拒绝。请在浏览器地址栏允许麦克风，或直接点击下方“我已大声跟读”。');
        } else if (code === 'audio-capture') {
          setErrorMsg('未检测到可用麦克风，请检查音频设备。');
        } else if (code === 'no-speech') {
          setErrorMsg('没有检测到声音，请靠近麦克风重试一次。');
        } else if (code !== 'aborted') {
          setErrorMsg('语音识别遇到小问题，请再试一次或切换为“本地录音”。');
        }
      },
      onEnd: () => {
        setPhase((prev) => (prev === 'listening' || prev === 'starting' ? 'idle' : prev));
      },
    });

    controllerRef.current = rec;
    rec.start();
  };

  const stopRecording = () => {
    if (phase === 'recording-local') {
      recorderRef.current?.stop();
      return;
    }
    controllerRef.current?.stop();
    setPhase('idle');
  };

  const handleSelfCheck = () => {
    setSelfChecked(true);
    onResult?.(true, 100);
  };

  const isActive = phase !== 'idle';
  const mainLabel =
    phase === 'starting'
      ? '正在启动麦克风…'
      : phase === 'listening'
        ? '停止 / 正在聆听…'
        : phase === 'recording-local'
          ? '停止录音'
          : micMode === 'local'
            ? recordedUrl
              ? '重新录音'
              : '录音跟读'
            : evaluation
              ? '再说一遍'
              : '点击开口跟读';

  const barMultipliers = [0.45, 0.85, 1.0, 0.7, 0.5];

  return (
    <div className="rounded-2xl border border-[#E8E1D5] bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xl font-bold text-[#1E242B] leading-snug">{targetEs}</p>
          {targetZh && <p className="text-sm text-[#5B6470]">{targetZh}</p>}
        </div>
        <SpeakButton text={targetEs} showSlow label="听示范" />
      </div>

      {phoneticTipZh && (
        <div className="mt-3 rounded-xl bg-[#FDF5E6] px-3.5 py-2.5 text-xs text-[#7D5310] border border-[#F2E0BC]">
          <span className="font-semibold">发音小贴士：</span>
          {phoneticTipZh}
        </div>
      )}

      {sttSupported && localSupported && (
        <div className="mt-3 inline-flex rounded-full border border-[#E8E1D5] bg-[#FAF8F4] p-0.5 text-[11px] font-bold">
          <button
            type="button"
            disabled={isActive}
            onClick={() => setMicMode('stt')}
            className={`rounded-full px-3 py-1 transition cursor-pointer disabled:opacity-50 ${
              micMode === 'stt' ? 'bg-[#1E242B] text-white' : 'text-[#5B6470]'
            }`}
          >
            智能评分
          </button>
          <button
            type="button"
            disabled={isActive}
            onClick={() => setMicMode('local')}
            className={`rounded-full px-3 py-1 transition cursor-pointer disabled:opacity-50 ${
              micMode === 'local' ? 'bg-[#D94E3B] text-white' : 'text-[#5B6470]'
            }`}
          >
            本地录音
          </button>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {anyMicSupported ? (
          <button
            type="button"
            onClick={isActive ? stopRecording : startRecording}
            className={`inline-flex h-12 items-center gap-2.5 rounded-full px-6 text-sm font-semibold text-white transition cursor-pointer ${
              isActive
                ? 'bg-[#B83B2A] animate-pulse-ring'
                : 'bg-[#D94E3B] hover:bg-[#B83B2A] shadow-sm active:scale-95'
            }`}
          >
            {phase === 'starting' ? (
              <Loader2 size={17} className="animate-spin" />
            ) : isActive ? (
              <Square size={16} fill="currentColor" />
            ) : (
              <Mic size={18} />
            )}
            <span>{mainLabel}</span>
          </button>
        ) : (
          <div className="inline-flex items-center gap-2 rounded-xl bg-[#F3EEE5] px-4 py-2.5 text-xs text-[#5B6470]">
            <AlertCircle size={15} className="shrink-0 text-[#C9821E]" />
            <span>当前浏览器无法访问麦克风。</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleSelfCheck}
          className={`inline-flex h-11 items-center gap-1.5 rounded-full border px-4 text-xs font-semibold transition cursor-pointer ${
            selfChecked
              ? 'border-[#2E7D5B] bg-[#E7F4EE] text-[#2E7D5B]'
              : 'border-[#E8E1D5] bg-[#FAF8F4] text-[#5B6470] hover:border-[#2E7D5B] hover:text-[#2E7D5B]'
          }`}
        >
          <CheckCircle2 size={15} />
          <span>{selfChecked ? '已完成跟读' : '我已大声跟读'}</span>
        </button>

        {(evaluation || recordedUrl) && (
          <button
            type="button"
            onClick={() => {
              setEvaluation(null);
              setInterim('');
              setErrorMsg(null);
              setFallbackNotice(null);
              replaceRecordedUrl(null);
            }}
            className="inline-flex h-10 items-center gap-1 rounded-full px-3 text-xs font-medium text-[#5B6470] hover:bg-[#F3EEE5] cursor-pointer"
          >
            <RotateCcw size={14} />
            <span>重置</span>
          </button>
        )}
      </div>

      {(phase === 'starting' || phase === 'listening') && (
        <div className="mt-3 rounded-xl border border-[#C9D7EB] bg-[#F4F7FC] px-3.5 py-2.5 text-xs font-bold text-[#2A3F63]">
          <p>
            {phase === 'starting'
              ? '🎙️ 正在启动麦克风…如弹出权限提示请点击允许。'
              : '🎙️ 正在聆听…请靠近麦克风清晰朗读'}
          </p>
          {interim && (
            <p className="mt-1 text-sm italic text-[#1E242B]">“{interim}…”</p>
          )}
        </div>
      )}

      {phase === 'recording-local' && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-[#F2C6BF] bg-[#FCECE9] px-4 py-2.5">
          <span className="text-xs font-bold text-[#B83B2A]">
            🎙️ 正在录音…读完后点击“停止录音”。
          </span>
          <div className="flex h-6 items-end gap-1" aria-label="麦克风音量">
            {barMultipliers.map((mult, idx) => {
              const heightPct = Math.max(18, Math.min(100, Math.round(audioLevel * mult)));
              return (
                <span
                  key={idx}
                  className="w-1.5 rounded-full bg-[#D94E3B] transition-all duration-75"
                  style={{ height: `${heightPct}%` }}
                />
              );
            })}
          </div>
        </div>
      )}

      {fallbackNotice && (
        <div className="mt-3 rounded-xl border border-[#F2E0BC] bg-[#FDF5E6] px-3.5 py-2 text-xs font-medium text-[#7D5310]">
          {fallbackNotice}
        </div>
      )}

      {errorMsg && (
        <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#FCECE9] px-3.5 py-2.5 text-xs text-[#B83B2A]">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {recordedUrl && (
        <div className="mt-4 rounded-xl border border-[#B8DCCB] bg-[#F5FBF8] p-4 space-y-3 animate-fade-in">
          <p className="text-xs font-bold text-[#2E7D5B]">
            录音完成 — 点击播放听听自己的发音并与原声对比：
          </p>
          <audio controls src={recordedUrl} className="h-9 w-full max-w-xs" />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleSelfCheck}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#2E7D5B] px-4 text-xs font-bold text-white hover:bg-[#256649] cursor-pointer"
            >
              <CheckCircle2 size={14} />
              <span>发音不错，完成跟读</span>
            </button>
            <button
              type="button"
              onClick={() => startLocalRecording()}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E8E1D5] bg-white px-4 text-xs font-bold text-[#1E242B] cursor-pointer"
            >
              <RotateCcw size={13} />
              <span>重新录音</span>
            </button>
          </div>
        </div>
      )}

      {evaluation && (
        <div
          className={`mt-4 rounded-xl border p-4 animate-fade-in ${
            evaluation.passed
              ? 'border-[#B8DCCB] bg-[#E7F4EE]'
              : 'border-[#F2C6BF] bg-[#FCECE9]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-sm font-bold ${
                evaluation.passed ? 'text-[#2E7D5B]' : 'text-[#B83B2A]'
              }`}
            >
              {evaluation.passed ? '¡Muy bien! 发音很棒！' : '差一点点，再读一遍试试！'}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                evaluation.passed
                  ? 'bg-[#2E7D5B] text-white'
                  : 'bg-[#D94E3B] text-white'
              }`}
            >
              {evaluation.score}%
            </span>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {evaluation.wordDiff.map((item, idx) => (
              <span
                key={`${item.word}-${idx}`}
                className={`rounded-lg px-2 py-1 text-sm font-semibold ${
                  item.matched
                    ? 'bg-white text-[#2E7D5B] border border-[#B8DCCB]'
                    : 'bg-white text-[#B83B2A] border border-[#F2C6BF] line-through decoration-[#D94E3B]/50'
                }`}
              >
                {item.word}
              </span>
            ))}
          </div>

          <p className="mt-2 text-xs text-[#5B6470]">
            听到的内容：<span className="font-medium text-[#1E242B]">“{evaluation.bestTranscript}”</span>
          </p>
        </div>
      )}
    </div>
  );
}

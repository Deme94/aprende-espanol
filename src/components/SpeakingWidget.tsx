import { useEffect, useRef, useState } from 'react';
import { Mic, Square, RotateCcw, CheckCircle2, AlertCircle, Loader2, ShieldCheck } from 'lucide-react';
import {
  createSpanishRecognizer,
  isIosNonSafariBrowser,
  isSpeechRecognitionSupported,
  requestMicrophonePermission,
  type RecognitionErrorCode,
  type RecognizerController,
} from '../utils/speech';
import { evaluateSpokenSpanish, type SpokenEvaluationResult } from '../utils/textMatch';
import { SpeakButton } from './SpeakButton';

type MicPhase = 'idle' | 'starting' | 'listening' | 'processing';

const PERM_RETRY_CODES = new Set<RecognitionErrorCode>([
  'not-allowed',
  'service-not-allowed',
  'audio-capture',
  'start-failed',
]);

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
  const iosNonSafari = isIosNonSafariBrowser();
  const supported = !iosNonSafari && isSpeechRecognitionSupported();
  const [phase, setPhase] = useState<MicPhase>('idle');
  const [interim, setInterim] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<RecognitionErrorCode | null>(null);
  const [permCheckStatus, setPermCheckStatus] = useState<string | null>(null);
  const [checkingPerm, setCheckingPerm] = useState(false);
  const [evaluation, setEvaluation] = useState<SpokenEvaluationResult | null>(null);
  const [selfChecked, setSelfChecked] = useState(false);
  const controllerRef = useRef<RecognizerController | null>(null);

  useEffect(() => {
    setPhase('idle');
    setInterim('');
    setErrorMsg(null);
    setErrorCode(null);
    setPermCheckStatus(null);
    setEvaluation(null);
    setSelfChecked(false);
    return () => {
      controllerRef.current?.abort();
    };
  }, [targetEs]);

  const formatErrorMessage = (code: RecognitionErrorCode, raw?: string): string => {
    if (code === 'not-allowed') {
      return '麦克风权限被拒绝。请在手机浏览器地址栏左侧点击锁形图标允许 deme94.github.io 使用麦克风，并检查手机“设置 → 应用 → Chrome/Safari → 权限 → 麦克风”。请勿在微信/WhatsApp/Telegram 内置浏览器中打开。';
    }
    if (code === 'service-not-allowed') {
      return '语音识别服务被系统拦截。iPhone Safari 请开启“设置 → 通用 → 键盘 → 启用听写”；Android 请直接用 Chrome 打开（不要在微信/WhatsApp 内打开）。';
    }
    if (code === 'audio-capture') {
      return '未检测到可用麦克风，或麦克风正被其他应用占用。';
    }
    if (code === 'no-speech' || code === 'no-match') {
      return '未识别到西班牙语（es-ES）语音。请靠近麦克风清晰朗读；若离线使用，请确认已在系统语音输入中下载西班牙语离线包。';
    }
    if (code === 'network') {
      return '语音识别服务暂时无法连接（需要网络并使用 Chrome 或 Safari）。';
    }
    if (code === 'language-not-supported') {
      return '当前浏览器未启用西语（es-ES）语音识别。';
    }
    if (code === 'insecure-context') {
      return '请通过 HTTPS 地址打开本网站以使用麦克风（https://deme94.github.io/aprende-espanol/）。';
    }
    if (code === 'unsupported') {
      return '当前浏览器不支持语音识别（建议使用 Chrome 或 Safari）。';
    }
    return `无法启动麦克风${raw ? ` (${raw})` : ''}，请检查权限后在 Chrome 或 Safari 中重试。`;
  };

  const startRecording = () => {
    if (phase !== 'idle') return;
    setErrorMsg(null);
    setErrorCode(null);
    setPermCheckStatus(null);
    setInterim('');
    setEvaluation(null);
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
      onError: (code, raw) => {
        setPhase('idle');
        if (code === 'aborted') return;
        setErrorCode(code);
        setErrorMsg(formatErrorMessage(code, raw));
      },
      onEnd: () => {
        setPhase((prev) =>
          prev === 'listening' || prev === 'starting' || prev === 'processing' ? 'idle' : prev
        );
      },
    });

    controllerRef.current = rec;
    rec.start();
  };

  const stopRecording = () => {
    if (phase === 'listening') {
      setPhase('processing');
      controllerRef.current?.stop();
      return;
    }
    if (phase === 'starting') {
      controllerRef.current?.abort();
      setPhase('idle');
    }
  };

  const handleCheckPermission = async () => {
    setCheckingPerm(true);
    setPermCheckStatus(null);
    const status = await requestMicrophonePermission();
    setCheckingPerm(false);
    if (status === 'granted') {
      setPermCheckStatus('麦克风权限已开启 ✓ — 请再次点击“点击开口跟读”。');
    } else if (status === 'no-mic') {
      setPermCheckStatus('未检测到可用麦克风，或麦克风正被占用。');
    } else if (status === 'unsupported') {
      setPermCheckStatus('当前浏览器不支持主动检查麦克风权限。');
    } else {
      setPermCheckStatus(
        '浏览器仍拒绝麦克风权限。请在网址锁形图标以及手机系统“设置 → 权限 → 麦克风”中允许。'
      );
    }
  };

  const handleSelfCheck = () => {
    setSelfChecked(true);
    onResult?.(true, 100);
  };

  const isActive = phase !== 'idle';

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

      <div className="mt-5 flex flex-wrap items-center gap-3">
        {supported ? (
          <button
            type="button"
            disabled={phase === 'processing'}
            onClick={isActive ? stopRecording : startRecording}
            className={`inline-flex h-12 items-center gap-2.5 rounded-full px-6 text-sm font-semibold text-white transition cursor-pointer disabled:cursor-wait disabled:opacity-80 ${
              phase === 'listening'
                ? 'bg-[#B83B2A] animate-pulse-ring'
                : phase === 'starting' || phase === 'processing'
                  ? 'bg-[#B83B2A]'
                  : 'bg-[#D94E3B] hover:bg-[#B83B2A] shadow-sm active:scale-95'
            }`}
          >
            {phase === 'starting' ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                <span>正在启动麦克风…</span>
              </>
            ) : phase === 'processing' ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                <span>正在评分…</span>
              </>
            ) : phase === 'listening' ? (
              <>
                <Square size={16} fill="currentColor" />
                <span>停止 / 正在聆听…</span>
              </>
            ) : (
              <>
                <Mic size={18} />
                <span>{evaluation ? '再说一遍' : '点击开口跟读'}</span>
              </>
            )}
          </button>
        ) : (
          <div className="inline-flex items-center gap-2 rounded-xl bg-[#FDF5E6] border border-[#F2E0BC] px-4 py-2.5 text-xs text-[#7D5310]">
            <AlertCircle size={15} className="shrink-0 text-[#C9821E]" />
            <span>
              {iosNonSafari
                ? '在 iPhone 上，苹果禁止 Chrome 使用网页语音识别（即使已允许麦克风）。请改用 Safari 打开本网站。'
                : '请使用 Chrome 或 Safari 进行语音评分。'}
            </span>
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

        {evaluation && (
          <button
            type="button"
            onClick={() => {
              setEvaluation(null);
              setInterim('');
              setErrorMsg(null);
              setErrorCode(null);
              setPermCheckStatus(null);
            }}
            className="inline-flex h-10 items-center gap-1 rounded-full px-3 text-xs font-medium text-[#5B6470] hover:bg-[#F3EEE5] cursor-pointer"
          >
            <RotateCcw size={14} />
            <span>重置</span>
          </button>
        )}
      </div>

      {(phase === 'starting' || phase === 'listening' || phase === 'processing') && (
        <div className="mt-3 rounded-xl border border-[#C9D7EB] bg-[#F4F7FC] px-3.5 py-2.5 text-xs font-bold text-[#2A3F63]">
          <p>
            {phase === 'starting'
              ? '🎙️ 正在启动麦克风…如弹出权限提示请点击允许。'
              : phase === 'processing'
                ? '⏳ 正在评分…'
                : '🎙️ 正在聆听…请靠近麦克风清晰朗读'}
          </p>
          {interim && (
            <p className="mt-1 text-sm italic text-[#1E242B]">“{interim}…”</p>
          )}
        </div>
      )}

      {errorMsg && (
        <div className="mt-3 space-y-2 rounded-xl bg-[#FCECE9] px-3.5 py-3 text-xs text-[#B83B2A]">
          <div className="flex items-start gap-2">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <span>
              {errorMsg}
              {errorCode ? (
                <code className="ml-1.5 rounded bg-white/80 px-1.5 py-0.5 text-[10px] font-bold">
                  [{errorCode}]
                </code>
              ) : null}
            </span>
          </div>
          {errorCode && PERM_RETRY_CODES.has(errorCode) && (
            <div className="space-y-1.5 pl-6">
              <button
                type="button"
                disabled={checkingPerm}
                onClick={() => void handleCheckPermission()}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#B83B2A]/30 bg-white px-3 py-1 text-[11px] font-bold text-[#B83B2A] hover:bg-[#FFF5F3] cursor-pointer disabled:opacity-60"
              >
                <ShieldCheck size={13} />
                <span>{checkingPerm ? '检查中…' : '检查麦克风权限'}</span>
              </button>
              {permCheckStatus && (
                <p className="text-[11px] font-semibold text-[#1E242B]">{permCheckStatus}</p>
              )}
            </div>
          )}
        </div>
      )}

      {evaluation && (
        <div
          className={`mt-4 rounded-xl border p-4 animate-fade-in space-y-3 ${
            evaluation.passed
              ? 'border-[#B8DCCB] bg-[#E7F4EE]'
              : 'border-[#F2C6BF] bg-[#FCECE9]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`text-sm font-bold ${
                evaluation.passed ? 'text-[#2E7D5B]' : 'text-[#B83B2A]'
              }`}
            >
              {evaluation.passed ? '¡Muy bien! 发音很棒！' : '差一点点，注意标黄/标红的音节！'}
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

          <p className="text-[11px] font-semibold text-[#5B6470]">
            🟢 准确 · 🟡 接近（注意标黄音节） · 🔴 需重读
          </p>

          <div className="flex flex-wrap gap-2">
            {evaluation.wordDiff.map((item, idx) => {
              const cardCls =
                item.status === 'exact'
                  ? 'bg-white border-[#B8DCCB]'
                  : item.status === 'near'
                    ? 'bg-[#FFF8EB] border-[#F2D28B]'
                    : 'bg-white border-[#F2C6BF]';
              return (
                <div
                  key={`${item.word}-${idx}`}
                  className={`rounded-xl border px-3 py-2 text-center ${cardCls}`}
                >
                  <div className="flex items-center justify-center gap-0.5 text-sm font-bold">
                    {item.syllables.map((syl, sIdx) => (
                      <span key={`${syl.text}-${sIdx}`} className="inline-flex items-center">
                        <span
                          className={
                            syl.status === 'exact'
                              ? 'text-[#2E7D5B]'
                              : syl.status === 'near'
                                ? 'rounded bg-[#FDF0CC] px-1 text-[#9C6615]'
                                : 'text-[#B83B2A] line-through decoration-[#D94E3B]/60'
                          }
                        >
                          {syl.text}
                        </span>
                        {sIdx < item.syllables.length - 1 && (
                          <span className="mx-0.5 text-[10px] text-[#B8AEA0]">·</span>
                        )}
                      </span>
                    ))}
                  </div>
                  {item.status !== 'exact' && (
                    <span className="mt-0.5 block text-[10px] font-medium text-[#737C88]">
                      {item.heard ? `听到: ${item.heard}` : '未读到'}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <p className="text-xs font-bold text-[#1E242B]">{evaluation.summaryZh}</p>

          <p className="text-xs text-[#5B6470]">
            听到的内容：<span className="font-medium text-[#1E242B]">“{evaluation.bestTranscript}”</span>
          </p>
        </div>
      )}
    </div>
  );
}

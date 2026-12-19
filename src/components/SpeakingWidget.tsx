import { useEffect, useRef, useState } from 'react';
import { Mic, Square, RotateCcw, CheckCircle2, AlertCircle } from 'lucide-react';
import {
  createSpanishRecognizer,
  isSpeechRecognitionSupported,
  type RecognizerController,
} from '../utils/speech';
import { evaluateSpokenSpanish, type SpokenEvaluationResult } from '../utils/textMatch';
import { SpeakButton } from './SpeakButton';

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
  const supported = isSpeechRecognitionSupported();
  const [recording, setRecording] = useState(false);
  const [interim, setInterim] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<SpokenEvaluationResult | null>(null);
  const [selfChecked, setSelfChecked] = useState(false);
  const controllerRef = useRef<RecognizerController | null>(null);

  useEffect(() => {
    setRecording(false);
    setInterim('');
    setErrorMsg(null);
    setEvaluation(null);
    setSelfChecked(false);
    return () => {
      controllerRef.current?.abort();
    };
  }, [targetEs]);

  const startRecording = () => {
    setErrorMsg(null);
    setInterim('');
    setEvaluation(null);

    const rec = createSpanishRecognizer({
      onStart: () => setRecording(true),
      onInterim: (text) => setInterim(text),
      onResult: (alts) => {
        const res = evaluateSpokenSpanish(targetEs, alts);
        setEvaluation(res);
        setRecording(false);
        onResult?.(res.passed, res.score);
      },
      onError: (code) => {
        setRecording(false);
        if (code === 'not-allowed') {
          setErrorMsg('麦克风权限被拒绝。请在浏览器地址栏允许麦克风，或直接点击下方“我已跟读练习”。');
        } else if (code === 'no-speech') {
          setErrorMsg('没有检测到声音，请靠近麦克风重试一次。');
        } else if (code === 'network') {
          setErrorMsg('语音识别服务暂时不可用（需要网络连接）。你可以先听原声跟读并自评。');
        } else if (code === 'unsupported') {
          setErrorMsg('当前浏览器不支持语音识别（建议使用 Chrome 或 Edge）。你可以听原声跟读并自评！');
        } else if (code !== 'aborted') {
          setErrorMsg('语音识别遇到小问题，请再试一次或使用下方自评按钮。');
        }
      },
      onEnd: () => setRecording(false),
    });

    controllerRef.current = rec;
    rec.start();
  };

  const stopRecording = () => {
    controllerRef.current?.stop();
    setRecording(false);
  };

  const handleSelfCheck = () => {
    setSelfChecked(true);
    onResult?.(true, 100);
  };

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
            onClick={recording ? stopRecording : startRecording}
            className={`inline-flex h-12 items-center gap-2.5 rounded-full px-6 text-sm font-semibold text-white transition cursor-pointer ${
              recording
                ? 'bg-[#B83B2A] animate-pulse-ring'
                : 'bg-[#D94E3B] hover:bg-[#B83B2A] shadow-sm active:scale-95'
            }`}
          >
            {recording ? (
              <>
                <Square size={16} fill="currentColor" />
                <span>停止录音 / 正在聆听…</span>
              </>
            ) : (
              <>
                <Mic size={18} />
                <span>{evaluation ? '再说一遍' : '按住 / 点击开口跟读'}</span>
              </>
            )}
          </button>
        ) : (
          <div className="inline-flex items-center gap-2 rounded-xl bg-[#F3EEE5] px-4 py-2.5 text-xs text-[#5B6470]">
            <AlertCircle size={15} className="shrink-0 text-[#C9821E]" />
            <span>当前浏览器暂不支持实时语音评分（推荐 Chrome / Edge）</span>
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
            }}
            className="inline-flex h-10 items-center gap-1 rounded-full px-3 text-xs font-medium text-[#5B6470] hover:bg-[#F3EEE5] cursor-pointer"
          >
            <RotateCcw size={14} />
            <span>重置</span>
          </button>
        )}
      </div>

      {recording && interim && (
        <p className="mt-3 text-sm italic text-[#5B6470]">识别中：{interim}…</p>
      )}

      {errorMsg && (
        <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#FCECE9] px-3.5 py-2.5 text-xs text-[#B83B2A]">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>{errorMsg}</span>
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

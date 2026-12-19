import { useState } from 'react';
import { AudioWaveform, Volume2, Sparkles, CheckCircle2, XCircle } from 'lucide-react';
import { MINIMAL_PAIR_SETS, SPANISH_ALPHABET } from '../data/phonetics';
import { SpeakButton } from '../components/SpeakButton';
import { SpeakingWidget } from '../components/SpeakingWidget';
import { speakSpanish } from '../utils/speech';
import { useProgress } from '../context/ProgressContext';

export function PhoneticsPage() {
  const { state } = useProgress();
  const [selectedLetter, setSelectedLetter] = useState(SPANISH_ALPHABET[20]); // R by default
  const [activeSetId, setActiveSetId] = useState(MINIMAL_PAIR_SETS[0].id);
  const [quizTarget, setQuizTarget] = useState<{ word: string; zh: string; options: string[] } | null>(null);
  const [quizResult, setQuizResult] = useState<'correct' | 'wrong' | null>(null);

  const activeSet = MINIMAL_PAIR_SETS.find((s) => s.id === activeSetId) ?? MINIMAL_PAIR_SETS[0];

  const startQuiz = () => {
    const pair = activeSet.pairs[Math.floor(Math.random() * activeSet.pairs.length)];
    const pickA = Math.random() > 0.5;
    const target = pickA ? { word: pair.a, zh: pair.aZh } : { word: pair.b, zh: pair.bZh };
    setQuizTarget({ ...target, options: [pair.a, pair.b] });
    setQuizResult(null);
    speakSpanish(target.word, {
      rate: state.settings.speechRate,
      voiceURI: state.settings.preferredVoiceURI || undefined,
    });
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCECE9] px-3 py-1 text-xs font-bold text-[#B83B2A]">
          <AudioWaveform size={13} />
          <span>Laboratorio de Fonética · 西语发音实验室</span>
        </span>
        <h1 className="text-2xl font-extrabold text-[#1E242B] sm:text-3xl">
          字母表与中文母语者易混音特训
        </h1>
        <p className="text-sm text-[#5B6470]">
          针对西班牙本土发音 (es-ES) 设计：攻克大舌颤音 R/RR、L vs R、咬舌音 C/Z、不送气 P/T/K、喉音 J/G、静音 H 和 Ñ。
        </p>
      </div>

      {/* Interactive Alphabet */}
      <section className="rounded-3xl border border-[#E8E1D5] bg-white p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-[#1E242B]">
            1. 互动字母表 · <span className="text-sm font-semibold text-[#5B6470]">El alfabeto</span>
          </h2>
          <span className="text-xs text-[#5B6470]">带红点的字母是中文学习者重点！</span>
        </div>

        <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-10">
          {SPANISH_ALPHABET.map((item) => {
            const active = selectedLetter.letter === item.letter;
            return (
              <button
                key={item.letter}
                type="button"
                onClick={() => {
                  setSelectedLetter(item);
                  speakSpanish(item.example.split(' / ')[0], {
                    rate: state.settings.speechRate,
                    voiceURI: state.settings.preferredVoiceURI || undefined,
                  });
                }}
                className={`relative flex flex-col items-center justify-center rounded-xl border py-2.5 transition cursor-pointer ${
                  active
                    ? 'border-[#D94E3B] bg-[#D94E3B] text-white shadow-sm'
                    : 'border-[#E8E1D5] bg-[#FAF8F4] text-[#1E242B] hover:border-[#D94E3B]/50 hover:bg-white'
                }`}
              >
                {item.trickyForZh && (
                  <span
                    className={`absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full ${
                      active ? 'bg-white' : 'bg-[#D94E3B]'
                    }`}
                  />
                )}
                <span className="text-base font-extrabold">{item.letter}</span>
                <span className={`text-[10px] ${active ? 'text-white/80' : 'text-[#737C88]'}`}>
                  {item.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected letter card */}
        <div className="rounded-2xl border border-[#E8E1D5] bg-[#FFFBF6] p-5 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-3xl font-extrabold text-[#D94E3B]">{selectedLetter.letter}</span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-[#5B6470] border border-[#E8E1D5]">
                名称：{selectedLetter.name}
              </span>
              <span className="font-mono text-xs text-[#2E7D5B] font-bold">{selectedLetter.ipa}</span>
            </div>
            <p className="text-sm leading-relaxed text-[#1E242B]">{selectedLetter.tipZh}</p>
            <p className="text-xs text-[#5B6470]">
              例词：<strong className="text-[#1E242B]">{selectedLetter.example}</strong>（{selectedLetter.exampleZh}）
            </p>
          </div>
          <SpeakButton text={selectedLetter.example.replace(/\//g, ', ')} showSlow label="听例词" />
        </div>
      </section>

      {/* Minimal Pairs Trainer */}
      <section className="space-y-4">
        <h2 className="text-lg font-extrabold text-[#1E242B]">
          2. 易混音对比特训 · <span className="text-sm font-semibold text-[#5B6470]">Pares mínimos</span>
        </h2>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {MINIMAL_PAIR_SETS.map((set) => (
            <button
              key={set.id}
              type="button"
              onClick={() => {
                setActiveSetId(set.id);
                setQuizTarget(null);
                setQuizResult(null);
              }}
              className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition cursor-pointer ${
                set.id === activeSet.id
                  ? 'border-[#1E242B] bg-[#1E242B] text-white'
                  : 'border-[#E8E1D5] bg-white text-[#5B6470] hover:border-[#D94E3B]/50'
              }`}
            >
              {set.titleZh}
            </button>
          ))}
        </div>

        <div className="rounded-3xl border border-[#E8E1D5] bg-white p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  activeSet.difficulty === 'alta'
                    ? 'bg-[#FCECE9] text-[#B83B2A]'
                    : 'bg-[#FDF5E6] text-[#9C6615]'
                }`}
              >
                {activeSet.difficulty === 'alta' ? '高难度 · 重点突破' : '中难度 · 西班牙特色'}
              </span>
              <h3 className="mt-2 text-xl font-extrabold text-[#1E242B]">{activeSet.titleZh}</h3>
              <p className="text-xs font-semibold text-[#D94E3B]">{activeSet.titleEs}</p>
            </div>
            <button
              type="button"
              onClick={startQuiz}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#D94E3B] px-5 text-xs font-bold text-white shadow-sm hover:bg-[#B83B2A] cursor-pointer"
            >
              <Volume2 size={15} />
              <span>听音盲测挑战</span>
            </button>
          </div>

          <div className="rounded-2xl border border-[#F2E0BC] bg-[#FDF5E6] p-4 text-sm leading-relaxed text-[#5C3D0C]">
            <div className="mb-1 flex items-center gap-1.5 font-extrabold text-[#7D5310]">
              <Sparkles size={14} />
              <span>口型与舌位技巧</span>
            </div>
            <p className="font-semibold mb-1">{activeSet.focusZh}</p>
            <p className="text-xs">{activeSet.articulationTipZh}</p>
          </div>

          {quizTarget && (
            <div className="rounded-2xl border border-[#D94E3B]/30 bg-[#FFF8F6] p-4 space-y-3 animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#1E242B]">听一听，你听到的是哪一个？</span>
                <SpeakButton text={quizTarget.word} showSlow size="sm" label="再播一遍" />
              </div>
              <div className="flex gap-3">
                {quizTarget.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setQuizResult(opt === quizTarget.word ? 'correct' : 'wrong')}
                    className={`flex-1 rounded-xl border py-3 text-base font-extrabold transition cursor-pointer ${
                      quizResult && opt === quizTarget.word
                        ? 'border-[#2E7D5B] bg-[#E7F4EE] text-[#2E7D5B]'
                        : 'border-[#E8E1D5] bg-white text-[#1E242B] hover:border-[#D94E3B]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {quizResult && (
                <div className="flex items-center justify-between text-xs font-bold">
                  {quizResult === 'correct' ? (
                    <span className="inline-flex items-center gap-1 text-[#2E7D5B]">
                      <CheckCircle2 size={15} /> 答对了！刚才读的是 “{quizTarget.word}”（{quizTarget.zh}）
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[#B83B2A]">
                      <XCircle size={15} /> 差点！刚才读的是 “{quizTarget.word}”（{quizTarget.zh}）
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={startQuiz}
                    className="text-[#D94E3B] underline cursor-pointer"
                  >
                    下一题
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            {activeSet.pairs.map((p, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#E8E1D5] bg-[#FAF8F4] p-3.5"
              >
                <button
                  type="button"
                  onClick={() =>
                    speakSpanish(p.a, {
                      rate: state.settings.speechRate,
                      voiceURI: state.settings.preferredVoiceURI || undefined,
                    })
                  }
                  className="flex flex-1 flex-col items-center rounded-xl bg-white p-3 border border-[#E8E1D5] hover:border-[#D94E3B] transition cursor-pointer"
                >
                  <span className="text-lg font-extrabold text-[#1E242B]">{p.a}</span>
                  <span className="text-xs text-[#5B6470]">{p.aZh}</span>
                </button>
                <span className="text-xs font-extrabold text-[#8A929E]">VS</span>
                <button
                  type="button"
                  onClick={() =>
                    speakSpanish(p.b, {
                      rate: state.settings.speechRate,
                      voiceURI: state.settings.preferredVoiceURI || undefined,
                    })
                  }
                  className="flex flex-1 flex-col items-center rounded-xl bg-white p-3 border border-[#E8E1D5] hover:border-[#D94E3B] transition cursor-pointer"
                >
                  <span className="text-lg font-extrabold text-[#1E242B]">{p.b}</span>
                  <span className="text-xs text-[#5B6470]">{p.bZh}</span>
                </button>
              </div>
            ))}
          </div>

          <SpeakingWidget
            targetEs={`${activeSet.pairs[0].a}, ${activeSet.pairs[0].b}`}
            targetZh={`对比跟读：${activeSet.pairs[0].aZh} / ${activeSet.pairs[0].bZh}`}
            phoneticTipZh={activeSet.articulationTipZh}
          />
        </div>
      </section>
    </div>
  );
}

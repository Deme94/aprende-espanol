import { useMemo, useState } from 'react';
import { Table2, CheckCircle2, XCircle, Shuffle, Eye, EyeOff } from 'lucide-react';
import { PRONOUNS, TENSES, VERB_BANK, type TenseId } from '../data/conjugations';
import { AccentBar } from '../components/AccentBar';
import { SpeakButton } from '../components/SpeakButton';
import { checkWrittenAnswer } from '../utils/textMatch';
import { useProgress } from '../context/ProgressContext';

export function ConjugationPage() {
  const { awardXp } = useProgress();
  const [selectedTense, setSelectedTense] = useState<TenseId>('presente');
  const [verbIdx, setVerbIdx] = useState(0);
  const [personIdx, setPersonIdx] = useState(0);
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; expected: string; warn?: boolean } | null>(null);
  const [showTable, setShowTable] = useState(true);
  const [streak, setStreak] = useState(0);

  const availableVerbs = useMemo(
    () => VERB_BANK.filter((v) => Boolean(v.forms[selectedTense])),
    [selectedTense]
  );

  const tenseMeta = TENSES.find((t) => t.id === selectedTense) ?? TENSES[0];
  const currentVerb = availableVerbs[verbIdx % availableVerbs.length];
  const forms = currentVerb.forms[selectedTense]!;
  const safePersonIdx = forms[personIdx] === '—' ? 1 : personIdx;
  const expected = forms[safePersonIdx];

  const pickNext = () => {
    const nextV = Math.floor(Math.random() * availableVerbs.length);
    const nextForms = availableVerbs[nextV].forms[selectedTense]!;
    let nextP = Math.floor(Math.random() * 6);
    if (nextForms[nextP] === '—') nextP = 1;
    setVerbIdx(nextV);
    setPersonIdx(nextP);
    setInput('');
    setFeedback(null);
  };

  const handleCheck = () => {
    if (!input.trim() || feedback) return;
    const accepted = expected.includes('/')
      ? [
          expected.replace('/', ' '),
          expected.split('/')[0].trim(),
          expected.split('/')[0].trim() + expected.split('/')[1].trim(),
        ]
      : [expected];
    const res = checkWrittenAnswer(input, accepted);
    setFeedback({ ok: res.isCorrect, expected, warn: res.accentWarning });
    if (res.isCorrect) {
      setStreak((s) => s + 1);
      awardXp(3);
    } else {
      setStreak(0);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF0F7] px-3 py-1 text-xs font-bold text-[#3B527B]">
          <Table2 size={13} />
          <span>Entrenador de Verbos · 动词变位特训</span>
        </span>
        <h1 className="text-2xl font-extrabold text-[#1E242B] sm:text-3xl">
          西语高频动词变位表与闪练
        </h1>
        <p className="text-sm text-[#5B6470]">
          包含西班牙本土人称 <strong className="text-[#1E242B]">vosotros/as</strong>，覆盖 A1–B1 七大核心时态。
        </p>
      </div>

      {/* Tense selector */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {TENSES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setSelectedTense(t.id);
              setVerbIdx(0);
              setPersonIdx(0);
              setInput('');
              setFeedback(null);
            }}
            className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition cursor-pointer ${
              t.id === selectedTense
                ? 'border-[#1E242B] bg-[#1E242B] text-white'
                : 'border-[#E8E1D5] bg-white text-[#5B6470] hover:border-[#D94E3B]/40'
            }`}
          >
            {t.level} · {t.nameEs}
          </button>
        ))}
      </div>

      {/* Drill Card */}
      <div className="rounded-3xl border border-[#E8E1D5] bg-white p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold text-[#D94E3B]">{tenseMeta.nameZh}</p>
            <p className="text-xs text-[#5B6470]">{tenseMeta.usageZh}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#E7F4EE] px-3 py-1 text-xs font-bold text-[#2E7D5B]">
              连对：{streak}
            </span>
            <button
              type="button"
              onClick={pickNext}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E8E1D5] bg-[#FAF8F4] px-3.5 text-xs font-semibold text-[#1E242B] hover:border-[#D94E3B] cursor-pointer"
            >
              <Shuffle size={14} />
              <span>换一题</span>
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-[#FAF8F4] border border-[#E8E1D5] p-5 text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <span className="text-3xl font-extrabold text-[#1E242B]">{currentVerb.infinitive}</span>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-[#5B6470] border border-[#E8E1D5]">
              {currentVerb.group}
            </span>
          </div>
          <p className="text-sm font-semibold text-[#2E7D5B]">{currentVerb.zh}</p>
          <p className="pt-2 text-lg font-bold text-[#D94E3B]">
            {PRONOUNS[safePersonIdx]} <span className="text-[#1E242B]">→ ?</span>
          </p>
        </div>

        <div className="space-y-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (feedback ? pickNext() : handleCheck())}
            placeholder={`输入 ${currentVerb.infinitive} 对应的变位…`}
            className="w-full rounded-xl border border-[#E8E1D5] bg-[#FAF8F4] px-4 py-3 text-base font-semibold text-[#1E242B] outline-none focus:border-[#D94E3B] focus:bg-white"
          />
          <AccentBar onInsert={(ch) => setInput((v) => v + ch)} />
        </div>

        {feedback && (
          <div
            className={`flex items-center justify-between gap-3 rounded-2xl border p-4 animate-fade-in ${
              feedback.ok
                ? 'border-[#B8DCCB] bg-[#E7F4EE] text-[#1E4D38]'
                : 'border-[#F2C6BF] bg-[#FCECE9] text-[#9E2E1F]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {feedback.ok ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
              <div className="text-sm">
                <p className="font-bold">
                  {feedback.ok
                    ? feedback.warn
                      ? '答对了！注意重音符号'
                      : '¡Exacto! 完全正确！(+3 XP)'
                    : `正确答案：${expected}`}
                </p>
                {feedback.warn && <p className="text-xs">标准拼写：{expected}</p>}
              </div>
            </div>
            <SpeakButton text={expected.split('/')[0]} size="sm" />
          </div>
        )}

        <div className="flex justify-end gap-2">
          {!feedback ? (
            <button
              type="button"
              disabled={!input.trim()}
              onClick={handleCheck}
              className="h-11 rounded-full bg-[#D94E3B] px-6 text-sm font-bold text-white shadow-sm hover:bg-[#B83B2A] disabled:opacity-40 cursor-pointer"
            >
              检查变位
            </button>
          ) : (
            <button
              type="button"
              onClick={pickNext}
              className="h-11 rounded-full bg-[#1E242B] px-6 text-sm font-bold text-white shadow-sm hover:bg-[#323A44] cursor-pointer"
            >
              下一题
            </button>
          )}
        </div>
      </div>

      {/* Reference Table */}
      <div className="rounded-3xl border border-[#E8E1D5] bg-white p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-[#1E242B]">
            完整变位参考表 ({currentVerb.infinitive} · {tenseMeta.nameEs})
          </h2>
          <button
            type="button"
            onClick={() => setShowTable((s) => !s)}
            className="inline-flex items-center gap-1 rounded-full border border-[#E8E1D5] px-3 py-1 text-xs font-semibold text-[#5B6470] cursor-pointer"
          >
            {showTable ? <EyeOff size={13} /> : <Eye size={13} />}
            <span>{showTable ? '隐藏表格' : '显示表格'}</span>
          </button>
        </div>

        {showTable && (
          <>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {PRONOUNS.map((p, idx) => (
                <div
                  key={p}
                  className="flex items-center justify-between rounded-xl border border-[#E8E1D5] bg-[#FAF8F4] px-3.5 py-2.5"
                >
                  <div>
                    <div className="text-[11px] font-bold text-[#737C88]">{p}</div>
                    <div className="text-base font-extrabold text-[#1E242B]">{forms[idx]}</div>
                  </div>
                  {forms[idx] !== '—' && <SpeakButton text={forms[idx].split('/')[0]} size="sm" />}
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-[#FDF5E6] px-4 py-3 flex items-center justify-between gap-2 border border-[#F2E0BC]">
              <div>
                <p className="text-sm font-bold text-[#1E242B]">{currentVerb.exampleEs}</p>
                <p className="text-xs text-[#7D5310]">{currentVerb.exampleZh}</p>
              </div>
              <SpeakButton text={currentVerb.exampleEs} size="sm" />
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {availableVerbs.map((v, i) => (
                <button
                  key={v.infinitive}
                  type="button"
                  onClick={() => {
                    setVerbIdx(i);
                    setInput('');
                    setFeedback(null);
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                    v.infinitive === currentVerb.infinitive
                      ? 'bg-[#D94E3B] text-white'
                      : 'bg-[#F3EEE5] text-[#5B6470] hover:bg-[#EAE2D6]'
                  }`}
                >
                  {v.infinitive}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

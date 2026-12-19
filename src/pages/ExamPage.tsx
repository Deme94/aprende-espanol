import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Award,
  ArrowLeft,
  BookOpen,
  Headphones,
  ClipboardCheck,
  PenLine,
  CheckCircle2,
  XCircle,
  Clock,
  RotateCcw,
  Users,
  AlertCircle,
} from 'lucide-react';
import { getExamByLevel } from '../data/exams';
import type { CefrLevel } from '../types/curriculum';
import { useProgress } from '../context/ProgressContext';
import { SpeakButton } from '../components/SpeakButton';
import { AccentBar } from '../components/AccentBar';
import { checkWrittenAnswer } from '../utils/textMatch';

type ExamPhase = 'intro' | 'running' | 'results';
type ExamSection = 'reading' | 'listening' | 'grammar' | 'writing';

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function ExamPage() {
  const { level } = useParams<{ level: string }>();
  const safeLevel = (
    level === 'A0' || level === 'A1' || level === 'A2' || level === 'B1' ? level : 'A0'
  ) as CefrLevel;
  const exam = getExamByLevel(safeLevel)!;
  const { state, submitExamResult } = useProgress();

  const [phase, setPhase] = useState<ExamPhase>('intro');
  const [section, setSection] = useState<ExamSection>('reading');
  const [readingAns, setReadingAns] = useState<Record<string, number>>({});
  const [listeningAns, setListeningAns] = useState<Record<string, number>>({});
  const [grammarMcAns, setGrammarMcAns] = useState<Record<string, number>>({});
  const [grammarFillAns, setGrammarFillAns] = useState<Record<string, string>>({});
  const [writingText, setWritingText] = useState('');
  const [checkedWriting, setCheckedWriting] = useState<Record<number, boolean>>({});
  const [useTimer, setUseTimer] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(exam.durationMinutes * 60);
  const [lastXpEarned, setLastXpEarned] = useState(0);

  useEffect(() => {
    setPhase('intro');
    setSection('reading');
    setReadingAns({});
    setListeningAns({});
    setGrammarMcAns({});
    setGrammarFillAns({});
    setWritingText('');
    setCheckedWriting({});
    setSecondsLeft(exam.durationMinutes * 60);
  }, [safeLevel, exam.durationMinutes]);

  useEffect(() => {
    if (phase !== 'running' || !useTimer) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, useTimer]);

  const writingWords = countWords(writingText);
  const prevRecord = state.examResults[safeLevel];

  const evaluation = useMemo(() => {
    const rCorrect = exam.reading.filter((q) => readingAns[q.id] === q.correctIndex).length;
    const lCorrect = exam.listening.filter((q) => listeningAns[q.id] === q.correctIndex).length;
    const gCorrect = exam.useOfLanguage.filter((q) => {
      if (q.type === 'multiple-choice') {
        return grammarMcAns[q.id] === q.correctIndex;
      }
      return checkWrittenAnswer(grammarFillAns[q.id] ?? '', q.acceptedAnswers).isCorrect;
    }).length;

    const totalObj = exam.reading.length + exam.listening.length + exam.useOfLanguage.length;
    const totalCorrect = rCorrect + lCorrect + gCorrect;
    const overallPct = Math.round((totalCorrect / totalObj) * 100);
    const readingPct = Math.round((rCorrect / exam.reading.length) * 100);
    const listeningPct = Math.round((lCorrect / exam.listening.length) * 100);
    const grammarPct = Math.round((gCorrect / exam.useOfLanguage.length) * 100);
    const writingOk = writingWords >= exam.writing.minWords;
    const passed = overallPct >= exam.passScore && writingOk;

    return {
      rCorrect,
      lCorrect,
      gCorrect,
      totalObj,
      totalCorrect,
      overallPct,
      readingPct,
      listeningPct,
      grammarPct,
      writingOk,
      passed,
    };
  }, [exam, readingAns, listeningAns, grammarMcAns, grammarFillAns, writingWords]);

  const handleSubmitExam = () => {
    const xp = submitExamResult(safeLevel, {
      score: evaluation.overallPct,
      passed: evaluation.passed,
      sectionScores: {
        reading: evaluation.readingPct,
        listening: evaluation.listeningPct,
        useOfLanguage: evaluation.grammarPct,
        writingWords,
      },
    });
    setLastXpEarned(xp);
    setPhase('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const sections: { id: ExamSection; label: string; icon: typeof BookOpen }[] = [
    { id: 'reading', label: '1. 阅读 Lectura', icon: BookOpen },
    { id: 'listening', label: '2. 听力 Audición', icon: Headphones },
    { id: 'grammar', label: '3. 语法 Gramática', icon: ClipboardCheck },
    { id: 'writing', label: '4. 写作 Escritura', icon: PenLine },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E1D5] bg-white px-4 py-1.5 text-xs font-semibold text-[#5B6470] hover:border-[#D94E3B] hover:text-[#B83B2A]"
        >
          <ArrowLeft size={14} />
          <span>返回课程</span>
        </Link>
        {phase === 'running' && useTimer && (
          <div
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold border ${
              secondsLeft < 120
                ? 'border-[#F2C6BF] bg-[#FCECE9] text-[#B83B2A]'
                : 'border-[#E8E1D5] bg-white text-[#1E242B]'
            }`}
          >
            <Clock size={14} />
            <span className="font-mono">{formatTimer(secondsLeft)}</span>
          </div>
        )}
      </div>

      {/* INTRO */}
      {phase === 'intro' && (
        <div className="rounded-3xl border border-[#E8E1D5] bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF5E6] px-3 py-1 text-xs font-bold text-[#9C6615] border border-[#F2E0BC]">
              <Award size={13} />
              <span>DELE 题型模拟检测 · Nivel {exam.level}</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E242B]">{exam.titleZh}</h1>
            <p className="text-sm font-semibold text-[#D94E3B]">{exam.titleEs}</p>
            <p className="text-sm leading-relaxed text-[#5B6470]">{exam.descriptionZh}</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <div className="rounded-2xl bg-[#FAF8F4] p-4 border border-[#E8E1D5]">
              <BookOpen size={18} className="text-[#D94E3B]" />
              <div className="mt-2 text-sm font-extrabold text-[#1E242B]">
                阅读 ({exam.reading.length} 题)
              </div>
              <div className="text-xs text-[#737C88]">真实短文理解</div>
            </div>
            <div className="rounded-2xl bg-[#FAF8F4] p-4 border border-[#E8E1D5]">
              <Headphones size={18} className="text-[#2E7D5B]" />
              <div className="mt-2 text-sm font-extrabold text-[#1E242B]">
                听力 ({exam.listening.length} 题)
              </div>
              <div className="text-xs text-[#737C88]">盲听原声选择</div>
            </div>
            <div className="rounded-2xl bg-[#FAF8F4] p-4 border border-[#E8E1D5]">
              <ClipboardCheck size={18} className="text-[#4A5F8A]" />
              <div className="mt-2 text-sm font-extrabold text-[#1E242B]">
                语法 ({exam.useOfLanguage.length} 题)
              </div>
              <div className="text-xs text-[#737C88]">选择与填空综合</div>
            </div>
            <div className="rounded-2xl bg-[#FAF8F4] p-4 border border-[#E8E1D5]">
              <PenLine size={18} className="text-[#C9821E]" />
              <div className="mt-2 text-sm font-extrabold text-[#1E242B]">
                写作 (≥{exam.writing.minWords} 词)
              </div>
              <div className="text-xs text-[#737C88]">自由表达 + 范文对照</div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#C6E4D4] bg-[#F5FBF8] p-4 text-xs leading-relaxed text-[#1E4D38]">
            <strong>诚实说明：</strong> 通过此考试（客观题 ≥{exam.passScore}% 且写作达标）说明你已牢固掌握本等级全部核心语法、词汇与读写听理解；若想 100% 验证真实口语水平，请在考完后配合考试页底部的 3 道口语考题，与你的西班牙语老公/老师完成真人口语验收！
          </div>

          {prevRecord && (
            <div className="rounded-2xl bg-[#FAF8F4] border border-[#E8E1D5] px-4 py-3 text-xs font-semibold text-[#5B6470]">
              历史记录：已尝试 {prevRecord.attempts} 次 · 最高分{' '}
              <strong className="text-[#1E242B]">{prevRecord.bestScore}%</strong> · 状态：
              <strong className={prevRecord.passed ? 'text-[#2E7D5B]' : 'text-[#B83B2A]'}>
                {prevRecord.passed ? ' 已通过 ✅' : ' 未通过（可随时重考）'}
              </strong>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#5B6470] cursor-pointer">
              <input
                type="checkbox"
                checked={useTimer}
                onChange={(e) => setUseTimer(e.target.checked)}
                className="h-4 w-4 accent-[#D94E3B]"
              />
              <span>开启建议倒计时（{exam.durationMinutes} 分钟，仅供节奏参考）</span>
            </label>
            <button
              type="button"
              onClick={() => setPhase('running')}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#D94E3B] px-8 text-sm font-bold text-white shadow-sm hover:bg-[#B83B2A] cursor-pointer"
            >
              <span>开始考试 / Empezar examen</span>
            </button>
          </div>
        </div>
      )}

      {/* RUNNING */}
      {phase === 'running' && (
        <div className="space-y-5">
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {sections.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setSection(id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition cursor-pointer ${
                  section === id
                    ? 'border-[#1E242B] bg-[#1E242B] text-white'
                    : 'border-[#E8E1D5] bg-white text-[#5B6470] hover:border-[#D94E3B]/40'
                }`}
              >
                <Icon size={14} />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="rounded-3xl border border-[#E8E1D5] bg-white p-5 sm:p-7 shadow-xs space-y-6">
            {section === 'reading' &&
              exam.reading.map((q, idx) => (
                <div key={q.id} className="space-y-3 border-b last:border-b-0 border-[#F3EEE5] pb-5 last:pb-0">
                  <span className="text-xs font-extrabold text-[#D94E3B]">
                    阅读 {idx + 1} · {q.titleEs}
                  </span>
                  <div className="rounded-2xl bg-[#FAF8F4] border border-[#E8E1D5] p-4 text-sm leading-relaxed text-[#1E242B] whitespace-pre-line">
                    {q.textEs}
                  </div>
                  <p className="text-sm font-bold text-[#1E242B]">{q.questionEs}</p>
                  <p className="text-xs text-[#5B6470]">{q.questionZh}</p>
                  <div className="grid gap-2">
                    {q.options.map((opt, oIdx) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setReadingAns((p) => ({ ...p, [q.id]: oIdx }))}
                        className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition cursor-pointer ${
                          readingAns[q.id] === oIdx
                            ? 'border-[#D94E3B] bg-[#FCECE9] text-[#1E242B]'
                            : 'border-[#E8E1D5] bg-white text-[#1E242B] hover:border-[#D94E3B]/40'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

            {section === 'listening' &&
              exam.listening.map((q, idx) => (
                <div key={q.id} className="space-y-3 border-b last:border-b-0 border-[#F3EEE5] pb-5 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#1E242B]">
                      听力 {idx + 1}：{q.promptZh}
                    </span>
                    <SpeakButton text={q.audioText} showSlow variant="solid" size="sm" label="播放录音" />
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {q.options.map((opt, oIdx) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setListeningAns((p) => ({ ...p, [q.id]: oIdx }))}
                        className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition cursor-pointer ${
                          listeningAns[q.id] === oIdx
                            ? 'border-[#D94E3B] bg-[#FCECE9] text-[#1E242B]'
                            : 'border-[#E8E1D5] bg-[#FAF8F4] text-[#1E242B] hover:border-[#D94E3B]/40'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

            {section === 'grammar' &&
              exam.useOfLanguage.map((q, idx) => (
                <div key={q.id} className="space-y-3 border-b last:border-b-0 border-[#F3EEE5] pb-5 last:pb-0">
                  {q.type === 'multiple-choice' ? (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-[#1E242B]">
                            {idx + 1}. {q.promptEs}
                          </p>
                          <p className="text-xs text-[#5B6470]">{q.promptZh}</p>
                        </div>
                        {q.audioText && <SpeakButton text={q.audioText} size="sm" />}
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {q.options.map((opt, oIdx) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setGrammarMcAns((p) => ({ ...p, [q.id]: oIdx }))}
                            className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition cursor-pointer ${
                              grammarMcAns[q.id] === oIdx
                                ? 'border-[#D94E3B] bg-[#FCECE9] text-[#1E242B]'
                                : 'border-[#E8E1D5] bg-[#FAF8F4] text-[#1E242B] hover:border-[#D94E3B]/40'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-base font-bold text-[#1E242B]">
                        {idx + 1}. {q.sentenceWithBlank}
                      </p>
                      <p className="text-xs text-[#5B6470]">{q.translationZh}</p>
                      {q.wordBank && (
                        <div className="flex flex-wrap gap-2">
                          {q.wordBank.map((w) => (
                            <button
                              key={w}
                              type="button"
                              onClick={() => setGrammarFillAns((p) => ({ ...p, [q.id]: w }))}
                              className={`rounded-full border px-3.5 py-1 text-xs font-bold cursor-pointer ${
                                grammarFillAns[q.id] === w
                                  ? 'border-[#D94E3B] bg-[#D94E3B] text-white'
                                  : 'border-[#E8E1D5] bg-white text-[#1E242B]'
                              }`}
                            >
                              {w}
                            </button>
                          ))}
                        </div>
                      )}
                      <input
                        type="text"
                        value={grammarFillAns[q.id] ?? ''}
                        onChange={(e) =>
                          setGrammarFillAns((p) => ({ ...p, [q.id]: e.target.value }))
                        }
                        placeholder="输入答案…"
                        className="w-full rounded-xl border border-[#E8E1D5] bg-[#FAF8F4] px-4 py-2.5 text-sm font-semibold text-[#1E242B] outline-none focus:border-[#D94E3B] focus:bg-white"
                      />
                      <AccentBar
                        onInsert={(ch) =>
                          setGrammarFillAns((p) => ({ ...p, [q.id]: (p[q.id] ?? '') + ch }))
                        }
                      />
                    </>
                  )}
                </div>
              ))}

            {section === 'writing' && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-[#FAF8F4] border border-[#E8E1D5] p-4 space-y-1.5">
                  <p className="text-sm font-bold text-[#1E242B]">{exam.writing.promptEs}</p>
                  <p className="text-xs text-[#5B6470]">{exam.writing.promptZh}</p>
                </div>

                <textarea
                  rows={6}
                  value={writingText}
                  onChange={(e) => setWritingText(e.target.value)}
                  placeholder="在这里用西班牙语完成你的写作…"
                  className="w-full rounded-2xl border border-[#E8E1D5] bg-white px-4 py-3 text-sm leading-relaxed text-[#1E242B] outline-none focus:border-[#D94E3B]"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <AccentBar onInsert={(ch) => setWritingText((t) => t + ch)} />
                  <span
                    className={`text-xs font-extrabold ${
                      writingWords >= exam.writing.minWords ? 'text-[#2E7D5B]' : 'text-[#C9821E]'
                    }`}
                  >
                    已写：{writingWords} / 至少 {exam.writing.minWords} 词
                  </span>
                </div>
                {writingWords < exam.writing.minWords && (
                  <p className="flex items-center gap-1.5 text-xs text-[#9C6615]">
                    <AlertCircle size={14} />
                    <span>交卷时需达到至少 {exam.writing.minWords} 个词才能通过等级认证哦！</span>
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F3EEE5] pt-4">
              <div className="flex gap-2">
                {section !== 'reading' && (
                  <button
                    type="button"
                    onClick={() => {
                      const order: ExamSection[] = ['reading', 'listening', 'grammar', 'writing'];
                      setSection(order[order.indexOf(section) - 1]);
                    }}
                    className="h-10 rounded-full border border-[#E8E1D5] px-4 text-xs font-bold text-[#5B6470] hover:text-[#1E242B] cursor-pointer"
                  >
                    上一部分
                  </button>
                )}
                {section !== 'writing' && (
                  <button
                    type="button"
                    onClick={() => {
                      const order: ExamSection[] = ['reading', 'listening', 'grammar', 'writing'];
                      setSection(order[order.indexOf(section) + 1]);
                    }}
                    className="h-10 rounded-full bg-[#1E242B] px-5 text-xs font-bold text-white cursor-pointer"
                  >
                    下一部分
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={handleSubmitExam}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#D94E3B] px-7 text-sm font-bold text-white shadow-sm hover:bg-[#B83B2A] cursor-pointer"
              >
                <span>交卷评分 / Entregar</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RESULTS */}
      {phase === 'results' && (
        <div className="space-y-6 animate-fade-in">
          <div
            className={`rounded-3xl border p-6 sm:p-8 text-center space-y-3 ${
              evaluation.passed
                ? 'border-[#B8DCCB] bg-[#E7F4EE]'
                : 'border-[#F2C6BF] bg-[#FCECE9]'
            }`}
          >
            <Award
              size={44}
              className={`mx-auto ${evaluation.passed ? 'text-[#2E7D5B]' : 'text-[#D94E3B]'}`}
            />
            <h2
              className={`text-2xl sm:text-3xl font-extrabold ${
                evaluation.passed ? 'text-[#1E4D38]' : 'text-[#9E2E1F]'
              }`}
            >
              {evaluation.passed
                ? `¡Nivel ${exam.level} Aprobado! 恭喜达标！`
                : `差一点就通过 ${exam.level} 了，继续巩固！`}
            </h2>
            <p className="text-sm font-semibold text-[#1E242B]">
              客观题总分：<strong>{evaluation.overallPct}%</strong>（{evaluation.totalCorrect}/
              {evaluation.totalObj}）· 写作词数：
              <strong className={evaluation.writingOk ? 'text-[#2E7D5B]' : 'text-[#B83B2A]'}>
                {writingWords} / {exam.writing.minWords}
              </strong>{' '}
              · +{lastXpEarned} XP
            </p>
            <div className="grid gap-2.5 sm:grid-cols-3 pt-3 max-w-lg mx-auto">
              <div className="rounded-xl bg-white p-3">
                <div className="text-xs text-[#737C88]">阅读理解</div>
                <div className="text-lg font-extrabold text-[#1E242B]">{evaluation.readingPct}%</div>
              </div>
              <div className="rounded-xl bg-white p-3">
                <div className="text-xs text-[#737C88]">听力理解</div>
                <div className="text-lg font-extrabold text-[#1E242B]">{evaluation.listeningPct}%</div>
              </div>
              <div className="rounded-xl bg-white p-3">
                <div className="text-xs text-[#737C88]">语法与词汇</div>
                <div className="text-lg font-extrabold text-[#1E242B]">{evaluation.grammarPct}%</div>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-4">
              <button
                type="button"
                onClick={() => {
                  setPhase('running');
                  setSection('reading');
                  setSecondsLeft(exam.durationMinutes * 60);
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#E8E1D5] bg-white px-5 text-xs font-bold text-[#1E242B] cursor-pointer"
              >
                <RotateCcw size={14} />
                <span>重新考试</span>
              </button>
              <Link
                to="/progress"
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#1E242B] px-5 text-xs font-bold text-white"
              >
                <span>查看认证地图</span>
              </Link>
            </div>
          </div>

          {/* Writing sample comparison */}
          <div className="rounded-3xl border border-[#E8E1D5] bg-white p-6 space-y-4 shadow-xs">
            <h3 className="text-base font-extrabold text-[#1E242B]">写作对照与自查清单</h3>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-2xl bg-[#FAF8F4] border border-[#E8E1D5] p-4 space-y-1">
                <span className="text-xs font-bold text-[#5B6470]">你的写作（{writingWords} 词）</span>
                <p className="text-sm text-[#1E242B] whitespace-pre-wrap">
                  {writingText || '（未作答）'}
                </p>
              </div>
              <div className="rounded-2xl bg-[#F5FBF8] border border-[#C6E4D4] p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#2E7D5B]">参考范文（西班牙本土表达）</span>
                  <SpeakButton text={exam.writing.sampleAnswerEs} size="sm" />
                </div>
                <p className="text-sm text-[#1E4D38]">{exam.writing.sampleAnswerEs}</p>
              </div>
            </div>
            <div className="space-y-1.5">
              {exam.writing.checklistZh.map((item, i) => (
                <label key={i} className="flex items-center gap-2 text-xs text-[#1E242B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(checkedWriting[i])}
                    onChange={(e) =>
                      setCheckedWriting((p) => ({ ...p, [i]: e.target.checked }))
                    }
                    className="h-4 w-4 accent-[#2E7D5B]"
                  />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Detailed review */}
          <div className="rounded-3xl border border-[#E8E1D5] bg-white p-6 space-y-4 shadow-xs">
            <h3 className="text-base font-extrabold text-[#1E242B]">客观题逐题解析</h3>
            {exam.reading.map((q) => {
              const ok = readingAns[q.id] === q.correctIndex;
              return (
                <div key={q.id} className="flex items-start gap-2.5 rounded-xl bg-[#FAF8F4] p-3.5 text-xs">
                  {ok ? (
                    <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#2E7D5B]" />
                  ) : (
                    <XCircle size={16} className="mt-0.5 shrink-0 text-[#D94E3B]" />
                  )}
                  <div className="space-y-0.5">
                    <p className="font-bold text-[#1E242B]">[阅读] {q.questionZh}</p>
                    <p className="text-[#2E7D5B]">答案：{q.options[q.correctIndex]}</p>
                    <p className="text-[#5B6470]">{q.explanationZh}</p>
                  </div>
                </div>
              );
            })}
            {exam.listening.map((q) => {
              const ok = listeningAns[q.id] === q.correctIndex;
              return (
                <div key={q.id} className="flex items-start gap-2.5 rounded-xl bg-[#FAF8F4] p-3.5 text-xs">
                  {ok ? (
                    <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#2E7D5B]" />
                  ) : (
                    <XCircle size={16} className="mt-0.5 shrink-0 text-[#D94E3B]" />
                  )}
                  <div className="space-y-0.5 flex-1">
                    <p className="font-bold text-[#1E242B]">[听力] {q.promptZh}</p>
                    <p className="text-[#5B6470]">原文：{q.audioText}</p>
                    <p className="text-[#2E7D5B]">答案：{q.options[q.correctIndex]}</p>
                    <p className="text-[#5B6470]">{q.explanationZh}</p>
                  </div>
                  <SpeakButton text={q.audioText} size="sm" />
                </div>
              );
            })}
            {exam.useOfLanguage.map((q) => {
              const ok =
                q.type === 'multiple-choice'
                  ? grammarMcAns[q.id] === q.correctIndex
                  : checkWrittenAnswer(grammarFillAns[q.id] ?? '', q.acceptedAnswers).isCorrect;
              const expected =
                q.type === 'multiple-choice' ? q.options[q.correctIndex] : q.acceptedAnswers[0];
              return (
                <div key={q.id} className="flex items-start gap-2.5 rounded-xl bg-[#FAF8F4] p-3.5 text-xs">
                  {ok ? (
                    <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#2E7D5B]" />
                  ) : (
                    <XCircle size={16} className="mt-0.5 shrink-0 text-[#D94E3B]" />
                  )}
                  <div className="space-y-0.5">
                    <p className="font-bold text-[#1E242B]">
                      [语法] {q.type === 'multiple-choice' ? q.promptZh : q.sentenceWithBlank}
                    </p>
                    <p className="text-[#2E7D5B]">标准答案：{expected}</p>
                    <p className="text-[#5B6470]">{q.explanationZh}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Oral verification prompts for Spanish teacher */}
          <div className="rounded-3xl border border-[#F2E0BC] bg-[#FDF5E6] p-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#7D5310]">
              <Users size={17} />
              <span>终极口语加试 · 让西班牙语老公/老师当场验证你的 {exam.level} 真实水平</span>
            </div>
            <ul className="space-y-2 text-sm text-[#5C3D0C]">
              {exam.oralPromptsForTeacher.map((p, i) => (
                <li key={i} className="rounded-xl bg-white/80 px-4 py-2.5 border border-[#F2E0BC]">
                  {i + 1}. {p}
                </li>
              ))}
            </ul>
            <Link
              to="/tutor"
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#D94E3B] px-5 text-xs font-bold text-white hover:bg-[#B83B2A]"
            >
              <span>前往互动强化页面</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

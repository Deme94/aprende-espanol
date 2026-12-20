import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Gift,
  Headphones,
  Mic,
  PenTool,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { CefrLevel, SkillExamSkill } from '../types/curriculum';
import { LEVEL_EXAMS } from '../data/exams';
import {
  LISTENING_EXAMS,
  READING_EXAMS,
  SPEAKING_EXAMS,
  WRITING_EXAMS,
  type ListeningSkillExam,
  type ReadingSkillExam,
  type SpeakingSkillExam,
  type WritingSkillExam,
} from '../data/skillExams';
import { useProgress } from '../context/ProgressContext';
import { SpeakButton } from '../components/SpeakButton';
import { SpeakingWidget } from '../components/SpeakingWidget';
import { AccentBar } from '../components/AccentBar';
import { playFanfare } from '../utils/sfx';
import { normalizeSpanish } from '../utils/textMatch';
import { buildDailyPlan } from '../utils/dailyPlan';
import {
  clearDailyResume,
  clearExamDraft,
  getExamDraft,
  saveExamDraft,
} from '../utils/sessionDraft';

type HubTab = 'full' | SkillExamSkill;
type LevelFilter = 'ALL' | CefrLevel;

const TABS: { id: HubTab; labelEs: string; labelZh: string; count: number; icon: typeof Award }[] = [
  { id: 'full', labelEs: 'Completos DELE', labelZh: '综合模考', count: LEVEL_EXAMS.length, icon: Award },
  { id: 'listening', labelEs: 'Listening', labelZh: '听力', count: LISTENING_EXAMS.length, icon: Headphones },
  { id: 'speaking', labelEs: 'Speaking', labelZh: '口语', count: SPEAKING_EXAMS.length, icon: Mic },
  { id: 'writing', labelEs: 'Writing', labelZh: '写作', count: WRITING_EXAMS.length, icon: PenTool },
  { id: 'reading', labelEs: 'Reading', labelZh: '阅读', count: READING_EXAMS.length, icon: BookOpen },
];

const LEVELS: LevelFilter[] = ['ALL', 'A0', 'A1', 'A2', 'B1'];

function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

function DailyAfterSubmitAction({ isDailyMode }: { isDailyMode: boolean }) {
  const { state, claimDailyBonus } = useProgress();
  if (!isDailyMode) {
    return (
      <Link
        to="/"
        className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#1E242B] px-4 text-xs font-bold text-white"
      >
        ← 返回今日计划
      </Link>
    );
  }
  const plan = buildDailyPlan(state);
  if (plan.allDone && !plan.bonusClaimed) {
    return (
      <button
        type="button"
        onClick={() => {
          claimDailyBonus();
          clearDailyResume();
          playFanfare(state.settings.soundEffects !== false);
        }}
        className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#C9821E] px-5 text-xs font-extrabold text-white shadow-xs hover:bg-[#9C6615] cursor-pointer active:scale-95"
      >
        <Gift size={14} />
        <span>🎉 领取 +60 XP 今日奖励</span>
      </button>
    );
  }
  if (plan.nextTask) {
    return (
      <Link
        to={plan.nextTask.to}
        className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#2E7D5B] px-5 text-xs font-extrabold text-white shadow-xs hover:bg-[#1E5C42]"
      >
        <span>继续下一步：{plan.nextTask.titleZh}</span>
        <ArrowRight size={14} />
      </Link>
    );
  }
  return (
    <Link
      to="/"
      className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#1E242B] px-4 text-xs font-bold text-white"
    >
      ✓ 今日已全部完成 · 回首页
    </Link>
  );
}

function ListeningRunner({
  exam,
  route,
  isDailyMode,
  onBack,
  onSubmitScore,
}: {
  exam: ListeningSkillExam;
  route: string;
  isDailyMode: boolean;
  onBack: () => void;
  onSubmitScore: (score: number, passed: boolean) => void;
}) {
  const { state } = useProgress();
  const initialDraft = useMemo(() => getExamDraft(exam.id), [exam.id]);
  const [answers, setAnswers] = useState<Record<string, number>>(
    () => initialDraft?.answers ?? {}
  );
  const [restoredNotice, setRestoredNotice] = useState<boolean>(
    () => Boolean(initialDraft?.answers && Object.keys(initialDraft.answers).length > 0)
  );
  const [submitted, setSubmitted] = useState(false);
  const [showScript, setShowScript] = useState(false);

  useEffect(() => {
    if (submitted || Object.keys(answers).length === 0) return;
    saveExamDraft({
      examId: exam.id,
      skill: 'listening',
      route,
      labelZh: `听力：${exam.titleZh}`,
      answers,
      updatedAt: Date.now(),
    });
  }, [answers, submitted, exam.id, exam.titleZh, route]);

  const allAnswered = exam.questions.every((q) => typeof answers[q.id] === 'number');
  const correctCount = exam.questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const score = Math.round((correctCount / exam.questions.length) * 100);
  const passed = score >= 67;

  const handleSubmit = () => {
    clearExamDraft(exam.id);
    setRestoredNotice(false);
    setSubmitted(true);
    setShowScript(true);
    onSubmitScore(score, passed);
    if (passed) playFanfare(state.settings.soundEffects !== false);
  };

  const reset = () => {
    clearExamDraft(exam.id);
    setRestoredNotice(false);
    setAnswers({});
    setSubmitted(false);
    setShowScript(false);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E1D5] bg-white px-4 py-1.5 text-xs font-semibold text-[#5B6470] hover:border-[#D94E3B] hover:text-[#B83B2A] cursor-pointer"
      >
        <ArrowLeft size={14} />
        <span>返回听力试卷列表</span>
      </button>

      <div className="rounded-3xl border border-[#E8E1D5] bg-white p-5 sm:p-6 shadow-xs space-y-4">
        {restoredNotice && !submitted && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#F2E0BC] bg-[#FDF5E6] px-4 py-2 text-xs font-bold text-[#7D5310]">
            <span>💾 已自动恢复未提交的听力作答草稿</span>
            <button
              type="button"
              onClick={reset}
              className="underline hover:text-[#B83B2A] cursor-pointer"
            >
              清空重做
            </button>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#EBF0F7] px-2.5 py-0.5 text-xs font-extrabold text-[#3B527B]">
            {exam.level} · Listening
          </span>
          <h2 className="text-xl font-extrabold text-[#1E242B]">
            {exam.titleZh} · <span className="text-[#5B6470] text-base">{exam.titleEs}</span>
          </h2>
        </div>
        <p className="text-xs text-[#5B6470]">{exam.scenarioZh}</p>

        <div className="rounded-2xl border border-[#C9D7EB] bg-[#F4F7FC] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs font-extrabold text-[#2A3F63]">
              西班牙语原声录音（可听正常速度或 0.7x 慢速）
            </p>
            <p className="text-[11px] text-[#5B6470]">
              提交前隐藏原文，模拟真实 DELE 听力考场环境。
            </p>
          </div>
          <SpeakButton text={exam.audioScriptEs} showSlow label="播放录音" />
        </div>

        {(submitted || showScript) && (
          <div className="rounded-2xl border border-[#E8E1D5] bg-[#FAF8F4] p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#1E242B]">录音原文 · Transcripción</span>
              {!submitted && (
                <button
                  type="button"
                  onClick={() => setShowScript(false)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5B6470] cursor-pointer"
                >
                  <EyeOff size={13} /> 隐藏
                </button>
              )}
            </div>
            <p className="text-sm leading-relaxed text-[#2F3742]">{exam.audioScriptEs}</p>
          </div>
        )}

        {!submitted && !showScript && (
          <button
            type="button"
            onClick={() => setShowScript(true)}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5B6470] hover:text-[#1E242B] cursor-pointer"
          >
            <Eye size={13} /> 实在听不懂？临时查看原文提示
          </button>
        )}

        <div className="space-y-4 pt-2">
          {exam.questions.map((q, qIdx) => {
            const picked = answers[q.id];
            const isCorrect = picked === q.correctIndex;
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-[#E8E1D5] bg-[#FAF8F4] p-4 space-y-3"
              >
                <div>
                  <p className="text-sm font-extrabold text-[#1E242B]">
                    {qIdx + 1}. {q.promptEs}
                  </p>
                  <p className="text-xs text-[#5B6470]">{q.promptZh}</p>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oIdx) => {
                    const selected = picked === oIdx;
                    let cls =
                      'border-[#E8E1D5] bg-white text-[#1E242B] hover:border-[#3B527B]/60';
                    if (submitted) {
                      if (oIdx === q.correctIndex) {
                        cls = 'border-[#2E7D5B] bg-[#E7F4EE] text-[#1E4D38]';
                      } else if (selected) {
                        cls = 'border-[#D94E3B] bg-[#FCECE9] text-[#B83B2A]';
                      } else {
                        cls = 'border-[#E8E1D5] bg-white/60 text-[#8A929E]';
                      }
                    } else if (selected) {
                      cls = 'border-[#3B527B] bg-[#EBF0F7] text-[#2A3F63] ring-1 ring-[#3B527B]';
                    }
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-sm font-semibold transition cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <span>{opt}</span>
                        {submitted && oIdx === q.correctIndex && (
                          <CheckCircle2 size={15} className="shrink-0 text-[#2E7D5B]" />
                        )}
                        {submitted && selected && oIdx !== q.correctIndex && (
                          <XCircle size={15} className="shrink-0 text-[#D94E3B]" />
                        )}
                      </button>
                    );
                  })}
                </div>
                {submitted && (
                  <p
                    className={`text-xs font-medium ${
                      isCorrect ? 'text-[#2E7D5B]' : 'text-[#B83B2A]'
                    }`}
                  >
                    {isCorrect ? '✅ 回答正确！' : '❌ 正确答案解析：'} {q.explanationZh}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {!submitted ? (
          <div className="flex justify-end pt-2">
            <button
              type="button"
              disabled={!allAnswered}
              onClick={handleSubmit}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#3B527B] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#2A3F63] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>提交并查看成绩</span>
            </button>
          </div>
        ) : (
          <div
            className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
              passed
                ? 'border-[#C6E4D4] bg-[#E7F4EE] text-[#1E4D38]'
                : 'border-[#F2C6BF] bg-[#FCECE9] text-[#B83B2A]'
            }`}
          >
            <div>
              <p className="text-base font-extrabold">
                {passed ? '¡Enhorabuena! 听力达标' : '再听一遍试试！'} · 得分 {score}% ({correctCount}/
                {exam.questions.length})
              </p>
              <p className="text-xs opacity-90">
                已自动计入今日“听力”任务 · {passed ? '+40 XP' : '+15 XP'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={reset}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-current/25 bg-white px-4 text-xs font-bold cursor-pointer"
              >
                <RotateCcw size={14} /> 重做一次
              </button>
              <DailyAfterSubmitAction isDailyMode={isDailyMode} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ReadingRunner({
  exam,
  route,
  isDailyMode,
  onBack,
  onSubmitScore,
}: {
  exam: ReadingSkillExam;
  route: string;
  isDailyMode: boolean;
  onBack: () => void;
  onSubmitScore: (score: number, passed: boolean) => void;
}) {
  const { state } = useProgress();
  const initialDraft = useMemo(() => getExamDraft(exam.id), [exam.id]);
  const [answers, setAnswers] = useState<Record<string, number>>(
    () => initialDraft?.answers ?? {}
  );
  const [restoredNotice, setRestoredNotice] = useState<boolean>(
    () => Boolean(initialDraft?.answers && Object.keys(initialDraft.answers).length > 0)
  );
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (submitted || Object.keys(answers).length === 0) return;
    saveExamDraft({
      examId: exam.id,
      skill: 'reading',
      route,
      labelZh: `阅读：${exam.titleZh}`,
      answers,
      updatedAt: Date.now(),
    });
  }, [answers, submitted, exam.id, exam.titleZh, route]);

  const allAnswered = exam.questions.every((q) => typeof answers[q.id] === 'number');
  const correctCount = exam.questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const score = Math.round((correctCount / exam.questions.length) * 100);
  const passed = score >= 67;

  const handleSubmit = () => {
    clearExamDraft(exam.id);
    setRestoredNotice(false);
    setSubmitted(true);
    onSubmitScore(score, passed);
    if (passed) playFanfare(state.settings.soundEffects !== false);
  };

  const reset = () => {
    clearExamDraft(exam.id);
    setRestoredNotice(false);
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E1D5] bg-white px-4 py-1.5 text-xs font-semibold text-[#5B6470] hover:border-[#D94E3B] hover:text-[#B83B2A] cursor-pointer"
      >
        <ArrowLeft size={14} />
        <span>返回阅读试卷列表</span>
      </button>

      <div className="rounded-3xl border border-[#E8E1D5] bg-white p-5 sm:p-6 shadow-xs space-y-4">
        {restoredNotice && !submitted && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#F2E0BC] bg-[#FDF5E6] px-4 py-2 text-xs font-bold text-[#7D5310]">
            <span>💾 已自动恢复未提交的阅读作答草稿</span>
            <button
              type="button"
              onClick={reset}
              className="underline hover:text-[#B83B2A] cursor-pointer"
            >
              清空重做
            </button>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#E8F3F7] px-2.5 py-0.5 text-xs font-extrabold text-[#1E607A]">
            {exam.level} · Reading
          </span>
          <span className="text-xs font-semibold text-[#737C88]">{exam.genreEs}</span>
        </div>
        <h2 className="text-xl font-extrabold text-[#1E242B]">
          {exam.titleZh} · <span className="text-[#5B6470] text-base">{exam.titleEs}</span>
        </h2>

        <div className="rounded-2xl border border-[#C9E0E8] bg-[#F4FAFC] p-5 text-sm sm:text-base leading-relaxed text-[#1E242B] font-medium">
          {exam.passageEs}
        </div>

        <div className="space-y-4 pt-2">
          {exam.questions.map((q, qIdx) => {
            const picked = answers[q.id];
            const isCorrect = picked === q.correctIndex;
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-[#E8E1D5] bg-[#FAF8F4] p-4 space-y-3"
              >
                <div>
                  <p className="text-sm font-extrabold text-[#1E242B]">
                    {qIdx + 1}. {q.promptEs}
                  </p>
                  <p className="text-xs text-[#5B6470]">{q.promptZh}</p>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oIdx) => {
                    const selected = picked === oIdx;
                    let cls =
                      'border-[#E8E1D5] bg-white text-[#1E242B] hover:border-[#1E607A]/60';
                    if (submitted) {
                      if (oIdx === q.correctIndex) {
                        cls = 'border-[#2E7D5B] bg-[#E7F4EE] text-[#1E4D38]';
                      } else if (selected) {
                        cls = 'border-[#D94E3B] bg-[#FCECE9] text-[#B83B2A]';
                      } else {
                        cls = 'border-[#E8E1D5] bg-white/60 text-[#8A929E]';
                      }
                    } else if (selected) {
                      cls = 'border-[#1E607A] bg-[#E8F3F7] text-[#1E607A] ring-1 ring-[#1E607A]';
                    }
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-sm font-semibold transition cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <span>{opt}</span>
                        {submitted && oIdx === q.correctIndex && (
                          <CheckCircle2 size={15} className="shrink-0 text-[#2E7D5B]" />
                        )}
                        {submitted && selected && oIdx !== q.correctIndex && (
                          <XCircle size={15} className="shrink-0 text-[#D94E3B]" />
                        )}
                      </button>
                    );
                  })}
                </div>
                {submitted && (
                  <p
                    className={`text-xs font-medium ${
                      isCorrect ? 'text-[#2E7D5B]' : 'text-[#B83B2A]'
                    }`}
                  >
                    {isCorrect ? '✅ 回答正确！' : '❌ 原文依据：'} {q.explanationZh}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {!submitted ? (
          <div className="flex justify-end pt-2">
            <button
              type="button"
              disabled={!allAnswered}
              onClick={handleSubmit}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#1E607A] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#164A5E] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>提交阅读答案</span>
            </button>
          </div>
        ) : (
          <div
            className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
              passed
                ? 'border-[#C6E4D4] bg-[#E7F4EE] text-[#1E4D38]'
                : 'border-[#F2C6BF] bg-[#FCECE9] text-[#B83B2A]'
            }`}
          >
            <div>
              <p className="text-base font-extrabold">
                {passed ? '¡Genial! 阅读达标' : '再读一遍抓关键词！'} · 得分 {score}% ({correctCount}/
                {exam.questions.length})
              </p>
              <p className="text-xs opacity-90">
                已自动计入今日“阅读”任务 · {passed ? '+40 XP' : '+15 XP'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={reset}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-current/25 bg-white px-4 text-xs font-bold cursor-pointer"
              >
                <RotateCcw size={14} /> 重做一次
              </button>
              <DailyAfterSubmitAction isDailyMode={isDailyMode} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SpeakingRunner({
  exam,
  route,
  isDailyMode,
  onBack,
  onSubmitScore,
}: {
  exam: SpeakingSkillExam;
  route: string;
  isDailyMode: boolean;
  onBack: () => void;
  onSubmitScore: (score: number, passed: boolean) => void;
}) {
  const { state } = useProgress();
  const initialDraft = useMemo(() => getExamDraft(exam.id), [exam.id]);
  const [results, setResults] = useState<Record<string, boolean>>(
    () => initialDraft?.speakingResults ?? {}
  );
  const [restoredNotice, setRestoredNotice] = useState<boolean>(
    () =>
      Boolean(
        initialDraft?.speakingResults && Object.keys(initialDraft.speakingResults).length > 0
      )
  );
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (submitted || Object.keys(results).length === 0) return;
    saveExamDraft({
      examId: exam.id,
      skill: 'speaking',
      route,
      labelZh: `口语：${exam.titleZh}`,
      speakingResults: results,
      updatedAt: Date.now(),
    });
  }, [results, submitted, exam.id, exam.titleZh, route]);

  const completedTasks = exam.tasks.filter((t) => t.id in results).length;
  const passedTasks = exam.tasks.filter((t) => results[t.id]).length;
  const score = Math.round((passedTasks / exam.tasks.length) * 100);
  const passed = passedTasks >= 2;

  const handleSubmit = () => {
    clearExamDraft(exam.id);
    setRestoredNotice(false);
    setSubmitted(true);
    onSubmitScore(score, passed);
    if (passed) playFanfare(state.settings.soundEffects !== false);
  };

  const resetDraft = () => {
    clearExamDraft(exam.id);
    setRestoredNotice(false);
    setResults({});
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E1D5] bg-white px-4 py-1.5 text-xs font-semibold text-[#5B6470] hover:border-[#D94E3B] hover:text-[#B83B2A] cursor-pointer"
      >
        <ArrowLeft size={14} />
        <span>返回口语试卷列表</span>
      </button>

      <div className="rounded-3xl border border-[#E8E1D5] bg-white p-5 sm:p-6 shadow-xs space-y-4">
        {restoredNotice && !submitted && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#F2E0BC] bg-[#FDF5E6] px-4 py-2 text-xs font-bold text-[#7D5310]">
            <span>💾 已自动恢复未提交的口语进度（{completedTasks}/{exam.tasks.length} 句）</span>
            <button
              type="button"
              onClick={resetDraft}
              className="underline hover:text-[#B83B2A] cursor-pointer"
            >
              清空重录
            </button>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#E7F4EE] px-2.5 py-0.5 text-xs font-extrabold text-[#2E7D5B]">
            {exam.level} · Speaking
          </span>
          <span className="text-xs font-semibold text-[#5B6470]">
            已完成 {completedTasks}/{exam.tasks.length} 题（达标 ≥ 2/3）
          </span>
        </div>
        <h2 className="text-xl font-extrabold text-[#1E242B]">
          {exam.titleZh} · <span className="text-[#5B6470] text-base">{exam.titleEs}</span>
        </h2>
        <p className="text-xs text-[#5B6470]">{exam.scenarioZh}</p>

        <div className="space-y-4">
          {exam.tasks.map((task, idx) => (
            <div key={task.id} className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#1E242B]">
                <span>
                  任务 {idx + 1}：{task.promptZh}{' '}
                  <span className="text-[#737C88] font-medium">({task.promptEs})</span>
                </span>
                {task.id in results && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      results[task.id]
                        ? 'bg-[#E7F4EE] text-[#2E7D5B]'
                        : 'bg-[#FCECE9] text-[#B83B2A]'
                    }`}
                  >
                    {results[task.id] ? '已通过' : '可再试'}
                  </span>
                )}
              </div>
              <SpeakingWidget
                targetEs={task.targetEs}
                phoneticTipZh={task.phoneticTipZh}
                onResult={(ok) =>
                  setResults((prev) => ({
                    ...prev,
                    [task.id]: Boolean(prev[task.id] || ok),
                  }))
                }
              />
            </div>
          ))}
        </div>

        {!submitted ? (
          <div className="flex justify-end pt-2">
            <button
              type="button"
              disabled={completedTasks === 0}
              onClick={handleSubmit}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#2E7D5B] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#1E5C42] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>完成并记录本次口语成绩</span>
            </button>
          </div>
        ) : (
          <div
            className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
              passed
                ? 'border-[#C6E4D4] bg-[#E7F4EE] text-[#1E4D38]'
                : 'border-[#F2C6BF] bg-[#FCECE9] text-[#B83B2A]'
            }`}
          >
            <div>
              <p className="text-base font-extrabold">
                {passed ? '¡Fantástico! 口语达标' : '继续多开口练习！'} · 通过 {passedTasks}/
                {exam.tasks.length} 句（{score}%）
              </p>
              <p className="text-xs opacity-90">
                已自动计入今日“口语”任务 · {passed ? '+40 XP' : '+15 XP'}
              </p>
            </div>
            <DailyAfterSubmitAction isDailyMode={isDailyMode} />
          </div>
        )}
      </div>
    </div>
  );
}

function WritingRunner({
  exam,
  route,
  isDailyMode,
  onBack,
  onSubmitScore,
}: {
  exam: WritingSkillExam;
  route: string;
  isDailyMode: boolean;
  onBack: () => void;
  onSubmitScore: (score: number, passed: boolean) => void;
}) {
  const { state } = useProgress();
  const initialDraft = useMemo(() => getExamDraft(exam.id), [exam.id]);
  const [text, setText] = useState(() => initialDraft?.writingText ?? '');
  const [checked, setChecked] = useState<Record<number, boolean>>(
    () => initialDraft?.writingChecked ?? {}
  );
  const [restoredNotice, setRestoredNotice] = useState<boolean>(
    () =>
      Boolean(
        (initialDraft?.writingText && initialDraft.writingText.trim().length > 0) ||
          (initialDraft?.writingChecked &&
            Object.values(initialDraft.writingChecked).some(Boolean))
      )
  );
  const [submitted, setSubmitted] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (submitted) return;
    const hasContent = text.trim().length > 0 || Object.values(checked).some(Boolean);
    if (!hasContent) return;
    saveExamDraft({
      examId: exam.id,
      skill: 'writing',
      route,
      labelZh: `写作：${exam.titleZh}`,
      writingText: text,
      writingChecked: checked,
      updatedAt: Date.now(),
    });
  }, [text, checked, submitted, exam.id, exam.titleZh, route]);

  const words = countWords(text);
  const normalized = normalizeSpanish(text);
  const matchedHints = exam.targetHintsEs.filter((h) => normalized.includes(normalizeSpanish(h)));
  const checkedCount = Object.values(checked).filter(Boolean).length;

  const insertChar = (ch: string) => {
    const el = textareaRef.current;
    if (!el) {
      setText((prev) => prev + ch);
      return;
    }
    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    const next = text.slice(0, start) + ch + text.slice(end);
    setText(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + ch.length, start + ch.length);
    }, 0);
  };

  const wordScore = Math.min(50, Math.round((words / exam.minWords) * 50));
  const hintScore = Math.round((matchedHints.length / exam.targetHintsEs.length) * 30);
  const selfScore = Math.round((checkedCount / exam.checklistZh.length) * 20);
  const totalScore = Math.min(100, wordScore + hintScore + selfScore);
  const passed = words >= exam.minWords && totalScore >= 65;

  const handleSubmit = () => {
    clearExamDraft(exam.id);
    setRestoredNotice(false);
    setSubmitted(true);
    onSubmitScore(totalScore, passed);
    if (passed) playFanfare(state.settings.soundEffects !== false);
  };

  const resetDraft = () => {
    clearExamDraft(exam.id);
    setRestoredNotice(false);
    setText('');
    setChecked({});
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E1D5] bg-white px-4 py-1.5 text-xs font-semibold text-[#5B6470] hover:border-[#D94E3B] hover:text-[#B83B2A] cursor-pointer"
      >
        <ArrowLeft size={14} />
        <span>返回写作试卷列表</span>
      </button>

      <div className="rounded-3xl border border-[#E8E1D5] bg-white p-5 sm:p-6 shadow-xs space-y-4">
        {restoredNotice && !submitted && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#F2E0BC] bg-[#FDF5E6] px-4 py-2 text-xs font-bold text-[#7D5310]">
            <span>💾 已自动恢复上次未提交的作文草稿（{words} 词）</span>
            <button
              type="button"
              onClick={resetDraft}
              className="underline hover:text-[#B83B2A] cursor-pointer"
            >
              清空重写
            </button>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#FDF5E6] px-2.5 py-0.5 text-xs font-extrabold text-[#9C6615]">
            {exam.level} · Writing
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
              words >= exam.minWords
                ? 'bg-[#E7F4EE] text-[#2E7D5B]'
                : 'bg-[#F3EEE5] text-[#5B6470]'
            }`}
          >
            字数：{words} / {exam.minWords}+ 词
          </span>
        </div>
        <h2 className="text-xl font-extrabold text-[#1E242B]">
          {exam.titleZh} · <span className="text-[#5B6470] text-base">{exam.titleEs}</span>
        </h2>
        <div className="rounded-2xl border border-[#F2E0BC] bg-[#FFFBF2] p-4 space-y-1">
          <p className="text-xs font-bold text-[#7D5310]">{exam.scenarioZh}</p>
          <p className="text-sm font-bold text-[#1E242B]">{exam.promptEs}</p>
          <p className="text-xs text-[#5B6470]">{exam.promptZh}</p>
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-bold text-[#5B6470]">
            实时检测核心表达（写到自动点亮）：
          </p>
          <div className="flex flex-wrap gap-1.5">
            {exam.targetHintsEs.map((hint) => {
              const hit = matchedHints.includes(hint);
              return (
                <span
                  key={hint}
                  className={`rounded-full px-2.5 py-1 text-xs font-bold border transition ${
                    hit
                      ? 'border-[#2E7D5B] bg-[#E7F4EE] text-[#2E7D5B]'
                      : 'border-[#E8E1D5] bg-[#FAF8F4] text-[#737C88]'
                  }`}
                >
                  {hit ? '✓ ' : ''}
                  {hint}
                </span>
              );
            })}
          </div>
        </div>

        <AccentBar onInsert={insertChar} />

        <textarea
          ref={textareaRef}
          rows={6}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="在这里用西班牙语作答（可点击上方按键插入 á, é, í, ó, ú, ñ, ¿, ¡）..."
          className="w-full rounded-2xl border border-[#E8E1D5] bg-[#FAF8F4] p-4 text-sm text-[#1E242B] outline-none focus:border-[#D94E3B] focus:bg-white transition"
        />

        <div className="rounded-2xl border border-[#E8E1D5] bg-[#FAF8F4] p-4 space-y-2">
          <p className="text-xs font-extrabold text-[#1E242B]">
            交卷前自查清单 · Checklist（勾选后加分）
          </p>
          {exam.checklistZh.map((item, idx) => (
            <label
              key={idx}
              className="flex items-start gap-2.5 text-xs text-[#3D4652] cursor-pointer"
            >
              <input
                type="checkbox"
                checked={Boolean(checked[idx])}
                onChange={() => setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                className="mt-0.5 accent-[#2E7D5B]"
              />
              <span>{item}</span>
            </label>
          ))}
        </div>

        {!submitted ? (
          <div className="flex justify-end pt-2">
            <button
              type="button"
              disabled={words < 5}
              onClick={handleSubmit}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#C9821E] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#9C6615] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>提交并对照范文评分</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div
              className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
                passed
                  ? 'border-[#C6E4D4] bg-[#E7F4EE] text-[#1E4D38]'
                  : 'border-[#F2E0BC] bg-[#FDF5E6] text-[#7D5310]'
              }`}
            >
              <div>
                <p className="text-base font-extrabold">
                  {passed ? '¡Buen trabajo! 写作达标' : '继续补充字数和核心表达！'} · 综合得分{' '}
                  {totalScore}%
                </p>
                <p className="text-xs opacity-90">
                  字数 {words}/{exam.minWords}+ · 关键词命中 {matchedHints.length}/
                  {exam.targetHintsEs.length} · 已计入今日“写作”任务（{passed ? '+40 XP' : '+15 XP'}）
                </p>
              </div>
              <DailyAfterSubmitAction isDailyMode={isDailyMode} />
            </div>

            <div className="rounded-2xl border border-[#C6E4D4] bg-[#F5FBF8] p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#1E4D38]">
                  参考高分范文 · Respuesta modelo
                </span>
                <SpeakButton text={exam.sampleAnswerEs} showSlow size="sm" label="听范文" />
              </div>
              <p className="text-sm leading-relaxed text-[#1E242B]">{exam.sampleAnswerEs}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function ExamHubPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { state, submitSkillExam } = useProgress();

  const initialTab = (() => {
    const s = searchParams.get('skill');
    if (s === 'full' || s === 'listening' || s === 'speaking' || s === 'writing' || s === 'reading') {
      return s;
    }
    return 'full';
  })();

  const initialLevel = (() => {
    const lv = searchParams.get('level');
    if (lv === 'A0' || lv === 'A1' || lv === 'A2' || lv === 'B1') return lv;
    return 'ALL';
  })();

  const [tab, setTab] = useState<HubTab>(initialTab);
  const [levelFilter, setLevelFilter] = useState<LevelFilter>(initialLevel);
  const [activeExamId, setActiveExamId] = useState<string | null>(
    () => searchParams.get('exam')
  );
  const isDailyMode = searchParams.get('daily') === '1';

  useEffect(() => {
    const s = searchParams.get('skill');
    if (s === 'full' || s === 'listening' || s === 'speaking' || s === 'writing' || s === 'reading') {
      setTab(s);
    }
    const lv = searchParams.get('level');
    if (lv === 'A0' || lv === 'A1' || lv === 'A2' || lv === 'B1') {
      setLevelFilter(lv);
    }
    setActiveExamId(searchParams.get('exam'));
  }, [searchParams]);

  const openExam = (id: string) => {
    setActiveExamId(id);
    const params = new URLSearchParams(searchParams);
    params.set('exam', id);
    setSearchParams(params, { replace: true });
  };

  const closeExam = () => {
    setActiveExamId(null);
    const params = new URLSearchParams(searchParams);
    params.delete('exam');
    setSearchParams(params, { replace: true });
  };

  const changeTab = (next: HubTab) => {
    setTab(next);
    setActiveExamId(null);
    const params = new URLSearchParams(searchParams);
    params.set('skill', next);
    params.delete('exam');
    setSearchParams(params, { replace: true });
  };

  const changeLevel = (next: LevelFilter) => {
    setLevelFilter(next);
    setActiveExamId(null);
    const params = new URLSearchParams(searchParams);
    if (next === 'ALL') params.delete('level');
    else params.set('level', next);
    params.delete('exam');
    setSearchParams(params, { replace: true });
  };

  const skillResults = state.skillExamResults ?? {};
  const passedSkillCount = Object.values(skillResults).filter((r) => r.passed).length;

  const filteredListening = useMemo(
    () => LISTENING_EXAMS.filter((e) => levelFilter === 'ALL' || e.level === levelFilter),
    [levelFilter]
  );
  const filteredSpeaking = useMemo(
    () => SPEAKING_EXAMS.filter((e) => levelFilter === 'ALL' || e.level === levelFilter),
    [levelFilter]
  );
  const filteredWriting = useMemo(
    () => WRITING_EXAMS.filter((e) => levelFilter === 'ALL' || e.level === levelFilter),
    [levelFilter]
  );
  const filteredReading = useMemo(
    () => READING_EXAMS.filter((e) => levelFilter === 'ALL' || e.level === levelFilter),
    [levelFilter]
  );

  // Active exam runner
  if (activeExamId) {
    const currentRoute = `/exams?skill=${tab}&level=${levelFilter === 'ALL' ? '' : levelFilter}&exam=${activeExamId}${isDailyMode ? '&daily=1' : ''}`.replace('level=&', '');
    if (tab === 'listening') {
      const ex = LISTENING_EXAMS.find((e) => e.id === activeExamId);
      if (ex) {
        return (
          <ListeningRunner
            key={ex.id}
            exam={ex}
            route={currentRoute}
            isDailyMode={isDailyMode}
            onBack={closeExam}
            onSubmitScore={(score, passed) =>
              submitSkillExam({ examId: ex.id, skill: 'listening', level: ex.level, score, passed })
            }
          />
        );
      }
    }
    if (tab === 'reading') {
      const ex = READING_EXAMS.find((e) => e.id === activeExamId);
      if (ex) {
        return (
          <ReadingRunner
            key={ex.id}
            exam={ex}
            route={currentRoute}
            isDailyMode={isDailyMode}
            onBack={closeExam}
            onSubmitScore={(score, passed) =>
              submitSkillExam({ examId: ex.id, skill: 'reading', level: ex.level, score, passed })
            }
          />
        );
      }
    }
    if (tab === 'speaking') {
      const ex = SPEAKING_EXAMS.find((e) => e.id === activeExamId);
      if (ex) {
        return (
          <SpeakingRunner
            key={ex.id}
            exam={ex}
            route={currentRoute}
            isDailyMode={isDailyMode}
            onBack={closeExam}
            onSubmitScore={(score, passed) =>
              submitSkillExam({ examId: ex.id, skill: 'speaking', level: ex.level, score, passed })
            }
          />
        );
      }
    }
    if (tab === 'writing') {
      const ex = WRITING_EXAMS.find((e) => e.id === activeExamId);
      if (ex) {
        return (
          <WritingRunner
            key={ex.id}
            exam={ex}
            route={currentRoute}
            isDailyMode={isDailyMode}
            onBack={closeExam}
            onSubmitScore={(score, passed) =>
              submitSkillExam({ examId: ex.id, skill: 'writing', level: ex.level, score, passed })
            }
          />
        );
      }
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="rounded-3xl border border-[#E8E1D5] bg-gradient-to-br from-white via-[#FFF9F2] to-[#EBF0F7]/70 p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCECE9] px-3 py-1 text-xs font-bold text-[#B83B2A]">
              <Sparkles size={13} />
              <span>Centro de Exámenes · 36 套全技能考场</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E242B]">
              考试中心 · Listening / Speaking / Writing / Reading
            </h1>
            <p className="text-sm text-[#5B6470] max-w-2xl">
              包含 <strong>4 套完整 DELE 级综合模拟考</strong> + <strong>32 套专项技能考试</strong>（A0–B1 每个等级各 2 套听力、口语、写作、阅读），每次提交都会自动点亮“今日学习路线”对应任务！
            </p>
          </div>
          <div className="rounded-2xl border border-[#E8E1D5] bg-white px-4 py-3 text-center">
            <div className="text-2xl font-extrabold text-[#2E7D5B]">
              {passedSkillCount}/32
            </div>
            <div className="text-[11px] font-semibold text-[#5B6470]">专项考试已达标</div>
          </div>
        </div>
      </div>

      {/* Skill Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {TABS.map(({ id, labelEs, labelZh, count, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => changeTab(id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-xs sm:text-sm font-bold transition cursor-pointer ${
                active
                  ? 'border-[#1E242B] bg-[#1E242B] text-white shadow-sm'
                  : 'border-[#E8E1D5] bg-white text-[#5B6470] hover:border-[#D94E3B]/50 hover:text-[#1E242B]'
              }`}
            >
              <Icon size={15} />
              <span>{labelZh}</span>
              <span className={`hidden sm:inline text-xs font-medium ${active ? 'text-white/75' : 'text-[#8A929E]'}`}>
                {labelEs}
              </span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                  active ? 'bg-white/20 text-white' : 'bg-[#F3EEE5] text-[#5B6470]'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Level Filter */}
      {tab !== 'full' && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[#5B6470]">按等级筛选：</span>
          {LEVELS.map((lv) => (
            <button
              key={lv}
              type="button"
              onClick={() => changeLevel(lv)}
              className={`rounded-full border px-3.5 py-1 text-xs font-bold transition cursor-pointer ${
                levelFilter === lv
                  ? 'border-[#D94E3B] bg-[#D94E3B] text-white'
                  : 'border-[#E8E1D5] bg-white text-[#5B6470] hover:border-[#D94E3B]/50'
              }`}
            >
              {lv === 'ALL' ? '全部等级' : lv}
            </button>
          ))}
        </div>
      )}

      {/* Full DELE Exams */}
      {tab === 'full' && (
        <div className="grid gap-4 md:grid-cols-2">
          {LEVEL_EXAMS.map((exam) => {
            const rec = state.examResults[exam.level];
            return (
              <Link
                key={exam.level}
                to={`/exam/${exam.level}`}
                className="group rounded-3xl border border-[#E8E1D5] bg-white p-5 shadow-2xs transition hover:border-[#D94E3B]/60 hover:shadow-md flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#FCECE9] px-3 py-0.5 text-xs font-extrabold text-[#B83B2A]">
                      DELE · {exam.level}
                    </span>
                    {rec ? (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          rec.passed
                            ? 'bg-[#E7F4EE] text-[#2E7D5B]'
                            : 'bg-[#FDF5E6] text-[#9C6615]'
                        }`}
                      >
                        {rec.passed ? `已通过 ${rec.bestScore}%` : `最高 ${rec.bestScore}%`}
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold text-[#8A929E]">
                        {exam.durationMinutes} 分钟 · 及格线 {exam.passScore}%
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-extrabold text-[#1E242B] group-hover:text-[#B83B2A]">
                    {exam.titleZh}
                  </h2>
                  <p className="text-xs font-semibold text-[#5B6470]">{exam.titleEs}</p>
                  <p className="text-xs text-[#6E7782] leading-relaxed">{exam.descriptionZh}</p>
                </div>
                <div className="flex items-center justify-between text-xs font-bold text-[#D94E3B]">
                  <span>{rec ? '再次挑战模拟考' : '进入完整考场'}</span>
                  <ArrowRight size={15} />
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Listening List */}
      {tab === 'listening' && (
        <div className="grid gap-3 md:grid-cols-2">
          {filteredListening.map((exam) => {
            const rec = skillResults[exam.id];
            return (
              <button
                key={exam.id}
                type="button"
                onClick={() => openExam(exam.id)}
                className="group rounded-2xl border border-[#E8E1D5] bg-white p-4 text-left shadow-2xs transition hover:border-[#3B527B] hover:shadow-sm cursor-pointer space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#EBF0F7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#3B527B]">
                    {exam.level} · Listening
                  </span>
                  {rec && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        rec.passed ? 'bg-[#E7F4EE] text-[#2E7D5B]' : 'bg-[#FDF5E6] text-[#9C6615]'
                      }`}
                    >
                      {rec.passed ? `✓ ${rec.bestScore}%` : `最高 ${rec.bestScore}%`}
                    </span>
                  )}
                </div>
                <h3 className="text-base font-extrabold text-[#1E242B] group-hover:text-[#3B527B]">
                  {exam.titleZh}
                </h3>
                <p className="text-xs font-medium text-[#5B6470]">{exam.titleEs}</p>
                <p className="text-xs text-[#737C88]">{exam.scenarioZh}</p>
              </button>
            );
          })}
        </div>
      )}

      {/* Speaking List */}
      {tab === 'speaking' && (
        <div className="grid gap-3 md:grid-cols-2">
          {filteredSpeaking.map((exam) => {
            const rec = skillResults[exam.id];
            return (
              <button
                key={exam.id}
                type="button"
                onClick={() => openExam(exam.id)}
                className="group rounded-2xl border border-[#E8E1D5] bg-white p-4 text-left shadow-2xs transition hover:border-[#2E7D5B] hover:shadow-sm cursor-pointer space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#E7F4EE] px-2.5 py-0.5 text-[11px] font-extrabold text-[#2E7D5B]">
                    {exam.level} · Speaking
                  </span>
                  {rec && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        rec.passed ? 'bg-[#E7F4EE] text-[#2E7D5B]' : 'bg-[#FDF5E6] text-[#9C6615]'
                      }`}
                    >
                      {rec.passed ? `✓ ${rec.bestScore}%` : `最高 ${rec.bestScore}%`}
                    </span>
                  )}
                </div>
                <h3 className="text-base font-extrabold text-[#1E242B] group-hover:text-[#2E7D5B]">
                  {exam.titleZh}
                </h3>
                <p className="text-xs font-medium text-[#5B6470]">{exam.titleEs}</p>
                <p className="text-xs text-[#737C88]">{exam.scenarioZh}</p>
              </button>
            );
          })}
        </div>
      )}

      {/* Writing List */}
      {tab === 'writing' && (
        <div className="grid gap-3 md:grid-cols-2">
          {filteredWriting.map((exam) => {
            const rec = skillResults[exam.id];
            return (
              <button
                key={exam.id}
                type="button"
                onClick={() => openExam(exam.id)}
                className="group rounded-2xl border border-[#E8E1D5] bg-white p-4 text-left shadow-2xs transition hover:border-[#C9821E] hover:shadow-sm cursor-pointer space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#FDF5E6] px-2.5 py-0.5 text-[11px] font-extrabold text-[#9C6615]">
                    {exam.level} · Writing ({exam.minWords}+ 词)
                  </span>
                  {rec && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        rec.passed ? 'bg-[#E7F4EE] text-[#2E7D5B]' : 'bg-[#FDF5E6] text-[#9C6615]'
                      }`}
                    >
                      {rec.passed ? `✓ ${rec.bestScore}%` : `最高 ${rec.bestScore}%`}
                    </span>
                  )}
                </div>
                <h3 className="text-base font-extrabold text-[#1E242B] group-hover:text-[#9C6615]">
                  {exam.titleZh}
                </h3>
                <p className="text-xs font-medium text-[#5B6470]">{exam.titleEs}</p>
                <p className="text-xs text-[#737C88]">{exam.scenarioZh}</p>
              </button>
            );
          })}
        </div>
      )}

      {/* Reading List */}
      {tab === 'reading' && (
        <div className="grid gap-3 md:grid-cols-2">
          {filteredReading.map((exam) => {
            const rec = skillResults[exam.id];
            return (
              <button
                key={exam.id}
                type="button"
                onClick={() => openExam(exam.id)}
                className="group rounded-2xl border border-[#E8E1D5] bg-white p-4 text-left shadow-2xs transition hover:border-[#1E607A] hover:shadow-sm cursor-pointer space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#E8F3F7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1E607A]">
                    {exam.level} · Reading
                  </span>
                  {rec && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        rec.passed ? 'bg-[#E7F4EE] text-[#2E7D5B]' : 'bg-[#FDF5E6] text-[#9C6615]'
                      }`}
                    >
                      {rec.passed ? `✓ ${rec.bestScore}%` : `最高 ${rec.bestScore}%`}
                    </span>
                  )}
                </div>
                <h3 className="text-base font-extrabold text-[#1E242B] group-hover:text-[#1E607A]">
                  {exam.titleZh}
                </h3>
                <p className="text-xs font-medium text-[#5B6470]">{exam.titleEs}</p>
                <p className="text-xs text-[#737C88]">{exam.genreEs}</p>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

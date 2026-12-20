import { useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Gift, Pause, SkipForward, Sparkles } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { getTodayKey } from '../store/progressStore';
import type { DailySkillKey } from '../types/curriculum';
import { buildDailyPlan } from '../utils/dailyPlan';
import { playFanfare } from '../utils/sfx';
import { clearDailyResume, saveDailyResume } from '../utils/sessionDraft';

function detectCurrentTaskId(pathname: string, skillParam: string | null): DailySkillKey | null {
  if (pathname.startsWith('/lesson/')) return 'lesson';
  if (pathname.startsWith('/exams')) {
    if (
      skillParam === 'listening' ||
      skillParam === 'speaking' ||
      skillParam === 'writing' ||
      skillParam === 'reading'
    ) {
      return skillParam;
    }
    return null;
  }
  if (pathname.startsWith('/review') || pathname.startsWith('/games')) return 'review';
  if (pathname.startsWith('/practice/')) return 'practice';
  return null;
}

export function DailySessionBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { state, claimDailyBonus, toggleSkipTask } = useProgress();

  const isDailyMode = searchParams.get('daily') === '1' && location.pathname !== '/';
  const dailyPlan = useMemo(() => buildDailyPlan(state), [state]);
  const currentTaskId = detectCurrentTaskId(location.pathname, searchParams.get('skill'));
  const currentTask = currentTaskId
    ? dailyPlan.tasks.find((t) => t.id === currentTaskId)
    : undefined;

  useEffect(() => {
    if (!isDailyMode || !currentTaskId) return;
    if (dailyPlan.allDone && dailyPlan.bonusClaimed) {
      clearDailyResume();
      return;
    }
    saveDailyResume({
      date: getTodayKey(),
      route: `${location.pathname}${location.search}`,
      taskId: currentTaskId,
      labelZh: currentTask?.titleZh ?? '今日学习路线',
      updatedAt: Date.now(),
    });
  }, [
    isDailyMode,
    currentTaskId,
    currentTask?.titleZh,
    location.pathname,
    location.search,
    dailyPlan.allDone,
    dailyPlan.bonusClaimed,
  ]);

  if (!isDailyMode) return null;

  const currentStepDone = Boolean(currentTask?.completed);
  const currentStepSkipped = Boolean(currentTask?.skipped);
  const nextTask = dailyPlan.nextTask;
  const nextStepNumber = Math.min(dailyPlan.totalCount, dailyPlan.resolvedCount + 1);

  const handleSkipCurrent = () => {
    if (!currentTask) return;
    toggleSkipTask(currentTask.id);
    const remaining = dailyPlan.tasks.find(
      (t) => t.id !== currentTask.id && !t.completed && !t.skipped
    );
    navigate(remaining ? remaining.to : '/');
  };

  return (
    <div
      className={`mb-5 rounded-2xl border p-3.5 sm:px-4 sm:py-3 shadow-xs transition animate-fade-in ${
        dailyPlan.allDone
          ? 'border-[#C6E4D4] bg-gradient-to-r from-[#E7F4EE] via-[#F5FBF8] to-[#FDF5E6]'
          : currentStepDone
            ? 'border-[#B8DCCB] bg-[#E7F4EE]/95'
            : 'border-[#E8E1D5] bg-white'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Step pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 rounded-full bg-[#1E242B] px-2.5 py-0.5 text-[10px] font-extrabold text-white">
            今日 {dailyPlan.minutes}m
          </span>
          {dailyPlan.tasks.map((task, idx) => {
            const isActive = task.id === currentTaskId;
            return (
              <Link
                key={task.id}
                to={task.to}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                  isActive
                    ? task.completed
                      ? 'border-[#2E7D5B] bg-[#2E7D5B] text-white shadow-2xs'
                      : task.skipped
                        ? 'border-dashed border-[#C5BEB2] bg-[#F3EEE5] text-[#737C88] line-through'
                        : 'border-[#D94E3B] bg-[#FCECE9] text-[#B83B2A] ring-1 ring-[#D94E3B]/30'
                    : task.completed
                      ? 'border-[#C6E4D4] bg-[#F5FBF8] text-[#2E7D5B] hover:border-[#2E7D5B]'
                      : task.skipped
                        ? 'border-dashed border-[#D6CCBA] bg-[#FAF8F4] text-[#8A929E] line-through opacity-75 hover:opacity-100'
                        : 'border-[#E8E1D5] bg-[#FAF8F4] text-[#5B6470] hover:border-[#D94E3B]/40'
                }`}
              >
                {task.completed ? (
                  <CheckCircle2 size={12} className="shrink-0" />
                ) : (
                  <span className="opacity-70">{idx + 1}</span>
                )}
                <span>{task.shortLabelZh}</span>
              </Link>
            );
          })}
        </div>

        {/* Right-side smart action */}
        <div className="flex flex-wrap items-center gap-2">
          {dailyPlan.allDone && !dailyPlan.bonusClaimed ? (
            <button
              type="button"
              onClick={() => {
                claimDailyBonus();
                clearDailyResume();
                playFanfare(state.settings.soundEffects !== false);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#C9821E] px-4 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#9C6615] cursor-pointer active:scale-95"
            >
              <Gift size={14} />
              <span>🎉 领取今日 +60 XP 奖励</span>
            </button>
          ) : dailyPlan.allDone && dailyPlan.bonusClaimed ? (
            <>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#2E7D5B] px-3 py-1 text-xs font-extrabold text-white">
                <Sparkles size={12} /> 今日全满贯已完成 ✓
              </span>
              <Link
                to="/"
                className="inline-flex h-8 items-center rounded-full border border-[#C6E4D4] bg-white px-3 text-xs font-bold text-[#1E4D38]"
              >
                回首页
              </Link>
            </>
          ) : currentStepDone && nextTask ? (
            <Link
              to={nextTask.to}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#2E7D5B] px-4 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#1E5C42] active:scale-95"
            >
              <span>
                下一步 ({nextStepNumber}/{dailyPlan.totalCount})：{nextTask.shortLabelZh}
              </span>
              <ArrowRight size={14} />
            </Link>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span className="hidden sm:inline text-[11px] font-semibold text-[#737C88]">
                进度自动保存中 · {dailyPlan.resolvedCount}/{dailyPlan.totalCount}
              </span>
              {currentTask && !currentStepDone && !currentStepSkipped && (
                <button
                  type="button"
                  onClick={handleSkipCurrent}
                  className="inline-flex h-8 items-center gap-1 rounded-full border border-[#E8E1D5] bg-white px-3 text-[11px] font-bold text-[#5B6470] hover:border-[#C9821E] hover:text-[#7D5310] cursor-pointer"
                  title="暂时不方便做这项？跳过它不影响其他进度"
                >
                  <SkipForward size={12} />
                  <span>今日跳过</span>
                </button>
              )}
              <Link
                to="/"
                className="inline-flex h-8 items-center gap-1 rounded-full border border-[#E8E1D5] bg-[#FAF8F4] px-3 text-[11px] font-bold text-[#5B6470] hover:border-[#D94E3B] hover:text-[#B83B2A]"
              >
                <Pause size={11} />
                <span>暂停回首页</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

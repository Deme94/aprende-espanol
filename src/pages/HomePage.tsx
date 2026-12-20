import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Layers,
  Sparkles,
  Flame,
  AlertTriangle,
  AudioWaveform,
  BookOpen,
  Users,
  Award,
  BookMarked,
  Gamepad2,
  Star,
  Zap,
  Gift,
  CalendarCheck2,
  Circle,
  SkipForward,
  RotateCcw,
} from 'lucide-react';
import { ALL_LESSONS, COURSES } from '../data/curriculum';
import { useProgress } from '../context/ProgressContext';
import { buildDailyPlan } from '../utils/dailyPlan';
import { playFanfare } from '../utils/sfx';
import { getLatestResumeTarget } from '../utils/sessionDraft';

export function HomePage() {
  const {
    state,
    todayXp,
    displayStreak,
    dueCardsCount,
    patchSettings,
    claimDailyBonus,
    toggleSkipTask,
  } = useProgress();
  const [selectedCourseId, setSelectedCourseId] = useState<string>(COURSES[0].id);

  const dailyPlan = useMemo(() => buildDailyPlan(state), [state]);
  const resumeTarget = useMemo(() => getLatestResumeTarget(), [state]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextLesson = useMemo(() => {
    return ALL_LESSONS.find((l) => !state.completedLessons[l.id]) ?? ALL_LESSONS[0];
  }, [state.completedLessons]);

  const totalLessons = ALL_LESSONS.length;
  const completedCount = Object.keys(state.completedLessons).length;
  const overallPct = Math.round((completedCount / totalLessons) * 100);
  const dailyPct = Math.min(100, Math.round((todayXp / state.settings.dailyGoalXp) * 100));
  const mistakesCount = Object.keys(state.mistakes).length;

  const activeCourse = COURSES.find((c) => c.id === selectedCourseId) ?? COURSES[0];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero section */}
      <section className="relative overflow-hidden rounded-3xl border border-[#E8E1D5] bg-gradient-to-br from-[#FFFFFF] via-[#FFF9F2] to-[#FCECE9]/70 p-6 sm:p-8 shadow-xs">
        <div className="relative z-10 grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCECE9] px-3 py-1 text-xs font-bold text-[#B83B2A]">
              <Sparkles size={13} />
              <span>ELE 西班牙语系统课程 · 专为中文母语者设计</span>
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#1E242B] sm:text-4xl leading-tight">
              ¡Bienvenida! 从零基础到流畅说西语 <span className="text-[#D94E3B]">A0 → B1</span>
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-[#5B6470] sm:text-base">
              遵循欧洲语言框架 (MCER) 与西班牙本土习惯 (es-ES)：<strong>46 节系统课 · 23 个单元 · 880+ 词汇 · 23 次伴侣互动验收 · 36 套全技能考场</strong>，配备真人级西班牙原生神经网络配音（Elvira &amp; Álvaro）。
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to={`/lesson/${nextLesson.id}`}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#D94E3B] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#B83B2A] active:scale-95"
              >
                <span>{completedCount === 0 ? '开始第一课' : '继续学习'}: {nextLesson.titleZh}</span>
                <ArrowRight size={17} />
              </Link>
              <Link
                to="/exams"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-[#C9D7EB] bg-[#EBF0F7] px-5 text-sm font-bold text-[#2A3F63] transition hover:border-[#3B527B]"
              >
                <Award size={17} className="text-[#3B527B]" />
                <span>36套考试中心</span>
              </Link>
              <Link
                to="/games"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-[#F2E0BC] bg-[#FDF5E6] px-5 text-sm font-bold text-[#7D5310] transition hover:border-[#C9821E]"
              >
                <Gamepad2 size={17} className="text-[#C9821E]" />
                <span>闯关游戏</span>
              </Link>
              <Link
                to="/vocab"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-[#C6E4D4] bg-[#E7F4EE] px-5 text-sm font-semibold text-[#1E4D38] transition hover:border-[#2E7D5B]"
              >
                <BookMarked size={16} className="text-[#2E7D5B]" />
                <span>480词分类词库</span>
              </Link>
              <Link
                to="/phonetics"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-[#E8E1D5] bg-white px-5 text-sm font-semibold text-[#1E242B] transition hover:border-[#D94E3B]/50 hover:bg-[#FCECE9]/30"
              >
                <AudioWaveform size={16} className="text-[#D94E3B]" />
                <span>发音实验室</span>
              </Link>
            </div>
          </div>

          <div className="grid gap-3 rounded-2xl border border-[#E8E1D5] bg-white/90 p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#5B6470]">今日目标 · Meta diaria</span>
              <span className="text-xs font-extrabold text-[#2E7D5B]">
                {todayXp} / {state.settings.dailyGoalXp} XP
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F3EEE5]">
              <div
                className="h-full rounded-full bg-[#2E7D5B] transition-all duration-500"
                style={{ width: `${dailyPct}%` }}
              />
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2">
              <div className="rounded-xl bg-[#FDF5E6] p-3 text-center">
                <Flame size={17} className="mx-auto text-[#E09F3E]" />
                <div className="mt-1 text-lg font-extrabold text-[#1E242B]">{displayStreak}</div>
                <div className="text-[11px] font-medium text-[#7D5310]">连续天数</div>
              </div>
              <div className="rounded-xl bg-[#E7F4EE] p-3 text-center">
                <BookOpen size={17} className="mx-auto text-[#2E7D5B]" />
                <div className="mt-1 text-lg font-extrabold text-[#1E242B]">
                  {completedCount}/{totalLessons}
                </div>
                <div className="text-[11px] font-medium text-[#2E7D5B]">已完成 ({overallPct}%)</div>
              </div>
              <Link
                to="/review"
                className="rounded-xl bg-[#FCECE9] p-3 text-center transition hover:ring-2 hover:ring-[#D94E3B]/30"
              >
                <Layers size={17} className="mx-auto text-[#D94E3B]" />
                <div className="mt-1 text-lg font-extrabold text-[#1E242B]">{dueCardsCount}</div>
                <div className="text-[11px] font-medium text-[#B83B2A]">待复习词卡</div>
              </Link>
            </div>

            {mistakesCount > 0 && (
              <Link
                to="/progress"
                className="mt-1 flex items-center justify-between rounded-xl border border-[#F2E0BC] bg-[#FDF5E6] px-3.5 py-2 text-xs font-semibold text-[#7D5310] hover:bg-[#F9ECCE]"
              >
                <span className="inline-flex items-center gap-1.5">
                  <AlertTriangle size={14} />
                  <span>你有 {mistakesCount} 道错题可以巩固</span>
                </span>
                <ArrowRight size={14} />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Daily Study Plan Widget */}
      <section className="rounded-3xl border border-[#E8E1D5] bg-white p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <CalendarCheck2 size={18} className="text-[#D94E3B]" />
              <h2 className="text-lg sm:text-xl font-extrabold text-[#1E242B]">
                今日学习路线 · <span className="text-[#5B6470] text-sm sm:text-base font-bold">Plan de Hoy ({dailyPlan.currentLevel})</span>
              </h2>
            </div>
            <p className="text-xs text-[#5B6470]">
              听说读写互联计分，所有任务与伴侣互动均可随时自由跳过或切换，绝不强制锁定。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full border border-[#E8E1D5] bg-[#FAF8F4] p-1">
              {([15, 30, 45] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => patchSettings({ dailyMinutes: m })}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition cursor-pointer ${
                    dailyPlan.minutes === m
                      ? 'bg-[#1E242B] text-white shadow-2xs'
                      : 'text-[#5B6470] hover:text-[#1E242B]'
                  }`}
                >
                  {m} 分钟
                </button>
              ))}
            </div>
            {dailyPlan.nextTask && (
              <Link
                to={dailyPlan.nextTask.to}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#D94E3B] px-4 text-xs font-bold text-white shadow-xs transition hover:bg-[#B83B2A]"
              >
                <span>
                  {dailyPlan.resolvedCount === 0
                    ? `开始今日 ${dailyPlan.minutes} 分钟路线`
                    : `继续今日路线 (${dailyPlan.resolvedCount + 1}/${dailyPlan.totalCount})`}
                </span>
                <ArrowRight size={14} />
              </Link>
            )}
          </div>
        </div>

        {resumeTarget && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F2E0BC] bg-gradient-to-r from-[#FFF8EB] to-[#FDF5E6] px-4 py-3 animate-fade-in">
            <div className="min-w-0 space-y-0.5">
              <p className="text-xs font-extrabold text-[#7D5310]">
                💾 检测到上次未完成进度 · 继续断点
              </p>
              <p className="text-xs text-[#9C6615] truncate">
                <strong>{resumeTarget.labelZh}</strong> · {resumeTarget.detailZh}
              </p>
            </div>
            <Link
              to={resumeTarget.route}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#C9821E] px-4 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#9C6615] active:scale-95"
            >
              <span>从断点继续</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        )}

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-[#5B6470]">
              {dailyPlan.skippedCount > 0
                ? `已完成 ${dailyPlan.completedCount} 项 · 已跳过 ${dailyPlan.skippedCount} 项 / 共 ${dailyPlan.totalCount} 项`
                : `今日完成进度：${dailyPlan.completedCount} / ${dailyPlan.totalCount} 项任务`}
            </span>
            <span className="text-[#2E7D5B]">{dailyPlan.percent}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F3EEE5]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#D94E3B] via-[#E09F3E] to-[#2E7D5B] transition-all duration-500"
              style={{ width: `${dailyPlan.percent}%` }}
            />
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {dailyPlan.tasks.map((task, idx) => (
            <div
              key={task.id}
              className={`group flex flex-col justify-between gap-2 rounded-2xl border p-3.5 transition ${
                task.completed
                  ? 'border-[#C6E4D4] bg-[#F5FBF8] hover:border-[#2E7D5B]'
                  : task.skipped
                    ? 'border-dashed border-[#D6CCBA] bg-[#FAF8F4]/70 opacity-80'
                    : dailyPlan.nextTask?.id === task.id
                      ? 'border-[#D94E3B] bg-[#FFF8F6] shadow-2xs hover:shadow-sm'
                      : 'border-[#E8E1D5] bg-[#FAF8F4] hover:border-[#D94E3B]/40 hover:bg-white'
              }`}
            >
              <Link to={task.to} className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0">
                  {task.completed ? (
                    <CheckCircle2 size={18} className="text-[#2E7D5B]" />
                  ) : task.skipped ? (
                    <SkipForward size={18} className="text-[#8A929E]" />
                  ) : (
                    <Circle
                      size={18}
                      className={
                        dailyPlan.nextTask?.id === task.id ? 'text-[#D94E3B]' : 'text-[#C5BEB2]'
                      }
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded-md px-1.5 py-0.5 text-[10px] font-extrabold"
                      style={{ backgroundColor: task.bg, color: task.color }}
                    >
                      #{idx + 1} · {task.minutes} min
                    </span>
                    {task.completed && (
                      <span className="text-[10px] font-bold text-[#2E7D5B]">
                        已完成 ({task.countToday}x)
                      </span>
                    )}
                    {task.skipped && (
                      <span className="text-[10px] font-bold text-[#8A929E]">今日已跳过</span>
                    )}
                  </div>
                  <p
                    className={`text-xs sm:text-sm font-extrabold truncate group-hover:text-[#B83B2A] ${
                      task.skipped ? 'text-[#737C88] line-through' : 'text-[#1E242B]'
                    }`}
                  >
                    {task.titleZh}
                  </p>
                  <p className="text-[11px] text-[#5B6470] line-clamp-1">{task.subtitleZh}</p>
                </div>
              </Link>

              {!task.completed && (
                <div className="flex justify-end border-t border-black/5 pt-2">
                  <button
                    type="button"
                    onClick={() => toggleSkipTask(task.id)}
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-[#737C88] hover:bg-white hover:text-[#1E242B] cursor-pointer"
                  >
                    {task.skipped ? (
                      <>
                        <RotateCcw size={11} />
                        <span>恢复任务</span>
                      </>
                    ) : (
                      <>
                        <SkipForward size={11} />
                        <span>今日跳过</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F2E0BC] bg-[#FDF5E6]/75 px-4 py-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#7D5310]">
            <Gift size={16} className="text-[#C9821E]" />
            <span>
              {dailyPlan.bonusClaimed
                ? '今日全满贯奖励已领取 (+60 XP)！明天继续加油 🎉'
                : dailyPlan.allDone
                  ? '太棒了！今日所有任务已全部完成，快领取 +60 XP 奖励！'
                  : `完成今日全部 ${dailyPlan.totalCount} 项任务，可额外领取 +60 XP 奖励！`}
            </span>
          </div>
          {dailyPlan.allDone && !dailyPlan.bonusClaimed && (
            <button
              type="button"
              onClick={() => {
                claimDailyBonus();
                playFanfare(state.settings.soundEffects !== false);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#C9821E] px-4 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#9C6615] cursor-pointer active:scale-95"
            >
              <Sparkles size={14} />
              <span>领取 +60 XP 奖励</span>
            </button>
          )}
        </div>
      </section>

      {/* Course Selector Cards */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-extrabold text-[#1E242B]">
              学习路线图 · <span className="text-[#5B6470] font-bold text-base">Plan de cursos</span>
            </h2>
            <p className="text-xs text-[#5B6470]">所有课程均可自由切换预览，推荐按 A0 → A1 → A2 → B1 顺序学习。</p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {COURSES.map((course) => {
            const lessons = course.units.flatMap((u) => u.lessons);
            const done = lessons.filter((l) => Boolean(state.completedLessons[l.id])).length;
            const pct = Math.round((done / lessons.length) * 100);
            const isSelected = course.id === activeCourse.id;
            return (
              <button
                key={course.id}
                type="button"
                onClick={() => setSelectedCourseId(course.id)}
                className={`flex flex-col items-start rounded-2xl border p-4 text-left transition cursor-pointer ${
                  isSelected
                    ? 'border-[#1E242B] bg-white shadow-md ring-1 ring-[#1E242B]/10'
                    : 'border-[#E8E1D5] bg-white/80 hover:border-[#D94E3B]/40 hover:bg-white'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-extrabold"
                    style={{ backgroundColor: course.badgeBg, color: course.accentColor }}
                  >
                    {course.level}
                  </span>
                  <span className="text-[11px] font-semibold text-[#5B6470]">
                    {done}/{lessons.length} 课
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold text-[#1E242B]">{course.titleZh}</h3>
                <p className="text-xs font-medium text-[#5B6470]">{course.titleEs}</p>
                <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#F3EEE5]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${pct}%`, backgroundColor: course.accentColor }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Course Units & Lessons */}
      <section className="space-y-5">
        <div
          className="rounded-3xl border border-[#E8E1D5] bg-white p-5 sm:p-6 shadow-xs"
          style={{ borderTopWidth: 4, borderTopColor: activeCourse.accentColor }}
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F3EEE5] pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span
                  className="rounded-full px-3 py-0.5 text-xs font-extrabold"
                  style={{
                    backgroundColor: activeCourse.badgeBg,
                    color: activeCourse.accentColor,
                  }}
                >
                  Nivel {activeCourse.level}
                </span>
                <span className="text-xs font-medium text-[#5B6470]">
                  约 {activeCourse.hoursEstimate} 小时学习量
                </span>
              </div>
              <h2 className="text-xl font-extrabold text-[#1E242B]">
                {activeCourse.titleZh} · {activeCourse.titleEs}
              </h2>
              <p className="text-sm text-[#5B6470]">{activeCourse.descriptionZh}</p>
            </div>
          </div>

          <div className="mt-6 space-y-6">
            {activeCourse.units.map((unit) => (
              <div key={unit.id} className="space-y-3">
                <div>
                  <h3 className="text-sm font-extrabold uppercase tracking-wide text-[#5B6470]">
                    Unidad {unit.order} · {unit.titleZh} ({unit.titleEs})
                  </h3>
                  <p className="text-xs text-[#737C88]">{unit.descriptionZh}</p>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  {unit.lessons.map((lesson) => {
                    const prog = state.completedLessons[lesson.id];
                    const isNext = lesson.id === nextLesson.id && !prog;
                    return (
                      <Link
                        key={lesson.id}
                        to={`/lesson/${lesson.id}`}
                        className={`group flex items-start justify-between gap-4 rounded-2xl border p-4 transition ${
                          prog
                            ? 'border-[#C6E4D4] bg-[#F5FBF8] hover:border-[#2E7D5B]'
                            : isNext
                              ? 'border-[#D94E3B] bg-[#FFF8F6] shadow-xs hover:shadow-md'
                              : 'border-[#E8E1D5] bg-[#FAF8F4] hover:border-[#D94E3B]/50 hover:bg-white'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-extrabold text-[#5B6470]">
                              {unit.order}.{lesson.order}
                            </span>
                            {isNext && (
                              <span className="rounded-full bg-[#D94E3B] px-2 py-0.5 text-[10px] font-bold text-white">
                                推荐下一课
                              </span>
                            )}
                            {prog && (
                              <span className="inline-flex items-center gap-0.5 rounded-full bg-[#FDF5E6] px-2 py-0.5 text-[10px] font-bold text-[#9C6615] border border-[#F2E0BC]">
                                {[1, 2, 3].map((n) => {
                                  const m = prog.masteryLevel ?? (prog.bestScore >= 80 ? 1 : 0);
                                  return (
                                    <Star
                                      key={n}
                                      size={10}
                                      className={
                                        n <= m
                                          ? 'fill-[#E09F3E] text-[#E09F3E]'
                                          : 'text-[#D6CCBA]'
                                      }
                                    />
                                  );
                                })}
                                <span className="ml-1">{prog.bestScore}%</span>
                              </span>
                            )}
                          </div>
                          <h4 className="text-base font-bold text-[#1E242B] group-hover:text-[#B83B2A]">
                            {lesson.titleZh}
                          </h4>
                          <p className="text-xs font-medium text-[#5B6470]">{lesson.titleEs}</p>
                          <p className="text-xs leading-relaxed text-[#6E7782] line-clamp-2">
                            {lesson.summaryZh}
                          </p>
                          <div className="flex items-center gap-3 pt-1 text-[11px] font-medium text-[#737C88]">
                            <span className="inline-flex items-center gap-1">
                              <Clock size={12} /> {lesson.estimatedMinutes} 分钟
                            </span>
                            <span>{lesson.vocab.length} 个词</span>
                            <span>3 轮闯关 (30+ 题)</span>
                          </div>
                        </div>
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#5B6470] border border-[#E8E1D5] transition group-hover:border-[#D94E3B] group-hover:bg-[#D94E3B] group-hover:text-white">
                          <ArrowRight size={16} />
                        </div>
                      </Link>
                    );
                  })}
                </div>

                {/* Native Spanish Teacher Reinforcement Bar */}
                <Link
                  to={`/tutor/${unit.id}`}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs transition ${
                    state.tutorSessions[unit.id]?.validated
                      ? 'border-[#C6E4D4] bg-[#E7F4EE]/70 text-[#1E4D38] hover:border-[#2E7D5B]'
                      : 'border-[#F2E0BC] bg-[#FDF5E6]/80 text-[#7D5310] hover:border-[#C9821E] hover:bg-[#FDF5E6]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Users size={16} className="shrink-0" />
                    <div>
                      <span className="font-extrabold">
                        Refuerzo con profesor español (10–15 min) · 西班牙语伴侣互动强化
                      </span>
                      <span className="ml-2 hidden sm:inline opacity-80">
                        含老师提问脚本、角色扮演与验收打分
                      </span>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 font-extrabold">
                    {state.tutorSessions[unit.id]?.validated ? (
                      <>
                        <CheckCircle2 size={14} /> Validado ({state.tutorSessions[unit.id].sessionsCount}x)
                      </>
                    ) : (
                      <>
                        Practicar juntos <ArrowRight size={13} />
                      </>
                    )}
                  </span>
                </Link>
              </div>
            ))}
          </div>

          {/* Level Certification Panel */}
          {(() => {
            const courseLessons = activeCourse.units.flatMap((u) => u.lessons);
            const doneLessons = courseLessons.filter((l) =>
              Boolean(state.completedLessons[l.id])
            ).length;
            const doneTutors = activeCourse.units.filter(
              (u) => state.tutorSessions[u.id]?.validated
            ).length;
            const examRec = state.examResults[activeCourse.level];
            return (
              <div className="mt-7 rounded-2xl border border-[#E8E1D5] bg-gradient-to-r from-[#FAF8F4] to-[#FFF6EC] p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#1E242B]">
                    <Award size={16} className="text-[#C9821E]" />
                    <span>Acreditación Real · Nivel {activeCourse.level} 等级达标检测</span>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs font-semibold text-[#5B6470]">
                    <span>
                      自学课程：<strong>{doneLessons}/{courseLessons.length}</strong>
                    </span>
                    <span>
                      外教/伴侣验收：<strong>{doneTutors}/{activeCourse.units.length}</strong>
                    </span>
                    <span>
                      模拟考试：
                      <strong
                        className={examRec?.passed ? 'text-[#2E7D5B]' : 'text-[#B83B2A]'}
                      >
                        {examRec
                          ? examRec.passed
                            ? `已通过 (${examRec.bestScore}%)`
                            : `最高 ${examRec.bestScore}% (未过)`
                          : '待参加'}
                      </strong>
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/practice/${activeCourse.level}`}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-[#D94E3B] px-5 text-xs font-bold text-white shadow-xs transition hover:bg-[#B83B2A]"
                  >
                    <Zap size={15} />
                    <span>{activeCourse.level} 随机 15 题强化</span>
                  </Link>
                  <Link
                    to={`/exam/${activeCourse.level}`}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-[#1E242B] px-5 text-xs font-bold text-white shadow-xs transition hover:bg-[#323A44]"
                  >
                    <Award size={15} />
                    <span>
                      {examRec?.passed ? `重考 ${activeCourse.level} 认证` : `参加 ${activeCourse.level} 模拟考试`}
                    </span>
                  </Link>
                </div>
              </div>
            );
          })()}
        </div>
      </section>
    </div>
  );
}

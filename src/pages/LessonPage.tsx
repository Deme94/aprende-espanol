import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  GraduationCap,
  MessageSquare,
  Mic,
  Star,
  Play,
  Square,
  Eye,
  EyeOff,
  CheckCircle2,
  Globe2,
  Sparkles,
  Users,
  ArrowRight,
  Zap,
} from 'lucide-react';
import { getCourseForLesson, getLessonById, getNextLesson } from '../data/curriculum';
import { useProgress } from '../context/ProgressContext';
import { SpeakButton } from '../components/SpeakButton';
import { ExerciseRunner } from '../components/ExerciseRunner';
import { SpeakingWidget } from '../components/SpeakingWidget';
import { speakSpanish, stopSpeaking } from '../utils/speech';
import { buildLessonRound } from '../utils/exerciseGenerator';
import { buildDailyPlan } from '../utils/dailyPlan';

type LessonTab = 'exercises' | 'vocab' | 'grammar' | 'dialogue' | 'speaking';

export function LessonPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { state, completeLessonRound, toggleStar, seedLessonVocab, logSkillActivity } =
    useProgress();

  const roundParam = Number(searchParams.get('round'));
  const initialRound: 1 | 2 | 3 =
    roundParam === 2 ? 2 : roundParam === 3 ? 3 : 1;
  const isDailyMode = searchParams.get('daily') === '1';

  const [tab, setTab] = useState<LessonTab>('exercises');
  const [activeRound, setActiveRound] = useState<1 | 2 | 3>(initialRound);
  const [roundSeed, setRoundSeed] = useState(0);
  const [showZhSubtitles, setShowZhSubtitles] = useState(true);
  const [playingLineIdx, setPlayingLineIdx] = useState<number | null>(null);

  const lesson = lessonId ? getLessonById(lessonId) : undefined;
  const course = lessonId ? getCourseForLesson(lessonId) : undefined;
  const nextLesson = lessonId ? getNextLesson(lessonId) : undefined;

  const dailyPlan = useMemo(
    () => (isDailyMode ? buildDailyPlan(state) : null),
    [isDailyMode, state]
  );

  useEffect(() => {
    setTab('exercises');
    setActiveRound(initialRound);
    setRoundSeed(0);
    setPlayingLineIdx(null);
    stopSpeaking();
    if (lesson) {
      seedLessonVocab(lesson.vocab, lesson.id, lesson.level);
    }
    return () => stopSpeaking();
  }, [lessonId, initialRound]); // eslint-disable-line react-hooks/exhaustive-deps

  const roundExercises = useMemo(() => {
    if (!lesson) return [];
    return buildLessonRound(lesson, activeRound, String(roundSeed));
  }, [lesson, activeRound, roundSeed]);

  if (!lesson || !course) {
    return (
      <div className="rounded-3xl border border-[#E8E1D5] bg-white p-10 text-center">
        <p className="text-lg font-bold text-[#1E242B]">未找到这节课程</p>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#D94E3B] px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft size={16} />
          <span>返回课程列表</span>
        </Link>
      </div>
    );
  }

  const lessonProg = state.completedLessons[lesson.id];

  const playFullDialogue = () => {
    if (playingLineIdx !== null) {
      stopSpeaking();
      setPlayingLineIdx(null);
      return;
    }

    logSkillActivity('reading', 1);
    let idx = 0;
    const playNext = () => {
      if (idx >= lesson.dialogue.lines.length) {
        setPlayingLineIdx(null);
        return;
      }
      setPlayingLineIdx(idx);
      const line = lesson.dialogue.lines[idx];
      idx += 1;
      speakSpanish(line.es, {
        rate: state.settings.speechRate,
        voiceURI: state.settings.preferredVoiceURI || undefined,
        onEnd: () => {
          setTimeout(playNext, 350);
        },
        onError: () => setPlayingLineIdx(null),
      });
    };
    playNext();
  };

  const tabs: { id: LessonTab; labelEs: string; labelZh: string; icon: typeof BookOpen }[] = [
    { id: 'exercises', labelEs: 'Entrenar', labelZh: '闯关练习', icon: Zap },
    { id: 'vocab', labelEs: 'Vocabulario', labelZh: '词汇卡', icon: BookOpen },
    { id: 'grammar', labelEs: 'Gramática', labelZh: '语法表', icon: GraduationCap },
    { id: 'dialogue', labelEs: 'Diálogo', labelZh: '对话', icon: MessageSquare },
    { id: 'speaking', labelEs: 'Hablar', labelZh: '口语', icon: Mic },
  ];

  const roundsCompleted = lessonProg?.roundsCompleted ?? [];
  const masteryLevel =
    lessonProg?.masteryLevel ?? (lessonProg && lessonProg.bestScore >= 80 ? 1 : 0);

  const roundMeta: { id: 1 | 2 | 3; title: string; sub: string }[] = [
    { id: 1, title: '第 1 轮 · 词汇与听辨', sub: '6选1 / 听音 / 配对 / 语境填空' },
    { id: 2, title: '第 2 轮 · 语法与造句', sub: '核心语法 / 连词成句 / 情景对话' },
    { id: 3, title: '第 3 轮 · 综合 + 螺旋复习', sub: '听写 / 独立填空 / 口语 + 旧课回炉' },
  ];

  const shadowingPhrases = [
    ...lesson.dialogue.lines.slice(0, 4).map((l) => ({
      es: l.es,
      zh: l.zh,
      tip: '注意模仿西班牙语的自然升降调与词间连读。',
    })),
    ...lesson.vocab.slice(0, 2).map((v) => ({
      es: v.exampleEs,
      zh: v.exampleZh,
      tip: `重点词：${v.es} — ${v.zhPhoneticHint}`,
    })),
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E1D5] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#5B6470] hover:border-[#D94E3B] hover:text-[#B83B2A]"
        >
          <ArrowLeft size={14} />
          <span>返回课程</span>
        </Link>
        <div className="flex items-center gap-2">
          <span
            className="rounded-full px-3 py-1 text-xs font-extrabold"
            style={{ backgroundColor: course.badgeBg, color: course.accentColor }}
          >
            {course.level} · {course.titleZh}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF5E6] px-3 py-1 text-xs font-bold text-[#9C6615] border border-[#F2E0BC]">
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                size={13}
                className={
                  n <= masteryLevel ? 'fill-[#E09F3E] text-[#E09F3E]' : 'text-[#D6CCBA]'
                }
              />
            ))}
            <span className="ml-1">{masteryLevel}/3 掌握</span>
          </span>
        </div>
      </div>

      {/* Lesson intro card */}
      <div className="rounded-3xl border border-[#E8E1D5] bg-white p-5 sm:p-6 shadow-xs">
        <h1 className="text-2xl font-extrabold text-[#1E242B] sm:text-3xl">{lesson.titleZh}</h1>
        <p className="mt-1 text-sm font-semibold text-[#D94E3B]">{lesson.titleEs}</p>
        <p className="mt-2 text-sm text-[#5B6470]">{lesson.summaryZh}</p>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {lesson.objectivesZh.map((obj, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2 rounded-xl bg-[#FAF8F4] px-3.5 py-2.5 text-xs text-[#1E242B]"
            >
              <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[#2E7D5B]" />
              <div>
                <p className="font-semibold">{obj}</p>
                {lesson.objectivesEs[idx] && (
                  <p className="text-[11px] text-[#737C88]">{lesson.objectivesEs[idx]}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Stage tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {tabs.map(({ id, labelEs, labelZh, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                stopSpeaking();
                setPlayingLineIdx(null);
                setTab(id);
              }}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-bold transition cursor-pointer ${
                active
                  ? 'border-[#1E242B] bg-[#1E242B] text-white shadow-sm'
                  : 'border-[#E8E1D5] bg-white text-[#5B6470] hover:border-[#D94E3B]/50 hover:text-[#1E242B]'
              }`}
            >
              <Icon size={16} />
              <span>{labelZh}</span>
              <span className={`hidden sm:inline text-xs font-medium ${active ? 'text-white/75' : 'text-[#8A929E]'}`}>
                {labelEs}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === 'vocab' && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#5B6470]">
              点击喇叭可听原声 / 0.7x 慢速，点击星星可优先加入 SRS 复习卡片。
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {lesson.vocab.map((item) => {
              const starred = state.starredVocabIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#E8E1D5] bg-white p-4 shadow-2xs transition hover:border-[#D94E3B]/40"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          {item.article && (
                            <span
                              className={`rounded-md px-1.5 py-0.5 text-xs font-bold ${
                                item.gender === 'f'
                                  ? 'bg-[#FCECE9] text-[#B83B2A]'
                                  : 'bg-[#EBF0F7] text-[#3B527B]'
                              }`}
                            >
                              {item.article}
                            </span>
                          )}
                          <span className="text-xl font-extrabold text-[#1E242B]">{item.es}</span>
                          <span className="text-xs font-medium text-[#8A929E]">{item.pos}</span>
                        </div>
                        <p className="mt-1 text-base font-bold text-[#2E7D5B]">{item.zh}</p>
                        <p className="mt-0.5 text-xs text-[#737C88]">
                          <span className="font-mono">{item.ipa}</span> · 音近：{item.zhPhoneticHint}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleStar(item, lesson.id, lesson.level)}
                        title="收藏到重点复习"
                        className="rounded-full p-2 text-[#8A929E] hover:bg-[#FDF5E6] cursor-pointer"
                      >
                        <Star
                          size={18}
                          className={starred ? 'fill-[#E09F3E] text-[#E09F3E]' : ''}
                        />
                      </button>
                    </div>

                    <div className="mt-3 rounded-xl bg-[#FAF8F4] p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#1E242B]">{item.exampleEs}</p>
                          <p className="mt-0.5 text-xs text-[#5B6470]">{item.exampleZh}</p>
                        </div>
                        <SpeakButton text={item.exampleEs} size="sm" />
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex justify-end">
                    <SpeakButton text={item.article ? `${item.article} ${item.es}` : item.es} showSlow size="sm" label="读单词" />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => setTab('grammar')}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#D94E3B] px-6 text-sm font-bold text-white shadow-sm hover:bg-[#B83B2A] cursor-pointer"
            >
              <span>下一步：核心语法</span>
            </button>
          </div>
        </div>
      )}

      {tab === 'grammar' && (
        <div className="space-y-5 animate-fade-in">
          {lesson.grammar.map((gp) => (
            <div
              key={gp.id}
              className="rounded-3xl border border-[#E8E1D5] bg-white p-5 sm:p-6 shadow-xs space-y-4"
            >
              <div>
                <h2 className="text-xl font-extrabold text-[#1E242B]">{gp.titleZh}</h2>
                <p className="text-sm font-semibold text-[#D94E3B]">{gp.titleEs}</p>
              </div>

              <p className="text-sm leading-relaxed text-[#1E242B]">{gp.explanationZh}</p>
              <p className="text-xs italic text-[#737C88]">{gp.explanationEs}</p>

              <div className="rounded-2xl border border-[#F2E0BC] bg-[#FDF5E6] p-4 text-sm leading-relaxed text-[#5C3D0C]">
                <div className="mb-1 flex items-center gap-1.5 font-extrabold text-[#7D5310]">
                  <Sparkles size={15} />
                  <span>中西对比 · 常见误区提醒</span>
                </div>
                {gp.contrastiveNoteZh}
              </div>

              {gp.table && (
                <div className="overflow-x-auto rounded-2xl border border-[#E8E1D5]">
                  <table className="w-full min-w-[460px] text-left text-sm">
                    <thead className="bg-[#FAF8F4] text-xs font-bold text-[#5B6470]">
                      <tr>
                        {gp.table.headers.map((h) => (
                          <th key={h} className="px-4 py-3 border-b border-[#E8E1D5]">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {gp.table.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="border-b last:border-b-0 border-[#F3EEE5] hover:bg-[#FFFBF6]">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`px-4 py-2.5 text-xs sm:text-sm ${
                                cIdx === 0 ? 'font-bold text-[#1E242B]' : 'text-[#3D4652]'
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#5B6470]">
                  精选例句 · Ejemplos
                </h3>
                {gp.examples.map((ex, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-3 rounded-xl bg-[#FAF8F4] px-4 py-3 border border-[#E8E1D5]"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#1E242B]">{ex.es}</p>
                      <p className="text-xs text-[#5B6470]">{ex.zh}</p>
                    </div>
                    <SpeakButton text={ex.es} showSlow size="sm" />
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => setTab('dialogue')}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#D94E3B] px-6 text-sm font-bold text-white shadow-sm hover:bg-[#B83B2A] cursor-pointer"
            >
              <span>下一步：情景对话</span>
            </button>
          </div>
        </div>
      )}

      {tab === 'dialogue' && (
        <div className="space-y-5 animate-fade-in">
          <div className="rounded-3xl border border-[#E8E1D5] bg-white p-5 sm:p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F3EEE5] pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-[#1E242B]">{lesson.dialogue.titleZh}</h2>
                <p className="text-sm font-semibold text-[#D94E3B]">{lesson.dialogue.titleEs}</p>
                <p className="mt-1 text-xs text-[#5B6470]">{lesson.dialogue.settingZh}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowZhSubtitles((s) => !s)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E8E1D5] bg-[#FAF8F4] px-3.5 text-xs font-semibold text-[#5B6470] hover:text-[#1E242B] cursor-pointer"
                >
                  {showZhSubtitles ? <EyeOff size={14} /> : <Eye size={14} />}
                  <span>{showZhSubtitles ? '隐藏中文' : '显示中文'}</span>
                </button>
                <button
                  type="button"
                  onClick={playFullDialogue}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-bold text-white shadow-sm transition cursor-pointer ${
                    playingLineIdx !== null
                      ? 'bg-[#B83B2A]'
                      : 'bg-[#D94E3B] hover:bg-[#B83B2A]'
                  }`}
                >
                  {playingLineIdx !== null ? <Square size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />}
                  <span>{playingLineIdx !== null ? '停止播放' : '播放完整对话'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {lesson.dialogue.lines.map((line, idx) => {
                const isEven = idx % 2 === 0;
                const active = playingLineIdx === idx;
                return (
                  <div
                    key={idx}
                    className={`flex items-start gap-3 rounded-2xl border p-4 transition ${
                      active
                        ? 'border-[#D94E3B] bg-[#FCECE9]/70 ring-2 ring-[#D94E3B]/20'
                        : isEven
                          ? 'border-[#E8E1D5] bg-[#FAF8F4]'
                          : 'border-[#E8E1D5] bg-white'
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white ${
                        isEven ? 'bg-[#D94E3B]' : 'bg-[#2E7D5B]'
                      }`}
                    >
                      {line.speaker.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#737C88]">
                        {line.speaker}
                      </span>
                      <p className="mt-0.5 text-base font-bold text-[#1E242B]">{line.es}</p>
                      {showZhSubtitles && (
                        <p className="mt-1 text-xs text-[#5B6470]">{line.zh}</p>
                      )}
                    </div>
                    <SpeakButton text={line.es} showSlow size="sm" />
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl border border-[#C6E4D4] bg-[#E7F4EE] p-4">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#2E7D5B]">
                <Globe2 size={15} />
                <span>🇪🇸 西班牙文化贴士 · Nota cultural</span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#1E4D38]">
                {lesson.dialogue.culturalNoteZh}
              </p>
              <p className="mt-1 text-xs italic text-[#2E7D5B]/80">
                {lesson.dialogue.culturalNoteEs}
              </p>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => setTab('exercises')}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#D94E3B] px-6 text-sm font-bold text-white shadow-sm hover:bg-[#B83B2A] cursor-pointer"
            >
              <span>下一步：综合练习</span>
            </button>
          </div>
        </div>
      )}

      {tab === 'exercises' && (
        <div className="space-y-5">
          {/* 3-Round Mastery Selector */}
          <div className="grid gap-2.5 sm:grid-cols-3">
            {roundMeta.map((rm) => {
              const selected = activeRound === rm.id;
              const done = roundsCompleted.includes(rm.id);
              return (
                <button
                  key={rm.id}
                  type="button"
                  onClick={() => {
                    setActiveRound(rm.id);
                    setRoundSeed((s) => s + 1);
                  }}
                  className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition cursor-pointer ${
                    selected
                      ? 'border-[#D94E3B] bg-[#FFF8F6] ring-1 ring-[#D94E3B]'
                      : done
                        ? 'border-[#C6E4D4] bg-[#F5FBF8]'
                        : 'border-[#E8E1D5] bg-white hover:border-[#D94E3B]/40'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#1E242B]">{rm.title}</span>
                    {done ? (
                      <Star size={15} className="fill-[#E09F3E] text-[#E09F3E] shrink-0" />
                    ) : (
                      <Star size={15} className="text-[#D6CCBA] shrink-0" />
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-[#5B6470]">{rm.sub}</p>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5B6470]">
            <span>
              本轮共 <strong>{roundExercises.length}</strong> 题，答错自动排到队尾重练；一次答对 ≥80% 点亮皇冠 ⭐
            </span>
            <button
              type="button"
              onClick={() => setTab('vocab')}
              className="font-bold text-[#D94E3B] hover:underline cursor-pointer"
            >
              先看本课词汇/语法小抄 →
            </button>
          </div>

          <ExerciseRunner
            lessonId={`${lesson.id}-r${activeRound}`}
            level={lesson.level}
            exercises={roundExercises}
            roundLabel={`Ronda ${activeRound}/3`}
            requireMasteryScore={80}
            draftRoute={`/lesson/${lesson.id}?round=${activeRound}${isDailyMode ? '&daily=1' : ''}`}
            draftLabelZh={`${lesson.titleZh} · 第 ${activeRound} 轮`}
            dailyNextAction={
              isDailyMode && dailyPlan
                ? dailyPlan.nextTask && dailyPlan.nextTask.id !== 'lesson'
                  ? {
                      label: `继续今日下一步：${dailyPlan.nextTask.shortLabelZh}`,
                      onClick: () => navigate(dailyPlan.nextTask!.to),
                    }
                  : {
                      label: dailyPlan.allDone ? '🎉 返回首页领 +60 XP' : '返回今日路线',
                      onClick: () => navigate('/'),
                    }
                : undefined
            }
            onComplete={(firstTryScore) => {
              completeLessonRound(lesson.id, activeRound, firstTryScore, lesson.vocab, lesson.level);
            }}
            onNextRound={
              activeRound < 3
                ? () => {
                    setActiveRound((activeRound + 1) as 1 | 2 | 3);
                    setRoundSeed((s) => s + 1);
                  }
                : undefined
            }
            nextRoundLabel={activeRound < 3 ? `进入第 ${activeRound + 1} 轮闯关` : undefined}
            onNextLesson={
              nextLesson ? () => navigate(`/lesson/${nextLesson.id}`) : undefined
            }
          />
          <Link
            to={`/tutor/${lesson.unitId}`}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F2E0BC] bg-[#FDF5E6] px-4 py-3.5 text-xs font-bold text-[#7D5310] transition hover:border-[#C9821E]"
          >
            <span className="inline-flex items-center gap-2">
              <Users size={16} />
              <span>独自学完本主题后，去和西班牙语老公/老师做 10 分钟口语强化验收！</span>
            </span>
            <span className="inline-flex items-center gap-1">
              去互动练习 <ArrowRight size={14} />
            </span>
          </Link>
        </div>
      )}

      {tab === 'speaking' && (
        <div className="space-y-4 animate-fade-in">
          <div className="rounded-2xl border border-[#E8E1D5] bg-white p-4 text-sm text-[#5B6470]">
            <strong className="text-[#1E242B]">Shadowing 跟读训练：</strong>
            先点击“听示范”（可开 0.7x 慢速）模仿语调，再点击麦克风大声朗读，系统会逐词评估你的清晰度！
          </div>
          {shadowingPhrases.map((item, idx) => (
            <SpeakingWidget
              key={idx}
              targetEs={item.es}
              targetZh={item.zh}
              phoneticTipZh={item.tip}
              onResult={() => logSkillActivity('speaking', 1)}
            />
          ))}
          <Link
            to={`/tutor/${lesson.unitId}`}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C6E4D4] bg-[#E7F4EE] px-5 py-4 text-sm font-bold text-[#1E4D38] transition hover:border-[#2E7D5B]"
          >
            <span className="inline-flex items-center gap-2">
              <Users size={18} />
              <span>¿Terminaste este tema sola? Practícalo 10 min con tu profesor español</span>
            </span>
            <ArrowRight size={17} />
          </Link>
        </div>
      )}
    </div>
  );
}

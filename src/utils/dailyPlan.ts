import { ALL_LESSONS } from '../data/curriculum';
import {
  LISTENING_EXAMS,
  READING_EXAMS,
  SPEAKING_EXAMS,
  WRITING_EXAMS,
} from '../data/skillExams';
import { getTodayKey } from '../store/progressStore';
import type { CefrLevel, DailySkillKey, ProgressState } from '../types/curriculum';
import { isCardDue } from './srs';

export interface DailyPlanTask {
  id: DailySkillKey;
  titleZh: string;
  titleEs: string;
  shortLabelZh: string;
  subtitleZh: string;
  minutes: number;
  to: string;
  completed: boolean;
  skipped: boolean;
  countToday: number;
  color: string;
  bg: string;
}

export interface DailyPlanSummary {
  minutes: 15 | 30 | 45;
  currentLevel: CefrLevel;
  nextLessonId: string;
  nextLessonTitleZh: string;
  nextLessonRound: 1 | 2 | 3;
  tasks: DailyPlanTask[];
  completedCount: number;
  skippedCount: number;
  resolvedCount: number;
  totalCount: number;
  percent: number;
  allDone: boolean;
  bonusClaimed: boolean;
  nextTask: DailyPlanTask | null;
}

function getDayIndex(today: string): number {
  const parts = today.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return 0;
  return Math.floor(Date.UTC(parts[0], parts[1] - 1, parts[2]) / 86_400_000);
}

export function pickNextSkillExam<
  T extends { id: string; level: CefrLevel; titleZh: string },
>(
  exams: T[],
  level: CefrLevel,
  results: ProgressState['skillExamResults'],
  today = getTodayKey()
): T {
  const byLevel = exams.filter((e) => e.level === level);
  const pool = byLevel.length > 0 ? byLevel : exams;
  const unpassed = pool.find((e) => !results?.[e.id]?.passed);
  if (unpassed) return unpassed;
  const idx = Math.abs(getDayIndex(today)) % pool.length;
  return pool[idx];
}

export function buildDailyPlan(
  state: ProgressState,
  today = getTodayKey()
): DailyPlanSummary {
  const minutes: 15 | 30 | 45 =
    state.settings.dailyMinutes === 15 ||
    state.settings.dailyMinutes === 30 ||
    state.settings.dailyMinutes === 45
      ? state.settings.dailyMinutes
      : 30;

  // Pick first lesson not completed yet or with masteryLevel < 1
  const nextLesson =
    ALL_LESSONS.find((l) => {
      const p = state.completedLessons[l.id];
      return !p || (p.masteryLevel ?? (p.bestScore >= 80 ? 1 : 0)) < 1;
    }) ?? ALL_LESSONS[ALL_LESSONS.length - 1];

  const completedRounds = state.completedLessons[nextLesson.id]?.roundsCompleted ?? [];
  const nextLessonRound: 1 | 2 | 3 =
    ([1, 2, 3] as const).find((r) => !completedRounds.includes(r)) ?? 1;

  const currentLevel: CefrLevel = nextLesson.level;
  const activity = state.dailyActivityByDate?.[today];
  const skippedSet = new Set<DailySkillKey>(activity?.skippedTasks ?? []);
  const dueCount = Object.values(state.srsCards).filter((c) => isCardDue(c)).length;

  const nextListening = pickNextSkillExam(
    LISTENING_EXAMS,
    currentLevel,
    state.skillExamResults,
    today
  );
  const nextSpeaking = pickNextSkillExam(
    SPEAKING_EXAMS,
    currentLevel,
    state.skillExamResults,
    today
  );
  const nextWriting = pickNextSkillExam(
    WRITING_EXAMS,
    currentLevel,
    state.skillExamResults,
    today
  );
  const nextReading = pickNextSkillExam(
    READING_EXAMS,
    currentLevel,
    state.skillExamResults,
    today
  );

  const lessonCount = activity?.lesson ?? 0;
  const listeningCount = activity?.listening ?? 0;
  const speakingCount = activity?.speaking ?? 0;
  const writingCount = activity?.writing ?? 0;
  const readingCount = activity?.reading ?? 0;
  const reviewCount = activity?.review ?? 0;
  const practiceCount = activity?.practice ?? 0;

  const taskPool: Record<DailySkillKey, DailyPlanTask> = {
    lesson: {
      id: 'lesson',
      titleZh: `主线闯关：${nextLesson.titleZh}`,
      titleEs: 'Lección principal',
      shortLabelZh: '主线课程',
      subtitleZh: `直达第 ${nextLessonRound} 轮闯关（${nextLesson.level}）`,
      minutes: 6,
      to: `/lesson/${nextLesson.id}?round=${nextLessonRound}&daily=1`,
      completed: lessonCount > 0,
      skipped: lessonCount === 0 && skippedSet.has('lesson'),
      countToday: lessonCount,
      color: '#D94E3B',
      bg: '#FCECE9',
    },
    listening: {
      id: 'listening',
      titleZh: `听力微测验 (${currentLevel})`,
      titleEs: 'Listening · Comprensión auditiva',
      shortLabelZh: '听力',
      subtitleZh: `直达试卷：${nextListening.titleZh}`,
      minutes: 5,
      to: `/exams?skill=listening&level=${currentLevel}&exam=${nextListening.id}&daily=1`,
      completed: listeningCount > 0,
      skipped: listeningCount === 0 && skippedSet.has('listening'),
      countToday: listeningCount,
      color: '#3B527B',
      bg: '#EBF0F7',
    },
    speaking: {
      id: 'speaking',
      titleZh: `口语开口练 (${currentLevel})`,
      titleEs: 'Speaking · Expresión oral',
      shortLabelZh: '口语',
      subtitleZh: `直达试卷：${nextSpeaking.titleZh}`,
      minutes: 4,
      to: `/exams?skill=speaking&level=${currentLevel}&exam=${nextSpeaking.id}&daily=1`,
      completed: speakingCount > 0,
      skipped: speakingCount === 0 && skippedSet.has('speaking'),
      countToday: speakingCount,
      color: '#2E7D5B',
      bg: '#E7F4EE',
    },
    writing: {
      id: 'writing',
      titleZh: `写作输出练 (${currentLevel})`,
      titleEs: 'Writing · Expresión escrita',
      shortLabelZh: '写作',
      subtitleZh: `直达试卷：${nextWriting.titleZh}`,
      minutes: 8,
      to: `/exams?skill=writing&level=${currentLevel}&exam=${nextWriting.id}&daily=1`,
      completed: writingCount > 0,
      skipped: writingCount === 0 && skippedSet.has('writing'),
      countToday: writingCount,
      color: '#9C6615',
      bg: '#FDF5E6',
    },
    review: {
      id: 'review',
      titleZh: dueCount > 0 ? `间隔复习 (${dueCount} 待复习)` : '闪电游戏复习',
      titleEs: dueCount > 0 ? 'Repaso SRS' : 'Juegos de repaso',
      shortLabelZh: dueCount > 0 ? '复习' : '闯关',
      subtitleZh: dueCount > 0 ? '直达艾宾浩斯待复习卡片' : `直达 ${currentLevel} 闪电配对游戏`,
      minutes: 7,
      to: dueCount > 0 ? '/review?daily=1' : `/games?game=match&level=${currentLevel}&daily=1`,
      completed: reviewCount > 0,
      skipped: reviewCount === 0 && skippedSet.has('review'),
      countToday: reviewCount,
      color: '#7C4D8B',
      bg: '#F4EEF7',
    },
    reading: {
      id: 'reading',
      titleZh: `阅读理解测验 (${currentLevel})`,
      titleEs: 'Reading · Comprensión lectora',
      shortLabelZh: '阅读',
      subtitleZh: `直达试卷：${nextReading.titleZh}`,
      minutes: 8,
      to: `/exams?skill=reading&level=${currentLevel}&exam=${nextReading.id}&daily=1`,
      completed: readingCount > 0,
      skipped: readingCount === 0 && skippedSet.has('reading'),
      countToday: readingCount,
      color: '#1E607A',
      bg: '#E8F3F7',
    },
    practice: {
      id: 'practice',
      titleZh: `智能混合特训 (${currentLevel})`,
      titleEs: 'Práctica adaptativa',
      shortLabelZh: '特训',
      subtitleZh: '随机 15 题综合题库，优先回炉错题',
      minutes: 7,
      to: `/practice/${currentLevel}?daily=1`,
      completed: practiceCount > 0,
      skipped: practiceCount === 0 && skippedSet.has('practice'),
      countToday: practiceCount,
      color: '#B83B2A',
      bg: '#FCECE9',
    },
  };

  const orderedKeys: DailySkillKey[] =
    minutes === 15
      ? ['lesson', 'listening', 'speaking']
      : minutes === 30
        ? ['lesson', 'listening', 'speaking', 'writing', 'review']
        : ['lesson', 'listening', 'speaking', 'writing', 'review', 'reading', 'practice'];

  const tasks = orderedKeys.map((k) => taskPool[k]);
  const completedCount = tasks.filter((t) => t.completed).length;
  const skippedCount = tasks.filter((t) => t.skipped).length;
  const resolvedCount = completedCount + skippedCount;
  const totalCount = tasks.length;
  const percent = totalCount > 0 ? Math.round((resolvedCount / totalCount) * 100) : 0;
  const allDone = totalCount > 0 && resolvedCount === totalCount && completedCount >= 1;
  const bonusClaimed = Boolean(activity?.bonusClaimed);
  const nextTask = tasks.find((t) => !t.completed && !t.skipped) ?? null;

  return {
    minutes,
    currentLevel,
    nextLessonId: nextLesson.id,
    nextLessonTitleZh: nextLesson.titleZh,
    nextLessonRound,
    tasks,
    completedCount,
    skippedCount,
    resolvedCount,
    totalCount,
    percent,
    allDone,
    bonusClaimed,
    nextTask,
  };
}

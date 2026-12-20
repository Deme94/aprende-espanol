import { ALL_LESSONS } from '../data/curriculum';
import { getTodayKey } from '../store/progressStore';
import type { CefrLevel, DailySkillKey, ProgressState } from '../types/curriculum';
import { isCardDue } from './srs';

export interface DailyPlanTask {
  id: DailySkillKey;
  titleZh: string;
  titleEs: string;
  subtitleZh: string;
  minutes: number;
  to: string;
  completed: boolean;
  countToday: number;
  color: string;
  bg: string;
}

export interface DailyPlanSummary {
  minutes: 15 | 30 | 45;
  currentLevel: CefrLevel;
  nextLessonId: string;
  nextLessonTitleZh: string;
  tasks: DailyPlanTask[];
  completedCount: number;
  totalCount: number;
  percent: number;
  allDone: boolean;
  bonusClaimed: boolean;
  nextTask: DailyPlanTask | null;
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

  const currentLevel: CefrLevel = nextLesson.level;
  const activity = state.dailyActivityByDate?.[today];
  const dueCount = Object.values(state.srsCards).filter((c) => isCardDue(c)).length;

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
      subtitleZh: `完成本课任意 1 轮闯关（${nextLesson.level}）`,
      minutes: 6,
      to: `/lesson/${nextLesson.id}`,
      completed: lessonCount > 0,
      countToday: lessonCount,
      color: '#D94E3B',
      bg: '#FCECE9',
    },
    listening: {
      id: 'listening',
      titleZh: `听力微测验 (${currentLevel})`,
      titleEs: 'Listening · Comprensión auditiva',
      subtitleZh: '完成 1 篇西班牙原声听力测试或听音闯关',
      minutes: 5,
      to: `/exams?skill=listening&level=${currentLevel}`,
      completed: listeningCount > 0,
      countToday: listeningCount,
      color: '#3B527B',
      bg: '#EBF0F7',
    },
    speaking: {
      id: 'speaking',
      titleZh: `口语开口练 (${currentLevel})`,
      titleEs: 'Speaking · Expresión oral',
      subtitleZh: '完成 1 套口语测试、跟读或伴侣互动验收',
      minutes: 4,
      to: `/exams?skill=speaking&level=${currentLevel}`,
      completed: speakingCount > 0,
      countToday: speakingCount,
      color: '#2E7D5B',
      bg: '#E7F4EE',
    },
    writing: {
      id: 'writing',
      titleZh: `写作输出练 (${currentLevel})`,
      titleEs: 'Writing · Expresión escrita',
      subtitleZh: '完成 1 篇短文写作测试或填空/纠错局',
      minutes: 8,
      to: `/exams?skill=writing&level=${currentLevel}`,
      completed: writingCount > 0,
      countToday: writingCount,
      color: '#9C6615',
      bg: '#FDF5E6',
    },
    review: {
      id: 'review',
      titleZh: dueCount > 0 ? `间隔复习 (${dueCount} 待复习)` : '闪电游戏复习',
      titleEs: dueCount > 0 ? 'Repaso SRS' : 'Juegos de repaso',
      subtitleZh: dueCount > 0 ? '用艾宾浩斯卡片巩固旧词' : '打 1 局词义配对或闪电闯关保持手感',
      minutes: 7,
      to: dueCount > 0 ? '/review' : '/games',
      completed: reviewCount > 0,
      countToday: reviewCount,
      color: '#7C4D8B',
      bg: '#F4EEF7',
    },
    reading: {
      id: 'reading',
      titleZh: `阅读理解测验 (${currentLevel})`,
      titleEs: 'Reading · Comprensión lectora',
      subtitleZh: '阅读 1 篇真实告示/邮件/短文并答题',
      minutes: 8,
      to: `/exams?skill=reading&level=${currentLevel}`,
      completed: readingCount > 0,
      countToday: readingCount,
      color: '#1E607A',
      bg: '#E8F3F7',
    },
    practice: {
      id: 'practice',
      titleZh: `智能混合特训 (${currentLevel})`,
      titleEs: 'Práctica adaptativa',
      subtitleZh: '随机 15 题综合题库，优先回炉错题与弱项',
      minutes: 7,
      to: `/practice/${currentLevel}`,
      completed: practiceCount > 0,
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
  const totalCount = tasks.length;
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const allDone = totalCount > 0 && completedCount === totalCount;
  const bonusClaimed = Boolean(activity?.bonusClaimed);
  const nextTask = tasks.find((t) => !t.completed) ?? null;

  return {
    minutes,
    currentLevel,
    nextLessonId: nextLesson.id,
    nextLessonTitleZh: nextLesson.titleZh,
    tasks,
    completedCount,
    totalCount,
    percent,
    allDone,
    bonusClaimed,
    nextTask,
  };
}

import { describe, expect, it } from 'vitest';
import {
  ALL_SKILL_EXAMS_COUNT,
  LISTENING_EXAMS,
  READING_EXAMS,
  SPEAKING_EXAMS,
  WRITING_EXAMS,
} from '../data/skillExams';
import {
  applySrsReview,
  claimDailyPlanBonus,
  createInitialProgress,
  logDailyActivity,
  recordGameScore,
  recordLessonRoundCompletion,
  recordSkillExamResult,
  saveTutorSession,
  toggleSkipDailyTask,
  updateSettings,
  validateProgress,
} from '../store/progressStore';
import { buildDailyPlan } from '../utils/dailyPlan';
import type { CefrLevel } from '../types/curriculum';

const LEVELS: CefrLevel[] = ['A0', 'A1', 'A2', 'B1'];

describe('skill exams catalog', () => {
  it('contains 32 unique skill exams (2 per skill per CEFR level)', () => {
    expect(LISTENING_EXAMS).toHaveLength(8);
    expect(SPEAKING_EXAMS).toHaveLength(8);
    expect(WRITING_EXAMS).toHaveLength(8);
    expect(READING_EXAMS).toHaveLength(8);
    expect(ALL_SKILL_EXAMS_COUNT).toBe(32);

    const allIds = [
      ...LISTENING_EXAMS.map((e) => e.id),
      ...SPEAKING_EXAMS.map((e) => e.id),
      ...WRITING_EXAMS.map((e) => e.id),
      ...READING_EXAMS.map((e) => e.id),
    ];
    expect(new Set(allIds).size).toBe(32);

    for (const lv of LEVELS) {
      expect(LISTENING_EXAMS.filter((e) => e.level === lv)).toHaveLength(2);
      expect(SPEAKING_EXAMS.filter((e) => e.level === lv)).toHaveLength(2);
      expect(WRITING_EXAMS.filter((e) => e.level === lv)).toHaveLength(2);
      expect(READING_EXAMS.filter((e) => e.level === lv)).toHaveLength(2);
    }
  });

  it('has valid question structures and answer bounds', () => {
    for (const ex of LISTENING_EXAMS) {
      expect(ex.audioScriptEs.length).toBeGreaterThan(20);
      expect(ex.questions).toHaveLength(3);
      for (const q of ex.questions) {
        expect(q.options.length).toBeGreaterThanOrEqual(3);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
      }
    }

    for (const ex of READING_EXAMS) {
      expect(ex.passageEs.length).toBeGreaterThan(30);
      expect(ex.questions).toHaveLength(3);
      for (const q of ex.questions) {
        expect(q.options.length).toBeGreaterThanOrEqual(3);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
      }
    }

    for (const ex of SPEAKING_EXAMS) {
      expect(ex.tasks).toHaveLength(3);
      for (const t of ex.tasks) {
        expect(t.targetEs.length).toBeGreaterThan(5);
      }
    }

    for (const ex of WRITING_EXAMS) {
      expect(ex.minWords).toBeGreaterThanOrEqual(15);
      expect(ex.targetHintsEs.length).toBeGreaterThanOrEqual(4);
      expect(ex.checklistZh.length).toBeGreaterThanOrEqual(3);
      expect(ex.sampleAnswerEs.length).toBeGreaterThan(30);
    }
  });
});

describe('daily study plan & interconnected activity tracking', () => {
  const TODAY = '2026-12-20';

  it('returns 3, 5, and 7 tasks for 15, 30, and 45 minute plans', () => {
    const base = createInitialProgress();
    const p15 = buildDailyPlan(updateSettings(base, { dailyMinutes: 15 }), TODAY);
    const p30 = buildDailyPlan(updateSettings(base, { dailyMinutes: 30 }), TODAY);
    const p45 = buildDailyPlan(updateSettings(base, { dailyMinutes: 45 }), TODAY);

    expect(p15.tasks.map((t) => t.id)).toEqual(['lesson', 'listening', 'speaking']);
    expect(p30.tasks.map((t) => t.id)).toEqual([
      'lesson',
      'listening',
      'speaking',
      'writing',
      'review',
    ]);
    expect(p45.tasks.map((t) => t.id)).toEqual([
      'lesson',
      'listening',
      'speaking',
      'writing',
      'review',
      'reading',
      'practice',
    ]);
  });

  it('auto-ticks tasks across lessons, skill exams, SRS, games, and tutor sessions', () => {
    let state = updateSettings(createInitialProgress(), { dailyMinutes: 45 });

    // Round 1 logs lesson + listening
    state = recordLessonRoundCompletion(state, 'a0-u1-l1', 1, 90, 45, 1000, TODAY);
    // Writing skill exam logs writing
    state = recordSkillExamResult(
      state,
      { examId: 'wrt-a0-1', skill: 'writing', level: 'A0', score: 82, passed: true },
      40,
      2000,
      TODAY
    );
    // Tutor validation logs speaking + practice
    state = saveTutorSession(
      state,
      { unitId: 'a0-u1', checkedCriteria: { c1: true }, teacherNote: 'ok', validated: true },
      3000,
      TODAY
    );
    // Ear game logs review + listening
    state = recordGameScore(state, 'ear-a0', 100, 20, TODAY);
    // Reading activity
    state = logDailyActivity(state, 'reading', 1, TODAY);

    const plan = buildDailyPlan(state, TODAY);
    expect(plan.completedCount).toBe(7);
    expect(plan.allDone).toBe(true);
    expect(plan.percent).toBe(100);
    expect(plan.nextTask).toBeNull();
    expect(state.skillExamResults?.['wrt-a0-1']?.passed).toBe(true);
    expect(state.skillExamResults?.['wrt-a0-1']?.bestScore).toBe(82);

    // Also confirm SRS review logs review
    const withCard = {
      ...createInitialProgress(),
      srsCards: {
        c1: {
          id: 'c1',
          vocabId: 'v1',
          level: 'A0' as const,
          lessonId: 'a0-u1-l1',
          es: 'hola',
          zh: '你好',
          ipa: '[ˈola]',
          zhPhoneticHint: '哦拉',
          exampleEs: 'Hola.',
          exampleZh: '你好。',
          repetitions: 0,
          intervalDays: 0,
          easeFactor: 2.5,
          dueAt: 0,
        },
      },
    };
    const afterSrs = applySrsReview(withCard, 'c1', 4, 5000, TODAY);
    expect(afterSrs.dailyActivityByDate?.[TODAY]?.review).toBe(1);
  });

  it('awards +60 XP daily plan bonus once per day (idempotent)', () => {
    let state = createInitialProgress();
    const xpBefore = state.xp;
    state = claimDailyPlanBonus(state, TODAY);
    expect(state.xp).toBe(xpBefore + 60);
    expect(state.dailyActivityByDate?.[TODAY]?.bonusClaimed).toBe(true);

    // Second claim does nothing
    state = claimDailyPlanBonus(state, TODAY);
    expect(state.xp).toBe(xpBefore + 60);
  });

  it('validates legacy localStorage payloads without new fields safely', () => {
    const legacy = {
      version: 1,
      completedLessons: {},
      xp: 120,
      dailyXpByDate: { [TODAY]: 40 },
      streak: { current: 2, longest: 2, lastActiveDate: TODAY },
      srsCards: {},
      mistakes: {},
      settings: {
        uiMode: 'bilingual',
        speechRate: 1.0,
        preferredVoiceURI: '',
        dailyGoalXp: 60,
      },
    };
    const parsed = validateProgress(legacy);
    expect(parsed).not.toBeNull();
    expect(parsed?.settings.dailyMinutes).toBe(30);
    expect(parsed?.dailyActivityByDate).toEqual({});
    expect(parsed?.skillExamResults).toEqual({});
  });

  it('generates direct autopilot deep-links and advances exam after passing', () => {
    let state = updateSettings(createInitialProgress(), { dailyMinutes: 45 });
    const plan1 = buildDailyPlan(state, TODAY);

    const lessonTask1 = plan1.tasks.find((t) => t.id === 'lesson')!;
    const listenTask1 = plan1.tasks.find((t) => t.id === 'listening')!;
    const speakTask1 = plan1.tasks.find((t) => t.id === 'speaking')!;
    const writeTask1 = plan1.tasks.find((t) => t.id === 'writing')!;
    const readTask1 = plan1.tasks.find((t) => t.id === 'reading')!;

    expect(lessonTask1.to).toContain('round=1');
    expect(lessonTask1.to).toContain('daily=1');
    expect(listenTask1.to).toContain('exam=lst-a0-1');
    expect(listenTask1.to).toContain('daily=1');
    expect(speakTask1.to).toContain('exam=spk-a0-1');
    expect(writeTask1.to).toContain('exam=wrt-a0-1');
    expect(readTask1.to).toContain('exam=rdg-a0-1');

    // Pass lst-a0-1 -> next listening deep-link should automatically jump to lst-a0-2
    state = recordSkillExamResult(
      state,
      { examId: 'lst-a0-1', skill: 'listening', level: 'A0', score: 100, passed: true },
      40,
      1000,
      TODAY
    );
    const plan2 = buildDailyPlan(state, TODAY);
    expect(plan2.tasks.find((t) => t.id === 'listening')!.to).toContain('exam=lst-a0-2');

    // Complete round 1 of first lesson -> nextLessonRound advances to 2
    state = recordLessonRoundCompletion(state, plan1.nextLessonId, 1, 90, 45, 2000, TODAY);
    // Lesson is still same (masteryLevel=1 so nextLesson moves to l2) -> verify valid round link
    const plan3 = buildDailyPlan(state, TODAY);
    expect(plan3.tasks.find((t) => t.id === 'lesson')!.to).toMatch(/round=[123]&daily=1/);
  });

  it('supports skipping daily tasks, blocks 100%-skip bonus abuse, and auto-unskips on completion', () => {
    let state = updateSettings(createInitialProgress(), { dailyMinutes: 15 });

    // Skip speaking -> nextTask skips speaking, skippedCount is 1
    state = toggleSkipDailyTask(state, 'speaking', TODAY);
    let plan = buildDailyPlan(state, TODAY);
    expect(plan.tasks.find((t) => t.id === 'speaking')?.skipped).toBe(true);
    expect(plan.skippedCount).toBe(1);

    // Skipping all 3 tasks with 0 completed must NOT grant allDone
    state = toggleSkipDailyTask(state, 'lesson', TODAY);
    state = toggleSkipDailyTask(state, 'listening', TODAY);
    plan = buildDailyPlan(state, TODAY);
    expect(plan.resolvedCount).toBe(3);
    expect(plan.completedCount).toBe(0);
    expect(plan.allDone).toBe(false);

    // Complete lesson -> auto-unskips lesson, completedCount=1, resolvedCount=3 -> allDone is true!
    state = logDailyActivity(state, 'lesson', 1, TODAY);
    plan = buildDailyPlan(state, TODAY);
    expect(plan.tasks.find((t) => t.id === 'lesson')?.completed).toBe(true);
    expect(plan.tasks.find((t) => t.id === 'lesson')?.skipped).toBe(false);
    expect(plan.completedCount).toBe(1);
    expect(plan.allDone).toBe(true);

    // Doing speaking later also auto-unskips speaking
    state = logDailyActivity(state, 'speaking', 1, TODAY);
    plan = buildDailyPlan(state, TODAY);
    expect(plan.tasks.find((t) => t.id === 'speaking')?.completed).toBe(true);
    expect(plan.tasks.find((t) => t.id === 'speaking')?.skipped).toBe(false);
  });
});

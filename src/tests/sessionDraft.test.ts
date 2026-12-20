import { describe, expect, it } from 'vitest';
import {
  clearDailyResume,
  clearExamDraft,
  clearExerciseDraft,
  getDailyResume,
  getExamDraft,
  getExerciseDraft,
  getLatestResumeTarget,
  saveDailyResume,
  saveExamDraft,
  saveExerciseDraft,
} from '../utils/sessionDraft';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

describe('sessionDraft persistence', () => {
  const TODAY = '2026-12-20';
  const YESTERDAY = '2026-12-19';
  const NOW = new Date(2026, 11, 20, 10, 0, 0).getTime();

  it('saves, loads, and clears exercise drafts', () => {
    const st = createMemoryStorage();
    saveExerciseDraft(
      {
        key: 'a0-u1-l1-r1::Ronda 1/3::ex1',
        route: '/lesson/a0-u1-l1?round=1&daily=1',
        labelZh: '打招呼 · 第 1 轮',
        queueIds: ['ex1', 'ex2', 'ex3'],
        currentIndex: 1,
        firstAttemptResults: { ex1: true },
        retryCounts: {},
        clearedRetries: 0,
        combo: 1,
        maxCombo: 1,
        updatedAt: NOW,
      },
      st
    );

    const loaded = getExerciseDraft('a0-u1-l1-r1::Ronda 1/3::ex1', st);
    expect(loaded?.currentIndex).toBe(1);
    expect(loaded?.labelZh).toBe('打招呼 · 第 1 轮');

    const latest = getLatestResumeTarget(TODAY, st);
    expect(latest?.kind).toBe('exercise');
    expect(latest?.detailZh).toContain('2/3');

    clearExerciseDraft('a0-u1-l1-r1::Ronda 1/3::ex1', st);
    expect(getExerciseDraft('a0-u1-l1-r1::Ronda 1/3::ex1', st)).toBeNull();
  });

  it('saves, loads, and clears writing/listening exam drafts', () => {
    const st = createMemoryStorage();
    saveExamDraft(
      {
        examId: 'wrt-a0-1',
        skill: 'writing',
        route: '/exams?skill=writing&level=A0&exam=wrt-a0-1&daily=1',
        labelZh: '写作：写一张自我介绍小卡片',
        writingText: 'Hola, me llamo Mei y soy de China',
        writingChecked: { 0: true },
        updatedAt: NOW,
      },
      st
    );

    const loaded = getExamDraft('wrt-a0-1', st);
    expect(loaded?.writingText).toContain('Mei');

    const latest = getLatestResumeTarget(TODAY, st);
    expect(latest?.kind).toBe('exam');
    expect(latest?.detailZh).toContain('8 词');

    clearExamDraft('wrt-a0-1', st);
    expect(getExamDraft('wrt-a0-1', st)).toBeNull();
  });

  it('prefers today drafts over daily resume pointer and expires stale daily pointers', () => {
    const st = createMemoryStorage();
    saveDailyResume(
      {
        date: YESTERDAY,
        route: '/lesson/a0-u1-l1?round=1&daily=1',
        taskId: 'lesson',
        labelZh: '昨日断点',
        updatedAt: NOW - 86_400_000,
      },
      st
    );

    // Yesterday's daily pointer is ignored today
    expect(getDailyResume(TODAY, st)).toBeNull();
    expect(getLatestResumeTarget(TODAY, st)).toBeNull();

    saveDailyResume(
      {
        date: TODAY,
        route: '/exams?skill=listening&level=A0&exam=lst-a0-1&daily=1',
        taskId: 'listening',
        labelZh: '听力微测验',
        updatedAt: NOW - 1000,
      },
      st
    );
    expect(getDailyResume(TODAY, st)?.taskId).toBe('listening');
    expect(getLatestResumeTarget(TODAY, st)?.kind).toBe('daily');

    // Newer exam draft takes precedence over daily pointer
    saveExamDraft(
      {
        examId: 'lst-a0-1',
        skill: 'listening',
        route: '/exams?skill=listening&level=A0&exam=lst-a0-1&daily=1',
        labelZh: '听力：课堂上的自我介绍',
        answers: { 'lst-a0-1-q1': 1 },
        updatedAt: NOW,
      },
      st
    );
    expect(getLatestResumeTarget(TODAY, st)?.kind).toBe('exam');

    clearExamDraft('lst-a0-1', st);
    clearDailyResume(st);
    expect(getLatestResumeTarget(TODAY, st)).toBeNull();
  });
});

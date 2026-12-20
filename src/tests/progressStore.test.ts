import { describe, expect, it } from 'vitest';
import {
  createInitialProgress,
  exportProgressJson,
  getDisplayStreak,
  importProgressJson,
  recordExamResult,
  recordGameScore,
  recordLessonCompletion,
  recordLessonRoundCompletion,
  recordMistake,
  resolveMistake,
  saveTutorSession,
} from '../store/progressStore';

describe('progressStore', () => {
  it('records lesson completions and increments streak across consecutive days', () => {
    let state = createInitialProgress();
    state = recordLessonCompletion(state, 'a0-u1-l1', 90, 40, 100, '2026-12-18');
    expect(state.xp).toBe(40);
    expect(state.streak.current).toBe(1);
    expect(state.completedLessons['a0-u1-l1'].bestScore).toBe(90);

    state = recordLessonCompletion(state, 'a0-u1-l2', 70, 25, 200, '2026-12-19');
    expect(state.xp).toBe(65);
    expect(state.streak.current).toBe(2);
    expect(state.streak.longest).toBe(2);
    expect(getDisplayStreak(state, '2026-12-19')).toBe(2);
    expect(getDisplayStreak(state, '2026-12-25')).toBe(0);
  });

  it('tracks and resolves mistakes without duplicating keys', () => {
    let state = createInitialProgress();
    state = recordMistake(state, {
      lessonId: 'a1-u1-l1',
      exerciseId: 'e1',
      level: 'A1',
      prompt: 'test',
      userAnswer: 'a',
      expectedAnswer: 'b',
      explanationZh: 'exp',
    });
    state = recordMistake(state, {
      lessonId: 'a1-u1-l1',
      exerciseId: 'e1',
      level: 'A1',
      prompt: 'test',
      userAnswer: 'c',
      expectedAnswer: 'b',
      explanationZh: 'exp',
    });
    const keys = Object.keys(state.mistakes);
    expect(keys).toHaveLength(1);
    expect(state.mistakes[keys[0]].count).toBe(2);

    state = resolveMistake(state, keys[0]);
    expect(Object.keys(state.mistakes)).toHaveLength(0);
  });

  it('exports and imports valid JSON and rejects invalid JSON', () => {
    let state = createInitialProgress();
    state = recordLessonCompletion(state, 'a0-u1-l1', 100, 40, 100, '2026-12-19');
    const json = exportProgressJson(state);

    const ok = importProgressJson(json);
    expect(ok.error).toBeNull();
    expect(ok.state?.xp).toBe(40);

    const bad = importProgressJson('{"version": 999}');
    expect(bad.state).toBeNull();
    expect(bad.error).toBeTruthy();

    const corrupt = importProgressJson('{not json');
    expect(corrupt.state).toBeNull();
    expect(corrupt.error).toBeTruthy();
  });

  it('records exam results and tutor validations and imports legacy v1 JSON safely', () => {
    let state = createInitialProgress();
    state = recordExamResult(
      state,
      'A0',
      {
        score: 80,
        passed: true,
        sectionScores: { reading: 100, listening: 67, useOfLanguage: 80, writingWords: 20 },
      },
      1000,
      '2026-12-19'
    );
    expect(state.examResults.A0?.passed).toBe(true);
    expect(state.examResults.A0?.bestScore).toBe(80);
    expect(state.xp).toBe(100);

    // Retake with lower score keeps passed sticky and bestScore
    state = recordExamResult(
      state,
      'A0',
      {
        score: 60,
        passed: false,
        sectionScores: { reading: 50, listening: 67, useOfLanguage: 60, writingWords: 10 },
      },
      2000,
      '2026-12-19'
    );
    expect(state.examResults.A0?.passed).toBe(true);
    expect(state.examResults.A0?.bestScore).toBe(80);
    expect(state.examResults.A0?.attempts).toBe(2);

    state = saveTutorSession(
      state,
      {
        unitId: 'a0-u1',
        checkedCriteria: { vowels: true, stress: true, consonants: true },
        teacherNote: 'Muy bien!',
        validated: true,
      },
      3000,
      '2026-12-19'
    );
    expect(state.tutorSessions['a0-u1']?.validated).toBe(true);
    expect(state.tutorSessions['a0-u1']?.sessionsCount).toBe(1);
    expect(state.xp).toBe(185);

    // Legacy JSON without examResults / tutorSessions must import cleanly
    const legacyJson = JSON.stringify({
      version: 1,
      completedLessons: {},
      xp: 40,
      dailyXpByDate: { '2026-12-19': 40 },
      streak: { current: 1, longest: 1, lastActiveDate: '2026-12-19' },
      srsCards: {},
      mistakes: {},
      starredVocabIds: [],
      settings: { uiMode: 'bilingual', speechRate: 1, preferredVoiceURI: '', dailyGoalXp: 60 },
    });
    const imported = importProgressJson(legacyJson);
    expect(imported.error).toBeNull();
    expect(imported.state?.examResults).toEqual({});
    expect(imported.state?.tutorSessions).toEqual({});
  });

  it('enforces >=80% first-try score for mastery crowns and stores game high scores', () => {
    let state = createInitialProgress();

    // Below 80% should NOT award crown
    state = recordLessonRoundCompletion(state, 'a0-u1-l1', 1, 70, 20, 1000, '2026-12-20');
    expect(state.completedLessons['a0-u1-l1'].masteryLevel).toBe(0);
    expect(state.completedLessons['a0-u1-l1'].roundsCompleted).toEqual([]);

    // >=80% awards crown 1, 2, 3
    state = recordLessonRoundCompletion(state, 'a0-u1-l1', 1, 85, 35, 2000, '2026-12-20');
    state = recordLessonRoundCompletion(state, 'a0-u1-l1', 2, 90, 45, 3000, '2026-12-20');
    state = recordLessonRoundCompletion(state, 'a0-u1-l1', 3, 100, 45, 4000, '2026-12-20');
    expect(state.completedLessons['a0-u1-l1'].masteryLevel).toBe(3);
    expect(state.completedLessons['a0-u1-l1'].roundsCompleted).toEqual([1, 2, 3]);

    // Game high scores keep highest
    state = recordGameScore(state, 'match-A0', 180, 25, '2026-12-20');
    state = recordGameScore(state, 'match-A0', 120, 15, '2026-12-20');
    expect(state.gameHighScores?.['match-A0']).toBe(180);
  });
});

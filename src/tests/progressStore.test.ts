import { describe, expect, it } from 'vitest';
import {
  createInitialProgress,
  exportProgressJson,
  getDisplayStreak,
  importProgressJson,
  recordLessonCompletion,
  recordMistake,
  resolveMistake,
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
});

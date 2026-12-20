import { describe, expect, it } from 'vitest';
import { ALL_LESSONS } from '../data/curriculum';
import { ERROR_DETECTIVE_ITEMS } from '../data/errorDetective';
import { buildAdaptiveCoursePractice, buildLessonRound } from '../utils/exerciseGenerator';
import { createInitialProgress } from '../store/progressStore';

describe('Dynamic Exercise Generator & Error Detective', () => {
  it('generates 3 full mastery rounds (≥8 exercises each) for lessons across A0–B1', () => {
    const sampleLessons = [
      ALL_LESSONS[0], // A0
      ALL_LESSONS[10], // A1
      ALL_LESSONS[25], // A2
      ALL_LESSONS[40], // B1
    ];

    for (const lesson of sampleLessons) {
      for (const round of [1, 2, 3] as const) {
        const exercises = buildLessonRound(lesson, round, 'test');
        expect(exercises.length, `${lesson.id} round ${round}`).toBeGreaterThanOrEqual(8);

        for (const ex of exercises) {
          if (
            ex.type === 'multiple-choice' ||
            ex.type === 'listening-choice' ||
            ex.type === 'dialogue-complete'
          ) {
            expect(ex.options.length).toBeGreaterThanOrEqual(2);
            expect(ex.correctIndex).toBeGreaterThanOrEqual(0);
            expect(ex.correctIndex).toBeLessThan(ex.options.length);
          }
          if (ex.type === 'fill-blank') {
            expect(ex.sentenceWithBlank).toContain('___');
            expect(ex.acceptedAnswers.length).toBeGreaterThanOrEqual(1);
          }
          if (ex.type === 'word-order') {
            expect(ex.words.length).toBeGreaterThanOrEqual(2);
          }
        }
      }
    }
  });

  it('includes 6-option challenges in Round 1 and spiral review in Round 3', () => {
    const lesson = ALL_LESSONS[15];
    const r1 = buildLessonRound(lesson, 1, 'seed1');
    const sixOptCount = r1.filter(
      (e) =>
        (e.type === 'multiple-choice' || e.type === 'listening-choice') &&
        e.options.length === 6
    ).length;
    expect(sixOptCount).toBeGreaterThanOrEqual(4);

    const r3 = buildLessonRound(lesson, 3, 'seed1');
    expect(r3.some((e) => e.id.includes('-sp-'))).toBe(true);
  });

  it('builds 15 adaptive practice drills for every CEFR level', () => {
    const state = createInitialProgress();
    for (const level of ['A0', 'A1', 'A2', 'B1'] as const) {
      const drills = buildAdaptiveCoursePractice(level, state, 15);
      expect(drills).toHaveLength(15);
    }
  });

  it('has 40 valid Chinese-L1 error detective items across A0–B1', () => {
    expect(ERROR_DETECTIVE_ITEMS).toHaveLength(40);
    const ids = new Set<string>();
    for (const item of ERROR_DETECTIVE_ITEMS) {
      expect(ids.has(item.id)).toBe(false);
      ids.add(item.id);
      expect(item.errorIndex).toBeGreaterThanOrEqual(0);
      expect(item.errorIndex).toBeLessThan(item.wrongTokens.length);
      expect(item.correctOptionIndex).toBeGreaterThanOrEqual(0);
      expect(item.correctOptionIndex).toBeLessThan(item.options.length);
      expect(item.correctedSentenceEs.length).toBeGreaterThan(3);
      expect(item.explanationZh.length).toBeGreaterThan(8);
    }
  });
});

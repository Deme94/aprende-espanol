import { describe, expect, it } from 'vitest';
import { ALL_LESSONS, COURSES } from '../data/curriculum';
import { SPANISH_ALPHABET, MINIMAL_PAIR_SETS } from '../data/phonetics';
import { VERB_BANK, TENSES } from '../data/conjugations';
import { TUTOR_SESSIONS } from '../data/tutorSessions';
import { LEVEL_EXAMS } from '../data/exams';
import { VOCAB_CATEGORIES, ALL_VOCAB_BANK_ITEMS } from '../data/vocabBank';
import { AUDIO_MANIFEST } from '../data/audioManifest';
import { normalizeAudioKey } from '../utils/speech';

describe('ELE Curriculum integrity', () => {
  it('covers A0, A1, A2, B1 with 42 complete lessons across 21 units', () => {
    expect(COURSES.map((c) => c.level)).toEqual(['A0', 'A1', 'A2', 'B1']);
    const totalUnits = COURSES.reduce((acc, c) => acc + c.units.length, 0);
    expect(totalUnits).toBe(21);
    expect(ALL_LESSONS).toHaveLength(42);
  });

  it('has unique IDs for all lessons, vocab, grammar, and exercises', () => {
    const lessonIds = new Set<string>();
    const vocabIds = new Set<string>();
    const grammarIds = new Set<string>();
    const exerciseIds = new Set<string>();

    for (const lesson of ALL_LESSONS) {
      expect(lessonIds.has(lesson.id), `duplicate lesson ${lesson.id}`).toBe(false);
      lessonIds.add(lesson.id);

      expect(lesson.vocab.length).toBeGreaterThanOrEqual(8);
      expect(lesson.grammar.length).toBeGreaterThanOrEqual(1);
      expect(lesson.dialogue.lines.length).toBeGreaterThanOrEqual(5);
      expect(lesson.exercises.length).toBeGreaterThanOrEqual(6);

      for (const v of lesson.vocab) {
        expect(vocabIds.has(v.id), `duplicate vocab ${v.id}`).toBe(false);
        vocabIds.add(v.id);
      }

      for (const g of lesson.grammar) {
        expect(grammarIds.has(g.id), `duplicate grammar ${g.id}`).toBe(false);
        grammarIds.add(g.id);
        expect(g.contrastiveNoteZh.length).toBeGreaterThan(10);
      }

      for (const ex of lesson.exercises) {
        expect(exerciseIds.has(ex.id), `duplicate exercise ${ex.id}`).toBe(false);
        exerciseIds.add(ex.id);

        if (
          ex.type === 'multiple-choice' ||
          ex.type === 'listening-choice' ||
          ex.type === 'dialogue-complete'
        ) {
          expect(ex.options.length).toBeGreaterThanOrEqual(2);
          expect(ex.correctIndex).toBeGreaterThanOrEqual(0);
          expect(ex.correctIndex).toBeLessThan(ex.options.length);
        }

        if (ex.type === 'fill-blank' || ex.type === 'dictation') {
          expect(ex.acceptedAnswers.length).toBeGreaterThanOrEqual(1);
        }

        if (ex.type === 'word-order') {
          expect(ex.words.length).toBeGreaterThanOrEqual(2);
        }

        if (ex.type === 'matching') {
          expect(ex.pairs.length).toBeGreaterThanOrEqual(3);
        }
      }
    }
  });

  it('has complete phonetics, 10 tenses, and 24 verbs', () => {
    expect(SPANISH_ALPHABET.length).toBeGreaterThanOrEqual(27);
    expect(MINIMAL_PAIR_SETS).toHaveLength(8);
    expect(TENSES).toHaveLength(10);
    expect(VERB_BANK).toHaveLength(24);
    for (const verb of VERB_BANK) {
      for (const forms of Object.values(verb.forms)) {
        expect(forms).toHaveLength(6);
      }
    }
  });

  it('has 16 thematic vocab bank categories totaling 480 unique words', () => {
    expect(VOCAB_CATEGORIES).toHaveLength(16);
    expect(ALL_VOCAB_BANK_ITEMS.length).toBeGreaterThanOrEqual(480);
    const ids = new Set<string>();
    for (const item of ALL_VOCAB_BANK_ITEMS) {
      expect(ids.has(item.id), `duplicate bank id ${item.id}`).toBe(false);
      ids.add(item.id);
    }
  });

  it('has a complete tutor session for all 21 units', () => {
    const unitIds = COURSES.flatMap((c) => c.units.map((u) => u.id));
    expect(TUTOR_SESSIONS).toHaveLength(21);
    for (const unitId of unitIds) {
      const session = TUTOR_SESSIONS.find((s) => s.unitId === unitId);
      expect(session, `missing tutor session for ${unitId}`).toBeDefined();
      expect(session!.warmUpQuestions.length).toBeGreaterThanOrEqual(4);
      expect(session!.watchOutForChineseLearners.length).toBeGreaterThanOrEqual(3);
      expect(session!.roleplay.teacherPrompts.length).toBeGreaterThanOrEqual(3);
      expect(session!.rubricCriteria).toHaveLength(3);
    }
  });

  it('has valid DELE-style level exams for A0, A1, A2, and B1', () => {
    expect(LEVEL_EXAMS.map((e) => e.level)).toEqual(['A0', 'A1', 'A2', 'B1']);
    for (const exam of LEVEL_EXAMS) {
      expect(exam.passScore).toBe(75);
      expect(exam.reading.length).toBeGreaterThanOrEqual(2);
      expect(exam.listening.length).toBeGreaterThanOrEqual(3);
      expect(exam.useOfLanguage.length).toBeGreaterThanOrEqual(5);
      expect(exam.writing.minWords).toBeGreaterThan(0);
      expect(exam.oralPromptsForTeacher.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('has native es-ES MP3 audio manifest covering lesson vocab and dialogues', () => {
    let expectedCount = 0;
    let coveredCount = 0;
    for (const lesson of ALL_LESSONS) {
      for (const line of lesson.dialogue.lines) {
        expectedCount += 1;
        const file = AUDIO_MANIFEST[normalizeAudioKey(line.es)];
        if (file && /^[0-9a-f]{10}\.mp3$/.test(file)) {
          coveredCount += 1;
        }
      }
      for (const v of lesson.vocab) {
        expectedCount += 1;
        const key = normalizeAudioKey(v.article ? `${v.article} ${v.es}` : v.es);
        const file = AUDIO_MANIFEST[key];
        if (file && /^[0-9a-f]{10}\.mp3$/.test(file)) {
          coveredCount += 1;
        }
      }
    }
    const coverage = coveredCount / expectedCount;
    expect(coverage).toBeGreaterThanOrEqual(0.95);
  });
});

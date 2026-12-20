export type CefrLevel = 'A0' | 'A1' | 'A2' | 'B1';

export type UiMode = 'bilingual' | 'es' | 'zh';

export interface VocabItem {
  id: string;
  es: string;
  article?: string;
  pos: string;
  ipa: string;
  zhPhoneticHint: string;
  zh: string;
  exampleEs: string;
  exampleZh: string;
  gender?: 'm' | 'f';
}

export interface GrammarTable {
  headers: string[];
  rows: string[][];
}

export interface GrammarExample {
  es: string;
  zh: string;
  highlight?: string;
}

export interface GrammarPoint {
  id: string;
  titleEs: string;
  titleZh: string;
  explanationZh: string;
  explanationEs: string;
  contrastiveNoteZh: string;
  table?: GrammarTable;
  examples: GrammarExample[];
}

export interface DialogueLine {
  speaker: string;
  es: string;
  zh: string;
}

export interface Dialogue {
  titleEs: string;
  titleZh: string;
  settingZh: string;
  lines: DialogueLine[];
  culturalNoteEs: string;
  culturalNoteZh: string;
}

export interface MultipleChoiceExercise {
  id: string;
  type: 'multiple-choice';
  promptEs: string;
  promptZh: string;
  audioText?: string;
  options: string[];
  correctIndex: number;
  explanationZh: string;
  explanationEs: string;
}

export interface ListeningChoiceExercise {
  id: string;
  type: 'listening-choice';
  audioText: string;
  promptZh: string;
  options: string[];
  correctIndex: number;
  explanationZh: string;
  explanationEs: string;
}

export interface FillBlankExercise {
  id: string;
  type: 'fill-blank';
  sentenceWithBlank: string;
  translationZh: string;
  acceptedAnswers: string[];
  wordBank?: string[];
  hintZh: string;
  explanationZh: string;
  explanationEs: string;
}

export interface WordOrderExercise {
  id: string;
  type: 'word-order';
  translationZh: string;
  words: string[];
  explanationZh: string;
  explanationEs: string;
}

export interface MatchingExercise {
  id: string;
  type: 'matching';
  promptZh: string;
  pairs: { left: string; right: string; speakLeft?: boolean }[];
  explanationZh: string;
}

export interface DictationExercise {
  id: string;
  type: 'dictation';
  audioText: string;
  translationZh: string;
  acceptedAnswers: string[];
  hintZh: string;
  explanationZh: string;
}

export interface DialogueCompleteExercise {
  id: string;
  type: 'dialogue-complete';
  speakerA: string;
  lineAEs: string;
  lineAZh: string;
  promptZh: string;
  options: string[];
  correctIndex: number;
  explanationZh: string;
  explanationEs: string;
}

export interface SpeakingExercise {
  id: string;
  type: 'speaking';
  targetEs: string;
  targetZh: string;
  phoneticTipZh: string;
  explanationZh: string;
}

export type Exercise =
  | MultipleChoiceExercise
  | ListeningChoiceExercise
  | FillBlankExercise
  | WordOrderExercise
  | MatchingExercise
  | DictationExercise
  | DialogueCompleteExercise
  | SpeakingExercise;

export interface Lesson {
  id: string;
  unitId: string;
  level: CefrLevel;
  order: number;
  titleEs: string;
  titleZh: string;
  summaryZh: string;
  estimatedMinutes: number;
  objectivesEs: string[];
  objectivesZh: string[];
  vocab: VocabItem[];
  grammar: GrammarPoint[];
  dialogue: Dialogue;
  exercises: Exercise[];
}

export interface Unit {
  id: string;
  courseId: string;
  order: number;
  titleEs: string;
  titleZh: string;
  descriptionZh: string;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  level: CefrLevel;
  titleEs: string;
  titleZh: string;
  subtitleZh: string;
  descriptionEs: string;
  descriptionZh: string;
  accentColor: string;
  badgeBg: string;
  hoursEstimate: number;
  units: Unit[];
}

export interface SrsCard {
  id: string;
  vocabId: string;
  level: CefrLevel;
  lessonId: string;
  es: string;
  article?: string;
  zh: string;
  ipa: string;
  zhPhoneticHint: string;
  exampleEs: string;
  exampleZh: string;
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  dueAt: number;
  lastReviewedAt?: number;
  starred?: boolean;
}

export interface LessonProgress {
  lessonId: string;
  completedAt: number;
  bestScore: number;
  attempts: number;
  roundsCompleted?: number[];
  masteryLevel?: 0 | 1 | 2 | 3;
}

export interface MistakeEntry {
  id: string;
  lessonId: string;
  exerciseId: string;
  level: CefrLevel;
  prompt: string;
  userAnswer: string;
  expectedAnswer: string;
  explanationZh: string;
  count: number;
  lastSeenAt: number;
}

export interface TutorRubricCriterion {
  id: string;
  labelEs: string;
  labelZh: string;
}

export interface TutorSession {
  unitId: string;
  level: CefrLevel;
  titleEs: string;
  titleZh: string;
  estimatedMinutes: number;
  studentBriefZh: string;
  studentBriefEs: string;
  usefulPhrases: { es: string; zh: string }[];
  warmUpQuestions: { qEs: string; expectedHintEs: string; focusZh: string }[];
  roleplay: {
    scenarioEs: string;
    scenarioZh: string;
    studentRoleEs: string;
    studentRoleZh: string;
    teacherRoleEs: string;
    teacherPrompts: string[];
  };
  watchOutForChineseLearners: string[];
  realLifeChallengeEs: string;
  realLifeChallengeZh: string;
  rubricCriteria: TutorRubricCriterion[];
}

export interface ExamReadingQuestion {
  id: string;
  titleEs: string;
  textEs: string;
  questionEs: string;
  questionZh: string;
  options: string[];
  correctIndex: number;
  explanationZh: string;
}

export interface ExamWritingTask {
  promptEs: string;
  promptZh: string;
  minWords: number;
  sampleAnswerEs: string;
  checklistZh: string[];
}

export interface LevelExam {
  level: CefrLevel;
  titleEs: string;
  titleZh: string;
  descriptionZh: string;
  passScore: number;
  durationMinutes: number;
  reading: ExamReadingQuestion[];
  listening: ListeningChoiceExercise[];
  useOfLanguage: (MultipleChoiceExercise | FillBlankExercise)[];
  writing: ExamWritingTask;
  oralPromptsForTeacher: string[];
}

export interface ExamSectionScores {
  reading: number;
  listening: number;
  useOfLanguage: number;
  writingWords: number;
}

export interface ExamAttemptRecord {
  level: CefrLevel;
  bestScore: number;
  lastScore: number;
  passed: boolean;
  attempts: number;
  lastAttemptAt: number;
  sectionScores: ExamSectionScores;
}

export interface TutorSessionRecord {
  unitId: string;
  checkedCriteria: Record<string, boolean>;
  teacherNote: string;
  validated: boolean;
  sessionsCount: number;
  lastPracticedAt: number;
}

export type DailySkillKey =
  | 'lesson'
  | 'listening'
  | 'speaking'
  | 'writing'
  | 'reading'
  | 'review'
  | 'practice';

export interface DailyActivityRecord {
  lesson: number;
  listening: number;
  speaking: number;
  writing: number;
  reading: number;
  review: number;
  practice: number;
  bonusClaimed?: boolean;
  skippedTasks?: DailySkillKey[];
}

export type SkillExamSkill = 'listening' | 'speaking' | 'writing' | 'reading';

export interface SkillExamRecord {
  examId: string;
  skill: SkillExamSkill;
  level: CefrLevel;
  bestScore: number;
  passed: boolean;
  attempts: number;
  lastAttemptAt: number;
}

export interface UserSettings {
  uiMode: UiMode;
  speechRate: 0.7 | 1.0;
  preferredVoiceURI: string;
  dailyGoalXp: number;
  dailyMinutes?: 15 | 30 | 45;
  audioEngine?: 'native' | 'browser';
  soundEffects?: boolean;
}

export interface ProgressState {
  version: 1;
  completedLessons: Record<string, LessonProgress>;
  xp: number;
  dailyXpByDate: Record<string, number>;
  dailyActivityByDate?: Record<string, DailyActivityRecord>;
  streak: {
    current: number;
    longest: number;
    lastActiveDate: string | null;
  };
  srsCards: Record<string, SrsCard>;
  mistakes: Record<string, MistakeEntry>;
  starredVocabIds: string[];
  examResults: Partial<Record<CefrLevel, ExamAttemptRecord>>;
  skillExamResults?: Record<string, SkillExamRecord>;
  tutorSessions: Record<string, TutorSessionRecord>;
  gameHighScores?: Record<string, number>;
  settings: UserSettings;
}

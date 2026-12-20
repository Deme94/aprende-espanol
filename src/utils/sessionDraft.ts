import { getTodayKey } from '../store/progressStore';
import type { DailySkillKey, SkillExamSkill } from '../types/curriculum';

export const DRAFT_STORAGE_KEY = 'holachino_drafts_v1';
const MAX_DRAFT_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export interface ExerciseDraft {
  key: string;
  route: string;
  labelZh: string;
  queueIds: string[];
  currentIndex: number;
  firstAttemptResults: Record<string, boolean>;
  retryCounts: Record<string, number>;
  clearedRetries: number;
  combo: number;
  maxCombo: number;
  updatedAt: number;
}

export interface ExamDraft {
  examId: string;
  skill: SkillExamSkill;
  route: string;
  labelZh: string;
  answers?: Record<string, number>;
  speakingResults?: Record<string, boolean>;
  writingText?: string;
  writingChecked?: Record<number, boolean>;
  updatedAt: number;
}

export interface DailyResumePointer {
  date: string;
  route: string;
  taskId: DailySkillKey;
  labelZh: string;
  updatedAt: number;
}

export interface DraftStore {
  exercises: Record<string, ExerciseDraft>;
  exams: Record<string, ExamDraft>;
  dailyResume: DailyResumePointer | null;
}

export interface ResumeTarget {
  route: string;
  labelZh: string;
  detailZh: string;
  updatedAt: number;
  kind: 'exercise' | 'exam' | 'daily';
}

function createEmptyDraftStore(): DraftStore {
  return {
    exercises: {},
    exams: {},
    dailyResume: null,
  };
}

function resolveStorage(storage?: Storage): Storage | null {
  if (storage) return storage;
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function pruneDraftStore(store: DraftStore, now = Date.now()): DraftStore {
  const exercises: Record<string, ExerciseDraft> = {};
  for (const [k, v] of Object.entries(store.exercises)) {
    if (v && typeof v.updatedAt === 'number' && now - v.updatedAt <= MAX_DRAFT_AGE_MS) {
      exercises[k] = v;
    }
  }
  const exams: Record<string, ExamDraft> = {};
  for (const [k, v] of Object.entries(store.exams)) {
    if (v && typeof v.updatedAt === 'number' && now - v.updatedAt <= MAX_DRAFT_AGE_MS) {
      exams[k] = v;
    }
  }
  const dailyResume =
    store.dailyResume &&
    typeof store.dailyResume.updatedAt === 'number' &&
    now - store.dailyResume.updatedAt <= MAX_DRAFT_AGE_MS
      ? store.dailyResume
      : null;

  return { exercises, exams, dailyResume };
}

export function loadDraftStore(storage?: Storage): DraftStore {
  const st = resolveStorage(storage);
  if (!st) return createEmptyDraftStore();
  try {
    const raw = st.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return createEmptyDraftStore();
    const parsed = JSON.parse(raw) as Partial<DraftStore>;
    if (!parsed || typeof parsed !== 'object') return createEmptyDraftStore();
    return pruneDraftStore({
      exercises:
        parsed.exercises && typeof parsed.exercises === 'object' ? parsed.exercises : {},
      exams: parsed.exams && typeof parsed.exams === 'object' ? parsed.exams : {},
      dailyResume:
        parsed.dailyResume &&
        typeof parsed.dailyResume === 'object' &&
        typeof parsed.dailyResume.route === 'string' &&
        typeof parsed.dailyResume.date === 'string'
          ? parsed.dailyResume
          : null,
    });
  } catch {
    return createEmptyDraftStore();
  }
}

export function saveDraftStore(store: DraftStore, storage?: Storage, now = Date.now()): void {
  const st = resolveStorage(storage);
  if (!st) return;
  try {
    const pruned = pruneDraftStore(store, now);
    st.setItem(DRAFT_STORAGE_KEY, JSON.stringify(pruned));
  } catch {
    // ignore storage quota errors
  }
}

export function saveExerciseDraft(draft: ExerciseDraft, storage?: Storage): void {
  const store = loadDraftStore(storage);
  store.exercises[draft.key] = draft;
  saveDraftStore(store, storage, draft.updatedAt);
}

export function getExerciseDraft(key: string, storage?: Storage): ExerciseDraft | null {
  const store = loadDraftStore(storage);
  return store.exercises[key] ?? null;
}

export function clearExerciseDraft(key: string, storage?: Storage): void {
  const store = loadDraftStore(storage);
  if (!(key in store.exercises)) return;
  delete store.exercises[key];
  saveDraftStore(store, storage);
}

export function saveExamDraft(draft: ExamDraft, storage?: Storage): void {
  const store = loadDraftStore(storage);
  store.exams[draft.examId] = draft;
  saveDraftStore(store, storage, draft.updatedAt);
}

export function getExamDraft(examId: string, storage?: Storage): ExamDraft | null {
  const store = loadDraftStore(storage);
  return store.exams[examId] ?? null;
}

export function clearExamDraft(examId: string, storage?: Storage): void {
  const store = loadDraftStore(storage);
  if (!(examId in store.exams)) return;
  delete store.exams[examId];
  saveDraftStore(store, storage);
}

export function saveDailyResume(pointer: DailyResumePointer, storage?: Storage): void {
  const store = loadDraftStore(storage);
  store.dailyResume = pointer;
  saveDraftStore(store, storage, pointer.updatedAt);
}

export function getDailyResume(
  today = getTodayKey(),
  storage?: Storage
): DailyResumePointer | null {
  const store = loadDraftStore(storage);
  if (!store.dailyResume || store.dailyResume.date !== today) return null;
  return store.dailyResume;
}

export function clearDailyResume(storage?: Storage): void {
  const store = loadDraftStore(storage);
  if (!store.dailyResume) return;
  store.dailyResume = null;
  saveDraftStore(store, storage);
}

function examDraftHasContent(draft: ExamDraft): boolean {
  if (draft.answers && Object.keys(draft.answers).length > 0) return true;
  if (draft.speakingResults && Object.keys(draft.speakingResults).length > 0) return true;
  if (draft.writingText && draft.writingText.trim().length > 0) return true;
  if (draft.writingChecked && Object.values(draft.writingChecked).some(Boolean)) return true;
  return false;
}

function formatExamDetail(draft: ExamDraft): string {
  if (draft.skill === 'writing') {
    const words = (draft.writingText ?? '').trim().split(/\s+/).filter(Boolean).length;
    return words > 0 ? `已写 ${words} 词，未提交` : '已开始作答，未提交';
  }
  if (draft.skill === 'speaking') {
    const count = Object.keys(draft.speakingResults ?? {}).length;
    return `已完成 ${count} 句口语，未提交`;
  }
  const count = Object.keys(draft.answers ?? {}).length;
  return `已作答 ${count} 题，未提交`;
}

export function getLatestResumeTarget(
  today = getTodayKey(),
  storage?: Storage
): ResumeTarget | null {
  const store = loadDraftStore(storage);
  const candidates: ResumeTarget[] = [];

  for (const ex of Object.values(store.exercises)) {
    if (ex.currentIndex > 0 && ex.queueIds.length > ex.currentIndex) {
      candidates.push({
        route: ex.route,
        labelZh: ex.labelZh,
        detailZh: `停在第 ${ex.currentIndex + 1}/${ex.queueIds.length} 题`,
        updatedAt: ex.updatedAt,
        kind: 'exercise',
      });
    }
  }

  for (const dm of Object.values(store.exams)) {
    if (examDraftHasContent(dm)) {
      candidates.push({
        route: dm.route,
        labelZh: dm.labelZh,
        detailZh: formatExamDetail(dm),
        updatedAt: dm.updatedAt,
        kind: 'exam',
      });
    }
  }

  if (candidates.length > 0) {
    // Prefer drafts updated today, then most recently updated
    const isSameDay = (ts: number) => getTodayKey(new Date(ts)) === today;
    candidates.sort((a, b) => {
      const aToday = isSameDay(a.updatedAt) ? 1 : 0;
      const bToday = isSameDay(b.updatedAt) ? 1 : 0;
      if (aToday !== bToday) return bToday - aToday;
      return b.updatedAt - a.updatedAt;
    });
    return candidates[0];
  }

  if (store.dailyResume && store.dailyResume.date === today) {
    return {
      route: store.dailyResume.route,
      labelZh: store.dailyResume.labelZh,
      detailZh: '今日学习路线断点',
      updatedAt: store.dailyResume.updatedAt,
      kind: 'daily',
    };
  }

  return null;
}

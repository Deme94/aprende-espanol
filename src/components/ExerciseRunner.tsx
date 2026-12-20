import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Lightbulb,
  Trophy,
  Headphones,
  Volume2,
  Flame,
  Star,
} from 'lucide-react';
import type { CefrLevel, Exercise } from '../types/curriculum';
import { checkWrittenAnswer, deterministicShuffle } from '../utils/textMatch';
import { SpeakButton } from './SpeakButton';
import { AccentBar } from './AccentBar';
import { SpeakingWidget } from './SpeakingWidget';
import { speakSpanish } from '../utils/speech';
import { playComboChime, playCorrectChime, playFanfare, playWrongThud } from '../utils/sfx';
import { useProgress } from '../context/ProgressContext';
import {
  clearExerciseDraft,
  getExerciseDraft,
  saveExerciseDraft,
} from '../utils/sessionDraft';

interface ExerciseRunnerProps {
  lessonId: string;
  level: CefrLevel;
  exercises: Exercise[];
  roundLabel?: string;
  requireMasteryScore?: number;
  draftRoute?: string;
  draftLabelZh?: string;
  dailyNextAction?: { label: string; onClick: () => void };
  onComplete: (firstTryScore: number, correctCount: number, totalCount: number) => void;
  onNextRound?: () => void;
  nextRoundLabel?: string;
  onNextLesson?: () => void;
}

interface FeedbackState {
  isCorrect: boolean;
  accentWarning?: boolean;
  explanationZh: string;
  explanationEs?: string;
  expected?: string;
  queuedRetry?: boolean;
}

const MAX_RETRIES_PER_ITEM = 2;

export function ExerciseRunner({
  lessonId,
  level,
  exercises,
  roundLabel,
  requireMasteryScore = 80,
  draftRoute,
  draftLabelZh,
  dailyNextAction,
  onComplete,
  onNextRound,
  nextRoundLabel,
  onNextLesson,
}: ExerciseRunnerProps) {
  const { addMistake, state } = useProgress();
  const sfxEnabled = state.settings.soundEffects !== false;

  const [queue, setQueue] = useState<Exercise[]>(exercises);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [firstAttemptResults, setFirstAttemptResults] = useState<Record<string, boolean>>({});
  const [retryCounts, setRetryCounts] = useState<Record<string, number>>({});
  const [clearedRetries, setClearedRetries] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [finished, setFinished] = useState(false);
  const [restoredNotice, setRestoredNotice] = useState(false);
  const hydratedKeyRef = useRef<string | null>(null);

  // Per-exercise interactive states
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [selectedWords, setSelectedWords] = useState<number[]>([]);
  const [matchLeft, setMatchLeft] = useState<number | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<number[]>([]);
  const [wrongPair, setWrongPair] = useState<[number, number] | null>(null);

  const exercise = queue[currentIndex];
  const isRetryItem = exercise ? (retryCounts[exercise.id] ?? 0) > 0 : false;
  const originalTotal = exercises.length;

  const resetKey = `${lessonId}::${roundLabel ?? ''}::${exercises[0]?.id ?? ''}`;

  useEffect(() => {
    const draft = getExerciseDraft(resetKey);
    const byId = new Map(exercises.map((ex) => [ex.id, ex]));
    const canRestore =
      Boolean(draftRoute) &&
      draft !== null &&
      draft.currentIndex > 0 &&
      draft.currentIndex < draft.queueIds.length &&
      draft.queueIds.every((id) => byId.has(id));

    if (canRestore && draft) {
      const restoredQueue = draft.queueIds
        .map((id) => byId.get(id))
        .filter((x): x is Exercise => Boolean(x));
      setQueue(restoredQueue);
      setCurrentIndex(draft.currentIndex);
      setFirstAttemptResults(draft.firstAttemptResults ?? {});
      setRetryCounts(draft.retryCounts ?? {});
      setClearedRetries(draft.clearedRetries ?? 0);
      setCombo(draft.combo ?? 0);
      setMaxCombo(draft.maxCombo ?? 0);
      setRestoredNotice(true);
    } else {
      setQueue(exercises);
      setCurrentIndex(0);
      setFirstAttemptResults({});
      setRetryCounts({});
      setClearedRetries(0);
      setCombo(0);
      setMaxCombo(0);
      setRestoredNotice(false);
    }

    setFinished(false);
    setFeedback(null);
    setShowHint(false);
    setSelectedOption(null);
    setTypedAnswer('');
    setSelectedWords([]);
    setMatchLeft(null);
    setMatchedPairs([]);
    setWrongPair(null);
    hydratedKeyRef.current = resetKey;
  }, [resetKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!draftRoute || hydratedKeyRef.current !== resetKey) return;
    if (finished || currentIndex <= 0) return;
    saveExerciseDraft({
      key: resetKey,
      route: draftRoute,
      labelZh: draftLabelZh ?? roundLabel ?? '课程闯关练习',
      queueIds: queue.map((q) => q.id),
      currentIndex,
      firstAttemptResults,
      retryCounts,
      clearedRetries,
      combo,
      maxCombo,
      updatedAt: Date.now(),
    });
  }, [
    resetKey,
    draftRoute,
    draftLabelZh,
    roundLabel,
    queue,
    currentIndex,
    firstAttemptResults,
    retryCounts,
    clearedRetries,
    combo,
    maxCombo,
    finished,
  ]);

  useEffect(() => {
    setFeedback(null);
    setShowHint(false);
    setSelectedOption(null);
    setTypedAnswer('');
    setSelectedWords([]);
    setMatchLeft(null);
    setMatchedPairs([]);
    setWrongPair(null);
  }, [currentIndex]);

  const shuffledWordIndices = useMemo(() => {
    if (!exercise || exercise.type !== 'word-order') return [];
    return deterministicShuffle(
      exercise.words.map((_, i) => i),
      `${exercise.id}-${currentIndex}`
    );
  }, [exercise, currentIndex]);

  const shuffledRightIndices = useMemo(() => {
    if (!exercise || exercise.type !== 'matching') return [];
    return deterministicShuffle(
      exercise.pairs.map((_, i) => i),
      `${exercise.id}-right-${currentIndex}`
    );
  }, [exercise, currentIndex]);

  if (!exercise && !finished) return null;

  const commitResult = (
    isCorrect: boolean,
    explanationZh: string,
    explanationEs?: string,
    expected?: string,
    userAnswer = '',
    accentWarning = false
  ) => {
    if (!exercise) return;
    const isFirstTry = !(exercise.id in firstAttemptResults);

    if (isFirstTry) {
      setFirstAttemptResults((prev) => ({ ...prev, [exercise.id]: isCorrect }));
    }

    let queuedRetry = false;
    if (isCorrect) {
      if (isRetryItem) setClearedRetries((c) => c + 1);
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      if (nextCombo >= 3) {
        playComboChime(nextCombo, sfxEnabled);
      } else {
        playCorrectChime(sfxEnabled);
      }
    } else {
      setCombo(0);
      playWrongThud(sfxEnabled);
      const prevRetries = retryCounts[exercise.id] ?? 0;
      if (exercise.type !== 'speaking' && prevRetries < MAX_RETRIES_PER_ITEM) {
        setRetryCounts((prev) => ({ ...prev, [exercise.id]: prevRetries + 1 }));
        setQueue((prev) => [...prev, exercise]);
        queuedRetry = true;
      }

      if (exercise.type !== 'speaking') {
        const prompt =
          exercise.type === 'multiple-choice'
            ? exercise.promptZh
            : exercise.type === 'listening-choice'
              ? exercise.audioText
              : exercise.type === 'fill-blank'
                ? exercise.sentenceWithBlank
                : exercise.type === 'word-order'
                  ? exercise.translationZh
                  : exercise.type === 'dictation'
                    ? exercise.audioText
                    : exercise.type === 'dialogue-complete'
                      ? exercise.lineAEs
                      : exercise.promptZh;
        addMistake({
          lessonId,
          exerciseId: exercise.id,
          level,
          prompt,
          userAnswer: userAnswer || '（未作答）',
          expectedAnswer: expected || '',
          explanationZh,
        });
      }
    }

    setFeedback({ isCorrect, accentWarning, explanationZh, explanationEs, expected, queuedRetry });
  };

  const handleCheck = () => {
    if (!exercise || feedback) return;

    if (
      exercise.type === 'multiple-choice' ||
      exercise.type === 'listening-choice' ||
      exercise.type === 'dialogue-complete'
    ) {
      if (selectedOption === null) return;
      const isCorrect = selectedOption === exercise.correctIndex;
      commitResult(
        isCorrect,
        exercise.explanationZh,
        exercise.explanationEs,
        exercise.options[exercise.correctIndex],
        exercise.options[selectedOption]
      );
      return;
    }

    if (exercise.type === 'fill-blank' || exercise.type === 'dictation') {
      if (!typedAnswer.trim()) return;
      const check = checkWrittenAnswer(typedAnswer, exercise.acceptedAnswers);
      commitResult(
        check.isCorrect,
        exercise.explanationZh,
        exercise.type === 'fill-blank' ? exercise.explanationEs : undefined,
        check.expected,
        typedAnswer.trim(),
        check.accentWarning
      );
      return;
    }

    if (exercise.type === 'word-order') {
      if (selectedWords.length !== exercise.words.length) return;
      const built = selectedWords.map((i) => exercise.words[i]).join(' ');
      const expected = exercise.words.join(' ');
      const check = checkWrittenAnswer(built, [expected]);
      commitResult(
        check.isCorrect,
        exercise.explanationZh,
        exercise.explanationEs,
        expected,
        built,
        check.accentWarning
      );
    }
  };

  const handleMatchRight = (rightIdx: number) => {
    if (!exercise || exercise.type !== 'matching' || matchLeft === null || matchedPairs.includes(rightIdx)) {
      return;
    }
    if (matchLeft === rightIdx) {
      playCorrectChime(sfxEnabled);
      const next = [...matchedPairs, rightIdx];
      setMatchedPairs(next);
      setMatchLeft(null);
      if (next.length === exercise.pairs.length) {
        commitResult(true, exercise.explanationZh);
      }
    } else {
      playWrongThud(sfxEnabled);
      setCombo(0);
      setWrongPair([matchLeft, rightIdx]);
      setTimeout(() => setWrongPair(null), 450);
      setMatchLeft(null);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < queue.length) {
      setCurrentIndex((i) => i + 1);
    } else {
      const correctCount = Object.values(firstAttemptResults).filter(Boolean).length;
      const score = originalTotal > 0 ? Math.round((correctCount / originalTotal) * 100) : 100;
      clearExerciseDraft(resetKey);
      setRestoredNotice(false);
      setFinished(true);
      playFanfare(sfxEnabled);
      onComplete(score, correctCount, originalTotal);
    }
  };

  const handleRestart = () => {
    clearExerciseDraft(resetKey);
    setRestoredNotice(false);
    setQueue(exercises);
    setCurrentIndex(0);
    setFirstAttemptResults({});
    setRetryCounts({});
    setClearedRetries(0);
    setCombo(0);
    setMaxCombo(0);
    setFinished(false);
  };

  if (finished) {
    const correctCount = Object.values(firstAttemptResults).filter(Boolean).length;
    const score = originalTotal > 0 ? Math.round((correctCount / originalTotal) * 100) : 100;
    const mastered = score >= requireMasteryScore;
    return (
      <div className="rounded-3xl border border-[#E8E1D5] bg-white p-8 text-center shadow-sm animate-fade-in">
        <div
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
            mastered ? 'bg-[#FDF5E6] text-[#C9821E]' : 'bg-[#FCECE9] text-[#D94E3B]'
          }`}
        >
          <Trophy size={34} />
        </div>
        <h3 className="mt-4 text-2xl font-extrabold text-[#1E242B]">
          {mastered
            ? '¡Ronda dominada! 完美通关！'
            : '错题已全部订正，再练一次冲皇冠！'}
        </h3>
        <p className="mt-2 text-sm text-[#5B6470]">
          {roundLabel ? `${roundLabel} · ` : ''}首次作答正确率：
          <span className={`font-extrabold ${mastered ? 'text-[#2E7D5B]' : 'text-[#D94E3B]'}`}>
            {score}%
          </span>
          （一次答对 {correctCount}/{originalTotal} 题）
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs font-bold">
          {mastered ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F4EE] px-4 py-1.5 text-[#2E7D5B]">
              <Star size={14} className="fill-[#E09F3E] text-[#E09F3E]" /> 已点亮本轮掌握皇冠
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF5E6] px-4 py-1.5 text-[#9C6615]">
              需一次答对 ≥{requireMasteryScore}% 才可点亮皇冠
            </span>
          )}
          {clearedRetries > 0 && (
            <span className="rounded-full bg-[#FCECE9] px-3 py-1.5 text-[#B83B2A]">
              🔄 攻克错题 {clearedRetries} 次
            </span>
          )}
          {maxCombo >= 3 && (
            <span className="rounded-full bg-[#FDF5E6] px-3 py-1.5 text-[#9C6615]">
              🔥 最高连对 {maxCombo} 题
            </span>
          )}
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {dailyNextAction && (
            <button
              type="button"
              onClick={dailyNextAction.onClick}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#2E7D5B] px-6 text-sm font-extrabold text-white shadow-sm hover:bg-[#1E5C42] cursor-pointer active:scale-95"
            >
              <span>{dailyNextAction.label}</span>
              <ArrowRight size={16} />
            </button>
          )}
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-[#E8E1D5] bg-white px-5 text-sm font-semibold text-[#1E242B] hover:bg-[#F3EEE5] cursor-pointer"
          >
            <RotateCcw size={16} />
            <span>{mastered ? '再巩固一遍' : '重刷冲刺 ≥80%'}</span>
          </button>
          {onNextRound && (
            <button
              type="button"
              onClick={onNextRound}
              className={`inline-flex h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold shadow-sm cursor-pointer ${
                dailyNextAction
                  ? 'border border-[#D94E3B] bg-white text-[#B83B2A] hover:bg-[#FCECE9]'
                  : 'bg-[#D94E3B] text-white hover:bg-[#B83B2A]'
              }`}
            >
              <span>{nextRoundLabel ?? '进入下一轮'}</span>
              <ArrowRight size={16} />
            </button>
          )}
          {!onNextRound && onNextLesson && !dailyNextAction && (
            <button
              type="button"
              onClick={onNextLesson}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#D94E3B] px-6 text-sm font-semibold text-white shadow-sm hover:bg-[#B83B2A] cursor-pointer"
            >
              <span>下一课 / Siguiente</span>
              <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    );
  }

  const typeLabel: Record<Exercise['type'], string> = {
    'multiple-choice': '选择理解 · Opción múltiple',
    'listening-choice': '听力辨析 · Escucha',
    'fill-blank': '语法填空 · Completa',
    'word-order': '连词成句 · Ordena',
    matching: '配对练习 · Empareja',
    dictation: '听写训练 · Dictado',
    'dialogue-complete': '情景对话 · Diálogo',
    speaking: '口语跟读 · Pronunciación',
  };

  const canCheck =
    exercise.type === 'multiple-choice' ||
    exercise.type === 'listening-choice' ||
    exercise.type === 'dialogue-complete'
      ? selectedOption !== null
      : exercise.type === 'fill-blank' || exercise.type === 'dictation'
        ? typedAnswer.trim().length > 0
        : exercise.type === 'word-order'
          ? selectedWords.length === exercise.words.length
          : false;

  const isManyOptions =
    (exercise.type === 'multiple-choice' || exercise.type === 'listening-choice') &&
    exercise.options.length > 4;

  const progressPct = Math.round(((currentIndex + (feedback ? 1 : 0)) / queue.length) * 100);

  return (
    <div className="space-y-4 animate-fade-in">
      {restoredNotice && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#F2E0BC] bg-[#FDF5E6] px-4 py-2 text-xs font-bold text-[#7D5310]">
          <span>💾 已自动恢复上次断点进度（第 {currentIndex + 1}/{queue.length} 题）</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRestart}
              className="underline hover:text-[#B83B2A] cursor-pointer"
            >
              重头开始
            </button>
            <button
              type="button"
              onClick={() => setRestoredNotice(false)}
              className="rounded-full bg-white px-2.5 py-0.5 text-[11px] border border-[#F2E0BC] cursor-pointer"
            >
              知道了
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {roundLabel && (
            <span className="rounded-full bg-[#1E242B] px-3 py-1 text-[11px] font-bold text-white">
              {roundLabel}
            </span>
          )}
          <span className="rounded-full bg-[#F3EEE5] px-3 py-1 text-xs font-bold text-[#5B6470]">
            {typeLabel[exercise.type]}
          </span>
          {isRetryItem && (
            <span className="rounded-full bg-[#FCECE9] px-3 py-1 text-xs font-extrabold text-[#B83B2A] animate-fade-in">
              🔄 错题重练 · Repaso de error
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {combo >= 2 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF5E6] px-2.5 py-1 text-xs font-extrabold text-[#9C6615] border border-[#F2E0BC] animate-fade-in">
              <Flame size={13} className="text-[#E09F3E]" />
              <span>{combo} 连对</span>
            </span>
          )}
          <span className="text-xs font-bold text-[#5B6470]">
            {currentIndex + 1} / {queue.length}
          </span>
        </div>
      </div>

      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EAE2D6]">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isRetryItem ? 'bg-[#E09F3E]' : 'bg-[#D94E3B]'
          }`}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="rounded-3xl border border-[#E8E1D5] bg-white p-5 sm:p-6 shadow-xs">
        {exercise.type === 'multiple-choice' && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-[#1E242B]">{exercise.promptEs}</h3>
                <p className="mt-1 text-sm text-[#5B6470]">{exercise.promptZh}</p>
              </div>
              {exercise.audioText && <SpeakButton text={exercise.audioText} showSlow />}
            </div>
            <div
              className={`grid gap-2.5 ${
                isManyOptions ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-1'
              }`}
            >
              {exercise.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const showCorrect = feedback && idx === exercise.correctIndex;
                const showWrong = feedback && isSelected && !feedback.isCorrect;
                return (
                  <button
                    key={`${opt}-${idx}`}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => setSelectedOption(idx)}
                    className={`flex items-center justify-between gap-2 rounded-2xl border px-4 py-3.5 text-left text-sm font-semibold transition cursor-pointer ${
                      showCorrect
                        ? 'border-[#2E7D5B] bg-[#E7F4EE] text-[#1E4D38]'
                        : showWrong
                          ? 'border-[#D94E3B] bg-[#FCECE9] text-[#9E2E1F]'
                          : isSelected
                            ? 'border-[#D94E3B] bg-[#FCECE9]/60 text-[#1E242B] ring-1 ring-[#D94E3B]'
                            : 'border-[#E8E1D5] bg-[#FAF8F4] text-[#1E242B] hover:border-[#D94E3B]/50'
                    }`}
                  >
                    <span>{opt}</span>
                    {showCorrect && <CheckCircle2 size={18} className="text-[#2E7D5B] shrink-0" />}
                    {showWrong && <XCircle size={18} className="text-[#D94E3B] shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {exercise.type === 'listening-choice' && (
          <div className="space-y-4">
            <div className="flex flex-col items-center gap-3 rounded-2xl bg-[#FAF8F4] p-5 border border-[#E8E1D5]">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-[#1E242B]">
                <Headphones size={18} className="text-[#D94E3B]" />
                <span>{exercise.promptZh}</span>
              </div>
              <SpeakButton
                text={exercise.audioText}
                size="lg"
                showSlow
                variant="solid"
                label="播放音频"
              />
            </div>
            <div
              className={`grid gap-2.5 ${
                isManyOptions ? 'grid-cols-2 sm:grid-cols-3' : 'sm:grid-cols-2'
              }`}
            >
              {exercise.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const showCorrect = feedback && idx === exercise.correctIndex;
                const showWrong = feedback && isSelected && !feedback.isCorrect;
                return (
                  <button
                    key={`${opt}-${idx}`}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => setSelectedOption(idx)}
                    className={`rounded-2xl border px-4 py-3.5 text-left text-sm font-semibold transition cursor-pointer ${
                      showCorrect
                        ? 'border-[#2E7D5B] bg-[#E7F4EE] text-[#1E4D38]'
                        : showWrong
                          ? 'border-[#D94E3B] bg-[#FCECE9] text-[#9E2E1F]'
                          : isSelected
                            ? 'border-[#D94E3B] bg-[#FCECE9]/60 text-[#1E242B]'
                            : 'border-[#E8E1D5] bg-[#FAF8F4] text-[#1E242B] hover:border-[#D94E3B]/50'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {feedback && (
              <p className="text-xs text-[#5B6470]">
                原文：<span className="font-bold text-[#1E242B]">{exercise.audioText}</span>
              </p>
            )}
          </div>
        )}

        {exercise.type === 'dialogue-complete' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#E8E1D5] bg-[#FAF8F4] p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#D94E3B]">
                    {exercise.speakerA}
                  </span>
                  <p className="mt-1 text-base font-bold text-[#1E242B]">“{exercise.lineAEs}”</p>
                  <p className="mt-0.5 text-xs text-[#5B6470]">{exercise.lineAZh}</p>
                </div>
                <SpeakButton text={exercise.lineAEs} showSlow />
              </div>
            </div>
            <p className="text-sm font-semibold text-[#1E242B]">{exercise.promptZh}</p>
            <div className="grid gap-2.5">
              {exercise.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const showCorrect = feedback && idx === exercise.correctIndex;
                const showWrong = feedback && isSelected && !feedback.isCorrect;
                return (
                  <button
                    key={`${opt}-${idx}`}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => setSelectedOption(idx)}
                    className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition cursor-pointer ${
                      showCorrect
                        ? 'border-[#2E7D5B] bg-[#E7F4EE] text-[#1E4D38]'
                        : showWrong
                          ? 'border-[#D94E3B] bg-[#FCECE9] text-[#9E2E1F]'
                          : isSelected
                            ? 'border-[#D94E3B] bg-[#FCECE9]/60 text-[#1E242B]'
                            : 'border-[#E8E1D5] bg-[#FAF8F4] text-[#1E242B] hover:border-[#D94E3B]/50'
                    }`}
                  >
                    <span>{opt}</span>
                    {showCorrect && <CheckCircle2 size={17} className="text-[#2E7D5B]" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {exercise.type === 'fill-blank' && (
          <div className="space-y-4">
            <div>
              <p className="text-xl font-bold text-[#1E242B] leading-relaxed">
                {exercise.sentenceWithBlank.split('___').map((part, i, arr) => (
                  <span key={i}>
                    {part}
                    {i < arr.length - 1 && (
                      <span className="mx-1 inline-block min-w-20 border-b-2 border-[#D94E3B] px-2 text-center text-[#B83B2A]">
                        {typedAnswer || '_____'}
                      </span>
                    )}
                  </span>
                ))}
              </p>
              <p className="mt-1.5 text-sm text-[#5B6470]">{exercise.translationZh}</p>
            </div>

            {exercise.wordBank && (
              <div className="flex flex-wrap gap-2">
                {exercise.wordBank.map((word) => (
                  <button
                    key={word}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => setTypedAnswer(word)}
                    className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition cursor-pointer ${
                      typedAnswer === word
                        ? 'border-[#D94E3B] bg-[#D94E3B] text-white'
                        : 'border-[#E8E1D5] bg-[#FAF8F4] text-[#1E242B] hover:border-[#D94E3B]'
                    }`}
                  >
                    {word}
                  </button>
                ))}
              </div>
            )}

            <input
              type="text"
              value={typedAnswer}
              disabled={Boolean(feedback)}
              onChange={(e) => setTypedAnswer(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && canCheck && !feedback && handleCheck()}
              placeholder={exercise.wordBank ? '点击上方词块或手动输入…' : '独立拼写西班牙语答案…'}
              className="w-full rounded-xl border border-[#E8E1D5] bg-[#FAF8F4] px-4 py-3 text-base font-medium text-[#1E242B] outline-none focus:border-[#D94E3B] focus:bg-white"
            />
            <AccentBar onInsert={(ch) => !feedback && setTypedAnswer((t) => t + ch)} />
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#C9821E] hover:underline cursor-pointer"
            >
              <Lightbulb size={14} />
              <span>{showHint ? exercise.hintZh : '查看提示'}</span>
            </button>
          </div>
        )}

        {exercise.type === 'dictation' && (
          <div className="space-y-4">
            <div className="flex flex-col items-center gap-3 rounded-2xl bg-[#FAF8F4] p-5 border border-[#E8E1D5]">
              <p className="text-sm font-bold text-[#1E242B]">听写你听到的西语内容</p>
              <p className="text-xs text-[#5B6470]">提示词义：{exercise.translationZh}</p>
              <SpeakButton
                text={exercise.audioText}
                size="lg"
                showSlow
                variant="solid"
                label="播放听写"
              />
            </div>
            <input
              type="text"
              value={typedAnswer}
              disabled={Boolean(feedback)}
              onChange={(e) => setTypedAnswer(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && canCheck && !feedback && handleCheck()}
              placeholder="听到的西班牙语…"
              className="w-full rounded-xl border border-[#E8E1D5] bg-[#FAF8F4] px-4 py-3 text-base font-medium text-[#1E242B] outline-none focus:border-[#D94E3B] focus:bg-white"
            />
            <AccentBar onInsert={(ch) => !feedback && setTypedAnswer((t) => t + ch)} />
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#C9821E] hover:underline cursor-pointer"
            >
              <Lightbulb size={14} />
              <span>{showHint ? exercise.hintZh : '查看拼写提示'}</span>
            </button>
          </div>
        )}

        {exercise.type === 'word-order' && (
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-[#5B6470]">把下列词块按正确语序排成句子：</p>
              <p className="mt-1 text-lg font-bold text-[#1E242B]">{exercise.translationZh}</p>
            </div>

            <div className="flex min-h-16 flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-[#E8E1D5] bg-[#FAF8F4] p-3">
              {selectedWords.length === 0 ? (
                <span className="text-xs text-[#8A929E]">点击下方单词组成句子…</span>
              ) : (
                selectedWords.map((wordIdx) => (
                  <button
                    key={wordIdx}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() =>
                      setSelectedWords((prev) => prev.filter((i) => i !== wordIdx))
                    }
                    className="rounded-xl border border-[#D94E3B] bg-[#FCECE9] px-3.5 py-2 text-sm font-bold text-[#B83B2A] shadow-2xs transition active:scale-95 cursor-pointer"
                  >
                    {exercise.words[wordIdx]}
                  </button>
                ))
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {shuffledWordIndices.map((wordIdx) => {
                const used = selectedWords.includes(wordIdx);
                return (
                  <button
                    key={wordIdx}
                    type="button"
                    disabled={used || Boolean(feedback)}
                    onClick={() => setSelectedWords((prev) => [...prev, wordIdx])}
                    className={`rounded-xl border px-3.5 py-2 text-sm font-semibold transition cursor-pointer ${
                      used
                        ? 'border-[#EAE2D6] bg-[#F3EEE5] text-transparent'
                        : 'border-[#E8E1D5] bg-white text-[#1E242B] shadow-2xs hover:border-[#D94E3B] hover:bg-[#FCECE9]/50'
                    }`}
                  >
                    {exercise.words[wordIdx]}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {exercise.type === 'matching' && (
          <div className="space-y-4">
            <p className="text-sm font-bold text-[#1E242B]">{exercise.promptZh}</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2.5">
                {exercise.pairs.map((pair, idx) => {
                  const done = matchedPairs.includes(idx);
                  const active = matchLeft === idx;
                  const err = wrongPair?.[0] === idx;
                  return (
                    <button
                      key={`l-${idx}`}
                      type="button"
                      disabled={done}
                      onClick={() => {
                        setMatchLeft(idx);
                        if (pair.speakLeft) {
                          const clean = pair.left.replace(/（.*?）/g, '');
                          speakSpanish(clean, {
                            rate: state.settings.speechRate,
                            engine: state.settings.audioEngine ?? 'native',
                            voiceURI: state.settings.preferredVoiceURI || undefined,
                          });
                        }
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded-2xl border px-3.5 py-3 text-left text-sm font-semibold transition cursor-pointer ${
                        done
                          ? 'border-[#B8DCCB] bg-[#E7F4EE] text-[#2E7D5B] opacity-70'
                          : err
                            ? 'border-[#D94E3B] bg-[#FCECE9] text-[#B83B2A]'
                            : active
                              ? 'border-[#D94E3B] bg-[#FCECE9] text-[#B83B2A] ring-2 ring-[#D94E3B]/30'
                              : 'border-[#E8E1D5] bg-[#FAF8F4] text-[#1E242B] hover:border-[#D94E3B]/50'
                      }`}
                    >
                      <span className="truncate">{pair.left}</span>
                      {pair.speakLeft && !done && <Volume2 size={14} className="shrink-0 opacity-60" />}
                    </button>
                  );
                })}
              </div>
              <div className="space-y-2.5">
                {shuffledRightIndices.map((origIdx) => {
                  const pair = exercise.pairs[origIdx];
                  const done = matchedPairs.includes(origIdx);
                  const err = wrongPair?.[1] === origIdx;
                  return (
                    <button
                      key={`r-${origIdx}`}
                      type="button"
                      disabled={done}
                      onClick={() => handleMatchRight(origIdx)}
                      className={`flex w-full items-center rounded-2xl border px-3.5 py-3 text-left text-sm font-semibold transition cursor-pointer ${
                        done
                          ? 'border-[#B8DCCB] bg-[#E7F4EE] text-[#2E7D5B] opacity-70'
                          : err
                            ? 'border-[#D94E3B] bg-[#FCECE9] text-[#B83B2A]'
                            : 'border-[#E8E1D5] bg-white text-[#1E242B] hover:border-[#D94E3B]/50'
                      }`}
                    >
                      <span>{pair.right}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {exercise.type === 'speaking' && (
          <SpeakingWidget
            targetEs={exercise.targetEs}
            targetZh={exercise.targetZh}
            phoneticTipZh={exercise.phoneticTipZh}
            onResult={(passed) => {
              commitResult(passed, exercise.explanationZh, undefined, exercise.targetEs);
            }}
          />
        )}

        {feedback && (
          <div
            className={`mt-5 rounded-2xl border p-4 animate-fade-in ${
              feedback.isCorrect
                ? 'border-[#B8DCCB] bg-[#E7F4EE]'
                : 'border-[#F2C6BF] bg-[#FCECE9]'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {feedback.isCorrect ? (
                <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-[#2E7D5B]" />
              ) : (
                <XCircle size={20} className="mt-0.5 shrink-0 text-[#D94E3B]" />
              )}
              <div className="space-y-1 text-sm">
                <p
                  className={`font-bold ${
                    feedback.isCorrect ? 'text-[#2E7D5B]' : 'text-[#B83B2A]'
                  }`}
                >
                  {feedback.isCorrect
                    ? feedback.accentWarning
                      ? '答对了！（小提醒：注意重音符号哦）'
                      : '¡Correcto! 回答正确！'
                    : feedback.queuedRetry
                      ? '答错了——已加入本轮队尾，稍后重做直到掌握！'
                      : '差一点，记住这个知识点：'}
                </p>
                {feedback.expected && (!feedback.isCorrect || feedback.accentWarning) && (
                  <p className="text-xs text-[#1E242B] flex flex-wrap items-center gap-2">
                    <span>
                      标准答案：<strong className="font-bold">{feedback.expected}</strong>
                    </span>
                    <SpeakButton text={feedback.expected} size="sm" />
                  </p>
                )}
                <p className="text-xs leading-relaxed text-[#1E242B]">{feedback.explanationZh}</p>
                {feedback.explanationEs && (
                  <p className="text-xs italic text-[#5B6470]">{feedback.explanationEs}</p>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          {!feedback && exercise.type !== 'matching' && exercise.type !== 'speaking' && (
            <button
              type="button"
              disabled={!canCheck}
              onClick={handleCheck}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#D94E3B] px-7 text-sm font-semibold text-white shadow-sm transition hover:bg-[#B83B2A] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <span>检查答案 / Comprobar</span>
            </button>
          )}
          {feedback && (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#1E242B] px-7 text-sm font-semibold text-white shadow-sm transition hover:bg-[#323A44] cursor-pointer"
            >
              <span>{currentIndex + 1 < queue.length ? '下一题 / Siguiente' : '完成本轮结算'}</span>
              <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

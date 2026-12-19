import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Lightbulb,
  Trophy,
  Headphones,
  Volume2,
} from 'lucide-react';
import type { CefrLevel, Exercise } from '../types/curriculum';
import { checkWrittenAnswer, deterministicShuffle } from '../utils/textMatch';
import { SpeakButton } from './SpeakButton';
import { AccentBar } from './AccentBar';
import { SpeakingWidget } from './SpeakingWidget';
import { speakSpanish } from '../utils/speech';
import { useProgress } from '../context/ProgressContext';

interface ExerciseRunnerProps {
  lessonId: string;
  level: CefrLevel;
  exercises: Exercise[];
  onComplete: (score: number, correctCount: number, totalCount: number) => void;
  onNextLesson?: () => void;
}

interface FeedbackState {
  isCorrect: boolean;
  accentWarning?: boolean;
  explanationZh: string;
  explanationEs?: string;
  expected?: string;
}

export function ExerciseRunner({
  lessonId,
  level,
  exercises,
  onComplete,
  onNextLesson,
}: ExerciseRunnerProps) {
  const { addMistake, state } = useProgress();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [finished, setFinished] = useState(false);

  // Per-exercise interactive states
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [selectedWords, setSelectedWords] = useState<number[]>([]);
  const [matchLeft, setMatchLeft] = useState<number | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<number[]>([]);
  const [wrongPair, setWrongPair] = useState<[number, number] | null>(null);

  const exercise = exercises[currentIndex];

  useEffect(() => {
    setFeedback(null);
    setShowHint(false);
    setSelectedOption(null);
    setTypedAnswer('');
    setSelectedWords([]);
    setMatchLeft(null);
    setMatchedPairs([]);
    setWrongPair(null);
  }, [currentIndex, lessonId]);

  useEffect(() => {
    setCurrentIndex(0);
    setResults({});
    setFinished(false);
  }, [lessonId]);

  const shuffledWordIndices = useMemo(() => {
    if (!exercise || exercise.type !== 'word-order') return [];
    return deterministicShuffle(
      exercise.words.map((_, i) => i),
      exercise.id
    );
  }, [exercise]);

  const shuffledRightIndices = useMemo(() => {
    if (!exercise || exercise.type !== 'matching') return [];
    return deterministicShuffle(
      exercise.pairs.map((_, i) => i),
      `${exercise.id}-right`
    );
  }, [exercise]);

  if (!exercise) return null;

  const commitResult = (
    isCorrect: boolean,
    explanationZh: string,
    explanationEs?: string,
    expected?: string,
    userAnswer = '',
    accentWarning = false
  ) => {
    setFeedback({ isCorrect, accentWarning, explanationZh, explanationEs, expected });
    setResults((prev) => ({ ...prev, [exercise.id]: isCorrect }));
    if (!isCorrect && exercise.type !== 'speaking') {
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
  };

  const handleCheck = () => {
    if (feedback) return;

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
    if (exercise.type !== 'matching' || matchLeft === null || matchedPairs.includes(rightIdx)) {
      return;
    }
    if (matchLeft === rightIdx) {
      const next = [...matchedPairs, rightIdx];
      setMatchedPairs(next);
      setMatchLeft(null);
      if (next.length === exercise.pairs.length) {
        commitResult(true, exercise.explanationZh);
      }
    } else {
      setWrongPair([matchLeft, rightIdx]);
      setTimeout(() => setWrongPair(null), 500);
      setMatchLeft(null);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < exercises.length) {
      setCurrentIndex((i) => i + 1);
    } else {
      const correctCount = Object.values(results).filter(Boolean).length;
      const score = Math.round((correctCount / exercises.length) * 100);
      setFinished(true);
      onComplete(score, correctCount, exercises.length);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setResults({});
    setFinished(false);
  };

  if (finished) {
    const correctCount = Object.values(results).filter(Boolean).length;
    const score = Math.round((correctCount / exercises.length) * 100);
    return (
      <div className="rounded-3xl border border-[#E8E1D5] bg-white p-8 text-center shadow-sm animate-fade-in">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FDF5E6] text-[#C9821E]">
          <Trophy size={34} />
        </div>
        <h3 className="mt-4 text-2xl font-extrabold text-[#1E242B]">
          {score >= 80 ? '¡Excelente trabajo! 太棒了！' : '¡Buen esfuerzo! 继续加油！'}
        </h3>
        <p className="mt-2 text-sm text-[#5B6470]">
          本课综合练习得分：<span className="font-bold text-[#1E242B]">{score}%</span>（答对{' '}
          {correctCount}/{exercises.length} 题）
        </p>
        <div className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full bg-[#E7F4EE] px-4 py-1.5 text-sm font-bold text-[#2E7D5B]">
          <span>+{score >= 80 ? 40 : score >= 50 ? 25 : 15} XP</span>
          <span>·</span>
          <span>本课词汇已自动加入 SRS 复习库</span>
        </div>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-[#E8E1D5] bg-white px-5 text-sm font-semibold text-[#1E242B] hover:bg-[#F3EEE5] cursor-pointer"
          >
            <RotateCcw size={16} />
            <span>再练一遍</span>
          </button>
          {onNextLesson && (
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
    (exercise.type === 'multiple-choice' ||
      exercise.type === 'listening-choice' ||
      exercise.type === 'dialogue-complete')
      ? selectedOption !== null
      : exercise.type === 'fill-blank' || exercise.type === 'dictation'
        ? typedAnswer.trim().length > 0
        : exercise.type === 'word-order'
          ? selectedWords.length === exercise.words.length
          : false;

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between gap-3">
        <span className="rounded-full bg-[#F3EEE5] px-3 py-1 text-xs font-bold text-[#5B6470]">
          {typeLabel[exercise.type]}
        </span>
        <span className="text-xs font-bold text-[#5B6470]">
          {currentIndex + 1} / {exercises.length}
        </span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAE2D6]">
        <div
          className="h-full rounded-full bg-[#D94E3B] transition-all duration-300"
          style={{ width: `${((currentIndex + (feedback ? 1 : 0)) / exercises.length) * 100}%` }}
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
            <div className="grid gap-2.5">
              {exercise.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const showCorrect = feedback && idx === exercise.correctIndex;
                const showWrong = feedback && isSelected && !feedback.isCorrect;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => setSelectedOption(idx)}
                    className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 text-left text-sm font-semibold transition cursor-pointer ${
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
            <div className="grid gap-2.5 sm:grid-cols-2">
              {exercise.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const showCorrect = feedback && idx === exercise.correctIndex;
                const showWrong = feedback && isSelected && !feedback.isCorrect;
                return (
                  <button
                    key={opt}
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
                    key={opt}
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
              placeholder="在此输入西班牙语答案…"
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
              commitResult(
                passed,
                exercise.explanationZh,
                undefined,
                exercise.targetEs
              );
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
                    : '差一点，我们看看解析：'}
                </p>
                {feedback.expected && (!feedback.isCorrect || feedback.accentWarning) && (
                  <p className="text-xs text-[#1E242B] flex items-center gap-2">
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
              <span>{currentIndex + 1 < exercises.length ? '下一题 / Siguiente' : '完成练习'}</span>
              <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

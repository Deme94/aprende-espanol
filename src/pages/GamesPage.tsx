import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Gamepad2,
  Zap,
  Headphones,
  Target,
  SearchCheck,
  Heart,
  Flame,
  Trophy,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Volume2,
  ArrowRight,
} from 'lucide-react';
import { ALL_LESSONS } from '../data/curriculum';
import { ALL_VOCAB_BANK_ITEMS } from '../data/vocabBank';
import { ERROR_DETECTIVE_ITEMS } from '../data/errorDetective';
import type { CefrLevel } from '../types/curriculum';
import { SpeakButton } from '../components/SpeakButton';
import { speakSpanish } from '../utils/speech';
import { deterministicShuffle } from '../utils/textMatch';
import { playComboChime, playCorrectChime, playFanfare, playWrongThud } from '../utils/sfx';
import { useProgress } from '../context/ProgressContext';
import { buildDailyPlan } from '../utils/dailyPlan';

type GameId = 'match' | 'ear' | 'cloze' | 'detective';

interface SimpleWord {
  id: string;
  es: string;
  speakEs: string;
  zh: string;
  exampleEs: string;
  exampleZh: string;
  level: CefrLevel;
}

function getAllWords(levelFilter: CefrLevel | 'ALL'): SimpleWord[] {
  const fromLessons: SimpleWord[] = ALL_LESSONS.flatMap((l) =>
    l.vocab.map((v) => ({
      id: v.id,
      es: v.es.split('/')[0].replace(/\(.*?\)/g, '').trim(),
      speakEs: v.article ? `${v.article} ${v.es}` : v.es,
      zh: v.zh,
      exampleEs: v.exampleEs,
      exampleZh: v.exampleZh,
      level: l.level,
    }))
  );
  const fromBank: SimpleWord[] = ALL_VOCAB_BANK_ITEMS.map((b) => ({
    id: b.id,
    es: b.es.split('/')[0].replace(/\(.*?\)/g, '').trim(),
    speakEs: b.article ? `${b.article} ${b.es}` : b.es,
    zh: b.zh,
    exampleEs: b.exampleEs,
    exampleZh: b.exampleZh,
    level: b.level,
  }));
  const seen = new Set<string>();
  const combined: SimpleWord[] = [];
  for (const w of [...fromLessons, ...fromBank]) {
    if (levelFilter !== 'ALL' && w.level !== levelFilter) continue;
    const key = w.es.toLowerCase();
    if (!w.es || w.es.length < 2 || seen.has(key)) continue;
    seen.add(key);
    combined.push(w);
  }
  return combined;
}

function shuffleArr<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function GamesPage() {
  const { state, submitGameScore } = useProgress();
  const [searchParams] = useSearchParams();
  const sfxEnabled = state.settings.soundEffects !== false;
  const audioEngine = state.settings.audioEngine ?? 'native';
  const voiceURI = state.settings.preferredVoiceURI || undefined;

  const isDailyMode = searchParams.get('daily') === '1';
  const dailyPlan = useMemo(
    () => (isDailyMode ? buildDailyPlan(state) : null),
    [isDailyMode, state]
  );

  const initialLevel = ((): CefrLevel | 'ALL' => {
    const lv = searchParams.get('level');
    if (lv === 'A0' || lv === 'A1' || lv === 'A2' || lv === 'B1' || lv === 'ALL') return lv;
    return 'ALL';
  })();

  const initialGame = ((): GameId => {
    const g = searchParams.get('game');
    if (g === 'match' || g === 'ear' || g === 'cloze' || g === 'detective') return g;
    return 'match';
  })();

  const [levelFilter, setLevelFilter] = useState<CefrLevel | 'ALL'>(initialLevel);
  const [activeGame, setActiveGame] = useState<GameId>(initialGame);

  useEffect(() => {
    const lv = searchParams.get('level');
    if (lv === 'A0' || lv === 'A1' || lv === 'A2' || lv === 'B1' || lv === 'ALL') {
      setLevelFilter(lv);
    }
    const g = searchParams.get('game');
    if (g === 'match' || g === 'ear' || g === 'cloze' || g === 'detective') {
      setActiveGame(g);
    }
  }, [searchParams]);

  const wordPool = useMemo(() => getAllWords(levelFilter), [levelFilter]);

  const gameMeta: { id: GameId; title: string; sub: string; icon: typeof Zap; color: string; bg: string }[] = [
    { id: 'match', title: '闪电配对 (60s)', sub: 'Match Madness', icon: Zap, color: '#D94E3B', bg: '#FCECE9' },
    { id: 'ear', title: '听音闪电战', sub: 'Oído Rápido · 6选1', icon: Headphones, color: '#2E7D5B', bg: '#E7F4EE' },
    { id: 'cloze', title: '6选1语境填空', sub: 'Elige la Palabra', icon: Target, color: '#4A5F8A', bg: '#EBF0F7' },
    { id: 'detective', title: '中式西语纠错官', sub: 'Caza-Errores ELE', icon: SearchCheck, color: '#C9821E', bg: '#FDF5E6' },
  ];

  const getBest = (id: GameId) => state.gameHighScores?.[`${id}-${levelFilter}`] ?? 0;

  // --- 1. MATCH MADNESS (60s) ---
  const [matchRunning, setMatchRunning] = useState(false);
  const [matchOver, setMatchOver] = useState(false);
  const [matchTime, setMatchTime] = useState(60);
  const [matchScore, setMatchScore] = useState(0);
  const [matchCombo, setMatchCombo] = useState(0);
  const [leftSlots, setLeftSlots] = useState<SimpleWord[]>([]);
  const [rightSlots, setRightSlots] = useState<SimpleWord[]>([]);
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);
  const matchPoolIdx = useRef(0);
  const shuffledMatchPool = useRef<SimpleWord[]>([]);

  useEffect(() => {
    if (!matchRunning) return;
    const t = window.setInterval(() => {
      setMatchTime((prev) => {
        if (prev <= 1) {
          setMatchRunning(false);
          setMatchOver(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [matchRunning]);

  useEffect(() => {
    if (matchOver && matchScore > 0) {
      playFanfare(sfxEnabled);
      submitGameScore(`match-${levelFilter}`, matchScore, Math.min(50, Math.max(10, Math.round(matchScore / 8))));
    }
  }, [matchOver]); // eslint-disable-line react-hooks/exhaustive-deps

  const startMatchGame = () => {
    const pool = shuffleArr(wordPool);
    shuffledMatchPool.current = pool;
    const first5 = pool.slice(0, 5);
    matchPoolIdx.current = 5;
    setLeftSlots(first5);
    setRightSlots(shuffleArr(first5));
    setMatchScore(0);
    setMatchCombo(0);
    setMatchTime(60);
    setSelectedLeftId(null);
    setMatchOver(false);
    setMatchRunning(true);
  };

  const handleMatchClickRight = (word: SimpleWord) => {
    if (!selectedLeftId || !matchRunning) return;
    if (selectedLeftId === word.id) {
      const nextCombo = matchCombo + 1;
      const mult = Math.min(4, 1 + Math.floor(nextCombo / 4));
      setMatchCombo(nextCombo);
      setMatchScore((s) => s + 10 * mult);
      if (nextCombo >= 3) playComboChime(nextCombo, sfxEnabled);
      else playCorrectChime(sfxEnabled);

      const pool = shuffledMatchPool.current;
      const replacement = pool[matchPoolIdx.current % pool.length];
      matchPoolIdx.current += 1;

      setLeftSlots((prev) => prev.map((item) => (item.id === word.id ? replacement : item)));
      setRightSlots((prev) => {
        const updated = prev.map((item) => (item.id === word.id ? replacement : item));
        return shuffleArr(updated);
      });
      setSelectedLeftId(null);
    } else {
      setMatchCombo(0);
      playWrongThud(sfxEnabled);
      setWrongFlash(word.id);
      setTimeout(() => setWrongFlash(null), 350);
      setSelectedLeftId(null);
    }
  };

  // --- 2. OÍDO RÁPIDO (6 options, 3 lives) ---
  const [earRunning, setEarRunning] = useState(false);
  const [earOver, setEarOver] = useState(false);
  const [earLives, setEarLives] = useState(3);
  const [earScore, setEarScore] = useState(0);
  const [earCombo, setEarCombo] = useState(0);
  const [earCurrent, setEarCurrent] = useState<{ target: SimpleWord; options: SimpleWord[] } | null>(null);
  const [earPicked, setEarPicked] = useState<string | null>(null);

  const nextEarQuestion = () => {
    const pool = shuffleArr(wordPool);
    const target = pool[0];
    const distractors = pool.slice(1).filter((w) => w.zh !== target.zh).slice(0, 5);
    setEarCurrent({ target, options: shuffleArr([target, ...distractors]) });
    setEarPicked(null);
    speakSpanish(target.speakEs, { rate: 1.0, engine: audioEngine, voiceURI });
  };

  const startEarGame = () => {
    setEarLives(3);
    setEarScore(0);
    setEarCombo(0);
    setEarOver(false);
    setEarRunning(true);
    nextEarQuestion();
  };

  const handleEarPick = (opt: SimpleWord) => {
    if (!earCurrent || earPicked) return;
    setEarPicked(opt.id);
    if (opt.id === earCurrent.target.id) {
      const nc = earCombo + 1;
      setEarCombo(nc);
      setEarScore((s) => s + 15 + Math.min(20, nc * 3));
      if (nc >= 3) playComboChime(nc, sfxEnabled);
      else playCorrectChime(sfxEnabled);
      setTimeout(nextEarQuestion, 650);
    } else {
      setEarCombo(0);
      playWrongThud(sfxEnabled);
      const nextLives = earLives - 1;
      setEarLives(nextLives);
      if (nextLives <= 0) {
        setTimeout(() => {
          setEarRunning(false);
          setEarOver(true);
          playFanfare(sfxEnabled);
          submitGameScore(`ear-${levelFilter}`, earScore, Math.min(45, Math.max(10, Math.round(earScore / 5))));
        }, 900);
      } else {
        setTimeout(nextEarQuestion, 1100);
      }
    }
  };

  // --- 3. 6-CHOICE CLOZE ---
  const clozePool = useMemo(() => {
    return wordPool.filter((w) => {
      if (!w.es || w.es.split(' ').length > 2 || w.es.length < 3) return false;
      const re = new RegExp(`(^|[^\\p{L}])(${escapeRegExp(w.es)})([^\\p{L}]|$)`, 'iu');
      return re.test(w.exampleEs);
    });
  }, [wordPool]);

  const [clozeRunning, setClozeRunning] = useState(false);
  const [clozeScore, setClozeScore] = useState(0);
  const [clozeCount, setClozeCount] = useState(0);
  const [clozeOver, setClozeOver] = useState(false);
  const [clozeItem, setClozeItem] = useState<{
    word: SimpleWord;
    blanked: string;
    answer: string;
    options: string[];
  } | null>(null);
  const [clozePicked, setClozePicked] = useState<string | null>(null);

  const loadNextCloze = () => {
    const src = clozePool.length >= 6 ? clozePool : wordPool;
    const pool = shuffleArr(src);
    const word = pool[0];
    const re = new RegExp(`(^|[^\\p{L}])(${escapeRegExp(word.es)})([^\\p{L}]|$)`, 'iu');
    const match = word.exampleEs.match(re);
    const answer = match ? match[2] : word.es;
    const blanked = match ? word.exampleEs.replace(re, '$1___$3') : `___ (${word.zh})`;
    const distractors = wordPool
      .filter((w) => w.es.toLowerCase() !== answer.toLowerCase() && w.es.split(' ').length <= 2)
      .slice(0, 5)
      .map((w) => w.es);
    setClozeItem({
      word,
      blanked,
      answer,
      options: deterministicShuffle(Array.from(new Set([answer, ...distractors])), `${word.id}-${Date.now()}`).slice(0, 6),
    });
    setClozePicked(null);
  };

  const startClozeGame = () => {
    setClozeScore(0);
    setClozeCount(0);
    setClozeOver(false);
    setClozeRunning(true);
    loadNextCloze();
  };

  const handleClozePick = (opt: string) => {
    if (!clozeItem || clozePicked) return;
    setClozePicked(opt);
    const ok = opt.toLowerCase() === clozeItem.answer.toLowerCase();
    if (ok) {
      playCorrectChime(sfxEnabled);
      setClozeScore((s) => s + 10);
    } else {
      playWrongThud(sfxEnabled);
    }
    speakSpanish(clozeItem.word.exampleEs, { rate: 1.0, engine: audioEngine, voiceURI });
  };

  const nextClozeStep = () => {
    const nextN = clozeCount + 1;
    if (nextN >= 10) {
      setClozeRunning(false);
      setClozeOver(true);
      playFanfare(sfxEnabled);
      submitGameScore(`cloze-${levelFilter}`, clozeScore, Math.max(15, Math.round(clozeScore / 3)));
    } else {
      setClozeCount(nextN);
      loadNextCloze();
    }
  };

  // --- 4. ERROR DETECTIVE ---
  const detPool = useMemo(() => {
    const base =
      levelFilter === 'ALL'
        ? ERROR_DETECTIVE_ITEMS
        : ERROR_DETECTIVE_ITEMS.filter((i) => i.level === levelFilter);
    return base.length > 0 ? base : ERROR_DETECTIVE_ITEMS;
  }, [levelFilter]);

  const [detIndex, setDetIndex] = useState(0);
  const [detOrder, setDetOrder] = useState(() => shuffleArr(detPool));
  const [detStep, setDetStep] = useState<'find' | 'fix' | 'done'>('find');
  const [detWrongTap, setDetWrongTap] = useState<number | null>(null);
  const [detScore, setDetScore] = useState(0);
  const [detPickedFix, setDetPickedFix] = useState<number | null>(null);
  const [detFinished, setDetFinished] = useState(false);

  useEffect(() => {
    setDetOrder(shuffleArr(detPool));
    setDetIndex(0);
    setDetStep('find');
    setDetWrongTap(null);
    setDetPickedFix(null);
    setDetScore(0);
    setDetFinished(false);
  }, [detPool]);

  const currentDet = detOrder[detIndex % detOrder.length];
  const detFixedOptions = useMemo(() => {
    if (!currentDet) return [];
    const indexed = currentDet.options.map((text, origIdx) => ({ text, origIdx }));
    return deterministicShuffle(indexed, currentDet.id);
  }, [currentDet]);

  const handleDetTokenTap = (idx: number) => {
    if (detStep !== 'find' || !currentDet) return;
    if (idx === currentDet.errorIndex) {
      playCorrectChime(sfxEnabled);
      setDetStep('fix');
      setDetWrongTap(null);
    } else {
      playWrongThud(sfxEnabled);
      setDetWrongTap(idx);
      setTimeout(() => setDetWrongTap(null), 450);
    }
  };

  const handleDetFixPick = (origIdx: number) => {
    if (detStep !== 'fix' || !currentDet) return;
    setDetPickedFix(origIdx);
    const ok = origIdx === currentDet.correctOptionIndex;
    if (ok) {
      playCorrectChime(sfxEnabled);
      setDetScore((s) => s + 10);
    } else {
      playWrongThud(sfxEnabled);
    }
    setDetStep('done');
    speakSpanish(currentDet.correctedSentenceEs, { rate: 1.0, engine: audioEngine, voiceURI });
  };

  const nextDetective = () => {
    if (detIndex + 1 >= Math.min(8, detOrder.length)) {
      setDetFinished(true);
      playFanfare(sfxEnabled);
      submitGameScore(`detective-${levelFilter}`, detScore, Math.max(15, Math.round(detScore / 2)));
    } else {
      setDetIndex((i) => i + 1);
      setDetStep('find');
      setDetPickedFix(null);
      setDetWrongTap(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCECE9] px-3 py-1 text-xs font-bold text-[#B83B2A]">
          <Gamepad2 size={14} />
          <span>Arcade ELE · 闯关游戏厅（全原生西班牙语配音）</span>
        </span>
        <h1 className="text-2xl font-extrabold text-[#1E242B] sm:text-3xl">
          玩着就把西班牙语刻进肌肉记忆
        </h1>
        <p className="text-sm text-[#5B6470]">
          像 Duolingo / SuperChinese 一样，通过限时配对、听音盲选、6选1填空和中式西语抓错，让单词和语法真正“脱口而出”！
        </p>
      </div>

      {/* Level filter */}
      <div className="flex flex-wrap items-center gap-2">
        {(['ALL', 'A0', 'A1', 'A2', 'B1'] as const).map((lv) => (
          <button
            key={lv}
            type="button"
            onClick={() => {
              setLevelFilter(lv);
              setMatchRunning(false);
              setMatchOver(false);
              setEarRunning(false);
              setEarOver(false);
              setClozeRunning(false);
              setClozeOver(false);
            }}
            className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition cursor-pointer ${
              levelFilter === lv
                ? 'bg-[#1E242B] text-white'
                : 'border border-[#E8E1D5] bg-white text-[#5B6470] hover:border-[#D94E3B]/50'
            }`}
          >
            {lv === 'ALL' ? `全部等级 (${getAllWords('ALL').length}词)` : `${lv} (${getAllWords(lv).length}词)`}
          </button>
        ))}
      </div>

      {/* Game selector cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {gameMeta.map((g) => {
          const Icon = g.icon;
          const active = activeGame === g.id;
          const best = getBest(g.id);
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setActiveGame(g.id)}
              className={`flex flex-col items-start rounded-2xl border p-4 text-left transition cursor-pointer ${
                active
                  ? 'border-[#1E242B] bg-white shadow-md ring-1 ring-[#1E242B]/10'
                  : 'border-[#E8E1D5] bg-white/80 hover:border-[#D94E3B]/40'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-xl"
                  style={{ backgroundColor: g.bg, color: g.color }}
                >
                  <Icon size={18} />
                </span>
                {best > 0 && (
                  <span className="rounded-full bg-[#FDF5E6] px-2 py-0.5 text-[10px] font-bold text-[#9C6615]">
                    🏆 {best}
                  </span>
                )}
              </div>
              <p className="mt-3 text-sm font-extrabold text-[#1E242B]">{g.title}</p>
              <p className="text-[11px] font-medium text-[#737C88]">{g.sub}</p>
            </button>
          );
        })}
      </div>

      {/* ACTIVE GAME ARENA */}
      <div className="rounded-3xl border border-[#E8E1D5] bg-white p-5 sm:p-7 shadow-xs">
        {/* 1. MATCH MADNESS */}
        {activeGame === 'match' && (
          <div className="space-y-5">
            {!matchRunning && !matchOver && (
              <div className="text-center py-8 space-y-4">
                <Zap size={42} className="mx-auto text-[#D94E3B]" />
                <h2 className="text-xl font-extrabold text-[#1E242B]">60 秒闪电配对（Match Madness）</h2>
                <p className="mx-auto max-w-md text-sm text-[#5B6470]">
                  点左边的西语词（会自动播原生发音），再点右边对应的中文！配对成功立刻补新词，连对可触发最高 <strong>×4</strong> 加成！
                </p>
                <button
                  type="button"
                  onClick={startMatchGame}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[#D94E3B] px-8 text-sm font-bold text-white shadow-sm hover:bg-[#B83B2A] cursor-pointer"
                >
                  <span>开始挑战 (60s)</span>
                </button>
              </div>
            )}

            {matchRunning && (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm font-extrabold">
                  <span className="rounded-full bg-[#FCECE9] px-3.5 py-1 text-[#B83B2A]">
                    ⏱ {matchTime}s
                  </span>
                  <span className="text-[#1E242B]">得分：{matchScore}</span>
                  <span className="rounded-full bg-[#FDF5E6] px-3 py-1 text-[#9C6615]">
                    🔥 ×{Math.min(4, 1 + Math.floor(matchCombo / 4))} ({matchCombo})
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2.5">
                    {leftSlots.map((w) => (
                      <button
                        key={`ml-${w.id}`}
                        type="button"
                        onClick={() => {
                          setSelectedLeftId(w.id);
                          speakSpanish(w.speakEs, { rate: 1.0, engine: audioEngine, voiceURI });
                        }}
                        className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left text-sm font-bold transition cursor-pointer ${
                          selectedLeftId === w.id
                            ? 'border-[#D94E3B] bg-[#FCECE9] text-[#B83B2A] ring-2 ring-[#D94E3B]/30'
                            : 'border-[#E8E1D5] bg-[#FAF8F4] text-[#1E242B] hover:border-[#D94E3B]/50'
                        }`}
                      >
                        <span className="truncate">{w.es}</span>
                        <Volume2 size={14} className="shrink-0 opacity-60" />
                      </button>
                    ))}
                  </div>
                  <div className="space-y-2.5">
                    {rightSlots.map((w) => (
                      <button
                        key={`mr-${w.id}`}
                        type="button"
                        onClick={() => handleMatchClickRight(w)}
                        className={`flex w-full items-center rounded-2xl border px-4 py-3.5 text-left text-sm font-semibold transition cursor-pointer ${
                          wrongFlash === w.id
                            ? 'border-[#D94E3B] bg-[#FCECE9] text-[#B83B2A]'
                            : 'border-[#E8E1D5] bg-white text-[#1E242B] hover:border-[#2E7D5B]'
                        }`}
                      >
                        <span className="truncate">{w.zh}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {matchOver && (
              <div className="text-center py-8 space-y-4 animate-fade-in">
                <Trophy size={42} className="mx-auto text-[#E09F3E]" />
                <h2 className="text-2xl font-extrabold text-[#1E242B]">时间到！总分：{matchScore}</h2>
                <p className="text-xs font-bold text-[#2E7D5B]">
                  本难度最高纪录：{Math.max(getBest('match'), matchScore)} 分
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={startMatchGame}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-[#D94E3B] px-7 text-sm font-bold text-white cursor-pointer"
                  >
                    <RotateCcw size={15} />
                    <span>再来一局</span>
                  </button>
                  {isDailyMode && dailyPlan?.nextTask && (
                    <Link
                      to={dailyPlan.nextTask.to}
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-[#2E7D5B] px-6 text-sm font-extrabold text-white"
                    >
                      <span>继续今日下一步：{dailyPlan.nextTask.shortLabelZh}</span>
                      <ArrowRight size={15} />
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 2. OÍDO RÁPIDO */}
        {activeGame === 'ear' && (
          <div className="space-y-5">
            {!earRunning && !earOver && (
              <div className="text-center py-8 space-y-4">
                <Headphones size={42} className="mx-auto text-[#2E7D5B]" />
                <h2 className="text-xl font-extrabold text-[#1E242B]">听音闪电战（3 条命 · 6 选 1）</h2>
                <p className="mx-auto max-w-md text-sm text-[#5B6470]">
                  不看拼写，直接听西班牙原生录音，快速在 6 个中文意思里抓出正确答案！
                </p>
                <button
                  type="button"
                  onClick={startEarGame}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[#2E7D5B] px-8 text-sm font-bold text-white cursor-pointer"
                >
                  <span>开始盲听挑战</span>
                </button>
              </div>
            )}

            {earRunning && earCurrent && (
              <div className="space-y-5">
                <div className="flex items-center justify-between text-sm font-extrabold">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <Heart
                        key={i}
                        size={18}
                        className={i < earLives ? 'fill-[#D94E3B] text-[#D94E3B]' : 'text-[#E8E1D5]'}
                      />
                    ))}
                  </div>
                  <span className="text-[#1E242B]">得分：{earScore}</span>
                  <span className="inline-flex items-center gap-1 text-[#9C6615]">
                    <Flame size={15} className="text-[#E09F3E]" /> {earCombo}
                  </span>
                </div>

                <div className="flex flex-col items-center gap-3 rounded-2xl bg-[#FAF8F4] p-6 border border-[#E8E1D5]">
                  <SpeakButton
                    text={earCurrent.target.speakEs}
                    size="lg"
                    variant="solid"
                    showSlow
                    label="重播发音"
                  />
                  {earPicked && (
                    <p className="text-sm font-extrabold text-[#1E242B]">
                      {earCurrent.target.speakEs}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {earCurrent.options.map((opt) => {
                    const isRight = earPicked && opt.id === earCurrent.target.id;
                    const isWrong = earPicked === opt.id && opt.id !== earCurrent.target.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={Boolean(earPicked)}
                        onClick={() => handleEarPick(opt)}
                        className={`rounded-2xl border px-3 py-4 text-sm font-bold transition cursor-pointer ${
                          isRight
                            ? 'border-[#2E7D5B] bg-[#E7F4EE] text-[#1E4D38]'
                            : isWrong
                              ? 'border-[#D94E3B] bg-[#FCECE9] text-[#B83B2A]'
                              : 'border-[#E8E1D5] bg-white text-[#1E242B] hover:border-[#2E7D5B]'
                        }`}
                      >
                        {opt.zh}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {earOver && (
              <div className="text-center py-8 space-y-4 animate-fade-in">
                <Trophy size={42} className="mx-auto text-[#E09F3E]" />
                <h2 className="text-2xl font-extrabold text-[#1E242B]">挑战结束！得分：{earScore}</h2>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={startEarGame}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-[#2E7D5B] px-7 text-sm font-bold text-white cursor-pointer"
                  >
                    <RotateCcw size={15} />
                    <span>再战一轮</span>
                  </button>
                  {isDailyMode && dailyPlan?.nextTask && (
                    <Link
                      to={dailyPlan.nextTask.to}
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-[#1E242B] px-6 text-sm font-extrabold text-white"
                    >
                      <span>继续今日下一步：{dailyPlan.nextTask.shortLabelZh}</span>
                      <ArrowRight size={15} />
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. 6-CHOICE CLOZE */}
        {activeGame === 'cloze' && (
          <div className="space-y-5">
            {!clozeRunning && !clozeOver && (
              <div className="text-center py-8 space-y-4">
                <Target size={42} className="mx-auto text-[#4A5F8A]" />
                <h2 className="text-xl font-extrabold text-[#1E242B]">6 选 1 真实语境填空（10 题）</h2>
                <p className="mx-auto max-w-md text-sm text-[#5B6470]">
                  告别死背孤立单词！把词语放进真实西班牙语例句里，从 6 个候选词中选出唯一正确的一项！
                </p>
                <button
                  type="button"
                  onClick={startClozeGame}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[#4A5F8A] px-8 text-sm font-bold text-white cursor-pointer"
                >
                  <span>开始 10 题训练</span>
                </button>
              </div>
            )}

            {clozeRunning && clozeItem && (
              <div className="space-y-5">
                <div className="flex items-center justify-between text-xs font-extrabold text-[#5B6470]">
                  <span>第 {clozeCount + 1} / 10 题</span>
                  <span>得分：{clozeScore}</span>
                </div>
                <div className="rounded-2xl bg-[#FAF8F4] border border-[#E8E1D5] p-5 space-y-2">
                  <p className="text-xl font-extrabold text-[#1E242B] leading-relaxed">
                    {clozeItem.blanked.replace('___', clozePicked ? clozeItem.answer : '_____')}
                  </p>
                  <p className="text-sm text-[#5B6470]">{clozeItem.word.exampleZh}</p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {clozeItem.options.map((opt) => {
                    const isRight = clozePicked && opt.toLowerCase() === clozeItem.answer.toLowerCase();
                    const isWrong =
                      clozePicked === opt && opt.toLowerCase() !== clozeItem.answer.toLowerCase();
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={Boolean(clozePicked)}
                        onClick={() => handleClozePick(opt)}
                        className={`rounded-2xl border px-3 py-3.5 text-sm font-bold transition cursor-pointer ${
                          isRight
                            ? 'border-[#2E7D5B] bg-[#E7F4EE] text-[#1E4D38]'
                            : isWrong
                              ? 'border-[#D94E3B] bg-[#FCECE9] text-[#B83B2A]'
                              : 'border-[#E8E1D5] bg-white text-[#1E242B] hover:border-[#4A5F8A]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {clozePicked && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F5FBF8] border border-[#C6E4D4] p-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#1E4D38]">
                      <SpeakButton text={clozeItem.word.exampleEs} size="sm" />
                      <span>
                        {clozeItem.answer} = {clozeItem.word.zh}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={nextClozeStep}
                      className="h-9 rounded-full bg-[#1E242B] px-5 text-xs font-bold text-white cursor-pointer"
                    >
                      {clozeCount + 1 >= 10 ? '查看成绩' : '下一题'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {clozeOver && (
              <div className="text-center py-8 space-y-4 animate-fade-in">
                <Trophy size={42} className="mx-auto text-[#E09F3E]" />
                <h2 className="text-2xl font-extrabold text-[#1E242B]">
                  完成！得分：{clozeScore} / 100
                </h2>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={startClozeGame}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-[#4A5F8A] px-7 text-sm font-bold text-white cursor-pointer"
                  >
                    <RotateCcw size={15} />
                    <span>再刷 10 题</span>
                  </button>
                  {isDailyMode && dailyPlan?.nextTask && (
                    <Link
                      to={dailyPlan.nextTask.to}
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-[#2E7D5B] px-6 text-sm font-extrabold text-white"
                    >
                      <span>继续今日下一步：{dailyPlan.nextTask.shortLabelZh}</span>
                      <ArrowRight size={15} />
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 4. CAZA-ERRORES ELE */}
        {activeGame === 'detective' && currentDet && (
          <div className="space-y-5">
            {detFinished ? (
              <div className="text-center py-8 space-y-4 animate-fade-in">
                <Trophy size={42} className="mx-auto text-[#E09F3E]" />
                <h2 className="text-2xl font-extrabold text-[#1E242B]">
                  抓错完成！得分：{detScore} / {Math.min(8, detOrder.length) * 10}
                </h2>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setDetOrder(shuffleArr(detPool));
                      setDetIndex(0);
                      setDetStep('find');
                      setDetPickedFix(null);
                      setDetScore(0);
                      setDetFinished(false);
                    }}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-[#C9821E] px-7 text-sm font-bold text-white cursor-pointer"
                  >
                    <RotateCcw size={15} />
                    <span>再来一轮抓错</span>
                  </button>
                  {isDailyMode && dailyPlan?.nextTask && (
                    <Link
                      to={dailyPlan.nextTask.to}
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-[#2E7D5B] px-6 text-sm font-extrabold text-white"
                    >
                      <span>继续今日下一步：{dailyPlan.nextTask.shortLabelZh}</span>
                      <ArrowRight size={15} />
                    </Link>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-[#5B6470]">
                  <span className="rounded-full bg-[#FDF5E6] px-3 py-1 text-[#9C6615]">
                    {currentDet.level} · 第 {detIndex + 1} / {Math.min(8, detOrder.length)} 题
                  </span>
                  <span>
                    {detStep === 'find'
                      ? '第一步：点击句子里【写错】的词！'
                      : detStep === 'fix'
                        ? '第二步：选择正确的西语替换！'
                        : '查看解析并跟读正确句子'}
                  </span>
                  <span>得分：{detScore}</span>
                </div>

                <p className="text-sm text-[#5B6470]">中文原意：{currentDet.translationZh}</p>

                <div className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-[#E8E1D5] bg-[#FAF8F4] p-5">
                  {currentDet.wrongTokens.map((tok, i) => {
                    const isErrFound = detStep !== 'find' && i === currentDet.errorIndex;
                    const isWrongClick = detWrongTap === i;
                    return (
                      <button
                        key={`${tok}-${i}`}
                        type="button"
                        disabled={detStep !== 'find'}
                        onClick={() => handleDetTokenTap(i)}
                        className={`rounded-xl border px-4 py-2.5 text-lg font-extrabold transition cursor-pointer ${
                          isErrFound
                            ? 'border-[#D94E3B] bg-[#FCECE9] text-[#B83B2A] line-through'
                            : isWrongClick
                              ? 'border-[#E09F3E] bg-[#FDF5E6] text-[#9C6615]'
                              : 'border-[#E8E1D5] bg-white text-[#1E242B] hover:border-[#D94E3B]'
                        }`}
                      >
                        {tok}
                      </button>
                    );
                  })}
                </div>

                {detStep === 'fix' && (
                  <div className="grid gap-2.5 sm:grid-cols-2 animate-fade-in">
                    {detFixedOptions.map((opt) => (
                      <button
                        key={opt.text}
                        type="button"
                        onClick={() => handleDetFixPick(opt.origIdx)}
                        className="rounded-2xl border border-[#E8E1D5] bg-white px-4 py-3.5 text-sm font-bold text-[#1E242B] hover:border-[#2E7D5B] hover:bg-[#E7F4EE]/50 cursor-pointer"
                      >
                        {opt.text}
                      </button>
                    ))}
                  </div>
                )}

                {detStep === 'done' && (
                  <div
                    className={`rounded-2xl border p-4 space-y-2 animate-fade-in ${
                      detPickedFix === currentDet.correctOptionIndex
                        ? 'border-[#B8DCCB] bg-[#E7F4EE]'
                        : 'border-[#F2C6BF] bg-[#FCECE9]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 text-sm font-extrabold ${
                          detPickedFix === currentDet.correctOptionIndex
                            ? 'text-[#2E7D5B]'
                            : 'text-[#B83B2A]'
                        }`}
                      >
                        {detPickedFix === currentDet.correctOptionIndex ? (
                          <CheckCircle2 size={18} />
                        ) : (
                          <XCircle size={18} />
                        )}
                        <span>正确句子：{currentDet.correctedSentenceEs}</span>
                      </span>
                      <SpeakButton text={currentDet.correctedSentenceEs} showSlow size="sm" />
                    </div>
                    <p className="text-xs text-[#1E242B] leading-relaxed">
                      {currentDet.explanationZh}
                    </p>
                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={nextDetective}
                        className="h-9 rounded-full bg-[#1E242B] px-5 text-xs font-bold text-white cursor-pointer"
                      >
                        {detIndex + 1 >= Math.min(8, detOrder.length) ? '查看成绩' : '下一句'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

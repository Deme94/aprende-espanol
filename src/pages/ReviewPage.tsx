import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, RotateCcw, Headphones, Sparkles, CheckCircle2, BookMarked } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { isCardDue, previewIntervalLabel, type SrsQuality } from '../utils/srs';
import type { CefrLevel } from '../types/curriculum';
import { ALL_LESSONS } from '../data/curriculum';
import { SpeakButton } from '../components/SpeakButton';

type StudyMode = 'es-zh' | 'zh-es' | 'listening';

export function ReviewPage() {
  const { state, reviewCard, seedLessonVocab } = useProgress();
  const [levelFilter, setLevelFilter] = useState<CefrLevel | 'ALL'>('ALL');
  const [studyMode, setStudyMode] = useState<StudyMode>('es-zh');
  const [flipped, setFlipped] = useState(false);

  const allCards = Object.values(state.srsCards);
  const dueCards = useMemo(() => {
    const filtered = allCards.filter((c) => {
      if (!isCardDue(c)) return false;
      if (levelFilter !== 'ALL' && c.level !== levelFilter) return false;
      return true;
    });
    return filtered.sort((a, b) => {
      if (a.starred && !b.starred) return -1;
      if (!a.starred && b.starred) return 1;
      return a.dueAt - b.dueAt;
    });
  }, [allCards, levelFilter]);

  const currentCard = dueCards[0];

  const handleRate = (q: SrsQuality) => {
    if (!currentCard) return;
    setFlipped(false);
    setTimeout(() => {
      reviewCard(currentCard.id, q);
    }, 120);
  };

  const seedStarterPack = () => {
    for (const lesson of ALL_LESSONS.slice(0, 4)) {
      seedLessonVocab(lesson.vocab, lesson.id, lesson.level);
    }
  };

  const ratings: { q: SrsQuality; label: string; sub: string; cls: string }[] = [
    { q: 0, label: '忘记了', sub: 'Otra vez', cls: 'border-[#F2C6BF] bg-[#FCECE9] text-[#B83B2A] hover:bg-[#F7D7D1]' },
    { q: 3, label: '有点难', sub: 'Difícil', cls: 'border-[#F2E0BC] bg-[#FDF5E6] text-[#9C6615] hover:bg-[#F9E7C4]' },
    { q: 4, label: '记住了', sub: 'Bien', cls: 'border-[#C6E4D4] bg-[#E7F4EE] text-[#2E7D5B] hover:bg-[#D3ECE0]' },
    { q: 5, label: '超简单', sub: 'Fácil', cls: 'border-[#C5D4EC] bg-[#EBF0F7] text-[#3B527B] hover:bg-[#DAE5F3]' },
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-6 animate-fade-in">
      <div className="space-y-2 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCECE9] px-3 py-1 text-xs font-bold text-[#B83B2A]">
          <Layers size={13} />
          <span>SRS 艾宾浩斯间隔复习 · Repaso inteligente</span>
        </span>
        <h1 className="text-2xl font-extrabold text-[#1E242B]">智能词汇闪卡复习</h1>
        <p className="text-xs text-[#5B6470]">
          词库共 {allCards.length} 张 · 当前待复习{' '}
          <strong className="text-[#D94E3B]">{dueCards.length}</strong> 张
        </p>
      </div>

      {/* Filters & mode */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {(['ALL', 'A0', 'A1', 'A2', 'B1'] as const).map((lv) => (
          <button
            key={lv}
            type="button"
            onClick={() => {
              setLevelFilter(lv);
              setFlipped(false);
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
              levelFilter === lv
                ? 'bg-[#1E242B] text-white'
                : 'border border-[#E8E1D5] bg-white text-[#5B6470] hover:border-[#D94E3B]/40'
            }`}
          >
            {lv === 'ALL' ? '全部等级' : lv}
          </button>
        ))}
      </div>

      <div className="flex justify-center">
        <div className="inline-flex rounded-full border border-[#E8E1D5] bg-white p-1">
          {[
            { id: 'es-zh' as const, label: '西 → 中' },
            { id: 'zh-es' as const, label: '中 → 西' },
            { id: 'listening' as const, label: '听音辨词' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setStudyMode(m.id);
                setFlipped(false);
              }}
              className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                studyMode === m.id
                  ? 'bg-[#D94E3B] text-white'
                  : 'text-[#5B6470] hover:text-[#1E242B]'
              }`}
            >
              {m.id === 'listening' && <Headphones size={12} />}
              <span>{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Empty state */}
      {allCards.length === 0 ? (
        <div className="rounded-3xl border border-[#E8E1D5] bg-white p-10 text-center space-y-4 shadow-xs">
          <Sparkles size={34} className="mx-auto text-[#E09F3E]" />
          <h2 className="text-lg font-extrabold text-[#1E242B]">你的复习词库还是空的</h2>
          <p className="text-sm text-[#5B6470]">
            进入任意课程后词汇会自动加入；也可以一键导入 A0 入门高频词包立刻开始体验！
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={seedStarterPack}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#D94E3B] px-6 text-sm font-bold text-white hover:bg-[#B83B2A] cursor-pointer"
            >
              <span>一键导入 A0 高频词包</span>
            </button>
            <Link
              to="/vocab"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-[#C6E4D4] bg-[#E7F4EE] px-6 text-sm font-bold text-[#1E4D38] hover:border-[#2E7D5B]"
            >
              <BookMarked size={16} />
              <span>浏览 480 词主题词库</span>
            </Link>
          </div>
        </div>
      ) : !currentCard ? (
        <div className="rounded-3xl border border-[#C6E4D4] bg-[#F5FBF8] p-10 text-center space-y-3 shadow-xs">
          <CheckCircle2 size={42} className="mx-auto text-[#2E7D5B]" />
          <h2 className="text-xl font-extrabold text-[#1E4D38]">¡Todo al día! 今天已全部复习完！</h2>
          <p className="text-sm text-[#2E7D5B]">
            记忆曲线会自动在最佳时机提醒你再来复习。去学一节新课吧！
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Flip card */}
          <div
            className="flashcard-perspective cursor-pointer"
            onClick={() => setFlipped((f) => !f)}
          >
            <div className={`flashcard-inner relative min-h-[290px] w-full ${flipped ? 'is-flipped' : ''}`}>
              {/* Front */}
              <div className="flashcard-face absolute inset-0 flex flex-col items-center justify-between rounded-3xl border border-[#E8E1D5] bg-white p-7 text-center shadow-sm">
                <div className="flex w-full items-center justify-between text-xs font-bold text-[#737C88]">
                  <span className="rounded-full bg-[#FAF8F4] px-2.5 py-0.5 border border-[#E8E1D5]">
                    {currentCard.level}
                  </span>
                  <span>点击翻看答案 · Toca para girar</span>
                </div>

                <div className="space-y-3 my-auto">
                  {studyMode === 'es-zh' && (
                    <>
                      <p className="text-3xl sm:text-4xl font-extrabold text-[#1E242B]">
                        {currentCard.article && (
                          <span className="mr-2 text-xl font-bold text-[#D94E3B]">
                            {currentCard.article}
                          </span>
                        )}
                        {currentCard.es}
                      </p>
                      <p className="text-xs font-mono text-[#737C88]">{currentCard.ipa}</p>
                      <SpeakButton
                        text={currentCard.article ? `${currentCard.article} ${currentCard.es}` : currentCard.es}
                        showSlow
                        label="听发音"
                      />
                    </>
                  )}
                  {studyMode === 'zh-es' && (
                    <>
                      <p className="text-xs font-bold text-[#8A929E]">请回想对应的西班牙语：</p>
                      <p className="text-3xl font-extrabold text-[#1E242B]">{currentCard.zh}</p>
                    </>
                  )}
                  {studyMode === 'listening' && (
                    <>
                      <p className="text-xs font-bold text-[#8A929E]">听音频回想西语拼写和中文意思：</p>
                      <SpeakButton
                        text={currentCard.article ? `${currentCard.article} ${currentCard.es}` : currentCard.es}
                        size="lg"
                        variant="solid"
                        showSlow
                        label="播放音频"
                      />
                    </>
                  )}
                </div>

                <div className="text-xs text-[#8A929E]">
                  <RotateCcw size={13} className="inline mr-1" />
                  先自己默念一遍再翻卡，记忆效果提升 3 倍！
                </div>
              </div>

              {/* Back */}
              <div className="flashcard-face flashcard-back absolute inset-0 flex flex-col items-center justify-between rounded-3xl border border-[#D94E3B]/30 bg-[#FFFBF6] p-7 text-center shadow-sm">
                <div className="flex w-full items-center justify-between text-xs font-bold text-[#D94E3B]">
                  <span>{currentCard.level}</span>
                  <span>掌握程度 · 自评</span>
                </div>

                <div className="space-y-2.5 my-auto">
                  <p className="text-3xl font-extrabold text-[#1E242B]">
                    {currentCard.article && (
                      <span className="mr-1.5 text-xl text-[#D94E3B]">{currentCard.article}</span>
                    )}
                    {currentCard.es}
                  </p>
                  <p className="text-xl font-bold text-[#2E7D5B]">{currentCard.zh}</p>
                  <p className="text-xs text-[#737C88]">
                    {currentCard.ipa} · {currentCard.zhPhoneticHint}
                  </p>
                  <div className="pt-1">
                    <SpeakButton
                      text={currentCard.article ? `${currentCard.article} ${currentCard.es}` : currentCard.es}
                      showSlow
                      size="sm"
                      label="再听一遍"
                    />
                  </div>
                  <div className="mt-3 rounded-2xl border border-[#E8E1D5] bg-white px-4 py-3 text-left">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#1E242B]">{currentCard.exampleEs}</p>
                        <p className="text-xs text-[#5B6470]">{currentCard.exampleZh}</p>
                      </div>
                      <SpeakButton text={currentCard.exampleEs} size="sm" />
                    </div>
                  </div>
                </div>

                <div className="h-2" />
              </div>
            </div>
          </div>

          {/* Rating buttons */}
          {!flipped ? (
            <button
              type="button"
              onClick={() => setFlipped(true)}
              className="w-full h-12 rounded-full bg-[#1E242B] text-sm font-bold text-white shadow-sm hover:bg-[#323A44] cursor-pointer"
            >
              显示答案 / Ver respuesta
            </button>
          ) : (
            <div className="grid grid-cols-4 gap-2 animate-fade-in">
              {ratings.map((r) => (
                <button
                  key={r.q}
                  type="button"
                  onClick={() => handleRate(r.q)}
                  className={`flex flex-col items-center rounded-2xl border px-2 py-3 transition active:scale-95 cursor-pointer ${r.cls}`}
                >
                  <span className="text-sm font-extrabold">{r.label}</span>
                  <span className="text-[10px] opacity-75">{r.sub}</span>
                  <span className="mt-1 text-[11px] font-bold">
                    {previewIntervalLabel(currentCard, r.q)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

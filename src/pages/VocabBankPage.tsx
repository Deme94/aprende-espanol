import { useMemo, useState } from 'react';
import { BookMarked, Search, PlusCircle, CheckCircle2, Star } from 'lucide-react';
import { ALL_VOCAB_BANK_ITEMS, VOCAB_CATEGORIES } from '../data/vocabBank';
import { SpeakButton } from '../components/SpeakButton';
import { useProgress } from '../context/ProgressContext';
import type { CefrLevel, VocabItem } from '../types/curriculum';

export function VocabBankPage() {
  const { state, seedLessonVocab, toggleStar } = useProgress();
  const [selectedCatId, setSelectedCatId] = useState<string>(VOCAB_CATEGORIES[0].id);
  const [levelFilter, setLevelFilter] = useState<CefrLevel | 'ALL'>('ALL');
  const [query, setQuery] = useState('');
  const [addedBanner, setAddedBanner] = useState<string | null>(null);

  const activeCategory =
    VOCAB_CATEGORIES.find((c) => c.id === selectedCatId) ?? VOCAB_CATEGORIES[0];

  const displayedItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = q ? ALL_VOCAB_BANK_ITEMS : activeCategory.items;
    return base.filter((item) => {
      if (levelFilter !== 'ALL' && item.level !== levelFilter) return false;
      if (!q) return true;
      return (
        item.es.toLowerCase().includes(q) ||
        item.zh.toLowerCase().includes(q) ||
        item.exampleEs.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, levelFilter, query]);

  const toVocabItem = (item: (typeof ALL_VOCAB_BANK_ITEMS)[number]): VocabItem => ({
    id: item.id,
    es: item.es,
    article: item.article,
    gender: item.gender,
    pos: 'voc.',
    ipa: '',
    zhPhoneticHint: '',
    zh: item.zh,
    exampleEs: item.exampleEs,
    exampleZh: item.exampleZh,
  });

  const handleAddCategoryToSrs = () => {
    const grouped: Record<CefrLevel, VocabItem[]> = { A0: [], A1: [], A2: [], B1: [] };
    for (const item of activeCategory.items) {
      grouped[item.level].push(toVocabItem(item));
    }
    (['A0', 'A1', 'A2', 'B1'] as CefrLevel[]).forEach((lv) => {
      if (grouped[lv].length > 0) {
        seedLessonVocab(grouped[lv], `bank-${activeCategory.id}`, lv);
      }
    });
    setAddedBanner(`已将「${activeCategory.titleZh}」全部 ${activeCategory.items.length} 个词加入 SRS 复习库！`);
    setTimeout(() => setAddedBanner(null), 3500);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E7F4EE] px-3 py-1 text-xs font-bold text-[#2E7D5B]">
          <BookMarked size={13} />
          <span>Banco Temático · 480 个高频核心分类词汇库</span>
        </span>
        <h1 className="text-2xl font-extrabold text-[#1E242B] sm:text-3xl">
          主题词汇百科 · 16 大生活场景
        </h1>
        <p className="text-sm text-[#5B6470]">
          配合 42 节主课程里的词汇，总计覆盖 <strong className="text-[#1E242B]">850+ 个</strong> 西班牙本土真实高频词与表达，支持搜索、原声朗读和一键加入 SRS 闪卡复习。
        </p>
      </div>

      {/* Search & Level Filter */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E8E1D5] bg-white p-3.5 shadow-2xs">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A929E]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索全部 480 个词（支持中文或西语）…"
            className="w-full rounded-xl bg-[#FAF8F4] py-2.5 pl-10 pr-4 text-sm text-[#1E242B] outline-none focus:ring-2 focus:ring-[#D94E3B]/30"
          />
        </div>
        <div className="flex items-center gap-1.5">
          {(['ALL', 'A0', 'A1', 'A2', 'B1'] as const).map((lv) => (
            <button
              key={lv}
              type="button"
              onClick={() => setLevelFilter(lv)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                levelFilter === lv
                  ? 'bg-[#1E242B] text-white'
                  : 'bg-[#FAF8F4] text-[#5B6470] hover:bg-[#F3EEE5]'
              }`}
            >
              {lv === 'ALL' ? '全部' : lv}
            </button>
          ))}
        </div>
      </div>

      {/* Category pills */}
      {!query.trim() && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
          {VOCAB_CATEGORIES.map((cat) => {
            const active = cat.id === activeCategory.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCatId(cat.id)}
                className={`flex flex-col items-center gap-1 rounded-2xl border px-2 py-3 text-center transition cursor-pointer ${
                  active
                    ? 'border-[#D94E3B] bg-[#FCECE9] text-[#B83B2A] shadow-xs'
                    : 'border-[#E8E1D5] bg-white text-[#1E242B] hover:border-[#D94E3B]/40'
                }`}
              >
                <span className="text-xl">{cat.icon}</span>
                <span className="text-[11px] font-bold leading-tight">{cat.titleZh}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Active Category Header */}
      {!query.trim() && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8E1D5] bg-[#FFFBF6] px-5 py-4">
          <div>
            <h2 className="text-lg font-extrabold text-[#1E242B]">
              {activeCategory.icon} {activeCategory.titleZh}{' '}
              <span className="text-sm font-semibold text-[#D94E3B]">{activeCategory.titleEs}</span>
            </h2>
            <p className="text-xs text-[#5B6470]">{activeCategory.descriptionZh}</p>
          </div>
          <button
            type="button"
            onClick={handleAddCategoryToSrs}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#2E7D5B] px-5 text-xs font-bold text-white shadow-xs hover:bg-[#236348] cursor-pointer"
          >
            <PlusCircle size={15} />
            <span>整组加入 SRS 复习 (+{activeCategory.items.length})</span>
          </button>
        </div>
      )}

      {addedBanner && (
        <div className="flex items-center gap-2 rounded-xl border border-[#B8DCCB] bg-[#E7F4EE] px-4 py-2.5 text-xs font-bold text-[#2E7D5B] animate-fade-in">
          <CheckCircle2 size={16} />
          <span>{addedBanner}</span>
        </div>
      )}

      {/* Word Cards */}
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {displayedItems.map((item) => {
          const inSrs = Boolean(state.srsCards[item.id]);
          const starred = state.starredVocabIds.includes(item.id);
          const speakWord = item.article ? `${item.article} ${item.es}` : item.es;
          return (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E8E1D5] bg-white p-4 shadow-2xs transition hover:border-[#D94E3B]/40"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-[#FAF8F4] px-2 py-0.5 text-[10px] font-bold text-[#737C88] border border-[#E8E1D5]">
                        {item.level}
                      </span>
                      {item.article && (
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
                            item.gender === 'f'
                              ? 'bg-[#FCECE9] text-[#B83B2A]'
                              : 'bg-[#EBF0F7] text-[#3B527B]'
                          }`}
                        >
                          {item.article}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-lg font-extrabold text-[#1E242B]">{item.es}</p>
                    <p className="text-sm font-bold text-[#2E7D5B]">{item.zh}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleStar(toVocabItem(item), `bank-${selectedCatId}`, item.level)}
                    title={starred ? '已加入重点复习' : '收藏到 SRS'}
                    className="rounded-full p-1.5 text-[#8A929E] hover:bg-[#FDF5E6] cursor-pointer"
                  >
                    <Star size={17} className={starred ? 'fill-[#E09F3E] text-[#E09F3E]' : ''} />
                  </button>
                </div>

                <div className="mt-2.5 flex items-start justify-between gap-2 rounded-xl bg-[#FAF8F4] p-2.5">
                  <div>
                    <p className="text-xs font-semibold text-[#1E242B]">{item.exampleEs}</p>
                    <p className="text-[11px] text-[#5B6470]">{item.exampleZh}</p>
                  </div>
                  <SpeakButton text={item.exampleEs} size="sm" />
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between">
                <span className="text-[10px] font-semibold text-[#8A929E]">
                  {inSrs ? '✓ 已在 SRS 库' : ''}
                </span>
                <SpeakButton text={speakWord} showSlow size="sm" label="读单词" />
              </div>
            </div>
          );
        })}
      </div>

      {displayedItems.length === 0 && (
        <div className="rounded-2xl border border-[#E8E1D5] bg-white p-10 text-center text-sm text-[#5B6470]">
          没有找到匹配的词汇，换个关键词试试吧！
        </div>
      )}
    </div>
  );
}

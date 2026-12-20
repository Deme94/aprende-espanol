import React from 'react';
import { NavLink } from 'react-router-dom';
import { BookOpen, Layers, Table2, BarChart3, Flame, Sparkles, Snail, Users, Gamepad2, Volume2, VolumeX, Award } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import type { UiMode } from '../types/curriculum';
import { DailySessionBar } from './DailySessionBar';

const UI_MODES: { id: UiMode; label: string }[] = [
  { id: 'bilingual', label: '中+ES' },
  { id: 'es', label: 'ES' },
  { id: 'zh', label: '中文' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { state, displayStreak, dueCardsCount, patchSettings } = useProgress();

  const navItems = [
    { to: '/', labelEs: 'Cursos', labelZh: '课程', icon: BookOpen, badge: 0, showMobile: true },
    { to: '/exams', labelEs: 'Exámenes', labelZh: '考试', icon: Award, badge: 0, showMobile: true },
    { to: '/games', labelEs: 'Juegos', labelZh: '闯关', icon: Gamepad2, badge: 0, showMobile: true },
    { to: '/tutor', labelEs: 'Con Profe', labelZh: '互动', icon: Users, badge: 0, showMobile: true },
    { to: '/review', labelEs: 'Repaso', labelZh: '复习', icon: Layers, badge: dueCardsCount, showMobile: true },
    { to: '/conjugation', labelEs: 'Verbos', labelZh: '变位', icon: Table2, badge: 0, showMobile: false },
    { to: '/progress', labelEs: 'Progreso', labelZh: '进度', icon: BarChart3, badge: 0, showMobile: true },
  ];

  const getLabel = (es: string, zh: string) => {
    if (state.settings.uiMode === 'es') return es;
    if (state.settings.uiMode === 'zh') return zh;
    return `${es} · ${zh}`;
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#1E242B] pb-20 md:pb-10">
      <header className="sticky top-0 z-40 border-b border-[#E8E1D5] bg-[#FAF8F4]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <NavLink to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D94E3B] text-lg font-extrabold text-white shadow-sm">
              Ñ
            </div>
            <div className="leading-tight">
              <div className="text-sm font-extrabold tracking-tight text-[#1E242B] sm:text-base">
                HolaChino <span className="text-[#D94E3B]">· 西语通</span>
              </div>
              <div className="hidden text-[11px] font-medium text-[#5B6470] sm:block">
                Español de España · A0 → B1
              </div>
            </div>
          </NavLink>

          <nav className="hidden md:flex items-center gap-1 rounded-full border border-[#E8E1D5] bg-white p-1 shadow-2xs">
            {navItems.map(({ to, labelEs, labelZh, icon: Icon, badge }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `relative inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                    isActive
                      ? 'bg-[#D94E3B] text-white shadow-xs'
                      : 'text-[#5B6470] hover:bg-[#F3EEE5] hover:text-[#1E242B]'
                  }`
                }
              >
                <Icon size={14} />
                <span>{getLabel(labelEs, labelZh)}</span>
                {badge > 0 && (
                  <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E09F3E] px-1 text-[10px] font-bold text-white">
                    {badge > 99 ? '99+' : badge}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                patchSettings({ soundEffects: state.settings.soundEffects === false })
              }
              title={state.settings.soundEffects === false ? '开启答题音效' : '关闭答题音效'}
              className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E8E1D5] bg-white text-[#5B6470] hover:text-[#1E242B] cursor-pointer"
            >
              {state.settings.soundEffects === false ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
            <button
              type="button"
              onClick={() =>
                patchSettings({ speechRate: state.settings.speechRate === 1.0 ? 0.7 : 1.0 })
              }
              title="Cambiar velocidad de voz / 切换默认语速"
              className={`hidden sm:inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-xs font-semibold transition cursor-pointer ${
                state.settings.speechRate === 0.7
                  ? 'border-[#D94E3B] bg-[#FCECE9] text-[#B83B2A]'
                  : 'border-[#E8E1D5] bg-white text-[#5B6470] hover:text-[#1E242B]'
              }`}
            >
              <Snail size={13} />
              <span>{state.settings.speechRate === 0.7 ? '0.7x' : '1.0x'}</span>
            </button>

            <div className="hidden sm:inline-flex rounded-full border border-[#E8E1D5] bg-white p-0.5">
              {UI_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => patchSettings({ uiMode: m.id })}
                  className={`rounded-full px-2 py-1 text-[11px] font-semibold transition cursor-pointer ${
                    state.settings.uiMode === m.id
                      ? 'bg-[#1E242B] text-white'
                      : 'text-[#5B6470] hover:text-[#1E242B]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center gap-1 rounded-full bg-[#FDF5E6] px-2.5 py-1 text-xs font-bold text-[#9C6615] border border-[#F2E0BC]">
              <Flame size={14} className="text-[#E09F3E]" />
              <span>{displayStreak}</span>
            </div>

            <div className="inline-flex items-center gap-1 rounded-full bg-[#E7F4EE] px-2.5 py-1 text-xs font-bold text-[#2E7D5B] border border-[#C6E4D4]">
              <Sparkles size={13} />
              <span>{state.xp}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <DailySessionBar />
        {children}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E8E1D5] bg-white/95 backdrop-blur-md md:hidden">
        <div className="grid grid-cols-6 px-1 py-1.5">
          {navItems.filter((n) => n.showMobile).map(({ to, labelZh, icon: Icon, badge }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `relative flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition ${
                  isActive ? 'text-[#D94E3B]' : 'text-[#5B6470]'
                }`
              }
            >
              <span className="relative">
                <Icon size={20} />
                {badge > 0 && (
                  <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D94E3B] px-1 text-[9px] font-bold text-white">
                    {badge > 99 ? '99+' : badge}
                  </span>
                )}
              </span>
              <span>{labelZh}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}

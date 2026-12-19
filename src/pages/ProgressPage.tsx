import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Download,
  Upload,
  Trash2,
  CheckCircle2,
  Volume2,
  Flame,
  Sparkles,
  AlertTriangle,
  Award,
  Users,
  ArrowRight,
} from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { COURSES } from '../data/curriculum';
import { getTodayKey } from '../store/progressStore';
import { subscribeToVoices, speakSpanish } from '../utils/speech';
import { AUDIO_CLIP_COUNT } from '../data/audioManifest';

export function ProgressPage() {
  const {
    state,
    displayStreak,
    clearMistake,
    patchSettings,
    getExportJson,
    importJson,
    resetAll,
  } = useProgress();

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return subscribeToVoices(setVoices);
  }, []);

  // Last 7 days XP bar chart
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const dt = new Date();
    dt.setDate(dt.getDate() - (6 - i));
    const key = getTodayKey(dt);
    const label = `${dt.getMonth() + 1}/${dt.getDate()}`;
    return { key, label, xp: state.dailyXpByDate[key] ?? 0 };
  });
  const maxXp = Math.max(state.settings.dailyGoalXp, ...last7Days.map((d) => d.xp), 10);

  const mistakesList = Object.values(state.mistakes).sort((a, b) => b.lastSeenAt - a.lastSeenAt);

  const handleExport = () => {
    const json = getExportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `holachino-progreso-${getTodayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg({ ok: true, text: '进度备份文件已导出下载！' });
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importJson(String(reader.result || ''));
      if (res.ok) {
        setStatusMsg({ ok: true, text: '备份已成功恢复！所有课程进度和复习卡已同步。' });
      } else {
        setStatusMsg({ ok: false, text: res.error || '导入失败' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = () => {
    if (window.confirm('确定要清空所有本地学习进度和复习卡片吗？建议先导出备份。')) {
      resetAll();
      setStatusMsg({ ok: true, text: '所有学习进度已重置。' });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-1">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E7F4EE] px-3 py-1 text-xs font-bold text-[#2E7D5B]">
          <BarChart3 size={13} />
          <span>Progreso y Ajustes · 学习进度与设置</span>
        </span>
        <h1 className="text-2xl font-extrabold text-[#1E242B]">学习统计、错题本与备份</h1>
      </div>

      {/* Overview Stats */}
      <div className="grid gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#E8E1D5] bg-white p-4">
          <Sparkles size={18} className="text-[#2E7D5B]" />
          <div className="mt-2 text-2xl font-extrabold text-[#1E242B]">{state.xp}</div>
          <div className="text-xs text-[#5B6470]">累计 XP 经验值</div>
        </div>
        <div className="rounded-2xl border border-[#E8E1D5] bg-white p-4">
          <Flame size={18} className="text-[#E09F3E]" />
          <div className="mt-2 text-2xl font-extrabold text-[#1E242B]">{displayStreak} 天</div>
          <div className="text-xs text-[#5B6470]">当前连续 · 最长 {state.streak.longest} 天</div>
        </div>
        <div className="rounded-2xl border border-[#E8E1D5] bg-white p-4">
          <CheckCircle2 size={18} className="text-[#D94E3B]" />
          <div className="mt-2 text-2xl font-extrabold text-[#1E242B]">
            {Object.keys(state.completedLessons).length}
          </div>
          <div className="text-xs text-[#5B6470]">已完成课程</div>
        </div>
        <div className="rounded-2xl border border-[#E8E1D5] bg-white p-4">
          <AlertTriangle size={18} className="text-[#3B527B]" />
          <div className="mt-2 text-2xl font-extrabold text-[#1E242B]">
            {Object.keys(state.srsCards).length}
          </div>
          <div className="text-xs text-[#5B6470]">SRS 词卡总数</div>
        </div>
      </div>

      {/* 7-day chart & CEFR progress */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-3xl border border-[#E8E1D5] bg-white p-5 shadow-xs">
          <h2 className="text-base font-extrabold text-[#1E242B]">最近 7 天学习活跃度 (XP)</h2>
          <div className="mt-5 flex h-40 items-end justify-between gap-2">
            {last7Days.map((day) => {
              const pct = Math.max(4, Math.round((day.xp / maxXp) * 100));
              return (
                <div key={day.key} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="text-[11px] font-bold text-[#5B6470]">{day.xp}</span>
                  <div className="flex h-28 w-full items-end rounded-xl bg-[#F3EEE5] p-1">
                    <div
                      className={`w-full rounded-lg transition-all ${
                        day.xp >= state.settings.dailyGoalXp ? 'bg-[#2E7D5B]' : 'bg-[#D94E3B]'
                      }`}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-[#737C88]">{day.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl border border-[#E8E1D5] bg-white p-5 shadow-xs space-y-4">
          <h2 className="text-base font-extrabold text-[#1E242B]">各等级课程完成进度</h2>
          {COURSES.map((c) => {
            const lessons = c.units.flatMap((u) => u.lessons);
            const done = lessons.filter((l) => Boolean(state.completedLessons[l.id])).length;
            const pct = Math.round((done / lessons.length) * 100);
            return (
              <div key={c.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[#1E242B]">
                    {c.level} · {c.titleZh}
                  </span>
                  <span className="text-[#5B6470]">
                    {done}/{lessons.length} ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F3EEE5]">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${pct}%`, backgroundColor: c.accentColor }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Real Level Accreditation Map */}
      <div className="rounded-3xl border border-[#E8E1D5] bg-white p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-base font-extrabold text-[#1E242B]">
              <Award size={18} className="text-[#C9821E]" />
              <span>真实等级认证地图 · Acreditación Real (A0 → B1)</span>
            </h2>
            <p className="text-xs text-[#5B6470]">
              集齐“全部自学课 + 全部外教口语验收 + 通过等级模拟考试 (≥75%)”，即可真正点亮该等级认证徽章。
            </p>
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {COURSES.map((c) => {
            const lessons = c.units.flatMap((u) => u.lessons);
            const doneLessons = lessons.filter((l) => Boolean(state.completedLessons[l.id])).length;
            const doneTutors = c.units.filter((u) => state.tutorSessions[u.id]?.validated).length;
            const exam = state.examResults[c.level];
            const accredited =
              doneLessons === lessons.length &&
              doneTutors === c.units.length &&
              Boolean(exam?.passed);
            return (
              <div
                key={c.id}
                className={`rounded-2xl border p-4 space-y-3 ${
                  accredited
                    ? 'border-[#2E7D5B] bg-[#F5FBF8]'
                    : 'border-[#E8E1D5] bg-[#FAF8F4]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="rounded-full px-2.5 py-0.5 text-xs font-extrabold"
                      style={{ backgroundColor: c.badgeBg, color: c.accentColor }}
                    >
                      {c.level}
                    </span>
                    <span className="text-sm font-extrabold text-[#1E242B]">{c.titleZh}</span>
                  </div>
                  {accredited && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#2E7D5B] px-2.5 py-0.5 text-[10px] font-bold text-white">
                      <Award size={11} /> 已认证
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-xl bg-white p-2 border border-[#E8E1D5]">
                    <div className="text-[10px] text-[#737C88]">自学课</div>
                    <div className="font-extrabold text-[#1E242B]">
                      {doneLessons}/{lessons.length}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white p-2 border border-[#E8E1D5]">
                    <div className="text-[10px] text-[#737C88]">口语验收</div>
                    <div className="font-extrabold text-[#1E242B]">
                      {doneTutors}/{c.units.length}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white p-2 border border-[#E8E1D5]">
                    <div className="text-[10px] text-[#737C88]">等级考试</div>
                    <div
                      className={`font-extrabold ${
                        exam?.passed ? 'text-[#2E7D5B]' : 'text-[#1E242B]'
                      }`}
                    >
                      {exam ? `${exam.bestScore}%${exam.passed ? ' ✓' : ''}` : '未考'}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    to={`/exam/${c.level}`}
                    className="inline-flex items-center gap-1 rounded-full bg-[#1E242B] px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#D94E3B]"
                  >
                    <Award size={12} />
                    <span>{exam?.passed ? '重考检测' : '去考试'}</span>
                  </Link>
                  <Link
                    to={`/tutor/${c.units[0].id}`}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E8E1D5] bg-white px-3.5 py-1.5 text-[11px] font-bold text-[#1E242B] hover:border-[#D94E3B]"
                  >
                    <Users size={12} />
                    <span>互动强化</span>
                    <ArrowRight size={11} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mistakes Notebook */}
      <div className="rounded-3xl border border-[#E8E1D5] bg-white p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-[#1E242B]">
            错题本 · Cuaderno de errores ({mistakesList.length})
          </h2>
        </div>

        {mistakesList.length === 0 ? (
          <p className="rounded-2xl bg-[#FAF8F4] p-5 text-center text-sm text-[#5B6470]">
            太棒了！目前没有未巩固的错题记录。
          </p>
        ) : (
          <div className="space-y-2.5">
            {mistakesList.map((m) => (
              <div
                key={m.id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-[#E8E1D5] bg-[#FAF8F4] p-4"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#FCECE9] px-2 py-0.5 text-[10px] font-bold text-[#B83B2A]">
                      {m.level} · 错 {m.count} 次
                    </span>
                    <span className="text-sm font-bold text-[#1E242B]">{m.prompt}</span>
                  </div>
                  <p className="text-xs text-[#5B6470]">
                    你的答案：<span className="line-through text-[#B83B2A]">{m.userAnswer}</span> · 正确：
                    <strong className="text-[#2E7D5B]">{m.expectedAnswer}</strong>
                  </p>
                  <p className="text-xs text-[#737C88]">{m.explanationZh}</p>
                </div>
                <button
                  type="button"
                  onClick={() => clearMistake(m.id)}
                  className="rounded-full border border-[#C6E4D4] bg-[#E7F4EE] px-3 py-1.5 text-xs font-bold text-[#2E7D5B] hover:bg-[#D3ECE0] cursor-pointer"
                >
                  已掌握
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Voice & Backup Settings */}
      <div className="rounded-3xl border border-[#E8E1D5] bg-white p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-[#1E242B]">语音偏好与数据备份</h2>
          <span className="rounded-full bg-[#E7F4EE] px-3 py-1 text-[11px] font-bold text-[#2E7D5B]">
            ✓ 已内置 {AUDIO_CLIP_COUNT} 条西班牙原生配音 (es-ES)
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#5B6470]">朗读引擎（彻底告别英语口音！）</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => patchSettings({ audioEngine: 'native' })}
                className={`flex-1 rounded-xl border px-3 py-2.5 text-xs font-bold transition cursor-pointer ${
                  (state.settings.audioEngine ?? 'native') === 'native'
                    ? 'border-[#2E7D5B] bg-[#E7F4EE] text-[#1E4D38]'
                    : 'border-[#E8E1D5] bg-[#FAF8F4] text-[#5B6470]'
                }`}
              >
                🇪🇸 西班牙原生配音（推荐 · Elvira &amp; Álvaro）
              </button>
              <button
                type="button"
                onClick={() => patchSettings({ audioEngine: 'browser' })}
                className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition cursor-pointer ${
                  state.settings.audioEngine === 'browser'
                    ? 'border-[#1E242B] bg-[#1E242B] text-white'
                    : 'border-[#E8E1D5] bg-[#FAF8F4] text-[#5B6470]'
                }`}
              >
                浏览器语音
              </button>
            </div>
            <div className="flex gap-2 pt-1">
              <select
                value={state.settings.preferredVoiceURI}
                disabled={(state.settings.audioEngine ?? 'native') === 'native'}
                onChange={(e) => patchSettings({ preferredVoiceURI: e.target.value })}
                className="flex-1 rounded-xl border border-[#E8E1D5] bg-[#FAF8F4] px-3 py-2.5 text-xs font-semibold text-[#1E242B] outline-none disabled:opacity-50"
              >
                <option value="">自动选择最佳西班牙语语音（绝不回退英语）</option>
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() =>
                  speakSpanish('¡Hola! ¿Cómo estás? Vamos a aprender español.', {
                    rate: state.settings.speechRate,
                    engine: state.settings.audioEngine ?? 'native',
                    voiceURI: state.settings.preferredVoiceURI || undefined,
                  })
                }
                className="inline-flex items-center gap-1 rounded-xl bg-[#FCECE9] px-3 text-xs font-bold text-[#B83B2A] hover:bg-[#F8DAD4] cursor-pointer"
              >
                <Volume2 size={15} />
                <span>试听</span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-[#5B6470]">每日学习目标 (XP)</label>
            <div className="flex gap-2">
              {[30, 60, 100, 150].map((goal) => (
                <button
                  key={goal}
                  type="button"
                  onClick={() => patchSettings({ dailyGoalXp: goal })}
                  className={`flex-1 rounded-xl border py-2 text-xs font-bold transition cursor-pointer ${
                    state.settings.dailyGoalXp === goal
                      ? 'border-[#1E242B] bg-[#1E242B] text-white'
                      : 'border-[#E8E1D5] bg-[#FAF8F4] text-[#5B6470] hover:border-[#D94E3B]'
                  }`}
                >
                  {goal} XP
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-[#F3EEE5] pt-4">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#1E242B] px-5 text-xs font-bold text-white hover:bg-[#323A44] cursor-pointer"
          >
            <Download size={15} />
            <span>导出进度备份 (JSON)</span>
          </button>

          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleImport}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[#E8E1D5] bg-white px-5 text-xs font-bold text-[#1E242B] hover:border-[#D94E3B] cursor-pointer"
          >
            <Upload size={15} />
            <span>导入备份恢复</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-xs font-bold text-[#B83B2A] hover:bg-[#FCECE9] cursor-pointer"
          >
            <Trash2 size={14} />
            <span>清空进度</span>
          </button>
        </div>

        {statusMsg && (
          <p
            className={`text-xs font-bold ${statusMsg.ok ? 'text-[#2E7D5B]' : 'text-[#B83B2A]'}`}
          >
            {statusMsg.text}
          </p>
        )}
      </div>
    </div>
  );
}

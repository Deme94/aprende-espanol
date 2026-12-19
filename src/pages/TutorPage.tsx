import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Users,
  CheckCircle2,
  Clock,
  GraduationCap,
  Eye,
  MessageCircle,
  AlertTriangle,
  Sparkles,
  Award,
  ArrowLeft,
  Save,
} from 'lucide-react';
import { COURSES } from '../data/curriculum';
import { getTutorSessionByUnitId, TUTOR_SESSIONS } from '../data/tutorSessions';
import { useProgress } from '../context/ProgressContext';
import { SpeakButton } from '../components/SpeakButton';
import type { CefrLevel } from '../types/curriculum';

type ViewMode = 'student' | 'teacher';

export function TutorPage() {
  const { unitId } = useParams<{ unitId?: string }>();
  const navigate = useNavigate();
  const { state, saveTutorValidation } = useProgress();

  const activeSession =
    (unitId ? getTutorSessionByUnitId(unitId) : undefined) ?? TUTOR_SESSIONS[0];

  const [levelFilter, setLevelFilter] = useState<CefrLevel>(activeSession.level);
  const [viewMode, setViewMode] = useState<ViewMode>('student');
  const [checkedCriteria, setCheckedCriteria] = useState<Record<string, boolean>>({});
  const [teacherNote, setTeacherNote] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);

  const savedRecord = state.tutorSessions[activeSession.unitId];

  useEffect(() => {
    setLevelFilter(activeSession.level);
    setCheckedCriteria(savedRecord?.checkedCriteria ?? {});
    setTeacherNote(savedRecord?.teacherNote ?? '');
    setSavedBanner(false);
    // Keep student mode default when switching units so prompts stay spoiler-free
    setViewMode('student');
  }, [activeSession.unitId]); // eslint-disable-line react-hooks/exhaustive-deps

  const levelUnits = COURSES.find((c) => c.level === levelFilter)?.units ?? [];

  const getUnitLessonStatus = (uId: string) => {
    const unit = COURSES.flatMap((c) => c.units).find((u) => u.id === uId);
    if (!unit) return { done: 0, total: 0 };
    const done = unit.lessons.filter((l) => Boolean(state.completedLessons[l.id])).length;
    return { done, total: unit.lessons.length };
  };

  const allChecked = activeSession.rubricCriteria.every((c) => Boolean(checkedCriteria[c.id]));

  const handleSave = (validated: boolean) => {
    saveTutorValidation({
      unitId: activeSession.unitId,
      checkedCriteria,
      teacherNote: teacherNote.trim(),
      validated,
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3500);
  };

  const unitLessonStatus = getUnitLessonStatus(activeSession.unitId);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCECE9] px-3 py-1 text-xs font-bold text-[#B83B2A]">
            <Users size={13} />
            <span>Con Profe 🇪🇸 · 西班牙语伴侣/外教互动强化</span>
          </span>
          <h1 className="text-2xl font-extrabold text-[#1E242B] sm:text-3xl">
            每单元口语强化与真人口语验收
          </h1>
          <p className="max-w-2xl text-sm text-[#5B6470]">
            平时你可以 100% 独立自学；每学完一个单元，花 10–15 分钟和你的西班牙语老公/老师一起练这一课，由他打分验证，确保学到的水平真实能开口！
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E1D5] bg-white px-4 py-2 text-xs font-semibold text-[#5B6470] hover:border-[#D94E3B] hover:text-[#B83B2A]"
        >
          <ArrowLeft size={14} />
          <span>返回课程</span>
        </Link>
      </div>

      {/* Level filter & unit selector */}
      <div className="rounded-3xl border border-[#E8E1D5] bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {COURSES.map((course) => {
            const doneCount = course.units.filter(
              (u) => state.tutorSessions[u.id]?.validated
            ).length;
            return (
              <button
                key={course.level}
                type="button"
                onClick={() => {
                  setLevelFilter(course.level);
                  const firstUnit = course.units[0];
                  if (firstUnit) navigate(`/tutor/${firstUnit.id}`);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                  levelFilter === course.level
                    ? 'bg-[#1E242B] text-white'
                    : 'border border-[#E8E1D5] bg-[#FAF8F4] text-[#5B6470] hover:border-[#D94E3B]/50'
                }`}
              >
                <span>{course.level}</span>
                <span className="opacity-75">
                  ({doneCount}/{course.units.length})
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {levelUnits.map((unit) => {
            const session = getTutorSessionByUnitId(unit.id);
            const rec = state.tutorSessions[unit.id];
            const ls = getUnitLessonStatus(unit.id);
            const selected = unit.id === activeSession.unitId;
            return (
              <button
                key={unit.id}
                type="button"
                onClick={() => navigate(`/tutor/${unit.id}`)}
                className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition cursor-pointer ${
                  selected
                    ? 'border-[#D94E3B] bg-[#FFF8F6] ring-1 ring-[#D94E3B]'
                    : 'border-[#E8E1D5] bg-[#FAF8F4] hover:border-[#D94E3B]/40 hover:bg-white'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold text-[#5B6470]">
                    Unidad {unit.order}
                  </span>
                  {rec?.validated ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F4EE] px-2 py-0.5 text-[10px] font-bold text-[#2E7D5B]">
                      <CheckCircle2 size={11} /> 已验收
                    </span>
                  ) : (
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#737C88] border border-[#E8E1D5]">
                      待练习
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-sm font-bold text-[#1E242B] line-clamp-1">
                  {session?.titleZh ?? unit.titleZh}
                </p>
                <p className="mt-1 text-[11px] text-[#737C88]">
                  自学课完成：{ls.done}/{ls.total}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Session Card */}
      <div className="rounded-3xl border border-[#E8E1D5] bg-white p-5 sm:p-7 shadow-xs space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F3EEE5] pb-5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#FCECE9] px-2.5 py-0.5 text-xs font-extrabold text-[#B83B2A]">
                {activeSession.level} · {activeSession.unitId.toUpperCase()}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B6470]">
                <Clock size={13} /> 约 {activeSession.estimatedMinutes} 分钟
              </span>
              <span className="rounded-full bg-[#FAF8F4] px-2.5 py-0.5 text-[11px] font-semibold text-[#5B6470] border border-[#E8E1D5]">
                自学进度：{unitLessonStatus.done}/{unitLessonStatus.total}
              </span>
              {savedRecord?.validated && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F4EE] px-2.5 py-0.5 text-xs font-bold text-[#2E7D5B]">
                  <Award size={13} /> 老师已验收 ({savedRecord.sessionsCount} 次)
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E242B]">
              {activeSession.titleZh}
            </h2>
            <p className="text-sm font-semibold text-[#D94E3B]">{activeSession.titleEs}</p>
          </div>

          {/* Mode Toggle */}
          <div className="inline-flex rounded-full border border-[#E8E1D5] bg-[#FAF8F4] p-1">
            <button
              type="button"
              onClick={() => setViewMode('student')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                viewMode === 'student'
                  ? 'bg-[#1E242B] text-white shadow-xs'
                  : 'text-[#5B6470] hover:text-[#1E242B]'
              }`}
            >
              <Eye size={14} />
              <span>学生视角</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('teacher')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                viewMode === 'teacher'
                  ? 'bg-[#D94E3B] text-white shadow-xs'
                  : 'text-[#5B6470] hover:text-[#1E242B]'
              }`}
            >
              <GraduationCap size={14} />
              <span>Vista Profesor 🇪🇸</span>
            </button>
          </div>
        </div>

        {/* STUDENT VIEW */}
        {viewMode === 'student' && (
          <div className="space-y-6 animate-fade-in">
            <div className="rounded-2xl border border-[#C6E4D4] bg-[#F5FBF8] p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#2E7D5B]">
                <Sparkles size={15} />
                <span>今天的互动任务 · Tu misión de hoy</span>
              </div>
              <p className="text-sm leading-relaxed text-[#1E4D38]">
                {activeSession.studentBriefZh}
              </p>
              <p className="text-xs italic text-[#2E7D5B]/80">{activeSession.studentBriefEs}</p>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-extrabold text-[#1E242B]">
                救命锦囊 · 随时可以开口说的句子
              </h3>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {activeSession.usefulPhrases.map((phrase, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#E8E1D5] bg-[#FAF8F4] px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#1E242B]">{phrase.es}</p>
                      <p className="text-xs text-[#5B6470]">{phrase.zh}</p>
                    </div>
                    <SpeakButton text={phrase.es} showSlow size="sm" />
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E8E1D5] bg-white p-5 space-y-2">
              <h3 className="text-sm font-extrabold text-[#1E242B]">
                本单元老师验收标准（达成即可通关 ✅）
              </h3>
              <ul className="space-y-2">
                {activeSession.rubricCriteria.map((c) => {
                  const done = Boolean(savedRecord?.checkedCriteria?.[c.id]);
                  return (
                    <li
                      key={c.id}
                      className="flex items-start gap-2.5 text-sm text-[#1E242B]"
                    >
                      <CheckCircle2
                        size={17}
                        className={`mt-0.5 shrink-0 ${
                          done ? 'text-[#2E7D5B]' : 'text-[#C4BDB1]'
                        }`}
                      />
                      <div>
                        <span className="font-semibold">{c.labelZh}</span>
                        <span className="ml-2 text-xs text-[#737C88]">({c.labelEs})</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#F2E0BC] bg-[#FDF5E6] p-5 space-y-1.5">
              <p className="text-xs font-extrabold text-[#7D5310]">
                🌟 真实生活小挑战 · Reto en la vida real
              </p>
              <p className="text-sm font-semibold text-[#5C3D0C]">
                {activeSession.realLifeChallengeZh}
              </p>
              <p className="text-xs italic text-[#7D5310]/80">{activeSession.realLifeChallengeEs}</p>
            </div>

            <div className="rounded-2xl border border-dashed border-[#D94E3B]/40 bg-[#FFF8F6] p-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#5B6470]">
                🔒 老师的提问脚本、情景剧本和易错提示已隐藏（避免提前剧透！）。轮到你的西班牙语老公/老师接过手机时，点击切换：
              </p>
              <button
                type="button"
                onClick={() => setViewMode('teacher')}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#D94E3B] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#B83B2A] cursor-pointer"
              >
                <GraduationCap size={14} />
                <span>Abrir Vista Profesor 🇪🇸</span>
              </button>
            </div>
          </div>
        )}

        {/* TEACHER VIEW (Spanish husband / tutor guide) */}
        {viewMode === 'teacher' && (
          <div className="space-y-6 animate-fade-in">
            <div className="rounded-2xl border border-[#E8E1D5] bg-[#1E242B] p-5 text-white space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#F2B5A7]">
                Guía rápida para el profesor / pareja española
              </p>
              <p className="text-sm leading-relaxed text-white/90">
                Habla a ritmo natural (pero claro). No interrumpas cada pequeño fallo: usa{' '}
                <strong>reformulación</strong> (repite su frase correctamente de forma amable y natural) para que gane confianza.
              </p>
            </div>

            {/* Warm-up Questions */}
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 text-base font-extrabold text-[#1E242B]">
                <MessageCircle size={17} className="text-[#D94E3B]" />
                <span>1. Calentamiento y preguntas guía (5 min)</span>
              </h3>
              <div className="space-y-2.5">
                {activeSession.warmUpQuestions.map((q, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-[#E8E1D5] bg-[#FAF8F4] p-4 space-y-1.5"
                  >
                    <p className="text-sm font-bold text-[#1E242B]">
                      {idx + 1}. {q.qEs}
                    </p>
                    <p className="text-xs text-[#2E7D5B] font-semibold">
                      Objetivo / esperado: {q.expectedHintEs}
                    </p>
                    <p className="text-xs text-[#737C88]">提示：{q.focusZh}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Role-play */}
            <div className="rounded-2xl border border-[#C5D4EC] bg-[#F4F7FB] p-5 space-y-3">
              <div>
                <span className="rounded-full bg-[#4A5F8A] px-2.5 py-0.5 text-[10px] font-bold text-white">
                  2. ROLE-PLAY REAL (5–8 min)
                </span>
                <h3 className="mt-2 text-base font-extrabold text-[#1E242B]">
                  {activeSession.roleplay.scenarioEs}
                </h3>
                <p className="text-xs text-[#5B6470]">{activeSession.roleplay.scenarioZh}</p>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2 text-xs">
                <div className="rounded-xl bg-white p-3 border border-[#DCE4F0]">
                  <span className="font-bold text-[#2E7D5B]">Papel de ella:</span>{' '}
                  {activeSession.roleplay.studentRoleEs}
                </div>
                <div className="rounded-xl bg-white p-3 border border-[#DCE4F0]">
                  <span className="font-bold text-[#4A5F8A]">Tu papel:</span>{' '}
                  {activeSession.roleplay.teacherRoleEs}
                </div>
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-[#3B527B]">Tus frases para disparar la conversación:</p>
                {activeSession.roleplay.teacherPrompts.map((p, i) => (
                  <p
                    key={i}
                    className="rounded-xl bg-white px-3.5 py-2 text-sm font-medium text-[#1E242B] border border-[#DCE4F0]"
                  >
                    “{p}”
                  </p>
                ))}
              </div>
            </div>

            {/* Watch out for Chinese learners */}
            <div className="rounded-2xl border border-[#F2E0BC] bg-[#FDF5E6] p-5 space-y-2.5">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#7D5310]">
                <AlertTriangle size={16} />
                <span>3. Qué vigilar (errores típicos de sinohablantes)</span>
              </h3>
              <ul className="space-y-2 text-xs leading-relaxed text-[#5C3D0C]">
                {activeSession.watchOutForChineseLearners.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="font-bold text-[#C9821E]">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Rubric & Validation */}
            <div className="rounded-2xl border border-[#E8E1D5] bg-white p-5 space-y-4">
              <h3 className="text-base font-extrabold text-[#1E242B]">
                4. Rúbrica de validación del profesor
              </h3>
              <div className="space-y-2.5">
                {activeSession.rubricCriteria.map((c) => {
                  const checked = Boolean(checkedCriteria[c.id]);
                  return (
                    <label
                      key={c.id}
                      className={`flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition ${
                        checked
                          ? 'border-[#2E7D5B] bg-[#E7F4EE]'
                          : 'border-[#E8E1D5] bg-[#FAF8F4] hover:border-[#D94E3B]/40'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setCheckedCriteria((prev) => ({
                            ...prev,
                            [c.id]: e.target.checked,
                          }))
                        }
                        className="mt-0.5 h-4 w-4 accent-[#2E7D5B]"
                      />
                      <div className="text-sm">
                        <p className="font-bold text-[#1E242B]">{c.labelEs}</p>
                        <p className="text-xs text-[#5B6470]">{c.labelZh}</p>
                      </div>
                    </label>
                  );
                })}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#5B6470]">
                  Notas del profesor (opcional: palabras que le costaron o mini-deberes):
                </label>
                <textarea
                  rows={2}
                  value={teacherNote}
                  onChange={(e) => setTeacherNote(e.target.value)}
                  placeholder="Ej.: Muy fluida en el café, practicar un poco más la doble RR y 'quince vs cincuenta'."
                  className="w-full rounded-xl border border-[#E8E1D5] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1E242B] outline-none focus:border-[#D94E3B] focus:bg-white"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => handleSave(false)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#E8E1D5] bg-white px-4 text-xs font-bold text-[#5B6470] hover:border-[#1E242B] hover:text-[#1E242B] cursor-pointer"
                >
                  <Save size={14} />
                  <span>Guardar borrador</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSave(true)}
                  className={`inline-flex h-11 items-center gap-2 rounded-full px-6 text-sm font-bold text-white shadow-sm transition cursor-pointer ${
                    allChecked
                      ? 'bg-[#2E7D5B] hover:bg-[#236348]'
                      : 'bg-[#D94E3B] hover:bg-[#B83B2A]'
                  }`}
                >
                  <CheckCircle2 size={17} />
                  <span>
                    {allChecked
                      ? 'Validar unidad superada (+50 XP)'
                      : 'Marcar sesión practicada (+50 XP)'}
                  </span>
                </button>
              </div>

              {savedBanner && (
                <p className="text-xs font-bold text-[#2E7D5B] animate-fade-in">
                  ¡Sesión guardada! El progreso oral de esta unidad ha quedado registrado.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

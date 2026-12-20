import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Shuffle, Sparkles } from 'lucide-react';
import type { CefrLevel } from '../types/curriculum';
import { useProgress } from '../context/ProgressContext';
import { buildAdaptiveCoursePractice } from '../utils/exerciseGenerator';
import { buildDailyPlan } from '../utils/dailyPlan';
import { ExerciseRunner } from '../components/ExerciseRunner';

export function PracticePage() {
  const { level } = useParams<{ level: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const isDailyMode = searchParams.get('daily') === '1';

  const safeLevel = (
    level === 'A0' || level === 'A1' || level === 'A2' || level === 'B1' ? level : 'A0'
  ) as CefrLevel;
  const { state, awardXp, logSkillActivity } = useProgress();
  const [sessionNum, setSessionNum] = useState(1);

  const dailyPlan = useMemo(
    () => (isDailyMode ? buildDailyPlan(state) : null),
    [isDailyMode, state]
  );

  const exercises = useMemo(
    () => buildAdaptiveCoursePractice(safeLevel, state, 15),
    [safeLevel, sessionNum] // eslint-disable-line react-hooks/exhaustive-deps
  );

  return (
    <div className="mx-auto max-w-3xl space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E1D5] bg-white px-4 py-1.5 text-xs font-semibold text-[#5B6470] hover:border-[#D94E3B] hover:text-[#B83B2A]"
        >
          <ArrowLeft size={14} />
          <span>返回课程</span>
        </Link>
        <button
          type="button"
          onClick={() => setSessionNum((n) => n + 1)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E1D5] bg-white px-4 py-1.5 text-xs font-bold text-[#1E242B] hover:border-[#D94E3B] cursor-pointer"
        >
          <Shuffle size={14} />
          <span>换一组 15 题随机特训</span>
        </button>
      </div>

      <div className="rounded-3xl border border-[#E8E1D5] bg-white p-5 shadow-xs space-y-1.5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E7F4EE] px-3 py-0.5 text-[11px] font-bold text-[#2E7D5B]">
          <Sparkles size={12} />
          <span>Entrenamiento Adaptativo · 智能混合强化</span>
        </span>
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#1E242B]">
          {safeLevel} 综合强化训练（第 {sessionNum} 组 · 15 题）
        </h1>
        <p className="text-xs text-[#5B6470]">
          自动优先抽取你的<strong>错题本</strong>和<strong>到期 SRS 单词</strong>，混合听音6选1、语境填空、连词成句、闪电配对与语法题，答错自动排到队尾直到学会！
        </p>
      </div>

      <ExerciseRunner
        lessonId={`practice-${safeLevel}-${sessionNum}`}
        level={safeLevel}
        exercises={exercises}
        roundLabel={`${safeLevel} 智能特训 #${sessionNum}`}
        requireMasteryScore={80}
        draftRoute={`/practice/${safeLevel}${isDailyMode ? '?daily=1' : ''}`}
        draftLabelZh={`${safeLevel} 智能混合特训`}
        dailyNextAction={
          isDailyMode && dailyPlan
            ? dailyPlan.nextTask && dailyPlan.nextTask.id !== 'practice'
              ? {
                  label: `继续今日下一步：${dailyPlan.nextTask.shortLabelZh}`,
                  onClick: () => navigate(dailyPlan.nextTask!.to),
                }
              : {
                  label: dailyPlan.allDone ? '🎉 返回首页领 +60 XP' : '返回今日路线',
                  onClick: () => navigate('/'),
                }
            : undefined
        }
        onComplete={(score) => {
          awardXp(score >= 80 ? 50 : 25);
          logSkillActivity('practice', 1);
        }}
        onNextRound={() => setSessionNum((n) => n + 1)}
        nextRoundLabel="再来一组全新 15 题"
      />
    </div>
  );
}

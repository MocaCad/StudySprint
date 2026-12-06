import { Flame, Snowflake, Zap } from 'lucide-react';
import { Link } from 'wouter';
import { dayKey, lastNDays, levelOf, streakOf, useGame, type GameState } from '@/lib/gamify';

export function useGameSummary() {
  const game = useGame();
  const today = dayKey();
  const xpToday = game.xpByDay[today] ?? 0;
  const streak = streakOf(game, today);
  const doneToday = xpToday > 0;
  return { game, today, xpToday, streak, doneToday, goalMet: xpToday >= game.xpGoal, level: levelOf(game.totalXp) };
}

/** Flame that is lit once today's streak is safe and grey while it is still at risk. */
export function StreakFlame({ streak, lit, size = 22 }: { streak: number; lit: boolean; size?: number }) {
  return <span className={`streak-flame ${lit ? 'is-lit' : ''}`} title={lit ? 'Streak safe for today' : 'Study today to keep the streak'}>
    <Flame size={size} strokeWidth={2.2} fill={lit ? 'currentColor' : 'none'} />
    <span className="tabular-nums">{streak}</span>
  </span>;
}

/** Ring showing today's XP against the daily goal. */
export function XpRing({ xp, goal, size = 92 }: { xp: number; goal: number; size?: number }) {
  const r = size / 2 - 7; const c = 2 * Math.PI * r; const pct = Math.min(1, xp / goal);
  return <div className="xp-ring" style={{ width: size, height: size }} data-testid="xp-ring">
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
      <circle cx={size / 2} cy={size / 2} r={r} className="xp-ring-track" strokeWidth={8} fill="none" />
      <circle cx={size / 2} cy={size / 2} r={r} className={`xp-ring-fill ${pct >= 1 ? 'is-done' : ''}`} strokeWidth={8} fill="none" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`} />
    </svg>
    <div className="xp-ring-label"><strong className="tabular-nums">{xp}</strong><span>/ {goal} XP</span></div>
  </div>;
}

const WEEKDAY = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

/** Last seven days: lit if studied, icy if a streak freeze covered it. */
export function WeekStrip({ game }: { game: GameState }) {
  const days = lastNDays(7);
  return <div className="week-strip" data-testid="week-strip">
    {days.map((key) => {
      const [y, m, d] = key.split('-').map(Number);
      const studied = (game.xpByDay[key] ?? 0) > 0 || game.carried.includes(key);
      const frozen = !studied && game.frozenDays.includes(key);
      const isToday = key === dayKey();
      return <div key={key} className={`week-day ${studied ? 'is-done' : ''} ${frozen ? 'is-frozen' : ''} ${isToday ? 'is-today' : ''}`} title={key}>
        <span className="week-day-dot">{studied ? <Flame size={13} fill="currentColor" /> : frozen ? <Snowflake size={13} /> : null}</span>
        <span className="week-day-label">{WEEKDAY[new Date(y, m - 1, d).getDay()]}</span>
      </div>;
    })}
  </div>;
}

/** Compact streak + XP chip for the top bar. */
export function GameChip() {
  const { streak, doneToday, xpToday, game } = useGameSummary();
  return <Link href="/learn" className="game-chip" data-testid="game-chip" aria-label={`${streak}-day streak, ${xpToday} of ${game.xpGoal} XP today`}>
    <StreakFlame streak={streak} lit={doneToday} size={16} />
    <span className="game-chip-xp"><Zap size={14} fill="currentColor" /><span className="tabular-nums">{xpToday}</span><span className="hidden sm:inline">/{game.xpGoal}</span></span>
  </Link>;
}

/** The big panel on Today and Learn: streak, freezes, daily goal, level and week. */
export function GamePanel({ compact = false }: { compact?: boolean }) {
  const { game, xpToday, streak, doneToday, goalMet, level } = useGameSummary();
  const message = goalMet ? 'Daily goal done. Anything more is a bonus.'
    : doneToday ? `${game.xpGoal - xpToday} XP to your daily goal.`
      : streak > 0 ? `Your ${streak}-day streak ends tonight unless you study.` : 'One lesson today starts a streak.';
  return <section className={`game-panel ${compact ? 'is-compact' : ''}`} data-testid="game-panel">
    <div className="game-panel-main">
      <div className="game-streak">
        <StreakFlame streak={streak} lit={doneToday} size={compact ? 30 : 38} />
        <div><p className="game-streak-label">day streak</p><p className="game-streak-note">{message}</p></div>
      </div>
      <XpRing xp={xpToday} goal={game.xpGoal} size={compact ? 84 : 96} />
    </div>
    <WeekStrip game={game} />
    <div className="game-panel-foot">
      <span className="game-pill" title="A streak freeze covers one missed day automatically. Earn one every 7 days of streak (hold up to 2)."><Snowflake size={14} /> {game.freezes} freeze{game.freezes === 1 ? '' : 's'}</span>
      <span className="game-pill"><Zap size={14} /> Level {level.level}</span>
      <span className="game-level-bar" aria-label={`${level.into} of ${level.need} XP to the next level`}><span style={{ width: `${(level.into / level.need) * 100}%` }} /></span>
      <span className="text-xs text-muted-foreground tabular-nums">{game.totalXp} XP total</span>
    </div>
  </section>;
}

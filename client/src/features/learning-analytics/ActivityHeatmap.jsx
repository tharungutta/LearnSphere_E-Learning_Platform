import { useEffect, useState } from 'react';
import { get } from '../../api/client';
import { SpotlightCard } from '../../components/Brand';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function ActivityHeatmap() {
  const [data, setData] = useState({ days: [], stats: { activeDays: 0, currentStreak: 0, longestStreak: 0, totalStudyMinutes: 0 } });
  const [view, setView] = useState('month'); // 'month' | 'year'

  useEffect(() => {
    get('/api/activity/heatmap').then(setData).catch(() => {});
  }, []);

  const map = new Map((data.days || []).map((d) => [d.dateKey, d]));
  const today = new Date();
  const currentMonthTitle = today.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const year = today.getFullYear();
  const monthIdx = today.getMonth();
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
  const firstWeekday = new Date(year, monthIdx, 1).getDay();

  const monthCells = [];
  for (let b = 0; b < firstWeekday; b++) monthCells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(Date.UTC(year, monthIdx, d));
    const key = dt.toISOString().slice(0, 10);
    const entry = map.get(key);
    const count = entry?.activityCount || 0;
    const level =
      count >= 6 ? 'bg-teal text-white'
      : count >= 4 ? 'bg-accent text-white'
      : count >= 2 ? 'bg-sky-400 text-slate-950'
      : count >= 1 ? 'bg-sky-200 dark:bg-sky-900 text-ink'
      : 'bg-sunken/70 text-muted';
    monthCells.push({
      day: d,
      key,
      count,
      mins: Math.round((entry?.studySeconds || 0) / 60),
      level,
      isToday: d === today.getDate(),
    });
  }

  // Build full 52-week (364-day) GitHub-style calendar ending today
  const weeks = [];
  for (let w = 51; w >= 0; w--) {
    const col = [];
    for (let d = 6; d >= 0; d--) {
      const date = new Date(today.getTime() - (w * 7 + d) * 86400000);
      const key = date.toISOString().slice(0, 10);
      const entry = map.get(key);
      const count = entry?.activityCount || 0;
      const level =
        count >= 6 ? 'bg-teal'
        : count >= 4 ? 'bg-accent'
        : count >= 2 ? 'bg-sky-400'
        : count >= 1 ? 'bg-sky-200 dark:bg-sky-900'
        : 'bg-sunken/70';
      col.push({
        key,
        label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        count,
        level,
        month: date.getMonth(),
        dayOfMonth: date.getDate(),
        mins: Math.round((entry?.studySeconds || 0) / 60),
      });
    }
    weeks.push(col);
  }

  return (
    <SpotlightCard className="p-6 space-y-4 w-full">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display font-bold text-lg">
            {view === 'month' ? `${currentMonthTitle} Learning Activity` : '365-Day Learning Activity Heatmap'}
          </h3>
          <p className="text-xs text-muted">
            {data.stats.activeDays} active days • Current streak: {data.stats.currentStreak}d • Longest: {data.stats.longestStreak}d • {data.stats.totalStudyMinutes} min studied
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-xl border border-line p-0.5 bg-sunken/50 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setView('month')}
              className={`px-2.5 py-1 rounded-lg transition ${view === 'month' ? 'bg-accent text-white' : 'text-muted hover:text-ink'}`}
            >
              This Month
            </button>
            <button
              type="button"
              onClick={() => setView('year')}
              className={`px-2.5 py-1 rounded-lg transition ${view === 'year' ? 'bg-accent text-white' : 'text-muted hover:text-ink'}`}
            >
              365 Days
            </button>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-[10px] text-muted">
            <span>Less</span>
            <span className="w-3 h-3 rounded-sm bg-sunken/70" />
            <span className="w-3 h-3 rounded-sm bg-sky-200 dark:bg-sky-900" />
            <span className="w-3 h-3 rounded-sm bg-sky-400" />
            <span className="w-3 h-3 rounded-sm bg-accent" />
            <span className="w-3 h-3 rounded-sm bg-teal" />
            <span>More</span>
          </div>
        </div>
      </div>

      {view === 'month' ? (
        <div className="space-y-2">
          <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-bold text-muted">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <span key={d}>{d}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {monthCells.map((cell, idx) =>
              cell ? (
                <div
                  key={cell.key}
                  title={`${cell.key}: ${cell.count} activities (${cell.mins} min)`}
                  className={`p-2 rounded-xl text-center transition ${cell.level} ${cell.isToday ? 'ring-2 ring-[#364BE8] font-extrabold' : ''}`}
                >
                  <p className="text-xs">{cell.day}</p>
                  <p className="text-[10px] opacity-80">{cell.mins > 0 ? `${cell.mins}m` : '—'}</p>
                </div>
              ) : (
                <div key={`empty-${idx}`} />
              )
            )}
          </div>
        </div>
      ) : (
      /* Full-Width Month-Wise GitHub Contribution Grid */
      <div className="w-full overflow-x-auto pb-1">
        <div className="min-w-[820px] w-full space-y-2">
          {/* Unclipped Full Month Labels */}
          <div className="grid grid-cols-[32px_repeat(52,minmax(0,1fr))] gap-1 text-[11px] text-muted font-semibold h-4">
            <span />
            {weeks.map((col, idx) => {
              const firstDay = col[0];
              const prevFirst = idx > 0 ? weeks[idx - 1][0] : null;
              const showMonth = idx === 0 || firstDay.month !== prevFirst?.month;
              return (
                <span key={idx} className="relative overflow-visible">
                  {showMonth && (
                    <span className="absolute left-0 top-0 whitespace-nowrap">
                      {MONTHS[firstDay.month]}
                    </span>
                  )}
                </span>
              );
            })}
          </div>

          {/* 7-Row Weekday Matrix */}
          <div className="grid grid-cols-[32px_repeat(52,minmax(0,1fr))] gap-1">
            <div className="grid grid-rows-7 gap-1 text-[10px] text-muted pr-1">
              <span /><span>Mon</span><span /><span>Wed</span><span /><span>Fri</span><span />
            </div>
            {weeks.map((col, wi) => (
              <div key={wi} className="grid grid-rows-7 gap-1">
                {col.map((c) => (
                  <div
                    key={c.key}
                    title={`${c.label}: ${c.count} activities (${c.mins} min)`}
                    className={`w-full aspect-square rounded-[3px] ${c.level} transition-transform hover:scale-125`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      )}
    </SpotlightCard>
  );
}

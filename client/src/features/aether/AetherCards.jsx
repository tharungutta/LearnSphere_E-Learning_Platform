import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { animate } from 'animejs';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import {
  ArrowUpRight, Flame, Sparkles, Terminal, Database, Compass,
  Award, Layers, Play, CheckCircle2, RotateCw
} from 'lucide-react';

function AnimatedNumber({ value = 0, suffix = '' }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) {
      if (ref.current) ref.current.textContent = `${Number(value || 0).toLocaleString()}${suffix}`;
      return;
    }
    const obj = { v: 0 };
    const anim = animate(obj, {
      v: Number(value) || 0,
      duration: 800,
      ease: 'outExpo',
      onUpdate: () => {
        if (ref.current) ref.current.textContent = `${Math.round(obj.v).toLocaleString()}${suffix}`;
      },
    });
    return () => anim?.pause?.();
  }, [value, suffix, reduced]);
  return <span ref={ref} className="tabular-nums">0{suffix}</span>;
}

/* 1. Course Progress Card — Radial SVG ring + module count */
export function CourseProgressCard({ percent = 0, enrolledCount = 0 }) {
  const r = 28;
  const circ = 2 * Math.PI * r;
  const dash = circ - (Math.min(100, Math.max(0, percent)) / 100) * circ;
  return (
    <div className="p-5 rounded-2xl bg-[var(--ae-surface)] border border-[var(--ae-border)] flex items-center justify-between gap-4">
      <div className="space-y-1">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--ae-muted)]">Course Mastery</p>
        <p className="font-display font-extrabold text-3xl text-[var(--ae-ink)]">
          <AnimatedNumber value={percent} suffix="%" />
        </p>
        <p className="text-xs text-[var(--ae-muted)]">{enrolledCount} active {enrolledCount === 1 ? 'track' : 'tracks'}</p>
      </div>
      <svg width="72" height="72" viewBox="0 0 72 72" className="-rotate-90 shrink-0">
        <circle cx="36" cy="36" r={r} fill="none" stroke="var(--ae-stone)" strokeWidth="6" />
        <motion.circle
          cx="36" cy="36" r={r} fill="none" stroke="var(--ae-cobalt)" strokeWidth="6" strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: dash }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    </div>
  );
}

/* 2. Study Streak Card — Custom flame sculpture + 7-day strip */
export function StudyStreakCard({ streak = 0, week = [] }) {
  const days = week.length ? week : ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((l, i) => ({ day: i, label: l, minutes: 0 }));
  return (
    <div className="p-5 rounded-2xl bg-[var(--ae-stone)]/60 border border-[var(--ae-border)] space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--ae-muted)]">Study Cadence</p>
          <p className="font-display font-extrabold text-3xl text-[var(--ae-ink)] mt-0.5">
            <AnimatedNumber value={streak} suffix="d" />
          </p>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-[#FF926F]/20 text-[#FF926F] flex items-center justify-center">
          <Flame className="w-6 h-6" />
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {days.map((d, idx) => (
          <div key={d.day ?? idx} className="text-center space-y-1">
            <div className={`h-2.5 rounded-full ${d.minutes > 0 ? 'bg-[#FF926F]' : 'bg-[var(--ae-ink)]/10'}`} />
            <span className="text-[10px] font-semibold text-[var(--ae-muted)]">{String(d.label || '').slice(0, 1)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* 3. XP Card — Dimensional rank emblem + level bar */
export function XPCard({ xp = 0 }) {
  const level = Math.floor(xp / 250) + 1;
  const pct = Math.round(((xp % 250) / 250) * 100);
  return (
    <div className="p-5 rounded-2xl bg-[#101626] text-[#FAF9F5] border border-white/10 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#C7F36B]">Experience</p>
          <p className="font-display font-extrabold text-3xl mt-0.5">
            <AnimatedNumber value={xp} suffix=" XP" />
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-lg bg-[#C7F36B] text-[#101626] text-xs font-extrabold">LVL {level}</span>
      </div>
      <div className="space-y-1">
        <div className="h-2 rounded-full bg-white/15 overflow-hidden">
          <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8 }} className="h-full bg-[#C7F36B]" />
        </div>
        <p className="text-[11px] text-white/65">{250 - (xp % 250)} XP to Level {level + 1}</p>
      </div>
    </div>
  );
}

/* 4. Flashcards Card — 3-layer physical deck stack with interactive flip */
export function FlashcardsCard({ dueCards = 0 }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className="relative pt-2 pl-2">
      <div aria-hidden="true" className="absolute inset-0 top-0 left-0 right-2 bottom-2 rounded-2xl bg-[var(--ae-stone)] border border-[var(--ae-border)]" />
      <motion.div
        whileTap={{ scale: 0.98 }}
        onClick={() => setFlipped((f) => !f)}
        className="relative p-5 rounded-2xl bg-[var(--ae-surface)] text-[var(--ae-ink)] border border-[var(--ae-border)] cursor-pointer space-y-2 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--ae-cobalt)]">SM-2 Deck</span>
          <RotateCw className="w-3.5 h-3.5 text-[var(--ae-muted)]" />
        </div>
        {!flipped ? (
          <>
            <p className="font-display font-extrabold text-3xl text-[var(--ae-ink)]"><AnimatedNumber value={dueCards} /></p>
            <p className="text-xs text-[var(--ae-muted)]">Cards due for active recall today</p>
          </>
        ) : (
          <div className="py-1">
            <p className="text-xs font-semibold">Tap Review to start spaced repetition</p>
            <Link to="/flashcards" onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1 text-xs font-bold text-[var(--ae-cobalt)] mt-2 hover:underline">
              Open Flashcards <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  );
}

/* 5. Continue Learning Card — Cinematic thumbnail + progress bar */
export function ContinueLearningCard({ item }) {
  if (!item) {
    return (
      <div className="p-6 rounded-2xl bg-[var(--ae-surface)] border border-[var(--ae-border)] flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--ae-cobalt)]">Continue Learning</span>
          <h3 className="font-display font-bold text-xl">Start your first engineering track</h3>
          <p className="text-xs text-[var(--ae-muted)] max-w-md">Enroll in any English or Telugu course to unlock cross-device video timestamp resume.</p>
        </div>
        <Link to="/courses" className="px-5 py-2.5 rounded-xl bg-[var(--ae-cobalt)] text-white text-xs font-bold shrink-0 inline-flex items-center gap-1.5">
          Browse Catalog <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }
  const mins = Math.floor((item.positionSec || 0) / 60);
  return (
    <div className="p-5 rounded-2xl bg-[var(--ae-surface)] border border-[var(--ae-border)] flex flex-col sm:flex-row items-center gap-5">
      <img src={item.thumbnail} alt={item.courseTitle} className="w-full sm:w-44 h-28 object-cover rounded-xl shrink-0 border border-[var(--ae-border)]" />
      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[var(--ae-cobalt)]">
          <Play className="w-3 h-3 fill-current" /> Resume at {mins}m
        </div>
        <h3 className="font-display font-bold text-lg truncate">{item.courseTitle}</h3>
        <p className="text-xs text-[var(--ae-muted)] truncate">{item.lessonTitle}</p>
        <div className="pt-1">
          <Link to={`/learn/${item.courseSlug}`} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#101626] text-[#FAF9F5] dark:bg-[#364BE8] text-xs font-bold">
            Resume Lesson <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

/* 6. Daily Coding Challenge Card — Terminal aesthetic + difficulty */
export function DailyChallengeCard({ challenge }) {
  return (
    <div className="p-5 rounded-2xl bg-[var(--ae-surface)] border-2 border-[#FF926F]/60 space-y-3 relative overflow-hidden">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FF926F]">
          <Terminal className="w-3.5 h-3.5" /> Daily Challenge
        </span>
        <span className="px-2.5 py-0.5 rounded-md bg-[#C7F36B] text-[#101626] text-[11px] font-extrabold">
          +{challenge?.xpReward || 50} XP
        </span>
      </div>
      <h3 className="font-display font-bold text-lg">{challenge?.title || 'Daily Algorithm Problem'}</h3>
      <p className="text-xs text-[var(--ae-muted)] line-clamp-2">{challenge?.description || 'Solve today’s curated challenge against hidden test cases.'}</p>
      <div className="flex items-center justify-between pt-1">
        <span className="text-[11px] font-semibold capitalize text-[var(--ae-muted)]">{challenge?.difficulty || 'medium'} • {challenge?.category || 'Algorithms'}</span>
        <Link to="/challenges" className="px-4 py-2 rounded-xl bg-[#FF926F] text-[#101626] text-xs font-extrabold inline-flex items-center gap-1">
          Solve <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}

/* 7. AI Tutor Card — Neural SVG + suggested prompts */
export function AITutorCard() {
  return (
    <div className="p-5 rounded-2xl bg-[var(--ae-cobalt)] text-white space-y-3">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#C7F36B]">
          <Sparkles className="w-3.5 h-3.5" /> AI Personal Tutor
        </span>
        <span className="text-[10px] font-semibold opacity-80">EN • TE • HI</span>
      </div>
      <h3 className="font-display font-bold text-lg">Socratic Doubt Resolution</h3>
      <div className="flex flex-wrap gap-1.5">
        {['Explain SQL JOINs', 'Java 21 Records', 'Debug Recursion'].map((p) => (
          <Link key={p} to="/ai-tutor" className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-medium transition">
            {p}
          </Link>
        ))}
      </div>
    </div>
  );
}

/* 8. Code Studio Card — Dark syntax preview */
export function CodeStudioCard() {
  return (
    <div className="p-5 rounded-2xl bg-[#101626] text-[#FAF9F5] border border-white/10 space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-mono font-bold text-[#C7F36B]">Main.java • Java 21</span>
        <Link to="/code-studio" className="text-[#FF926F] font-bold hover:underline inline-flex items-center gap-1">
          Open IDE <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
      <pre className="font-mono text-[11px] bg-black/35 p-3 rounded-xl text-sky-200 overflow-hidden leading-relaxed">{`var track = "Aether Studio";\nSystem.out.println("Ready: " + track);`}</pre>
    </div>
  );
}

/* 9. SQL Lab Card — Relational table preview */
export function SQLLabCard() {
  return (
    <div className="p-5 rounded-2xl bg-[var(--ae-surface)] border border-[var(--ae-border)] space-y-3">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--ae-cobalt)]">
          <Database className="w-3.5 h-3.5" /> Visual SQL Lab
        </span>
        <span className="text-[11px] font-semibold text-[var(--ae-muted)]">15 Topics • 7 DBs</span>
      </div>
      <div className="rounded-xl border border-[var(--ae-border)] overflow-hidden text-[11px] font-mono">
        <div className="grid grid-cols-3 bg-[var(--ae-stone)]/70 px-3 py-1.5 font-bold">
          <span>student</span><span>course</span><span>grade</span>
        </div>
        <div className="grid grid-cols-3 px-3 py-1.5 border-t border-[var(--ae-border)]">
          <span>Aarav</span><span>Java 21</span><span className="text-emerald-600 font-bold">A+</span>
        </div>
      </div>
      <Link to="/sql-lab" className="inline-flex items-center gap-1 text-xs font-bold text-[var(--ae-cobalt)] hover:underline">
        Launch Query Lab <ArrowUpRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}

/* 10. Roadmap Card — Connected skill-node SVG */
export function RoadmapCard({ roadmap }) {
  return (
    <div className="p-5 rounded-2xl bg-[var(--ae-surface)] border border-[var(--ae-border)] space-y-3">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--ae-cobalt)]">
          <Compass className="w-3.5 h-3.5" /> Career Roadmap
        </span>
        <span className="text-xs font-extrabold">{roadmap?.progressPercent || 0}%</span>
      </div>
      <h3 className="font-display font-bold text-base truncate">{roadmap?.targetRole || 'Java Full Stack Developer'}</h3>
      <div className="flex items-center gap-2 py-1">
        {[1, 2, 3, 4].map((n, i) => (
          <div key={n} className="flex items-center flex-1 last:flex-none">
            <span className={`w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center ${i === 0 ? 'bg-[var(--ae-cobalt)] text-white' : 'bg-[var(--ae-stone)] text-[var(--ae-ink)]'}`}>
              {n}
            </span>
            {i < 3 && <div className="h-0.5 flex-1 bg-[var(--ae-border)] mx-1" />}
          </div>
        ))}
      </div>
      <Link to="/roadmaps" className="inline-flex items-center gap-1 text-xs font-bold text-[var(--ae-cobalt)] hover:underline">
        Open Skill Graph <ArrowUpRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}

/* 11. Learning Analytics Card — Recharts AreaChart */
export function LearningAnalyticsCard({ week = [], totalMinutes = 0 }) {
  return (
    <div className="p-5 rounded-2xl bg-[var(--ae-surface)] border border-[var(--ae-border)] space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--ae-muted)]">Weekly Velocity</p>
          <h3 className="font-display font-bold text-lg">{totalMinutes} min studied</h3>
        </div>
        <span className="px-2.5 py-1 rounded-lg bg-[#C7F36B]/50 text-[#101626] text-[11px] font-bold">7-Day Trend</span>
      </div>
      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={week}>
            <defs>
              <linearGradient id="aetherArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#364BE8" stopOpacity={0.45} />
                <stop offset="95%" stopColor="#364BE8" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="#94A3B8" />
            <YAxis tick={{ fontSize: 11 }} stroke="#94A3B8" />
            <Tooltip />
            <Area type="monotone" dataKey="minutes" stroke="#364BE8" strokeWidth={2.5} fill="url(#aetherArea)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/* 12. Achievement Card — 3D medallion badge + milestone */
export function AchievementCard({ xp = 0, certificates = [] }) {
  const rank = xp >= 1000 ? 'Principal Scholar' : xp >= 400 ? 'Systems Builder' : 'Rising Engineer';
  return (
    <div className="p-5 rounded-2xl bg-[var(--ae-stone)]/70 border border-[var(--ae-border)] flex items-center gap-4">
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#364BE8] to-[#101626] text-[#C7F36B] flex items-center justify-center shadow-md shrink-0">
        <Award className="w-7 h-7" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--ae-muted)]">Current Standing</p>
        <p className="font-display font-bold text-base leading-snug text-[var(--ae-ink)]">{rank}</p>
        <p className="text-xs text-[var(--ae-muted)] flex items-center gap-1 mt-0.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-[var(--ae-cobalt)]" /> {certificates.length} verified certificates
        </p>
      </div>
    </div>
  );
}

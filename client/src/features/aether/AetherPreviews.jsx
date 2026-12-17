import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'motion/react';
import { Sun, Moon, ArrowRight, Sparkles, BookOpen, Calendar, Layers } from 'lucide-react';
import './aetherTokens.css';
import AetherBackground from './AetherBackground';
import {
  CourseProgressCard, StudyStreakCard, XPCard, FlashcardsCard,
  ContinueLearningCard, DailyChallengeCard, AITutorCard, CodeStudioCard,
  SQLLabCard, RoadmapCard, LearningAnalyticsCard, AchievementCard,
} from './AetherCards';
import ActivityHeatmap from '../learning-analytics/ActivityHeatmap';
import { get } from '../../api/client';
import { toggleTheme } from '../../store/slices';

function useAetherDashboardData() {
  const { user } = useSelector((s) => s.auth);
  const [dash, setDash] = useState(null);
  const [cont, setCont] = useState(null);
  const [daily, setDaily] = useState(null);
  const [fc, setFc] = useState({ dueCards: 0 });
  const [roadmap, setRoadmap] = useState(null);

  useEffect(() => {
    if (!user) return;
    get('/api/me/dashboard').then(setDash).catch(() => {});
    get('/api/progress/continue-learning').then((r) => setCont(r.items?.[0] || null)).catch(() => {});
    get('/api/challenges/daily').then((r) => setDaily(r.challenge || null)).catch(() => {});
    get('/api/flashcards/statistics').then((r) => setFc(r.stats || { dueCards: 0 })).catch(() => {});
    get('/api/roadmaps/my-roadmaps').then((r) => setRoadmap(r.roadmaps?.[0] || null)).catch(() => {});
  }, [user]);

  return { user, dash, cont, daily, fc, roadmap };
}

function PreviewTopBar({ activeConcept }) {
  const theme = useSelector((s) => s.ui.theme);
  const dispatch = useDispatch();
  const concepts = [
    { id: 1, to: '/preview/aether-1', label: '1. Editorial' },
    { id: 2, to: '/preview/aether-2', label: '2. Canvas' },
    { id: 3, to: '/preview/aether-3', label: '3. Atelier' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--ae-border)] bg-[var(--ae-bg)]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to="/" className="font-display font-extrabold text-lg tracking-tight flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-[#364BE8] text-[#C7F36B] flex items-center justify-center text-xs font-black">Æ</span>
            <span>Aether Studio</span>
          </Link>
          <span className="hidden md:inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--ae-stone)] text-[var(--ae-ink)]">
            Design Preview
          </span>
        </div>

        <nav className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {concepts.map((c) => (
            <Link
              key={c.id}
              to={c.to}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                activeConcept === c.id
                  ? 'bg-[#101626] text-[#FAF9F5] dark:bg-[#364BE8]'
                  : 'text-[var(--ae-muted)] hover:bg-[var(--ae-stone)]/60'
              }`}
            >
              {c.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => dispatch(toggleTheme())}
            aria-label="Toggle theme"
            className="p-2 rounded-xl border border-[var(--ae-border)] bg-[var(--ae-surface)] hover:opacity-85"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-[#C7F36B]" /> : <Moon className="w-4 h-4" />}
          </button>
          <Link to="/dashboard" className="hidden sm:inline-flex px-3 py-1.5 rounded-xl border border-[var(--ae-border)] text-xs font-semibold">
            Exit Preview
          </Link>
        </div>
      </div>
    </header>
  );
}

/* ============================================================================
   CONCEPT 1 — SCULPTURAL EDITORIAL
   Large editorial typography, spatial art, asymmetric content, elevated panels
============================================================================ */
export function AetherConcept1() {
  const { user, dash, cont, daily, fc, roadmap } = useAetherDashboardData();
  const firstName = (user?.name || 'Learner').split(' ')[0];

  return (
    <AetherBackground variant="editorial">
      <PreviewTopBar activeConcept={1} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
        {/* Viewport 1: Editorial Hero Command Center */}
        <section className="grid lg:grid-cols-12 gap-8 items-end border-b border-[var(--ae-border)] pb-10">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--ae-cobalt)]">
              Concept 01 • Sculptural Editorial
            </p>
            <h1 className="font-display font-extrabold text-4xl sm:text-6xl tracking-tight leading-[1.03]">
              Welcome back, <span className="underline decoration-[#C7F36B] decoration-4 underline-offset-8">{firstName}</span>.
            </h1>
            <p className="text-sm sm:text-base text-[var(--ae-muted)] max-w-xl">
              Your engineering studio is ready. Resume your active track, solve today’s algorithm, or sharpen concepts in SQL & Java 21 Labs.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link to={cont ? `/learn/${cont.courseSlug}` : '/courses'} className="px-6 py-3 rounded-xl bg-[#364BE8] text-white text-xs font-bold inline-flex items-center gap-2 shadow-sm">
                {cont ? 'Resume Active Lesson' : 'Explore Courses'} <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/ai-tutor" className="px-5 py-3 rounded-xl bg-[var(--ae-stone)] text-[var(--ae-ink)] text-xs font-bold">
                Ask AI Tutor
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid sm:grid-cols-2 gap-4">
            <XPCard xp={dash?.xp ?? user?.xp ?? 0} />
            <CourseProgressCard percent={dash?.overallProgressPercent || 0} enrolledCount={(dash?.courses || []).length} />
            <StudyStreakCard streak={dash?.streak || 0} week={dash?.week || []} />
            <FlashcardsCard dueCards={fc.dueCards || 0} />
          </div>
        </section>

        {/* Viewport 2: Continue & Practice (Asymmetric Composition) */}
        <section className="space-y-4">
          <h2 className="font-display font-bold text-2xl">Continue & Practice</h2>
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-5">
              <ContinueLearningCard item={cont} />
              <div className="grid sm:grid-cols-2 gap-5">
                <CodeStudioCard />
                <SQLLabCard />
              </div>
            </div>
            <div className="lg:col-span-5 space-y-5">
              <DailyChallengeCard challenge={daily} />
              <AITutorCard />
            </div>
          </div>
        </section>

        {/* Viewport 3: Learning Intelligence */}
        <section className="space-y-4">
          <h2 className="font-display font-bold text-2xl">Learning Intelligence</h2>
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 min-w-0">
              <LearningAnalyticsCard week={dash?.week || []} totalMinutes={dash?.totalMinutesWeek || 0} />
            </div>
            <div className="lg:col-span-7 min-w-0">
              <ActivityHeatmap />
            </div>
          </div>
        </section>

        {/* Viewport 4: Growth & Achievement */}
        <section className="grid md:grid-cols-2 gap-6 pb-8">
          <RoadmapCard roadmap={roadmap} />
          <AchievementCard xp={dash?.xp ?? user?.xp ?? 0} certificates={dash?.certificates || []} />
        </section>
      </main>
    </AetherBackground>
  );
}

/* ============================================================================
   CONCEPT 2 — INTERACTIVE LEARNING CANVAS
   Architectural grid, reactive spotlight, command-rail widgets & data displays
============================================================================ */
export function AetherConcept2() {
  const { user, dash, cont, daily, fc, roadmap } = useAetherDashboardData();
  const firstName = (user?.name || 'Learner').split(' ')[0];

  return (
    <AetherBackground variant="canvas">
      <PreviewTopBar activeConcept={2} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Viewport 1: Canvas Command Strip */}
        <section className="p-6 sm:p-8 rounded-3xl bg-[var(--ae-surface)] border border-[var(--ae-border)] shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[var(--ae-cobalt)]">
                Concept 02 // Interactive Learning Canvas
              </span>
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl mt-1">
                {firstName}’s Learning Telemetry
              </h1>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link to="/java-lab" className="px-4 py-2 rounded-xl bg-[#C7F36B] text-[#101626] text-xs font-extrabold">Java 21 Lab</Link>
              <Link to="/sql-lab" className="px-4 py-2 rounded-xl bg-[#364BE8] text-white text-xs font-bold">SQL Lab</Link>
              <Link to="/roadmaps" className="px-4 py-2 rounded-xl border border-[var(--ae-border)] text-xs font-bold">Roadmaps</Link>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <CourseProgressCard percent={dash?.overallProgressPercent || 0} enrolledCount={(dash?.courses || []).length} />
            <StudyStreakCard streak={dash?.streak || 0} week={dash?.week || []} />
            <XPCard xp={dash?.xp ?? user?.xp ?? 0} />
            <FlashcardsCard dueCards={fc.dueCards || 0} />
          </div>
        </section>

        {/* Viewport 2: Practice Workbench */}
        <section className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <ContinueLearningCard item={cont} />
            <div className="grid sm:grid-cols-2 gap-6">
              <CodeStudioCard />
              <SQLLabCard />
            </div>
          </div>
          <div className="lg:col-span-4 space-y-6">
            <DailyChallengeCard challenge={daily} />
            <AITutorCard />
          </div>
        </section>

        {/* Viewport 3: Full-Width Analytics + Heatmap */}
        <section className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 min-w-0">
            <LearningAnalyticsCard week={dash?.week || []} totalMinutes={dash?.totalMinutesWeek || 0} />
          </div>
          <div className="lg:col-span-8 min-w-0">
            <ActivityHeatmap />
          </div>
        </section>

        {/* Viewport 4: Growth & Milestones */}
        <section className="grid md:grid-cols-3 gap-6 pb-8">
          <RoadmapCard roadmap={roadmap} />
          <AchievementCard xp={dash?.xp ?? user?.xp ?? 0} certificates={dash?.certificates || []} />
          <div className="p-5 rounded-2xl bg-[var(--ae-surface)] border border-[var(--ae-border)] flex flex-col justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--ae-muted)]">Weekly Schedule</p>
              <p className="font-display font-bold text-base mt-1 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[var(--ae-cobalt)]" /> Goal: {user?.weeklyStudyGoalMin || 360} min/week
              </p>
            </div>
            <Link to="/courses" className="text-xs font-bold text-[var(--ae-cobalt)] hover:underline mt-4 inline-flex items-center gap-1">
              Manage Study Plan <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </main>
    </AetherBackground>
  );
}

/* ============================================================================
   CONCEPT 3 — IMMERSIVE DIGITAL ATELIER
   Obsidian stage hero, layered stone & porcelain compositions, tactile cards
============================================================================ */
export function AetherConcept3() {
  const { user, dash, cont, daily, fc, roadmap } = useAetherDashboardData();
  const firstName = (user?.name || 'Learner').split(' ')[0];

  return (
    <AetherBackground variant="atelier">
      <PreviewTopBar activeConcept={3} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid lg:grid-cols-12 gap-8">
        {/* Left Atelier Rail */}
        <aside className="lg:col-span-3 space-y-5">
          <div className="p-5 rounded-3xl bg-[#101626] text-[#FAF9F5] space-y-4 shadow-lg">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF926F]">Concept 03 • Atelier</span>
            <h2 className="font-display font-extrabold text-2xl leading-tight">Studio of {firstName}</h2>
            <p className="text-xs text-white/70">Curated daily focus across video tracks, labs, and spaced repetition.</p>
            <div className="space-y-1.5 pt-2 border-t border-white/10 text-xs font-semibold">
              <Link to="/courses" className="flex items-center gap-2 py-1.5 hover:text-[#C7F36B]"><BookOpen className="w-3.5 h-3.5" /> Course Catalog</Link>
              <Link to="/ai-tutor" className="flex items-center gap-2 py-1.5 hover:text-[#C7F36B]"><Sparkles className="w-3.5 h-3.5" /> AI Tutor</Link>
              <Link to="/flashcards" className="flex items-center gap-2 py-1.5 hover:text-[#C7F36B]"><Layers className="w-3.5 h-3.5" /> Flashcards</Link>
            </div>
          </div>

          <XPCard xp={dash?.xp ?? user?.xp ?? 0} />
          <StudyStreakCard streak={dash?.streak || 0} week={dash?.week || []} />
          <AchievementCard xp={dash?.xp ?? user?.xp ?? 0} certificates={dash?.certificates || []} />
        </aside>

        {/* Main Staggered Atelier Canvas */}
        <div className="lg:col-span-9 min-w-0 space-y-8">
          {/* Viewport 1: Dark Sculptural Stage */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-7 rounded-3xl bg-gradient-to-br from-[#101626] via-[#161F36] to-[#1E2945] text-[#FAF9F5] grid md:grid-cols-12 gap-6 items-center shadow-xl"
          >
            <div className="md:col-span-7 space-y-3">
              <span className="inline-block px-3 py-1 rounded-full bg-[#C7F36B] text-[#101626] text-[11px] font-extrabold">
                AETHER ATELIER
              </span>
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl">Craft mastery, one session at a time.</h1>
              <p className="text-xs sm:text-sm text-white/75">
                {cont ? `Up next: ${cont.courseTitle} — ${cont.lessonTitle}` : 'Pick a course or solve today’s coding challenge to build momentum.'}
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link to={cont ? `/learn/${cont.courseSlug}` : '/courses'} className="px-5 py-2.5 rounded-xl bg-[#FF926F] text-[#101626] text-xs font-extrabold inline-flex items-center gap-1.5">
                  {cont ? 'Continue Studio' : 'Start Learning'} <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/challenges" className="px-4 py-2.5 rounded-xl bg-white/10 text-white text-xs font-bold">
                  Daily Challenge
                </Link>
              </div>
            </div>
            <div className="md:col-span-5 grid gap-3">
              <CourseProgressCard percent={dash?.overallProgressPercent || 0} enrolledCount={(dash?.courses || []).length} />
              <FlashcardsCard dueCards={fc.dueCards || 0} />
            </div>
          </motion.section>

          {/* Viewport 2: Practice & Labs */}
          <section className="grid md:grid-cols-2 gap-6">
            <ContinueLearningCard item={cont} />
            <DailyChallengeCard challenge={daily} />
            <CodeStudioCard />
            <SQLLabCard />
          </section>

          {/* Viewport 3 & 4: Intelligence + Constellation */}
          <section className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 min-w-0 space-y-6">
              <AITutorCard />
              <RoadmapCard roadmap={roadmap} />
            </div>
            <div className="lg:col-span-7 min-w-0 space-y-6">
              <LearningAnalyticsCard week={dash?.week || []} totalMinutes={dash?.totalMinutesWeek || 0} />
              <ActivityHeatmap />
            </div>
          </section>
        </div>
      </main>
    </AetherBackground>
  );
}

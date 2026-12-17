import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'motion/react';
import {
  LayoutGrid, BookOpen, FileText, Trophy, Award, Settings,
  Play, Pause, Sparkles, Flame, ArrowRight, Calendar, CheckCircle2,
  Clock, Bot, Code2, Database, Layers, Compass, Upload, Coffee, PanelLeftClose, PanelLeftOpen, Users
} from 'lucide-react';
import {
  CourseProgressCard, StudyStreakCard, XPCard, FlashcardsCard,
  ContinueLearningCard, DailyChallengeCard, AITutorCard, CodeStudioCard,
  SQLLabCard, RoadmapCard, LearningAnalyticsCard, AchievementCard,
} from '../features/aether/AetherCards';
import Layout from '../components/Layout';
import CourseCard from '../components/CourseCard';
import { SpotlightCard, NumberTicker } from '../components/Brand';
import { GlassPanel, CrystalProgress } from '../components/GlassSystem';
import ActivityHeatmap from '../features/learning-analytics/ActivityHeatmap';
import { get, put, post } from '../api/client';
import { setUser, pushToast } from '../store/slices';

const GROUPS = [
  {
    title: 'Workspace',
    items: [
      { id: 'overview', label: 'Overview', icon: LayoutGrid },
      { id: 'courses', label: 'My Courses', icon: BookOpen },
      { id: 'catalog', label: 'Browse All Courses', icon: BookOpen },
      { id: 'tutors', label: 'Verified Tutors', icon: Users },
      { id: 'schedule', label: 'Weekly Schedule', icon: Calendar },
      { id: 'notes', label: 'Notes & Quizzes', icon: FileText },
    ],
  },
  {
    title: 'AI Learning',
    links: [
      { to: '/ai-tutor', label: 'AI Personal Tutor', icon: Bot },
      { to: '/flashcards', label: 'AI Flashcards', icon: Layers },
    ],
  },
  {
    title: 'Practice Lab',
    links: [
      { to: '/code-studio', label: 'Code Studio', icon: Code2 },
      { to: '/sql-lab', label: 'SQL Lab', icon: Database },
      { to: '/java-lab', label: 'Java Lab', icon: Coffee },
      { to: '/dsa', label: 'DSA Studio', icon: Layers },
      { to: '/challenges', label: 'Daily Challenges', icon: Flame },
    ],
  },
  {
    title: 'Progress & Personal',
    links: [
      { to: '/roadmaps', label: 'Career Roadmaps', icon: Compass },
    ],
    items: [
      { id: 'achievements', label: 'XP & Leaderboard', icon: Trophy },
      { id: 'certificates', label: 'Certificates & Plan', icon: Award },
      { id: 'profile', label: 'Profile & Photo', icon: Settings },
    ],
  },
];

export default function StudentDashboard() {
  const { user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTabState] = useState(() => searchParams.get('tab') || 'overview');
  const setTab = (nextTab) => {
    setTabState(nextTab);
    setSearchParams(nextTab === 'overview' ? {} : { tab: nextTab }, { replace: true });
  };
  const [data, setData] = useState(null);
  const [continueList, setContinueList] = useState([]);
  const [dailyChallenge, setDailyChallenge] = useState(null);
  const [fcStats, setFcStats] = useState({ dueCards: 0 });
  const [roadmap, setRoadmap] = useState(null);
  const [catalogCourses, setCatalogCourses] = useState([]);
  const [catalogQ, setCatalogQ] = useState('');
  const [tutorsList, setTutorsList] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [timerOn, setTimerOn] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    headline: user?.headline || 'Learner',
    bio: user?.bio || '',
    avatar: user?.avatar || '',
    currentRole: user?.currentRole || 'Engineering Student',
    targetJob: user?.targetJob || 'Full-Stack Developer',
    preferredStack: user?.preferredStack || 'Java, SQL, React',
    learningStyle: user?.learningStyle || 'Hands-on Labs & Projects',
    weeklyStudyGoalMin: user?.weeklyStudyGoalMin || 360,
    showOnLeaderboard: user?.showOnLeaderboard ?? true,
  });

  useEffect(() => {
    const urlTab = searchParams.get('tab');
    if (urlTab && urlTab !== tab) setTabState(urlTab);
  }, [searchParams]);

  useEffect(() => {
    const loadDash = () => {
      get('/api/me/dashboard').then(setData).catch(() => {});
      get('/api/progress/continue-learning').then((r) => setContinueList(r.items || [])).catch(() => {});
      get('/api/courses?limit=24&sort=popular').then((r) => setCatalogCourses(r.items || [])).catch(() => {});
    };
    const handleEnrolled = () => {
      setTab('courses');
      loadDash();
    };
    const handleVisible = () => {
      if (document.visibilityState === 'visible') loadDash();
    };
    loadDash();
    get('/api/challenges/daily').then((r) => setDailyChallenge(r.challenge)).catch(() => {});
    get('/api/flashcards/statistics').then((r) => setFcStats(r.stats || { dueCards: 0 })).catch(() => {});
    get('/api/roadmaps/my-roadmaps').then((r) => setRoadmap(r.roadmaps?.[0] || null)).catch(() => {});
    get('/api/tutors').then((r) => setTutorsList(r.tutors || [])).catch(() => {});
    window.addEventListener('ls:enrolled', handleEnrolled);
    window.addEventListener('focus', loadDash);
    document.addEventListener('visibilitychange', handleVisible);
    return () => {
      window.removeEventListener('ls:enrolled', handleEnrolled);
      window.removeEventListener('focus', loadDash);
      document.removeEventListener('visibilitychange', handleVisible);
    };
  }, []);

  useEffect(() => {
    if (!timerOn) return;
    const id = setInterval(() => {
      setSeconds((s) => {
        const next = s + 1;
        if (next > 0 && next % 15 === 0) {
          post('/api/me/study-time', { seconds: 15 })
            .then(() => get('/api/me/dashboard').then(setData))
            .catch(() => {});
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerOn]);

  async function saveProfile(e) {
    e.preventDefault();
    try {
      const res = await put('/api/me/profile', profileForm);
      dispatch(setUser(res.user));
      dispatch(pushToast({ type: 'success', message: 'Profile updated!' }));
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.message }));
    }
  }

  async function uploadAvatar(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('avatar', file);
    try {
      const res = await post('/api/me/avatar', fd);
      dispatch(setUser(res.user));
      setProfileForm((f) => ({ ...f, avatar: res.avatar }));
      dispatch(pushToast({ type: 'success', message: 'Profile photo updated!' }));
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.message }));
    }
  }

  async function uploadResume(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('resume', file);
    try {
      const res = await post('/api/me/resume', fd);
      dispatch(setUser(res.user));
      dispatch(pushToast({ type: 'success', message: 'Resume uploaded for career matching!' }));
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.message }));
    }
  }

  async function logStudySession() {
    const unsynced = seconds % 15;
    setTimerOn(false);
    setSeconds(0);
    try {
      if (unsynced >= 1) {
        await post('/api/me/study-time', { seconds: unsynced });
      }
      const updated = await get('/api/me/dashboard');
      setData(updated);
      dispatch(pushToast({ type: 'success', message: 'Study minutes logged & graph updated!' }));
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.message || 'Could not log study minutes.' }));
    }
  }

  const firstName = (user?.name || 'Learner').split(' ')[0];
  const enrollments = data?.courses || data?.enrollments || [];
  const recommended = data?.recommended || [];

  return (
    <Layout hideFooter fullWidth workspace="student">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 grid lg:grid-cols-12 gap-6">
        {/* Left Collapsible Sidebar */}
        {sidebarOpen ? (
        <aside className="lg:col-span-3 xl:col-span-2 space-y-4">
          <SpotlightCard className="p-4 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-line">
              <div className="flex items-center gap-3 min-w-0">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-2xl object-cover ring-2 ring-accent/40 shrink-0" />
                ) : (
                  <div className="w-10 h-10 rounded-2xl bg-[#101626] text-[#C7F36B] font-display font-bold text-base flex items-center justify-center shrink-0">
                    {firstName[0]}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-display font-bold text-sm truncate">Hi, {firstName}</p>
                  <p className="text-[11px] text-muted truncate">{user?.xp || 0} XP • {user?.plan?.toUpperCase() || 'FREE'}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-sunken shrink-0"
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </div>

            {GROUPS.map((g) => (
              <div key={g.title} className="space-y-1">
                <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted">{g.title}</p>
                {g.items?.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                      tab === t.id ? 'bg-accent text-white shadow-sm' : 'text-muted hover:text-ink hover:bg-sunken'
                    }`}
                  >
                    <t.icon className="w-3.5 h-3.5 shrink-0" /> {t.label}
                  </button>
                ))}
                {g.links?.map((l) => (
                  <Link
                    key={l.to}
                    to={l.to}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-muted hover:text-ink hover:bg-sunken transition"
                  >
                    <l.icon className="w-3.5 h-3.5 shrink-0 text-teal" /> {l.label}
                  </Link>
                ))}
              </div>
            ))}
          </SpotlightCard>

          <SpotlightCard className="p-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-teal">Focus Timer</p>
            <p className="font-display font-extrabold text-2xl tabular-nums">
              {String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}
            </p>
            <div className="flex gap-2">
              <button onClick={() => setTimerOn((v) => !v)} className="flex-1 py-2 rounded-xl bg-accent text-white text-xs font-semibold inline-flex items-center justify-center gap-1">
                {timerOn ? <><Pause className="w-3.5 h-3.5" /> Pause</> : <><Play className="w-3.5 h-3.5" /> Start</>}
              </button>
              <button onClick={logStudySession} disabled={seconds < 5} className="px-3 py-2 rounded-xl border border-line text-xs font-semibold disabled:opacity-50">Log</button>
            </div>
          </SpotlightCard>
        </aside>
        ) : (
          <div className="lg:col-span-12">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-line bg-raised text-xs font-bold hover:bg-sunken"
            >
              <PanelLeftOpen className="w-4 h-4 text-accent" /> Show Workspace Menu
            </button>
          </div>
        )}

        {/* Full-Width Command Center (Concept 1 — Sculptural Editorial) */}
        <div className={`${sidebarOpen ? 'lg:col-span-9 xl:col-span-10' : 'lg:col-span-12'} min-w-0 space-y-10`}>
          {tab === 'overview' && (
            <>
              {/* Viewport 1: Editorial Hero Command Center */}
              <section className="grid lg:grid-cols-12 gap-8 items-end border-b border-line pb-9">
                <div className="lg:col-span-7 space-y-5">
                  <div className="flex items-center gap-4">
                    {user?.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl object-cover ring-2 ring-[#364BE8]/40 shadow-md shrink-0" />
                    ) : (
                      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-[#101626] text-[#C7F36B] font-display font-bold text-3xl flex items-center justify-center shadow-md shrink-0">
                        {firstName[0]}
                      </div>
                    )}
                    <div>
                      <span className="text-xs font-bold uppercase tracking-[0.18em] text-accent block">
                        Aether Studio • {user?.headline || 'Engineering Workspace'}
                      </span>
                      <p className="text-xs text-muted mt-1">{user?.currentRole || 'Engineering Student'} → {user?.targetJob || 'Full-Stack Developer'}</p>
                    </div>
                  </div>
                  <h1 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tight leading-[1.04]">
                    Welcome back, <span className="underline decoration-[#C7F36B] decoration-4 underline-offset-8">{firstName}</span>.
                  </h1>
                  <p className="text-sm sm:text-base text-muted max-w-xl">
                    Resume your active course track, solve today’s algorithmic challenge, or sharpen concepts in SQL & Java 21 Labs.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <Link to={continueList[0] ? `/learn/${continueList[0].courseSlug}` : '/courses'} className="px-6 py-3 rounded-xl bg-[#364BE8] text-white text-xs font-bold inline-flex items-center gap-2 shadow-sm">
                      {continueList[0] ? 'Resume Active Lesson' : 'Explore Courses'} <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link to="/ai-tutor" className="px-5 py-3 rounded-xl bg-sunken text-ink text-xs font-bold inline-flex items-center gap-1.5">
                      <Bot className="w-3.5 h-3.5" /> Ask AI Tutor
                    </Link>
                    <button onClick={() => setTab('profile')} className="px-4 py-3 rounded-xl border border-line text-xs font-semibold hover:bg-sunken">
                      {user?.avatar ? 'Edit Profile' : '+ Add Photo'}
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5 grid sm:grid-cols-2 gap-4">
                  <XPCard xp={data?.xp ?? user?.xp ?? 0} />
                  <CourseProgressCard percent={data?.overallProgressPercent || 0} enrolledCount={enrollments.length} />
                  <StudyStreakCard streak={data?.streak || 0} week={data?.week || []} />
                  <FlashcardsCard dueCards={fcStats.dueCards || 0} />
                </div>
              </section>

              {/* Viewport 2: Continue & Practice */}
              <section className="space-y-4">
                <h2 className="font-display font-bold text-2xl">Continue & Practice</h2>
                <div className="grid lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 min-w-0 space-y-5">
                    <ContinueLearningCard item={continueList[0]} />
                    <div className="grid sm:grid-cols-2 gap-5">
                      <CodeStudioCard />
                      <SQLLabCard />
                    </div>
                  </div>
                  <div className="lg:col-span-5 min-w-0 space-y-5">
                    <DailyChallengeCard challenge={dailyChallenge} />
                    <AITutorCard />
                  </div>
                </div>
              </section>

              {/* Viewport 3: Learning Intelligence */}
              <section className="space-y-4">
                <h2 className="font-display font-bold text-2xl">Learning Intelligence</h2>
                <div className="grid lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-5 min-w-0">
                    <LearningAnalyticsCard week={data?.week || []} totalMinutes={data?.totalMinutesWeek || 0} />
                  </div>
                  <div className="lg:col-span-7 min-w-0">
                    <ActivityHeatmap />
                  </div>
                </div>
              </section>

              {/* Viewport 4: Growth, Roadmap & Enrolled Tracks */}
              <section className="grid md:grid-cols-2 gap-6">
                <RoadmapCard roadmap={roadmap} />
                <AchievementCard xp={data?.xp ?? user?.xp ?? 0} certificates={data?.certificates || []} />
              </section>

              {/* Enrolled Courses */}
              <SpotlightCard className="p-6 space-y-4">
                <h2 className="font-display font-bold text-lg">Enrolled Courses ({enrollments.length})</h2>
                {enrollments.length === 0 ? (
                  <div className="p-6 rounded-xl bg-sunken/60 text-center space-y-3">
                    <p className="text-sm text-muted">You are not enrolled in any course yet.</p>
                    <Link to="/courses" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent text-white text-xs font-semibold">
                      Browse Courses <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {enrollments.map((e) => (
                      <div key={e.course?._id} className="p-4 rounded-xl border border-line bg-sunken/40 flex flex-col gap-3">
                        <div className="flex gap-3">
                          <img src={e.course?.thumbnail} alt={e.course?.title} className="w-20 h-14 object-cover rounded-lg shrink-0" />
                          <div className="min-w-0">
                            <p className="font-bold text-sm line-clamp-1">{e.course?.title}</p>
                            <p className="text-xs text-muted">{e.progressPercent || 0}% complete • {e.completedCount || 0}/{e.totalLessons || 1} lessons</p>
                          </div>
                        </div>
                        <div className="h-1.5 rounded-full bg-line overflow-hidden">
                          <div className="h-full bg-accent transition-all" style={{ width: `${e.progressPercent || 0}%` }} />
                        </div>
                        <div className="flex items-center justify-between">
                          <Link to={`/learn/${e.course?.slug}`} className="text-xs font-semibold text-accent hover:underline">Open Studio →</Link>
                          <Link to={`/quiz/${e.course?.slug}`} className="text-xs font-semibold text-teal hover:underline">25Q Exam</Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </SpotlightCard>
            </>
          )}

          {tab === 'courses' && (
            <SpotlightCard className="p-6 space-y-4">
              <h2 className="font-display font-bold text-xl">My Enrolled Courses ({enrollments.length})</h2>
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {enrollments.map((e) => (
                  <div key={e.course?._id} className="p-4 rounded-xl border border-line space-y-3 bg-sunken/30">
                    <img src={e.course?.thumbnail} alt={e.course?.title} className="w-full aspect-video object-cover rounded-xl" />
                    <p className="font-bold text-base line-clamp-1">{e.course?.title}</p>
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-muted">
                        <span>{e.completedCount || 0}/{e.totalLessons || e.course?.lessonCount || 1} lessons • {e.course?.spokenLanguage}</span>
                        <span className="font-bold text-accent">{e.progressPercent || 0}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-line overflow-hidden">
                        <div className="h-full bg-emerald transition-all duration-300" style={{ width: `${e.progressPercent || 0}%` }} />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Link to={`/learn/${e.course?.slug}`} className="px-3.5 py-2 rounded-xl bg-accent text-white text-xs font-semibold">Open Studio</Link>
                      <Link to={`/quiz/${e.course?.slug}`} className="px-3.5 py-2 rounded-xl border border-line text-xs font-semibold hover:bg-sunken">25Q Exam</Link>
                    </div>
                  </div>
                ))}
              </div>
            </SpotlightCard>
          )}

          {tab === 'schedule' && (
            <SpotlightCard className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-xl">Weekly Study Schedule</h2>
                <span className="px-3 py-1 rounded-full bg-teal/15 text-teal text-xs font-bold inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Target: {user?.weeklyStudyGoalMin || 360}m/wk</span>
              </div>
              <div className="grid grid-cols-7 gap-2.5">
                {(data?.week || []).map((d) => (
                  <div key={d.day} className={`p-3 rounded-xl border text-center space-y-1.5 ${d.minutes > 0 ? 'border-accent/40 bg-accent/10' : 'border-line bg-sunken/40'}`}>
                    <p className="text-xs font-bold text-muted">{d.label}</p>
                    <div className="w-7 h-7 mx-auto rounded-full flex items-center justify-center bg-raised border border-line">
                      {d.minutes > 0 ? <CheckCircle2 className="w-4 h-4 text-emerald" /> : '—'}
                    </div>
                    <p className="text-[11px] text-muted">{d.minutes}m</p>
                  </div>
                ))}
              </div>
            </SpotlightCard>
          )}

          {tab === 'notes' && (
            <SpotlightCard className="p-6 space-y-4">
              <h2 className="font-display font-bold text-xl">Timestamped Notes</h2>
              {(data?.notes || []).map((n) => (
                <div key={n._id} className="p-3 rounded-xl bg-sunken/60 text-sm"><p className="text-xs font-bold text-accent">{n.course?.title}</p><p className="mt-0.5">{n.text}</p></div>
              ))}
              {(data?.notes || []).length === 0 && <p className="text-sm text-muted">Take notes inside any video lesson to see them here.</p>}
            </SpotlightCard>
          )}

          {tab === 'achievements' && (
            <GlassPanel variant="opal" className="p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-xl flex items-center gap-2"><Trophy className="w-5 h-5 text-signal" /> Celestial Leaderboard</h2>
                  <p className="text-xs text-muted mt-0.5">Earn XP from lessons, 25Q exams, SQL Lab, Java Lab, and daily coding challenges.</p>
                </div>
                <span className="px-3 py-1 rounded-full glass-peach text-xs font-bold text-ink">Top Engineers</span>
              </div>

              {(data?.leaderboard || []).length === 0 ? (
                <div className="p-8 rounded-2xl glass-crystal text-center text-sm text-muted">
                  No active learners on the leaderboard yet. Enroll in a course or complete a lesson to claim Rank #1!
                </div>
              ) : (
                <>
                  {/* Animated Top 3 Podium */}
                  <div className="grid sm:grid-cols-3 gap-4 items-stretch">
                    {(data?.leaderboard || []).slice(0, 3).map((l, idx) => (
                      <motion.div
                        key={l.id || idx}
                        initial={{ opacity: 0, y: 18, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        whileHover={{ y: -4 }}
                        transition={{ delay: idx * 0.08, type: 'spring', stiffness: 280, damping: 22 }}
                        className={`p-5 rounded-[20px] flex flex-col justify-between space-y-3 ${
                          idx === 0 ? 'glass-peach' : idx === 1 ? 'glass-prism' : 'glass-crystal'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-raised/70">Rank #{l.rank}</span>
                            <span className="text-[11px] font-semibold text-teal">{l.streakDays || 0}d streak</span>
                          </div>
                          <p className="font-display font-bold text-lg mt-3">{l.name}</p>
                          <p className="text-xs text-muted truncate">{l.headline}</p>
                        </div>
                        <p className="font-display font-extrabold text-2xl text-accent pt-1"><NumberTicker value={l.xp || 0} /> XP</p>
                      </motion.div>
                    ))}
                  </div>

                  <div className="space-y-2.5">
                    {(data?.leaderboard || []).map((l, idx) => {
                      const maxXp = Math.max(100, data?.leaderboard?.[0]?.xp || 1000);
                      const pct = Math.min(100, Math.round(((l.xp || 0) / maxXp) * 100));
                      return (
                        <motion.div
                          key={l.id || idx}
                          initial={{ opacity: 0, x: -12 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.04 }}
                          className={`p-4 rounded-2xl space-y-2.5 ${l.isMe ? 'glass-prism ring-1 ring-accent/40' : 'glass-crystal'}`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="w-8 h-8 rounded-full bg-accent/15 text-accent text-xs font-extrabold flex items-center justify-center shrink-0">#{l.rank}</span>
                              <div className="min-w-0">
                                <p className="font-semibold text-sm truncate">{l.name} {l.isMe && <span className="text-accent font-bold">(You)</span>}</p>
                                <p className="text-xs text-muted truncate">{l.headline}</p>
                              </div>
                            </div>
                            <span className="font-bold text-sm text-teal shrink-0">{l.xp} XP • {l.streakDays || 0}d</span>
                          </div>
                          <CrystalProgress value={pct} />
                        </motion.div>
                      );
                    })}
                  </div>
                </>
              )}
            </GlassPanel>
          )}

          {tab === 'certificates' && (
            <SpotlightCard className="p-6 space-y-4">
              <div className="flex items-center justify-between"><h2 className="font-display font-bold text-xl">Earned Certificates</h2><Link to="/pricing" className="text-xs font-semibold text-accent hover:underline">Upgrade Plan →</Link></div>
              {(data?.certificates || []).length === 0 ? <p className="text-sm text-muted">Complete lessons, pass the 25Q exam, and submit your capstone project to generate a QR certificate.</p> : (data?.certificates || []).map((cert) => (
                <div key={cert._id} className="p-4 rounded-xl border border-emerald/40 bg-emerald/5 flex items-center justify-between">
                  <div><p className="font-bold text-sm">{cert.courseTitle}</p><p className="text-xs text-muted">Code: <code>{cert.code}</code> • Score: {cert.scorePercent}%</p></div>
                  <Link to={`/verify/${cert.code}`} className="px-3 py-1.5 rounded-lg bg-emerald text-white text-xs font-semibold">Verify QR</Link>
                </div>
              ))}
            </SpotlightCard>
          )}

          {tab === 'profile' && (
            <div className="grid lg:grid-cols-12 gap-6">
              <SpotlightCard className="lg:col-span-7 p-6 space-y-5">
                <h2 className="font-display font-bold text-xl">Profile Photo, Resume & Career Goals</h2>
                <div className="flex flex-wrap items-center gap-4">
                  {profileForm.avatar ? (
                    <img src={profileForm.avatar} alt={profileForm.name} className="w-16 h-16 rounded-2xl object-cover ring-2 ring-accent/40" />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent to-teal text-white font-display font-bold text-2xl flex items-center justify-center">{firstName[0]}</div>
                  )}
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-line bg-sunken/60 text-xs font-semibold cursor-pointer hover:border-accent">
                    <Upload className="w-4 h-4 text-accent" /> Upload Photo
                    <input type="file" accept="image/*" className="hidden" onChange={uploadAvatar} />
                  </label>
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-line bg-sunken/60 text-xs font-semibold cursor-pointer hover:border-teal">
                    <FileText className="w-4 h-4 text-teal" /> {user?.resumeFile ? 'Update Resume (PDF)' : 'Upload Resume (PDF)'}
                    <input type="file" accept=".pdf" className="hidden" onChange={uploadResume} />
                  </label>
                </div>

                <form onSubmit={saveProfile} className="space-y-3">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-muted block mb-1">Full Name</label>
                      <input value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-line bg-bg text-sm" />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-muted block mb-1">Headline</label>
                      <input value={profileForm.headline} onChange={(e) => setProfileForm({ ...profileForm, headline: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-line bg-bg text-sm" />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-muted block mb-1">Current Role / Background</label>
                      <input value={profileForm.currentRole} onChange={(e) => setProfileForm({ ...profileForm, currentRole: e.target.value })} placeholder="e.g. CS Undergrad / Junior Dev" className="w-full px-3.5 py-2 rounded-xl border border-line bg-bg text-sm" />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-muted block mb-1">Target Career Role</label>
                      <input value={profileForm.targetJob} onChange={(e) => setProfileForm({ ...profileForm, targetJob: e.target.value })} placeholder="e.g. Java Full-Stack / AI Engineer" className="w-full px-3.5 py-2 rounded-xl border border-line bg-bg text-sm" />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-muted block mb-1">Preferred Tech Stack</label>
                      <input value={profileForm.preferredStack} onChange={(e) => setProfileForm({ ...profileForm, preferredStack: e.target.value })} placeholder="Java, Python, SQL, React" className="w-full px-3.5 py-2 rounded-xl border border-line bg-bg text-sm" />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-muted block mb-1">Preferred Learning Style</label>
                      <select value={profileForm.learningStyle} onChange={(e) => setProfileForm({ ...profileForm, learningStyle: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-line bg-bg text-sm">
                        <option>Hands-on Labs & Projects</option>
                        <option>Video Masterclasses (Telugu/English)</option>
                        <option>Daily Coding & SQL Practice</option>
                      </select>
                    </div>
                  </div>
                  <textarea rows={2} value={profileForm.bio} onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })} placeholder="Tell us about your learning goals..." className="w-full px-3.5 py-2 rounded-xl border border-line bg-bg text-sm" />
                  <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={profileForm.showOnLeaderboard} onChange={(e) => setProfileForm({ ...profileForm, showOnLeaderboard: e.target.checked })} /> Show my XP on leaderboard</label>
                  <button type="submit" className="px-5 py-2.5 rounded-xl bg-accent text-white text-sm font-semibold">Save Profile & Refresh Suggestions</button>
                </form>
              </SpotlightCard>

              <SpotlightCard className="lg:col-span-5 p-6 space-y-4">
                <h3 className="font-display font-bold text-lg flex items-center gap-2"><Sparkles className="w-4 h-4 text-teal" /> Tailored Course Suggestions</h3>
                <p className="text-xs text-muted">Matched for <strong>{profileForm.targetJob || 'Engineering'}</strong> ({profileForm.preferredStack || 'Full-Stack'}):</p>
                <div className="space-y-3">
                  {recommended.map((c) => (
                    <Link key={c._id} to={`/courses/${c.slug}`} className="block p-3.5 rounded-xl border border-line bg-sunken/40 hover:border-accent transition">
                      <div className="flex items-center justify-between text-[11px] font-bold text-teal">
                        <span>{c.spokenLanguage}</span>
                        <span>{c.level}</span>
                      </div>
                      <p className="font-bold text-sm mt-1">{c.title}</p>
                      <p className="text-xs text-muted line-clamp-1 mt-0.5">{c.tagline}</p>
                    </Link>
                  ))}
                </div>
              </SpotlightCard>
            </div>
          )}
          {tab === 'catalog' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-2xl">Browse All Courses ({catalogCourses.length})</h2>
                  <p className="text-xs text-muted">Explore English, Telugu, DSA, Java, SQL, and Frontend cohorts directly in your workspace.</p>
                </div>
                <input
                  value={catalogQ}
                  onChange={(e) => setCatalogQ(e.target.value)}
                  placeholder="Search courses or instructor..."
                  className="px-3.5 py-2 rounded-xl border border-line bg-raised text-xs w-64"
                />
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {catalogCourses
                  .filter((c) => !catalogQ.trim() || `${c.title} ${c.creatorChannel} ${c.category} ${c.language}`.toLowerCase().includes(catalogQ.toLowerCase()))
                  .map((c) => (
                    <CourseCard
                      key={c._id}
                      course={{
                        ...c,
                        enrolled: c.enrolled || enrollments.some((e) => String(e.course?._id) === String(c._id)),
                      }}
                    />
                  ))}
              </div>
            </div>
          )}

          {tab === 'tutors' && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display font-bold text-2xl">Verified Tutors ({tutorsList.length})</h2>
                <p className="text-xs text-muted">Meet the instructors and cohort leads behind LearnSphere courses.</p>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {tutorsList.map((t) => (
                  <SpotlightCard key={t._id} className="p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-[#101626] text-[#C7F36B] font-display font-bold text-lg flex items-center justify-center shrink-0">
                          {t.name?.[0] || 'T'}
                        </div>
                        <div className="min-w-0">
                          <p className="font-display font-bold text-base truncate">{t.name}</p>
                          <p className="text-xs text-teal font-semibold truncate">{t.specialty || t.headline}</p>
                        </div>
                      </div>
                      <p className="text-xs text-muted line-clamp-3">{t.bio || t.headline}</p>
                    </div>
                    <div className="pt-3 border-t border-line flex items-center justify-between text-xs">
                      <span className="font-semibold text-muted">{t.courseCount || 1} courses</span>
                      <Link to={`/tutors/${t._id}`} className="font-bold text-accent hover:underline">View Profile →</Link>
                    </div>
                  </SpotlightCard>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

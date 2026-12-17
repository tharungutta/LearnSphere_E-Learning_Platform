import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, Sun, Moon } from 'lucide-react';
import { Mark } from '../components/AuthLayout';
import { NumberTicker } from '../components/Brand';
import LearnSphere3DOrb from '../components/LearnSphere3DOrb';
import { toggleTheme } from '../store/slices';

const NAV = [['Home', '/'], ['Courses', '/courses'], ['Paths', '/paths'], ['Tutors', '/tutors'], ['Community', '/community'], ['Pricing', '/pricing']];
const STATEMENT = 'We teach engineering the way it is practised: live, in your language, with code that runs and exams that mean something.';
const TRACKS = [
  ['01', 'Core Java', 'OOP · Collections · 18 Apps', 'linear-gradient(150deg,#364BE8,#12142b)'],
  ['02', 'SQL Mastery', 'Joins to window functions', 'radial-gradient(circle at 80% 15%,#c6f432 0 18%,transparent 19%),#14161f'],
  ['03', 'Data Structures', '27-Day Cohort in Java', 'conic-gradient(from 200deg at 30% 80%,#2b2f6e,#0e1016,#364BE8,#2b2f6e)'],
  ['04', 'Advance Java', 'JDBC · Servlets · Spring', 'linear-gradient(200deg,#c6f432 -40%,#1a1d29 55%)'],
  ['05', 'Frontend Web', 'HTML · CSS · JavaScript', 'repeating-linear-gradient(135deg,#171a26 0 14px,#1d2133 14px 28px)'],
  ['06', 'Java 21 Lab', 'Virtual Threads & Records', 'radial-gradient(circle at 20% 90%,#364BE8,#0e1016 60%)'],
];
const FACTS = [[7, '+', 'cohort tracks'], [30, '+', 'coding challenges'], [25, '', 'questions per exam'], [7, '', 'SQLite practice DBs']];
const CODE = ['@Test', 'void returns404WhenMissing() {', '  mvc.perform(get("/orders/99"))', '     .andExpect(status().isNotFound());', '}', '✓ 4 tests passed · 0.31s'];

const dashPath = (u) => (u?.role === 'admin' ? '/admin/dashboard' : u?.role === 'instructor' ? '/instructor/dashboard' : '/dashboard');

function Magnetic({ children }) {
  const [xy, setXy] = useState({ x: 0, y: 0 });
  return (
    <div
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setXy({ x: (e.clientX - r.left - r.width / 2) * 0.2, y: (e.clientY - r.top - r.height / 2) * 0.2 });
      }}
      onPointerLeave={() => setXy({ x: 0, y: 0 })}
      style={{ transform: `translate(${xy.x}px, ${xy.y}px)`, transition: 'transform .2s ease-out' }}
      className="inline-block"
    >
      {children}
    </div>
  );
}

function ThemeToggle() {
  const dispatch = useDispatch();
  return (
    <button onClick={() => dispatch(toggleTheme())} aria-label="Toggle theme" className="grid h-9 w-9 place-items-center rounded-full border border-line bg-raised/70 text-muted backdrop-blur transition hover:text-ink">
      <Sun size={15} className="hidden dark:block" /><Moon size={15} className="dark:hidden" />
    </button>
  );
}

function Nav({ user }) {
  return (
    <nav className="flex items-center justify-between py-5">
      <Link to="/" className="flex items-center gap-2.5 font-display text-[17px] font-bold"><Mark className="h-[26px] w-[26px]" />LearnSphere</Link>
      <div className="hidden gap-8 text-sm text-muted md:flex">
        {NAV.map(([l, to]) => <Link key={to} to={to} className="transition hover:text-ink">{l}</Link>)}
      </div>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <Link to={user ? dashPath(user) : '/login'} className="rounded-full border border-line bg-raised/70 px-4 py-2 text-sm font-semibold backdrop-blur transition hover:border-ink/40">
          {user ? 'Open dashboard' : 'Sign in'}
        </Link>
      </div>
    </nav>
  );
}

function Hero({ user }) {
  const lines = [['Engineering,', ''], ['taught by people', 'display-light'], ['who ship it.', '']];
  return (
    <header className="relative flex min-h-[680px] flex-col justify-between overflow-hidden pb-12">
      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-7">
        <Nav user={user} />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-7 pt-6 lg:pt-10 grid lg:grid-cols-12 gap-10 items-center">
        {/* Left: Crisp High-Contrast Editorial Headline */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
            <span>Hyderabad · Engineering Academy</span>
            <span className="h-1 w-1 rounded-full bg-accent" />
            <span className="text-accent">Gutta Tharun Cohorts</span>
          </div>

          <h1 className="display text-[clamp(44px,6.2vw,92px)] leading-[0.96]">
            {lines.map(([t, cls], i) => (
              <span key={t} className={`reveal-row ${cls}`}>
                <span style={{ animationDelay: `${i * 0.12}s` }}>
                  {i === 2 ? (
                    <span className="underline decoration-[#C6F432] decoration-4 underline-offset-8">{t}</span>
                  ) : t}
                </span>
              </span>
            ))}
          </h1>

          <p className="max-w-[44ch] text-[17px] leading-relaxed text-muted">
            Classroom recordings, code labs that run in your browser, 25-question proctored exams, and certificates anyone can verify with a scan.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Magnetic>
              <Link to={user ? dashPath(user) : '/register'} className="btn-wipe inline-flex items-center gap-2.5 rounded-full bg-ink px-6 py-4 font-semibold text-bg">
                {user ? 'Continue learning' : 'Start learning'} <ArrowRight size={16} />
              </Link>
            </Magnetic>
            <Link to="/courses" className="inline-flex items-center gap-2 rounded-full border border-line bg-raised px-6 py-4 text-sm font-semibold text-ink transition hover:bg-sunken">
              Explore Courses
            </Link>
          </div>
        </div>

        {/* Right: Interactive 3D Fibonacci LearnSphere Constellation */}
        <div className="lg:col-span-5">
          <LearnSphere3DOrb />
        </div>
      </div>
    </header>
  );
}

function Word({ w, i, n, p }) {
  const o = useTransform(p, [i / (n + 6), (i + 3) / (n + 6)], [0.13, 1]);
  return <motion.span style={{ opacity: o }} className="mr-[.25em] inline-block">{w}</motion.span>;
}
function Statement() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const words = STATEMENT.split(' ');
  return (
    <section ref={ref} className="h-[240vh]">
      <div className="sticky top-0 flex h-screen items-center">
        <p className="mx-auto max-w-[1280px] px-7 font-display text-[clamp(28px,4.7vw,70px)] font-semibold leading-[1.05] tracking-tight">
          {words.map((w, i) => <Word key={i} w={w} i={i} n={words.length} p={scrollYProgress} />)}
        </p>
      </div>
    </section>
  );
}

function Tracks() {
  const ref = useRef(null), trk = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, (v) => (trk.current ? -v * (trk.current.scrollWidth - window.innerWidth * 0.88) : 0));
  return (
    <section ref={ref} className="h-[340vh]">
      <div className="sticky top-0 flex h-screen flex-col justify-center gap-7 overflow-hidden">
        <h2 className="px-[6vw] font-display text-[clamp(34px,5vw,72px)] font-bold leading-[.95]">Six tracks.<br />One way to learn.</h2>
        <motion.div ref={trk} style={{ x }} className="flex gap-5 px-[6vw] will-change-transform">
          {TRACKS.map(([n, t, s, bg]) => (
            <Link to="/courses" key={n} className="relative flex h-[min(470px,58vh)] w-[min(350px,76vw)] flex-none flex-col justify-between overflow-hidden rounded-[22px] border border-line p-[22px] text-[#f3efe6]" style={{ background: bg }}>
              <span className="self-start rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold">Cohort Track</span>
              <div>
                <b className="block font-display text-[150px] font-extrabold leading-[.8] tracking-[-.08em]">{n}</b>
                <h3 className="mt-3 font-display text-[26px] font-bold leading-none">{t}</h3>
                <small className="mt-2 block text-[13px] opacity-70">{s}</small>
              </div>
            </Link>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

const hl = (line) => line.split(/(@\w+|\bvoid\b|"[^"]*"|✓.*)/).map((s, i) =>
  /^(@\w+|void)$/.test(s) ? <span key={i} className="text-[#8a90ff]">{s}</span> : /^("|✓)/.test(s) ? <span key={i} className="text-[#c6f432]">{s}</span> : s);

function CodeTyper() {
  const [text, setText] = useState('');
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setText(CODE.join('\n')); return; }
    const full = CODE.join('\n'); let i = 0, t;
    const step = () => {
      i += 1; setText(full.slice(0, i));
      if (i >= full.length) { t = setTimeout(() => { i = 0; step(); }, 2600); return; }
      t = setTimeout(step, full[i - 1] === '\n' ? 240 : 28);
    };
    step(); return () => clearTimeout(t);
  }, []);
  return <pre className="mt-5 min-h-[150px] overflow-hidden rounded-xl bg-ink p-4 font-mono text-[12.5px] leading-[1.7] text-bg">{text.split('\n').map((l, i, a) => <div key={i}>{hl(l)}{i === a.length - 1 && '▌'}</div>)}</pre>;
}

function ExamTimer() {
  const [s, setS] = useState(872);
  useEffect(() => { const t = setInterval(() => setS((v) => (v > 0 ? v - 1 : 872)), 1000); return () => clearInterval(t); }, []);
  return (
    <div className="mt-5 flex items-center gap-5">
      <svg viewBox="0 0 36 36" className="h-[120px] w-[120px] -rotate-90">
        <circle cx="18" cy="18" r="15" fill="none" stroke="rgb(var(--sunken))" strokeWidth="3.5" />
        <circle cx="18" cy="18" r="15" fill="none" stroke="rgb(var(--lime))" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="94" strokeDashoffset={94 * (1 - (s / 872) * 0.78)} style={{ transition: 'stroke-dashoffset 1s linear' }} />
      </svg>
      <div><b className="font-display text-[44px] tracking-tight tabular-nums">{Math.floor(s / 60)}:{String(s % 60).padStart(2, '0')}</b><div className="text-[13px] text-muted">Question 18 of 25</div></div>
    </div>
  );
}

function Tile({ tag, title, text, className = '', children }) {
  return (
    <div className={`relative min-h-[320px] overflow-hidden rounded-[20px] border border-line bg-raised p-6 shadow-card ${className}`}>
      <small className="mb-3 block font-semibold text-accent">{tag}</small>
      <h3 className="mb-2 font-display text-[26px] font-bold leading-none">{title}</h3>
      <p className="max-w-[34ch] text-muted">{text}</p>
      {children}
    </div>
  );
}

function Studio() {
  const [tilt, setTilt] = useState('');
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setTilt(`perspective(800px) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 16}deg) rotateX(${-((e.clientY - r.top) / r.height - 0.5) * 12}deg)`);
  };
  return (
    <div className="my-16 grid grid-cols-12 gap-4">
      <Tile tag="01 Learn" title="Classroom recordings you can search." text="Ask the grounded RAG assistant or generate instant Markdown notes." className="col-span-12 md:col-span-7">
        <span className="absolute right-6 top-6 rounded-full bg-lime px-2.5 py-0.5 text-xs font-bold text-[#0e1016]">LIVE · RAG + AI</span>
        <div className="mt-6 flex h-[120px] items-end gap-1" aria-hidden="true">
          {Array.from({ length: 44 }, (_, i) => (
            <div key={i} className="flex-1 rounded-[3px] bg-accent" style={{ height: `${25 + ((i * 37) % 70)}%`, opacity: 0.35 + ((i * 29) % 10) / 15 }} />
          ))}
        </div>
      </Tile>
      <Tile tag="02 Build" title="Code where you read." text="Tests that tell you exactly what failed." className="col-span-12 md:col-span-5"><CodeTyper /></Tile>
      <Tile tag="03 Prove" title="25 proctored questions." text="Pass, and it counts." className="col-span-12 md:col-span-5"><ExamTimer /></Tile>
      <div className="col-span-12 md:col-span-7" onPointerMove={move} onPointerLeave={() => setTilt('')}>
        <Tile tag="04 Share" title="A certificate with a QR that checks out." text="Recruiters scan it and see the real record." className="h-full">
          <div className="absolute -bottom-7 right-6 aspect-[1.5] w-[56%] rounded-2xl bg-ink p-5 text-bg shadow-lift transition-transform duration-150 max-md:static max-md:mt-6 max-md:w-full" style={{ transform: tilt }}>
            <span className="text-xs opacity-60">LearnSphere · Verified</span>
            <b className="mt-8 block font-display text-2xl tracking-tight">Java Full Stack</b>
            <span className="text-[13px] opacity-60">LS-DEMO-2026 · Score 96%</span>
            <div className="absolute bottom-5 right-5 h-16 w-16 rounded-md" style={{ background: 'conic-gradient(#0e1016 25%,transparent 0 50%,#0e1016 0 75%,transparent 0) 0 0/16px 16px, rgb(var(--lime))' }} />
          </div>
        </Tile>
      </div>
    </div>
  );
}

export default function Landing() {
  const user = useSelector((s) => s.auth.user);
  return (
    <div className="overflow-x-clip">
      <Hero user={user} />
      <Statement />
      <Tracks />
      <main className="mx-auto max-w-[1280px] px-7">
        <Studio />
        <div className="grid grid-cols-2 border-t border-line md:grid-cols-4">
          {FACTS.map(([n, s, l]) => (
            <div key={l} className="border-line py-6 pr-6 md:border-r md:last:border-0">
              <b className="block font-display text-[56px] font-bold leading-none tracking-tight"><NumberTicker value={n} suffix={s} /></b>
              <span className="text-[13px] text-muted">{l}</span>
            </div>
          ))}
        </div>
        <section className="pb-8 pt-28">
          <h2 className="display mb-10 text-[clamp(46px,9vw,140px)]">Start with<br />one lesson.</h2>
          <Link to={user ? dashPath(user) : '/register'} className="btn-wipe inline-flex items-center gap-2.5 rounded-full bg-ink px-6 py-4 font-semibold text-bg">
            {user ? 'Continue learning' : 'Create your account'} <ArrowRight size={16} />
          </Link>
          <div className="mt-16 select-none overflow-hidden whitespace-nowrap font-display text-[clamp(70px,19vw,330px)] font-extrabold leading-[.8] tracking-[-.06em] text-transparent [-webkit-text-stroke:1.5px_rgb(var(--ink)/.25)]">LearnSphere</div>
        </section>
        <footer className="flex flex-wrap justify-between gap-3 border-t border-line pb-10 pt-5 text-[13px] text-muted">
          <span>© {new Date().getFullYear()} LearnSphere</span>
          <span className="flex gap-5"><Link to="/about" className="hover:text-ink">About</Link><Link to="/pricing" className="hover:text-ink">Pricing</Link><Link to="/contact" className="hover:text-ink">Contact</Link></span>
        </footer>
      </main>
    </div>
  );
}

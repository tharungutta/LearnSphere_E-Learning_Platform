import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShoppingBag, Sun, Moon, Menu, X, LogOut, LayoutDashboard,
  ChevronDown, GraduationCap, ShieldCheck, Presentation, CheckCircle2,
  AlertCircle, BookOpen, MessageSquare, Users, Compass, Search,
  Bot, Code2, Database, Layers, Coffee, PanelTopClose, PanelTopOpen
} from 'lucide-react';
import { LearnSphereLogo } from './Brand';
import { Mark } from './AuthLayout';
import AetherBackground from '../features/aether/AetherBackground';
import '../features/aether/aetherTokens.css';
import { logoutUser, setCartOpen, toggleTheme, dismissToast } from '../store/slices';
import CartDrawer from './CartDrawer';
import CommandPalette from './CommandPalette';

const PUBLIC_NAV = [
  { to: '/', label: 'Home' },
  { to: '/courses', label: 'Courses' },
  { to: '/paths', label: 'Paths' },
  { to: '/tutors', label: 'Tutors' },
  { to: '/community', label: 'Community' },
  { to: '/pricing', label: 'Pricing' },
];

const STUDENT_NAV = [
  { to: '/dashboard', label: 'Workspace', icon: LayoutDashboard },
  { to: '/ai-tutor', label: 'AI Tutor', icon: Bot },
  { to: '/code-studio', label: 'Code Studio', icon: Code2 },
  { to: '/sql-lab', label: 'SQL Lab', icon: Database },
  { to: '/java-lab', label: 'Java Lab', icon: Coffee },
  { to: '/dsa', label: 'DSA', icon: Layers },
  { to: '/roadmaps', label: 'Roadmaps', icon: Compass },
];

const INSTRUCTOR_NAV = [
  { to: '/instructor/dashboard', label: 'Instructor Studio', icon: Presentation },
  { to: '/courses', label: 'Catalog', icon: BookOpen },
  { to: '/community', label: 'Student Q&A', icon: MessageSquare },
];

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Admin Console', icon: ShieldCheck },
  { to: '/tutors', label: 'Faculty', icon: Users },
  { to: '/courses', label: 'Courses', icon: BookOpen },
];

export function ToastHost() {
  const toasts = useSelector((s) => s.ui.toasts);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!toasts.length) return;
    const t = setTimeout(() => dispatch(dismissToast(toasts[0].id)), 3600);
    return () => clearTimeout(t);
  }, [toasts, dispatch]);

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            className={`pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl border shadow-lift text-sm font-medium bg-raised ${
              t.type === 'error' ? 'border-red-500/40 text-red-600 dark:text-red-400' : 'border-emerald/40 text-ink'
            }`}
          >
            {t.type === 'error' ? <AlertCircle className="w-4 h-4 shrink-0 text-red-500" /> : <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald" />}
            <span>{t.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export default function Layout({ children, hideFooter = false, workspace = null, fullWidth = false }) {
  const { user } = useSelector((s) => s.auth);
  const cartItems = useSelector((s) => s.cart.items);
  const theme = useSelector((s) => s.ui.theme);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [navClosed, setNavClosed] = useState(false);
  const [loginMenu, setLoginMenu] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);

  const isLabRoute = ['/code-studio', '/sql-lab', '/java-lab', '/dsa', '/learn', '/quiz'].some((p) => location.pathname.startsWith(p));

  const activeWorkspace = workspace || (
    location.pathname.startsWith('/admin') ? 'admin'
    : location.pathname.startsWith('/instructor') ? 'instructor'
    : location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/learn') || location.pathname.startsWith('/quiz') || ['/ai-tutor', '/code-studio', '/sql-lab', '/java-lab', '/dsa', '/challenges', '/flashcards', '/roadmaps'].some((p) => location.pathname.startsWith(p)) ? 'student'
    : 'public'
  );

  const navLinks = activeWorkspace === 'admin' ? ADMIN_NAV
    : activeWorkspace === 'instructor' ? INSTRUCTOR_NAV
    : activeWorkspace === 'student' ? STUDENT_NAV
    : PUBLIC_NAV;

  const dashPath = user?.role === 'admin' ? '/admin/dashboard' : user?.role === 'instructor' ? '/instructor/dashboard' : '/dashboard';

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (activeWorkspace === 'public') {
    return (
      <div className="min-h-screen flex flex-col bg-bg text-ink">
        <header className="mx-auto w-full max-w-[1280px] px-7">
          <nav className="flex items-center justify-between py-5">
            <Link to="/" className="flex items-center gap-2.5 font-display text-[17px] font-bold">
              <Mark className="h-[26px] w-[26px]" />LearnSphere
            </Link>
            <div className="hidden gap-8 text-sm text-muted md:flex">
              {PUBLIC_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `transition ${isActive ? 'text-ink font-semibold' : 'hover:text-ink'}`}
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => dispatch(toggleTheme())}
                aria-label="Toggle theme"
                className="grid h-9 w-9 place-items-center rounded-full border border-line bg-raised/70 text-muted backdrop-blur transition hover:text-ink"
              >
                <Sun size={15} className="hidden dark:block" />
                <Moon size={15} className="dark:hidden" />
              </button>
              <button
                type="button"
                onClick={() => dispatch(setCartOpen(true))}
                aria-label="Open cart"
                className="relative grid h-9 w-9 place-items-center rounded-full border border-line bg-raised/70 text-muted backdrop-blur transition hover:text-ink"
              >
                <ShoppingBag size={15} />
                {cartItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-accent text-white text-[10px] font-bold flex items-center justify-center">
                    {cartItems.length}
                  </span>
                )}
              </button>
              <Link
                to={user ? dashPath : '/login'}
                className="rounded-full border border-line bg-raised/70 px-4 py-2 text-sm font-semibold backdrop-blur transition hover:border-ink/40"
              >
                {user ? 'Open dashboard' : 'Sign in'}
              </Link>
              <button
                onClick={() => setMobileOpen((v) => !v)}
                className="md:hidden grid h-9 w-9 place-items-center rounded-full border border-line text-muted hover:text-ink"
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X size={15} /> : <Menu size={15} />}
              </button>
            </div>
          </nav>
          {mobileOpen && (
            <div className="md:hidden mb-4 rounded-2xl border border-line bg-raised p-3 space-y-1 shadow-card">
              {PUBLIC_NAV.map((item) => (
                <Link key={item.to} to={item.to} onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-medium hover:bg-sunken">
                  {item.label}
                </Link>
              ))}
            </div>
          )}
        </header>

        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="flex-1"
        >
          {children}
        </motion.main>

        {!hideFooter && (
          <footer className="mx-auto w-full max-w-[1280px] px-7 flex flex-wrap justify-between gap-3 border-t border-line pb-10 pt-5 text-[13px] text-muted mt-16">
            <span>© {new Date().getFullYear()} LearnSphere</span>
            <span className="flex gap-5">
              <Link to="/about" className="hover:text-ink">About</Link>
              <Link to="/pricing" className="hover:text-ink">Pricing</Link>
              <Link to="/contact" className="hover:text-ink">Contact</Link>
            </span>
          </footer>
        )}

        <CartDrawer />
        <CommandPalette open={cmdOpen} onClose={setCmdOpen} />
        <ToastHost />
      </div>
    );
  }

  return (
    <AetherBackground variant={isLabRoute ? 'calm' : 'editorial'}>
      <div className="min-h-screen flex flex-col text-ink relative">
        {navClosed ? (
          <div className="fixed top-3 right-4 z-50">
            <button
              type="button"
              onClick={() => setNavClosed(false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#101626] text-[#FAF9F5] dark:bg-[#364BE8] text-xs font-bold shadow-lg border border-white/15 hover:opacity-95 transition"
              title="Open navigation bar"
            >
              <PanelTopOpen className="w-3.5 h-3.5 text-[#C7F36B]" /> Open Navbar
            </button>
          </div>
        ) : (
          <header className="sticky top-0 z-40 px-3 sm:px-6 pt-3">
            <div className={`${fullWidth ? 'w-full' : 'max-w-7xl'} mx-auto h-14 px-4 rounded-2xl border border-[var(--ae-border)] bg-[var(--ae-surface)]/92 backdrop-blur-md flex items-center justify-between gap-3 shadow-sm`}>
              <Link to="/" className="shrink-0">
                <LearnSphereLogo size={30} />
              </Link>

              <nav className="hidden lg:flex items-center gap-1 overflow-x-auto no-scrollbar">
                {navLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/' || item.to === '/dashboard'}
                      className={({ isActive }) =>
                        `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                          isActive
                            ? activeWorkspace === 'admin' ? 'bg-signal/15 text-signal'
                              : activeWorkspace === 'instructor' ? 'bg-teal/15 text-teal'
                              : 'bg-accent/15 text-accent'
                            : 'text-muted hover:text-ink hover:bg-sunken/70'
                        }`
                      }
                    >
                      {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setCmdOpen(true)}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-line bg-bg/60 text-xs text-muted hover:text-ink transition"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Search</span>
                  <kbd className="px-1.5 py-0.5 rounded bg-sunken text-[10px] font-mono">⌘K</kbd>
                </button>

                <button
                  type="button"
                  onClick={() => dispatch(toggleTheme())}
                  className="p-2 rounded-xl border border-line text-muted hover:text-ink hover:bg-sunken transition"
                  aria-label="Toggle theme"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4 text-[#C7F36B]" /> : <Moon className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => dispatch(setCartOpen(true))}
                  className="relative p-2 rounded-xl border border-line text-muted hover:text-ink hover:bg-sunken transition"
                  aria-label="Open cart"
                >
                  <ShoppingBag className="w-4 h-4" />
                  {cartItems.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-accent text-white text-[10px] font-bold flex items-center justify-center">
                      {cartItems.length}
                    </span>
                  )}
                </button>

                {user ? (
                  <div className="flex items-center gap-1.5">
                    <Link
                      to={dashPath}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-accent text-white text-xs font-semibold hover:opacity-95 transition"
                    >
                      <LayoutDashboard className="w-3.5 h-3.5" /> Workspace
                    </Link>
                    <button
                      type="button"
                      onClick={async () => { await dispatch(logoutUser()); navigate('/'); }}
                      className="p-2 rounded-xl border border-line text-muted hover:text-red-500 hover:bg-sunken transition"
                      title="Sign out"
                      aria-label="Sign out"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setLoginMenu((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-accent text-white text-xs font-semibold hover:opacity-95 transition"
                    >
                      Sign In <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                    {loginMenu && (
                      <div
                        onMouseLeave={() => setLoginMenu(false)}
                        className="absolute right-0 mt-2 w-56 rounded-2xl border border-line bg-raised shadow-lift p-2 space-y-1 z-50"
                      >
                        <Link to="/login" onClick={() => setLoginMenu(false)} className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-sunken text-xs font-semibold">
                          <GraduationCap className="w-4 h-4 text-accent" /> Student Portal
                        </Link>
                        <Link to="/instructors/login" onClick={() => setLoginMenu(false)} className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-sunken text-xs font-semibold">
                          <Presentation className="w-4 h-4 text-teal" /> Instructor Studio
                        </Link>
                        <Link to="/admin/login" onClick={() => setLoginMenu(false)} className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-sunken text-xs font-semibold">
                          <ShieldCheck className="w-4 h-4 text-signal" /> Admin Console
                        </Link>
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setNavClosed(true)}
                  className="hidden sm:inline-flex p-2 rounded-xl border border-line text-muted hover:text-ink hover:bg-sunken transition"
                  title="Close navigation bar"
                  aria-label="Close navigation bar"
                >
                  <PanelTopClose className="w-4 h-4" />
                </button>

                <button
                  onClick={() => setMobileOpen((v) => !v)}
                  className="lg:hidden p-2 rounded-xl border border-line text-muted hover:text-ink"
                  aria-label="Toggle menu"
                >
                  {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mobileOpen && (
              <div className="lg:hidden mt-2 rounded-2xl border border-line bg-raised p-3 space-y-1 shadow-lift">
                {navLinks.map((item) => (
                  <Link key={item.to} to={item.to} onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-medium hover:bg-sunken">
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </header>
        )}

        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="flex-1"
        >
          {children}
        </motion.main>

        <CartDrawer />
        <CommandPalette open={cmdOpen} onClose={setCmdOpen} />
        <ToastHost />
      </div>
    </AetherBackground>
  );
}

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { animate } from 'animejs';
import { get, post } from '../api/client';
import { useDispatch } from 'react-redux';
import { setUser, pushToast } from '../store/slices';

/* LearnSphere Spatial Orbital Mark (Arctic Sky -> Glacial Teal, zero purple) */
export function LearnSphereLogo({ size = 34, showWordmark = true }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <motion.svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        whileHover={{ rotate: 10, scale: 1.05 }}
        transition={{ type: 'spring', stiffness: 380, damping: 22 }}
        className="shrink-0"
      >
        <defs>
          <linearGradient id="lsSpatialGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#0D9488" />
          </linearGradient>
          <linearGradient id="lsSphereCore" x1="10" y1="10" x2="30" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7DD3FC" />
            <stop offset="100%" stopColor="#2DD4BF" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="36" height="36" rx="12" fill="url(#lsSpatialGrad)" />
        <circle cx="20" cy="20" r="7.5" fill="url(#lsSphereCore)" fillOpacity="0.92" />
        <ellipse cx="20" cy="20" rx="13.5" ry="5.2" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" transform="rotate(-26 20 20)" strokeDasharray="30 12" />
        <circle cx="26.5" cy="12" r="2" fill="#FDE68A" />
      </motion.svg>
      {showWordmark && (
        <span className="font-display font-bold tracking-tight text-lg text-ink">
          Learn<span className="text-accent">Sphere</span>
        </span>
      )}
    </span>
  );
}

export function SplashScreen({ label = 'Initializing LearnSphere...' }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-bg text-ink gap-4">
      <motion.div
        animate={{ scale: [1, 1.06, 1] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <LearnSphereLogo size={52} showWordmark={false} />
      </motion.div>
      <div className="text-center">
        <p className="font-display font-bold text-lg">LearnSphere</p>
        <p className="text-xs text-muted mt-0.5">{label}</p>
      </div>
    </div>
  );
}

/* Subtle Aurora Ambient Backdrop (Cyan / Teal / Ice only — zero purple) */
export function AuroraBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        className="aurora-ambient absolute -top-36 -left-24 w-[42rem] h-[42rem] rounded-full opacity-25 dark:opacity-15 blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(2,132,199,0.45) 0%, rgba(13,148,136,0.18) 55%, transparent 75%)' }}
      />
      <div
        className="aurora-ambient absolute top-1/3 -right-32 w-[36rem] h-[36rem] rounded-full opacity-20 dark:opacity-15 blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(13,148,136,0.42) 0%, rgba(56,189,248,0.15) 55%, transparent 75%)' }}
      />
    </div>
  );
}

/* SpatialCard: 21st.dev / Aceternity inspired magnetic spotlight + refined specular hairline */
export function SpotlightCard({ children, className = '', onClick }) {
  const ref = useRef(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  function onMove(e) {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setSpot({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100, active: true });
  }

  return (
    <motion.div
      ref={ref}
      onClick={onClick}
      onMouseMove={onMove}
      onMouseLeave={() => setSpot((s) => ({ ...s, active: false }))}
      whileHover={{ y: -3 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      className={`relative overflow-hidden rounded-2xl border border-line/80 spatial-glass transition-shadow hover:shadow-lift ${className}`}
      style={{
        backgroundImage: spot.active
          ? `radial-gradient(320px circle at ${spot.x}% ${spot.y}%, rgba(2, 132, 199, 0.08), transparent 60%)`
          : undefined,
      }}
    >
      {children}
    </motion.div>
  );
}

/* Anime.js kinetic number counter */
export function NumberTicker({ value = 0, suffix = '' }) {
  const spanRef = useRef(null);
  useEffect(() => {
    const obj = { val: 0 };
    const anim = animate(obj, {
      val: Number(value) || 0,
      duration: 850,
      ease: 'outExpo',
      onUpdate: () => {
        if (spanRef.current) spanRef.current.textContent = `${Math.round(obj.val).toLocaleString()}${suffix}`;
      },
    });
    return () => anim?.pause?.();
  }, [value, suffix]);
  return <span ref={spanRef}>0{suffix}</span>;
}

/* Motion Primitives word-by-word kinetic reveal */
export function StaggerHeading({ text, className = '' }) {
  return (
    <span className={className}>
      {text.split(' ').map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.42, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block mr-[0.25em]"
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
}

/* Realistic 3D Spatial Icon Pill (3Dicons style, zero purple) */
export function Icon3DBadge({ kind = 'code' }) {
  const map = {
    code: { bg: 'from-sky-500 to-cyan-600', label: '</>' },
    shield: { bg: 'from-teal-500 to-emerald-600', label: '25Q' },
    live: { bg: 'from-amber-500 to-orange-600', label: 'LIVE' },
    cert: { bg: 'from-cyan-600 to-sky-700', label: 'QR' },
  };
  const cfg = map[kind] || map.code;
  return (
    <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${cfg.bg} text-white font-display font-bold text-xs flex items-center justify-center shadow-md ring-1 ring-white/40`}>
      {cfg.label}
    </div>
  );
}

/* Real Google Identity Services OAuth Button */
export function GoogleAuthButton({ onSuccess }) {
  const [cfg, setCfg] = useState({ mode: 'local', clientId: null });
  const [busy, setBusy] = useState(false);
  const [gisReady, setGisReady] = useState(false);
  const [needConfig, setNeedConfig] = useState(false);
  const btnRef = useRef(null);
  const dispatch = useDispatch();

  useEffect(() => {
    get('/api/auth/google/config')
      .then((res) => setCfg({ mode: res.mode || (res.clientId ? 'oauth' : 'local'), clientId: res.clientId || null }))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (cfg.mode !== 'oauth' || !cfg.clientId) return;
    let cancelled = false;
    const initGis = () => {
      if (cancelled || !window.google?.accounts?.id || !btnRef.current) return false;
      window.google.accounts.id.initialize({
        client_id: cfg.clientId,
        ux_mode: 'popup',
        callback: async (response) => {
          setBusy(true);
          try {
            const data = await post('/api/auth/google', { credential: response.credential });
            dispatch(setUser(data.user));
            dispatch(pushToast({ type: 'success', message: `Signed in as ${data.user.name}` }));
            onSuccess?.(data.user);
          } catch (err) {
            dispatch(pushToast({ type: 'error', message: err.message }));
          } finally {
            setBusy(false);
          }
        },
      });
      btnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(btnRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        width: 340,
        text: 'continue_with',
      });
      setGisReady(true);
      return true;
    };

    if (!initGis()) {
      const timer = setInterval(() => {
        if (initGis()) clearInterval(timer);
      }, 250);
      return () => {
        cancelled = true;
        clearInterval(timer);
      };
    }
    return () => { cancelled = true; };
  }, [cfg, dispatch, onSuccess]);

  function handleUnconfiguredClick() {
    setNeedConfig(true);
    dispatch(pushToast({
      type: 'error',
      message: 'Set GOOGLE_CLIENT_ID in server/.env to launch the real Google account chooser.',
    }));
  }

  return (
    <div className="pt-2">
      <div className="relative flex py-2 items-center">
        <div className="flex-grow border-t border-line" />
        <span className="flex-shrink mx-3 text-[11px] uppercase tracking-wider text-muted">or continue with</span>
        <div className="flex-grow border-t border-line" />
      </div>

      {cfg.mode === 'oauth' && cfg.clientId ? (
        <div className="flex flex-col items-center mt-1">
          <div ref={btnRef} className="min-h-[44px] flex justify-center" />
          {!gisReady && <p className="text-[11px] text-muted mt-1">Loading Google Sign-In...</p>}
        </div>
      ) : (
        <div className="space-y-2">
          <motion.button
            type="button"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            disabled={busy}
            onClick={handleUnconfiguredClick}
            className="w-full py-2.5 px-4 rounded-xl border border-line bg-raised hover:bg-sunken text-ink text-sm font-semibold inline-flex items-center justify-center gap-2.5 transition disabled:opacity-60"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
              <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
            </svg>
            {busy ? 'Signing in...' : 'Continue with Google'}
          </motion.button>
          {needConfig && (
            <p className="text-[11px] text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/25 rounded-xl px-3 py-2 leading-relaxed">
              Add <code className="font-mono font-semibold">GOOGLE_CLIENT_ID</code> to <code className="font-mono">server/.env</code> (with <code className="font-mono">http://localhost:5173</code> in Authorized JavaScript Origins) to open the real Google Account Chooser popup.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

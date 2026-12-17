import { motion } from 'motion/react';

/* Iridescent Celestial Mesh Environment (Sky Crystal, Rose Crystal, Peach Glow) */
export function AmbientBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        className="aurora-ambient absolute -top-40 right-[-8%] w-[44rem] h-[44rem] rounded-full opacity-40 dark:opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(101,199,247,0.48) 0%, rgba(101,199,247,0.05) 70%)' }}
      />
      <div
        className="aurora-ambient absolute bottom-[-15%] left-[-10%] w-[40rem] h-[40rem] rounded-full opacity-35 dark:opacity-15 blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(247,168,184,0.45) 0%, rgba(255,214,165,0.18) 50%, transparent 75%)' }}
      />
      <div
        className="aurora-ambient absolute top-[38%] left-[35%] w-[30rem] h-[30rem] rounded-full opacity-25 dark:opacity-10 blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(255,214,165,0.40) 0%, transparent 72%)' }}
      />
    </div>
  );
}

export function GlassPanel({ children, variant = 'opal', className = '' }) {
  const cls =
    variant === 'crystal' ? 'glass-crystal'
    : variant === 'prism' ? 'glass-prism'
    : variant === 'peach' ? 'glass-peach'
    : 'glass-opal';
  return <div className={`rounded-[20px] ${cls} ${className}`}>{children}</div>;
}

export function PrismCard({ children, className = '', onClick }) {
  return (
    <motion.div
      onClick={onClick}
      whileHover={{ y: -3 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      className={`rounded-[20px] glass-prism transition-shadow hover:shadow-lift ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function LiquidButton({ children, className = '', variant = 'primary', ...rest }) {
  const style =
    variant === 'primary'
      ? 'bg-gradient-to-r from-[#075985] via-[#0284C7] to-[#0F766E] text-white shadow-md hover:shadow-lg'
      : variant === 'peach'
        ? 'bg-gradient-to-r from-[#FFD6A5] to-[#F7A8B8] text-[#101B33] font-bold shadow-sm'
        : 'glass-crystal text-ink hover:bg-sunken/50';
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition ${style} ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

export function CrystalProgress({ value = 0, className = '' }) {
  return (
    <div className={`h-2 rounded-full bg-sunken/80 overflow-hidden ${className}`}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="h-full rounded-full"
        style={{ background: 'linear-gradient(90deg, #65C7F7 0%, #F7A8B8 60%, #FFD6A5 100%)' }}
      />
    </div>
  );
}

export function GlassSkeleton({ className = 'h-32 w-full' }) {
  return <div className={`rounded-[20px] glass-opal animate-pulse ${className}`} />;
}

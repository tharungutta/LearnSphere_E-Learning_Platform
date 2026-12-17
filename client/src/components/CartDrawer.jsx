import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, Trash2, CreditCard, Sparkles, CheckCircle2 } from 'lucide-react';
import { setCartOpen, removeFromCart, clearCart, pushToast } from '../store/slices';
import { post } from '../api/client';

export default function CartDrawer() {
  const { items, open } = useSelector((s) => s.cart);
  const { user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [unlockedCount, setUnlockedCount] = useState(0);

  if (!open && !celebrating) return null;
  const total = items.reduce((s, x) => s + (x.price || 0), 0);

  async function checkout() {
    if (!user) {
      dispatch(setCartOpen(false));
      navigate('/login');
      return;
    }
    setBusy(true);
    try {
      const count = items.length;
      await Promise.all(items.map((item) => post(`/api/courses/${item.slug || item._id}/enroll`, { paymentMethod: 'aether_checkout' })));
      setUnlockedCount(count);
      setCelebrating(true);
      dispatch(clearCart());
      dispatch(setCartOpen(false));
      window.dispatchEvent(new Event('ls:enrolled'));
      setTimeout(() => {
        setCelebrating(false);
        dispatch(pushToast({ type: 'success', message: `${count} course${count > 1 ? 's' : ''} unlocked!` }));
        navigate('/dashboard?tab=courses');
      }, 650);
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.message }));
    } finally {
      setBusy(false);
    }
  }

  const sparks = Array.from({ length: 14 }, (_, idx) => {
    const angle = (idx / 14) * Math.PI * 2;
    return {
      id: idx,
      x: Math.cos(angle) * (95 + (idx % 3) * 28),
      y: Math.sin(angle) * (95 + (idx % 3) * 28),
      color: idx % 3 === 0 ? '#C7F36B' : idx % 3 === 1 ? '#364BE8' : '#FF926F',
    };
  });

  return (
    <>
      <AnimatePresence>
        {celebrating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#101626]/75 backdrop-blur-md p-4 overflow-hidden"
          >
            <div className="relative flex items-center justify-center">
              {/* Radiating Aether Confetti Sparks */}
              {sparks.map((sp) => (
                <motion.span
                  key={sp.id}
                  initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                  animate={{ x: sp.x, y: sp.y, scale: [0, 1.3, 0.8], opacity: [1, 1, 0], rotate: 180 }}
                  transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute w-3 h-3 rounded-sm"
                  style={{ backgroundColor: sp.color }}
                />
              ))}

              <motion.div
                initial={{ scale: 0.78, y: 24, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.94, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 280, damping: 20 }}
                className="relative rounded-3xl bg-[#101626] text-[#FAF9F5] border border-white/15 p-9 text-center max-w-md w-full space-y-4 shadow-2xl"
              >
                <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
                  <motion.span
                    initial={{ scale: 0.6, opacity: 0.8 }}
                    animate={{ scale: 1.6, opacity: 0 }}
                    transition={{ duration: 1, repeat: 1 }}
                    className="absolute inset-0 rounded-full border-2 border-[#C7F36B]"
                  />
                  <div className="w-16 h-16 rounded-2xl bg-[#C7F36B] text-[#101626] flex items-center justify-center shadow-lg">
                    <svg viewBox="0 0 24 24" className="w-9 h-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <motion.path
                        d="M5 13l4 4L19 7"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.55, delay: 0.15, ease: 'easeOut' }}
                      />
                    </svg>
                  </div>
                </div>

                <span className="inline-block px-3 py-1 rounded-full bg-[#364BE8] text-white text-[11px] font-bold tracking-wider uppercase">
                  {unlockedCount} {unlockedCount === 1 ? 'Course' : 'Courses'} Unlocked
                </span>
                <h2 className="font-display font-extrabold text-3xl">You’re Enrolled!</h2>
                <p className="text-xs text-white/75">Opening your Aether Studio workspace with instant video &amp; notes access...</p>
                <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden pt-0">
                  <motion.div
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 0.55, ease: 'easeInOut' }}
                    className="h-full bg-gradient-to-r from-[#364BE8] via-[#C7F36B] to-[#FF926F]"
                  />
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-sm">
          <motion.div
            initial={{ x: 80, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="w-full max-w-md glass-opal border-l border-line h-full flex flex-col p-5 shadow-lift"
          >
            <div className="flex items-center justify-between pb-4 border-b border-line">
              <h3 className="font-display font-bold text-lg">Your Learning Cart ({items.length})</h3>
              <button onClick={() => dispatch(setCartOpen(false))} className="p-1.5 rounded-lg hover:bg-sunken">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {items.length === 0 ? (
                <div className="text-center py-14 text-muted text-sm">
                  Your cart is empty. Add English or Telugu tracks from the catalog.
                </div>
              ) : (
                items.map((item) => (
                  <motion.div
                    layout
                    key={item.slug}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-3 p-3 rounded-2xl border border-line bg-sunken/40"
                  >
                    <img src={item.thumbnail} alt={item.title} className="w-20 h-14 object-cover rounded-xl shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm line-clamp-1">{item.title}</p>
                      <p className="text-xs text-muted">{item.creatorChannel}</p>
                      <p className="text-sm font-bold text-accent mt-1">{item.price === 0 ? 'Free' : `₹${item.price}`}</p>
                    </div>
                    <button onClick={() => dispatch(removeFromCart(item.slug))} className="text-muted hover:text-red-500 p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="pt-4 border-t border-line space-y-3">
                <div className="p-3 rounded-xl glass-peach text-xs flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Sparkles className="w-4 h-4 text-signal" /> Save with Pro/Ultra
                  </span>
                  <button onClick={() => { dispatch(setCartOpen(false)); navigate('/pricing'); }} className="underline font-bold">
                    Plans
                  </button>
                </div>
                <div className="flex items-center justify-between text-base font-bold">
                  <span>Total</span>
                  <span>₹{total}</span>
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  disabled={busy}
                  onClick={checkout}
                  className="w-full py-3.5 rounded-xl bg-[#364BE8] hover:opacity-95 text-white font-bold inline-flex items-center justify-center gap-2 shadow-lg disabled:opacity-60"
                >
                  <CreditCard className="w-4 h-4" />
                  {busy ? 'Unlocking...' : user ? 'Complete Checkout' : 'Sign in to Checkout'}
                </motion.button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </>
  );
}

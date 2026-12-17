import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Star, ShoppingCart, PlayCircle, Clock, Check } from 'lucide-react';
import { SpotlightCard } from './Brand';
import { addToCart, pushToast } from '../store/slices';

export default function CourseCard({ course, wishlisted = false, onToggleWishlist }) {
  const dispatch = useDispatch();
  const cartItems = useSelector((s) => s.cart.items);
  const inCart = cartItems.some((c) => c.slug === course.slug);
  const [justAdded, setJustAdded] = useState(false);

  const hours = Math.max(1, Math.round((course.totalDurationSec || 3600) / 3600));

  function handleCart(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!inCart) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 950);
    }
    dispatch(addToCart({
      slug: course.slug,
      title: course.title,
      price: course.price || 0,
      thumbnail: course.thumbnail,
      creatorChannel: course.creatorChannel || course.instructor?.name || 'TutorTrek',
    }));
    dispatch(pushToast({ type: 'success', message: `${course.title} added to cart` }));
  }

  return (
    <SpotlightCard className="flex flex-col h-full group">
      <Link to={`/courses/${course.slug}`} className="block relative aspect-video overflow-hidden bg-sunken">
        <img
          src={course.thumbnail || '/posters/java-tharun-poster.svg'}
          alt={course.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide text-white shadow ${
            course.spokenLanguage === 'Telugu' ? 'bg-teal' : 'bg-accent'
          }`}>
            {course.spokenLanguage || 'English'}
          </span>
          {course.bestseller && (
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-signal text-white shadow">
              Bestseller
            </span>
          )}
        </div>
        {onToggleWishlist && (
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onToggleWishlist(course._id); }}
            aria-label="Toggle wishlist"
            className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 dark:bg-slate-900/90 flex items-center justify-center shadow hover:scale-110 transition"
          >
            <Heart className={`w-4 h-4 ${wishlisted ? 'fill-red-500 text-red-500' : 'text-slate-700 dark:text-slate-200'}`} />
          </button>
        )}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-[11px] text-white/95 font-medium">
          <span className="inline-flex items-center gap-1"><PlayCircle className="w-3.5 h-3.5" /> {course.youtubeViews || `${course.lessonCount || 1} lessons`}</span>
          <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {hours}h • {course.level}</span>
        </div>
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between text-xs text-muted mb-1">
          <span className="font-semibold text-accent">{course.category}</span>
          <span>{course.creatorChannel || course.instructor?.name}</span>
        </div>

        <Link to={`/courses/${course.slug}`} className="font-display font-bold text-base leading-snug line-clamp-2 group-hover:text-accent transition-colors">
          {course.title}
        </Link>

        <div className="flex items-center gap-1.5 mt-2 text-xs">
          <span className="font-bold text-signal">{(course.ratingAvg || 4.8).toFixed(1)}</span>
          <div className="flex items-center text-signal">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star key={n} className={`w-3.5 h-3.5 ${n <= Math.round(course.ratingAvg || 4.8) ? 'fill-signal' : 'opacity-30'}`} />
            ))}
          </div>
          <span className="text-muted">({(course.ratingCount || 1200).toLocaleString()})</span>
        </div>

        <div className="mt-auto pt-4 flex items-center justify-between border-t border-line/70">
          <div>
            {course.price === 0 ? (
              <span className="font-display font-bold text-lg text-emerald">Free</span>
            ) : (
              <div className="flex items-baseline gap-2">
                <span className="font-display font-bold text-lg">₹{course.price}</span>
                {course.originalPrice > course.price && (
                  <span className="text-xs text-muted line-through">₹{course.originalPrice}</span>
                )}
              </div>
            )}
          </div>
          <div className="relative">
            {course.enrolled ? (
              <Link
                to={`/learn/${course.slug}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald text-white shadow-sm hover:opacity-95 transition"
              >
                <Check className="w-3.5 h-3.5 stroke-[2.75]" /> Added
              </Link>
            ) : (
            <>
            <AnimatePresence>
              {justAdded && (
                <>
                  <motion.span
                    initial={{ scale: 0.7, opacity: 0.85 }}
                    animate={{ scale: 1.75, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.65, ease: 'easeOut' }}
                    className="pointer-events-none absolute inset-0 rounded-xl border-2 border-[#364BE8]"
                  />
                  <motion.span
                    initial={{ y: 0, opacity: 1, scale: 0.85 }}
                    animate={{ y: -28, opacity: 0, scale: 1.05 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute -top-2 right-1 px-2 py-0.5 rounded-full bg-[#C7F36B] text-[#101626] text-[10px] font-extrabold shadow-md whitespace-nowrap"
                  >
                    +1 In Cart
                  </motion.span>
                </>
              )}
            </AnimatePresence>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 420, damping: 20 }}
              onClick={handleCart}
              className={`relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                inCart
                  ? 'bg-[#C7F36B] text-[#101626] shadow-sm'
                  : 'border border-[#364BE8] text-[#364BE8] dark:text-[#C7F36B] dark:border-[#C7F36B]/50 hover:bg-[#364BE8] hover:text-white'
              }`}
            >
              <AnimatePresence mode="wait" initial={false}>
                {inCart ? (
                  <motion.span key="added" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 stroke-[2.75]" /> Added
                  </motion.span>
                ) : (
                  <motion.span key="add" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="inline-flex items-center gap-1.5">
                    <ShoppingCart className="w-3.5 h-3.5" /> Add to Cart
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
            </>
            )}
          </div>
        </div>
      </div>
    </SpotlightCard>
  );
}

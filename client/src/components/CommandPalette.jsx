import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Search, BookOpen, Users, Compass, ArrowRight, X } from 'lucide-react';
import { get } from '../api/client';

export default function CommandPalette({ open, onClose }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onClose(!open);
      } else if (e.key === 'Escape' && open) {
        onClose(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    get(`/api/courses?limit=6&q=${encodeURIComponent(query)}`)
      .then((r) => setCourses(r.items || []))
      .catch(() => {});
  }, [open, query]);

  function go(path) {
    onClose(false);
    navigate(path);
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-950/40 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            className="w-full max-w-xl rounded-2xl border border-line bg-raised shadow-lift overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-line">
              <Search className="w-4 h-4 text-muted" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to courses, tutors, paths, or portals..."
                className="flex-1 bg-transparent text-sm focus:outline-none"
              />
              <button onClick={() => onClose(false)} className="p-1 rounded-lg hover:bg-sunken text-muted">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 max-h-80 overflow-y-auto space-y-3">
              <div>
                <p className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-muted">Quick Destinations</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { label: 'Course Catalog', to: '/courses', icon: BookOpen },
                    { label: 'Verified Tutors', to: '/tutors', icon: Users },
                    { label: 'Career Paths', to: '/paths', icon: Compass },
                    { label: 'Community & Live', to: '/community', icon: ArrowRight },
                  ].map((item) => (
                    <button
                      key={item.to}
                      onClick={() => go(item.to)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium hover:bg-sunken text-left"
                    >
                      <item.icon className="w-3.5 h-3.5 text-accent" /> {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {courses.length > 0 && (
                <div>
                  <p className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-muted">Matching Courses</p>
                  {courses.map((c) => (
                    <button
                      key={c._id}
                      onClick={() => go(`/courses/${c.slug}`)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs hover:bg-sunken text-left"
                    >
                      <span className="font-medium truncate">{c.title}</span>
                      <span className="text-muted shrink-0 ml-2">{c.spokenLanguage}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

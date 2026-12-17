import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Search, X, RefreshCw } from 'lucide-react';
import Layout from '../components/Layout';
import CourseCard from '../components/CourseCard';
import { get, post } from '../api/client';
import { pushToast } from '../store/slices';

const CATEGORIES = ['All', 'Programming', 'Web Development', 'Backend', 'Data', 'Systems'];
const LEVELS = ['all', 'beginner', 'intermediate', 'advanced'];
const SPOKEN = ['All', 'English', 'Telugu'];

export default function Courses() {
  const [params, setParams] = useSearchParams();
  const { user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();

  const q = params.get('q') || '';
  const category = params.get('category') || 'All';
  const level = params.get('level') || 'all';
  const price = params.get('price') || 'all';
  const spokenLanguage = params.get('spokenLanguage') || 'All';
  const sort = params.get('sort') || 'popular';

  const [courses, setCourses] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchInput, setSearchInput] = useState(q);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams();
      if (q) qs.set('q', q);
      if (category !== 'All') qs.set('category', category);
      if (level !== 'all') qs.set('level', level);
      if (price !== 'all') qs.set('price', price);
      if (spokenLanguage !== 'All') qs.set('spokenLanguage', spokenLanguage);
      qs.set('sort', sort);
      const res = await get(`/api/courses?${qs.toString()}`);
      setCourses(res.items || res.courses || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [q, category, level, price, spokenLanguage, sort]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (user) get('/api/me/wishlist').then((r) => setWishlist((r.courses || []).map((c) => c._id))).catch(() => {});
  }, [user]);

  function updateFilter(key, val, defaultVal = '') {
    const next = new URLSearchParams(params);
    if (!val || val === defaultVal) next.delete(key);
    else next.set(key, val);
    setParams(next);
  }

  async function toggleWish(courseId) {
    if (!user) return dispatch(pushToast({ type: 'error', message: 'Sign in to save courses to wishlist' }));
    const res = await post(`/api/me/wishlist/${courseId}`);
    setWishlist(res.wishlist || []);
  }

  const activeChips = [
    q && { key: 'q', label: `Search: "${q}"` },
    category !== 'All' && { key: 'category', label: `Topic: ${category}` },
    level !== 'all' && { key: 'level', label: `Level: ${level}` },
    price !== 'all' && { key: 'price', label: `Price: ${price}` },
    spokenLanguage !== 'All' && { key: 'spokenLanguage', label: `Language: ${spokenLanguage}` },
  ].filter(Boolean);

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-display font-bold text-3xl">Course Catalog</h1>
            <p className="text-sm text-muted mt-1">URL-synced filters across English & Telugu tracks, 25Q exams, and capstone projects.</p>
          </div>
          <form
            onSubmit={(e) => { e.preventDefault(); updateFilter('q', searchInput.trim()); }}
            className="flex gap-2 w-full md:w-96"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-muted absolute left-3.5 top-3" />
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search Python, Telugu, React..."
                className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-line bg-raised text-sm"
              />
            </div>
            <button type="submit" className="px-4 py-2.5 rounded-xl bg-accent text-white text-sm font-semibold">Search</button>
          </form>
        </div>

        {/* Filter Bar */}
        <div className="p-4 rounded-2xl border border-line bg-raised grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <select value={category} onChange={(e) => updateFilter('category', e.target.value, 'All')} className="px-3 py-2 rounded-xl border border-line bg-bg text-sm">
            {CATEGORIES.map((c) => <option key={c} value={c}>Topic: {c}</option>)}
          </select>
          <select value={spokenLanguage} onChange={(e) => updateFilter('spokenLanguage', e.target.value, 'All')} className="px-3 py-2 rounded-xl border border-line bg-bg text-sm">
            {SPOKEN.map((l) => <option key={l} value={l}>Audio: {l}</option>)}
          </select>
          <select value={level} onChange={(e) => updateFilter('level', e.target.value, 'all')} className="px-3 py-2 rounded-xl border border-line bg-bg text-sm">
            {LEVELS.map((l) => <option key={l} value={l}>Level: {l}</option>)}
          </select>
          <select value={price} onChange={(e) => updateFilter('price', e.target.value, 'all')} className="px-3 py-2 rounded-xl border border-line bg-bg text-sm">
            <option value="all">Price: All</option>
            <option value="free">Price: Free</option>
            <option value="paid">Price: Paid</option>
          </select>
          <select value={sort} onChange={(e) => updateFilter('sort', e.target.value, 'popular')} className="px-3 py-2 rounded-xl border border-line bg-bg text-sm">
            <option value="popular">Sort: Most Popular</option>
            <option value="rating">Sort: Highest Rated</option>
            <option value="newest">Sort: Newest</option>
            <option value="priceAsc">Sort: Price Low → High</option>
          </select>
        </div>

        {/* Removable Filter Chips */}
        {activeChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                onClick={() => { if (chip.key === 'q') setSearchInput(''); updateFilter(chip.key, ''); }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-semibold hover:bg-accent/20"
              >
                {chip.label} <X className="w-3.5 h-3.5" />
              </button>
            ))}
            <button onClick={() => { setSearchInput(''); setParams({}); }} className="text-xs text-muted underline ml-2">
              Clear all
            </button>
          </div>
        )}

        {/* Loading / Error / Empty / Grid */}
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-72 rounded-2xl border border-line bg-sunken animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="p-8 rounded-2xl border border-red-500/30 bg-red-500/5 text-center space-y-3">
            <p className="text-sm font-medium text-red-600">{error}</p>
            <button onClick={load} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-white text-xs font-semibold">
              <RefreshCw className="w-3.5 h-3.5" /> Retry
            </button>
          </div>
        ) : courses.length === 0 ? (
          <div className="p-12 rounded-2xl border border-line bg-raised text-center space-y-3">
            <p className="font-display font-bold text-lg">No matching courses found</p>
            <p className="text-sm text-muted">Try removing a filter chip or switching spoken language.</p>
            <button onClick={() => { setSearchInput(''); setParams({}); }} className="px-4 py-2 rounded-xl bg-accent text-white text-xs font-semibold">
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((c) => (
              <CourseCard key={c._id} course={c} wishlisted={wishlist.includes(c._id)} onToggleWishlist={toggleWish} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

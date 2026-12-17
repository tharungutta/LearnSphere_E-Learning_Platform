import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { CheckCircle2, PlayCircle, ShieldAlert, FolderGit2, Star, ShoppingCart } from 'lucide-react';
import Layout from '../components/Layout';
import { SpotlightCard } from '../components/Brand';
import { get, post } from '../api/client';
import { addToCart, pushToast } from '../store/slices';

export default function CourseDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setLoading(true);
    get(`/api/courses/${slug}`).then(setData).catch(() => {}).finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <Layout><div className="max-w-5xl mx-auto p-8 h-96 animate-pulse bg-sunken rounded-2xl my-8" /></Layout>;
  if (!data?.course) return <Layout><div className="max-w-3xl mx-auto p-12 text-center">Course not found.</div></Layout>;

  const { course, enrolled, reviews = [] } = data;

  async function handleEnroll() {
    if (!user) return navigate('/login');
    setBusy(true);
    try {
      await post(`/api/courses/${course.slug}/enroll`, {});
      window.dispatchEvent(new Event('ls:enrolled'));
      dispatch(pushToast({ type: 'success', message: 'Enrolled! Opening My Courses...' }));
      navigate('/dashboard?tab=courses');
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.message }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            <span className="px-3 py-1 rounded-full bg-accent/10 text-accent">{course.category}</span>
            <span className="px-3 py-1 rounded-full bg-teal/10 text-teal">{course.spokenLanguage}</span>
            <span className="px-3 py-1 rounded-full bg-sunken text-ink capitalize">{course.level}</span>
          </div>

          <h1 className="font-display font-bold text-3xl sm:text-4xl">{course.title}</h1>
          <p className="text-muted text-base leading-relaxed">{course.description}</p>

          {course.outcomes?.length > 0 && (
            <SpotlightCard className="p-6 space-y-3">
              <h2 className="font-display font-bold text-lg">What you will master</h2>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {course.outcomes.map((o, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald shrink-0 mt-0.5" />
                    <span>{o}</span>
                  </div>
                ))}
              </div>
            </SpotlightCard>
          )}

          <SpotlightCard className="p-6 space-y-4">
            <h2 className="font-display font-bold text-lg">Course Syllabus ({course.lessonCount} lessons)</h2>
            {course.modules?.map((m, i) => (
              <div key={m._id || i} className="border border-line rounded-xl overflow-hidden">
                <div className="px-4 py-2.5 bg-sunken font-semibold text-sm">{m.title}</div>
                <div className="divide-y divide-line">
                  {m.lessons?.map((l) => (
                    <div key={l._id} className="px-4 py-3 flex items-center justify-between text-sm">
                      <span className="inline-flex items-center gap-2">
                        <PlayCircle className="w-4 h-4 text-accent" /> {l.title}
                      </span>
                      {l.isFreePreview && <span className="text-xs font-semibold text-emerald">Preview</span>}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </SpotlightCard>

          <div className="grid sm:grid-cols-2 gap-4">
            <SpotlightCard className="p-5 space-y-2">
              <div className="flex items-center gap-2 font-display font-bold text-base">
                <ShieldAlert className="w-5 h-5 text-accent" /> 25-Question Monitored Quiz
              </div>
              <p className="text-xs text-muted">Camera & mic monitored environment. Score ≥ {course.quiz?.passingPercent || 70}% to qualify.</p>
            </SpotlightCard>
            <SpotlightCard className="p-5 space-y-2">
              <div className="flex items-center gap-2 font-display font-bold text-base">
                <FolderGit2 className="w-5 h-5 text-teal" /> {course.project?.title || 'Capstone Project'}
              </div>
              <p className="text-xs text-muted">{course.project?.brief}</p>
            </SpotlightCard>
          </div>

          {reviews.length > 0 && (
            <SpotlightCard className="p-6 space-y-3">
              <h2 className="font-display font-bold text-lg">Student Reviews</h2>
              {reviews.map((r) => (
                <div key={r._id} className="p-3 rounded-xl bg-sunken/60 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{r.user?.name || 'Student'}</span>
                    <span className="inline-flex items-center gap-1 text-signal font-bold"><Star className="w-3.5 h-3.5 fill-signal" /> {r.rating}</span>
                  </div>
                  <p className="text-muted text-xs mt-1">{r.comment}</p>
                </div>
              ))}
            </SpotlightCard>
          )}
        </div>

        <div className="lg:col-span-4">
          <SpotlightCard className="p-5 sticky top-24 space-y-4">
            <img src={course.thumbnail} alt={course.title} className="w-full aspect-video object-cover rounded-xl" />
            <div className="flex items-baseline gap-2">
              <span className="font-display font-bold text-3xl">{course.price === 0 ? 'Free' : `₹${course.price}`}</span>
              {course.originalPrice > course.price && <span className="text-sm text-muted line-through">₹{course.originalPrice}</span>}
            </div>
            {enrolled ? (
              <Link to={`/learn/${course.slug}`} className="w-full py-3 rounded-xl bg-emerald text-white font-semibold text-sm flex items-center justify-center">
                Continue in Learning Studio →
              </Link>
            ) : (
              <div className="space-y-2">
                <button disabled={busy} onClick={handleEnroll} className="w-full py-3 rounded-xl bg-accent text-white font-semibold text-sm hover:opacity-95 disabled:opacity-60">
                  {busy ? 'Enrolling...' : course.price === 0 ? 'Enroll Free & Start Learning' : 'Buy & Start Learning'}
                </button>
                <button
                  onClick={() => dispatch(addToCart({ slug: course.slug, title: course.title, price: course.price, thumbnail: course.thumbnail, creatorChannel: course.creatorChannel }))}
                  className="w-full py-2.5 rounded-xl border border-line font-semibold text-xs inline-flex items-center justify-center gap-1.5 hover:bg-sunken"
                >
                  <ShoppingCart className="w-3.5 h-3.5" /> Add to Cart
                </button>
              </div>
            )}
            <div className="text-xs text-muted space-y-1.5 pt-2 border-t border-line">
              <p>Instructor: <strong className="text-ink">{course.instructor?.name || course.creatorChannel}</strong></p>
              <p>Channel: <strong className="text-ink">{course.creatorChannel}</strong> ({course.youtubeViews})</p>
              <p>Includes: Video.js + PDF materials + 25Q Exam + QR Certificate</p>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </Layout>
  );
}

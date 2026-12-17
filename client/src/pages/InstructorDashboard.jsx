import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { PlusCircle, Trash2, Upload, Users, IndianRupee, BookOpen, Video } from 'lucide-react';
import Layout from '../components/Layout';
import { SpotlightCard, NumberTicker } from '../components/Brand';
import { get, post, del } from '../api/client';
import { pushToast } from '../store/slices';

export default function InstructorDashboard() {
  const dispatch = useDispatch();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('courses');
  const [form, setForm] = useState({
    title: '', tagline: '', description: '', category: 'Web Development',
    language: 'JavaScript', spokenLanguage: 'English', level: 'beginner',
    price: 499, lessonTitle: 'Module 1: Introduction', videoSource: 'PkZNo7MFNFg',
    videoType: 'youtube', pdfUrl: '', quizPrompt: 'What did this lesson cover?',
    quizOptionA: 'Core concepts & patterns', quizOptionB: 'Unrelated theory',
  });

  async function load() {
    const res = await get('/api/instructor/overview');
    setData(res);
  }

  useEffect(() => { load().catch(() => {}); }, []);

  async function uploadAsset(e, field) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await post('/api/instructor/upload', fd);
      if (field === 'video') setForm((f) => ({ ...f, videoType: 'mp4', videoSource: res.file.url }));
      else setForm((f) => ({ ...f, pdfUrl: res.file.url }));
      dispatch(pushToast({ type: 'success', message: `${file.name} uploaded!` }));
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.message }));
    }
  }

  async function createCourse(e) {
    e.preventDefault();
    try {
      await post('/api/instructor/courses', {
        title: form.title,
        tagline: form.tagline,
        description: form.description,
        category: form.category,
        language: form.language,
        spokenLanguage: form.spokenLanguage,
        level: form.level,
        price: Number(form.price),
        modules: [{
          title: 'Core Curriculum',
          lessons: [{
            title: form.lessonTitle,
            type: form.videoType,
            source: form.videoSource,
            isFreePreview: true,
            attachments: form.pdfUrl ? [{ title: 'Study Guide PDF', url: form.pdfUrl, fileType: 'pdf' }] : [],
            lessonQuiz: [{
              prompt: form.quizPrompt,
              options: [form.quizOptionA, form.quizOptionB],
              correctIndex: 0,
            }],
          }],
        }],
      });
      dispatch(pushToast({ type: 'success', message: 'Course published!' }));
      setForm({ ...form, title: '', tagline: '', description: '' });
      setTab('courses');
      load();
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.message }));
    }
  }

  async function deleteCourse(id) {
    await del(`/api/instructor/courses/${id}`);
    dispatch(pushToast({ type: 'success', message: 'Course deleted' }));
    load();
  }

  if (!data) return <Layout><div className="max-w-5xl mx-auto p-12 text-center text-muted">Loading Instructor Studio...</div></Layout>;
  const { stats, courses = [], enrollments = [], instructorStatus } = data;

  return (
    <Layout hideFooter fullWidth>
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="px-2.5 py-1 rounded-full bg-teal/15 text-teal text-xs font-bold">Instructor Studio</span>
            <h1 className="font-display font-bold text-3xl mt-1">Manage Courses & Students</h1>
          </div>
          <div className="flex gap-2">
            {['courses', 'create', 'students'].map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold capitalize ${
                  tab === t ? 'bg-teal text-white' : 'border border-line bg-raised hover:bg-sunken'
                }`}
              >
                {t === 'create' ? '+ New Course' : t}
              </button>
            ))}
          </div>
        </div>

        {instructorStatus === 'pending' && (
          <div className="p-4 rounded-2xl border border-signal/40 bg-signal/10 text-sm">
            Your instructor application is currently <strong>pending admin verification</strong>. Publishing courses unlocks once approved.
          </div>
        )}

        <div className="grid sm:grid-cols-3 gap-4">
          <SpotlightCard className="p-5 flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-teal" />
            <div><p className="text-xs text-muted">Published Courses</p><p className="font-display font-bold text-2xl"><NumberTicker value={stats.publishedCount} /></p></div>
          </SpotlightCard>
          <SpotlightCard className="p-5 flex items-center gap-3">
            <Users className="w-8 h-8 text-accent" />
            <div><p className="text-xs text-muted">Enrolled Students</p><p className="font-display font-bold text-2xl"><NumberTicker value={stats.totalStudents} /></p></div>
          </SpotlightCard>
          <SpotlightCard className="p-5 flex items-center gap-3">
            <IndianRupee className="w-8 h-8 text-emerald" />
            <div><p className="text-xs text-muted">Estimated Revenue</p><p className="font-display font-bold text-2xl">₹<NumberTicker value={stats.totalRevenue} /></p></div>
          </SpotlightCard>
        </div>

        {tab === 'courses' && (
          <div className="grid md:grid-cols-2 gap-4">
            {courses.map((c) => (
              <SpotlightCard key={c._id} className="p-5 flex items-start justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold text-teal uppercase">{c.spokenLanguage} • {c.status}</span>
                  <h3 className="font-display font-bold text-lg mt-0.5">{c.title}</h3>
                  <p className="text-xs text-muted mt-1">{c.lessonCount} lessons • ₹{c.price} • {c.enrollmentCount} students</p>
                </div>
                <button onClick={() => deleteCourse(c._id)} className="p-2 rounded-lg text-muted hover:text-red-500 hover:bg-red-500/10">
                  <Trash2 className="w-4 h-4" />
                </button>
              </SpotlightCard>
            ))}
          </div>
        )}

        {tab === 'create' && (
          <SpotlightCard className="p-6 max-w-3xl">
            <h2 className="font-display font-bold text-xl mb-4 flex items-center gap-2"><PlusCircle className="w-5 h-5 text-teal" /> Create Course, Upload Media & Quiz</h2>
            <form onSubmit={createCourse} className="space-y-3">
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Course Title" className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-bg text-sm" />
              <input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} placeholder="Short Tagline" className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-bg text-sm" />
              <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Course Description" className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-bg text-sm" />
              <div className="grid sm:grid-cols-3 gap-3">
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3 py-2 rounded-xl border border-line bg-bg text-sm">
                  <option>Web Development</option><option>Programming</option><option>Backend</option><option>Data</option>
                </select>
                <select value={form.spokenLanguage} onChange={(e) => setForm({ ...form, spokenLanguage: e.target.value })} className="px-3 py-2 rounded-xl border border-line bg-bg text-sm">
                  <option>English</option><option>Telugu</option>
                </select>
                <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Price INR" className="px-3 py-2 rounded-xl border border-line bg-bg text-sm" />
              </div>

              <div className="p-4 rounded-xl border border-line bg-sunken/50 space-y-3">
                <p className="text-xs font-bold uppercase text-teal">First Lesson, Video/PDF Upload & Quiz</p>
                <input value={form.lessonTitle} onChange={(e) => setForm({ ...form, lessonTitle: e.target.value })} placeholder="Lesson Title" className="w-full px-3 py-2 rounded-xl border border-line bg-bg text-xs" />
                <div className="grid sm:grid-cols-2 gap-3">
                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-dashed border-line bg-raised cursor-pointer text-xs">
                    <Video className="w-4 h-4 text-accent" />
                    <span>{form.videoType === 'mp4' ? 'MP4 Uploaded ✓' : 'Upload MP4 Video (or keep YT ID)'}</span>
                    <input type="file" accept="video/mp4,video/webm" className="hidden" onChange={(e) => uploadAsset(e, 'video')} />
                  </label>
                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-dashed border-line bg-raised cursor-pointer text-xs">
                    <Upload className="w-4 h-4 text-teal" />
                    <span>{form.pdfUrl ? 'PDF Attached ✓' : 'Upload Study PDF'}</span>
                    <input type="file" accept="application/pdf" className="hidden" onChange={(e) => uploadAsset(e, 'pdf')} />
                  </label>
                </div>
                <input value={form.quizPrompt} onChange={(e) => setForm({ ...form, quizPrompt: e.target.value })} placeholder="Lesson Quiz Question" className="w-full px-3 py-2 rounded-xl border border-line bg-bg text-xs" />
              </div>

              <button type="submit" className="px-6 py-3 rounded-xl bg-teal text-white font-semibold text-sm">Publish Course</button>
            </form>
          </SpotlightCard>
        )}

        {tab === 'students' && (
          <SpotlightCard className="p-6 space-y-3">
            <h2 className="font-display font-bold text-xl">Enrolled Students ({enrollments.length})</h2>
            {enrollments.length === 0 ? (
              <p className="text-sm text-muted">No student enrollments recorded yet.</p>
            ) : (
              enrollments.map((e) => (
                <div key={e._id} className="p-3 rounded-xl border border-line flex items-center justify-between text-xs">
                  <div><p className="font-bold">{e.user?.name}</p><p className="text-muted">{e.user?.email}</p></div>
                  <div className="text-right"><p className="font-semibold text-accent">{e.course?.title}</p><p className="text-muted">{e.progressPercent}% complete</p></div>
                </div>
              ))
            )}
          </SpotlightCard>
        )}
      </div>
    </Layout>
  );
}

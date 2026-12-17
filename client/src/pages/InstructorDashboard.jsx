import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { PlusCircle, Trash2, Upload, Users, IndianRupee, BookOpen, Video, Pencil, Image as ImageIcon, FileText, X } from 'lucide-react';
import Layout from '../components/Layout';
import { SpotlightCard, NumberTicker } from '../components/Brand';
import { get, post, put, del } from '../api/client';
import { pushToast } from '../store/slices';

function parseVideoSource(type, raw) {
  const val = String(raw || '').trim();
  if (type === 'gdrive') {
    const m = val.match(/\/d\/([a-zA-Z0-9_-]+)/) || val.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    return m ? m[1] : val;
  }
  if (type === 'youtube') {
    const m = val.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{6,})/);
    return m ? m[1] : val;
  }
  return val;
}

export default function InstructorDashboard() {
  const dispatch = useDispatch();
  const [data, setData] = useState(null);
  const [loadErr, setLoadErr] = useState('');
  const [tab, setTab] = useState('courses');
  const [form, setForm] = useState({
    title: '', tagline: '', description: '', category: 'Web Development',
    language: 'JavaScript', spokenLanguage: 'English', level: 'beginner',
    price: 499, lessonTitle: 'Module 1: Introduction', videoSource: 'PkZNo7MFNFg',
    videoType: 'youtube', pdfUrl: '', quizPrompt: 'What did this lesson cover?',
    quizOptionA: 'Core concepts & patterns', quizOptionB: 'Unrelated theory',
  });

  const [editing, setEditing] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [newLesson, setNewLesson] = useState({ title: '', type: 'gdrive', source: '' });
  const [newNote, setNewNote] = useState({ lessonIndex: 0, title: '', url: '', fileType: 'pdf' });

  async function load() {
    setLoadErr('');
    const res = await get('/api/instructor/overview');
    setData(res);
  }

  useEffect(() => {
    load().catch((err) => setLoadErr(err.message || 'Unable to load Instructor Studio.'));
  }, []);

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

  function startEdit(course) {
    const mods = course.modules?.length ? structuredClone(course.modules) : [{ title: 'Core Curriculum', lessons: [] }];
    setEditing({
      _id: course._id,
      title: course.title || '',
      tagline: course.tagline || '',
      description: course.description || '',
      thumbnail: course.thumbnail || '',
      price: course.price ?? 0,
      spokenLanguage: course.spokenLanguage || 'English',
      resources: structuredClone(course.resources || []),
      modules: mods,
    });
    setNewLesson({ title: `Lesson ${(mods[0]?.lessons?.length || 0) + 1}: `, type: 'gdrive', source: '' });
    setNewNote({ lessonIndex: -2, title: '', url: '', fileType: 'pdf' });
  }

  async function uploadEditPoster(e) {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await post('/api/instructor/upload', fd);
      setEditing((prev) => ({ ...prev, thumbnail: res.file.url }));
      dispatch(pushToast({ type: 'success', message: 'Poster uploaded! Click Save Changes to apply.' }));
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.message }));
    }
  }

  async function uploadEditVideo(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await post('/api/instructor/upload', fd);
      setNewLesson((prev) => ({ ...prev, type: 'mp4', source: res.file.url }));
      dispatch(pushToast({ type: 'success', message: 'MP4 video uploaded!' }));
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.message }));
    }
  }

  async function uploadEditNote(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await post('/api/instructor/upload', fd);
      const ext = file.name.split('.').pop()?.toLowerCase() || 'pdf';
      setNewNote((prev) => ({
        ...prev,
        title: prev.title || file.name,
        url: res.file.url,
        fileType: ext,
      }));
      dispatch(pushToast({ type: 'success', message: `${file.name} uploaded!` }));
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.message }));
    }
  }

  function addVideoToCourse() {
    if (!editing || !newLesson.title.trim() || !newLesson.source.trim()) {
      dispatch(pushToast({ type: 'error', message: 'Enter both lesson title and video link/ID.' }));
      return;
    }
    const cleanSource = parseVideoSource(newLesson.type, newLesson.source);
    setEditing((prev) => {
      const modules = structuredClone(prev.modules);
      if (!modules[0]) modules[0] = { title: 'Core Curriculum', lessons: [] };
      modules[0].lessons.push({
        title: newLesson.title.trim(),
        type: newLesson.type,
        source: cleanSource,
        isFreePreview: modules[0].lessons.length < 2,
        attachments: [],
        lessonQuiz: [],
      });
      return { ...prev, modules };
    });
    setNewLesson((prev) => ({
      title: `Lesson ${(editing.modules?.[0]?.lessons?.length || 0) + 2}: `,
      type: prev.type,
      source: '',
    }));
    dispatch(pushToast({ type: 'success', message: 'Video added to draft. Click Save Changes to update course!' }));
  }

  function addNoteToLesson() {
    if (!editing || !newNote.title.trim() || !newNote.url.trim()) {
      dispatch(pushToast({ type: 'error', message: 'Provide both a note title and file/URL.' }));
      return;
    }
    setEditing((prev) => {
      if (newNote.lessonIndex === -2) {
        return {
          ...prev,
          resources: [...(prev.resources || []), { title: newNote.title.trim(), url: newNote.url.trim(), fileType: newNote.fileType }],
        };
      }
      const modules = structuredClone(prev.modules);
      const lessons = modules[0]?.lessons || [];
      if (!lessons.length) {
        dispatch(pushToast({ type: 'error', message: 'Add at least 1 video lesson or choose Full Course Notes.' }));
        return prev;
      }
      if (newNote.lessonIndex === -1) {
        lessons.forEach((l) => {
          l.attachments = [...(l.attachments || []), { title: newNote.title.trim(), url: newNote.url.trim(), fileType: newNote.fileType }];
        });
      } else {
        const target = lessons[newNote.lessonIndex] || lessons[0];
        target.attachments = [...(target.attachments || []), { title: newNote.title.trim(), url: newNote.url.trim(), fileType: newNote.fileType }];
      }
      return { ...prev, modules };
    });
    setNewNote((prev) => ({ ...prev, title: '', url: '' }));
    dispatch(pushToast({ type: 'success', message: 'Note attached! Click Save Changes to save.' }));
  }

  async function saveCourseEdits(e) {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);
    try {
      await put(`/api/instructor/courses/${editing._id}`, {
        title: editing.title,
        tagline: editing.tagline,
        description: editing.description,
        thumbnail: editing.thumbnail,
        price: Number(editing.price) || 0,
        spokenLanguage: editing.spokenLanguage,
        resources: editing.resources || [],
        modules: editing.modules,
      });
      dispatch(pushToast({ type: 'success', message: 'Course changes saved!' }));
      setEditing(null);
      load();
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.message }));
    } finally {
      setSavingEdit(false);
    }
  }

  if (loadErr) {
    return (
      <Layout>
        <div className="max-w-lg mx-auto p-12 text-center space-y-3">
          <p className="text-sm font-semibold text-red-500">{loadErr}</p>
          <button type="button" onClick={() => load().catch((e) => setLoadErr(e.message))} className="px-4 py-2 rounded-xl bg-accent text-white text-xs font-semibold">
            Retry
          </button>
        </div>
      </Layout>
    );
  }
  if (!data) {
    return (
      <Layout>
        <div className="max-w-6xl mx-auto p-8 space-y-4">
          <div className="h-16 rounded-2xl bg-sunken animate-pulse" />
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="h-24 rounded-2xl bg-sunken animate-pulse" />
            <div className="h-24 rounded-2xl bg-sunken animate-pulse" />
            <div className="h-24 rounded-2xl bg-sunken animate-pulse" />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="h-28 rounded-2xl bg-sunken animate-pulse" />
            <div className="h-28 rounded-2xl bg-sunken animate-pulse" />
          </div>
        </div>
      </Layout>
    );
  }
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
          <div className="space-y-6">
            {editing && (
              <SpotlightCard className="p-6 space-y-5 border-2 border-accent/40">
                <div className="flex items-center justify-between border-b border-line pb-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase text-accent">Edit Course</span>
                    <h2 className="font-display font-bold text-xl">{editing.title}</h2>
                  </div>
                  <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-lg hover:bg-sunken text-muted">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={saveCourseEdits} className="space-y-5">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-bold mb-1">Course Name</label>
                        <input required value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-line bg-bg text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold mb-1">Short Tagline</label>
                        <input value={editing.tagline} onChange={(e) => setEditing({ ...editing, tagline: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-line bg-bg text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold mb-1">Description</label>
                        <textarea rows={2} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-line bg-bg text-sm" />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="block text-xs font-bold">Course Poster</label>
                      <div className="flex items-center gap-4">
                        {editing.thumbnail ? (
                          <img src={editing.thumbnail} alt={editing.title} className="w-36 h-20 object-cover rounded-xl border border-line bg-sunken shrink-0" />
                        ) : (
                          <div className="w-36 h-20 rounded-xl border border-dashed border-line flex items-center justify-center text-xs text-muted">No Poster</div>
                        )}
                        <div className="flex-1 space-y-2">
                          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-line bg-sunken/60 text-xs font-semibold cursor-pointer hover:border-accent">
                            <ImageIcon className="w-4 h-4 text-accent" /> Upload New Poster
                            <input type="file" accept="image/*" className="hidden" onChange={uploadEditPoster} />
                          </label>
                          <input
                            value={editing.thumbnail}
                            onChange={(e) => setEditing({ ...editing, thumbnail: e.target.value })}
                            placeholder="Or paste poster URL (/posters/... or https://...)"
                            className="w-full px-3 py-1.5 rounded-xl border border-line bg-bg text-xs"
                          />
                        </div>
                      </div>
                    </div>
                    {editing.resources?.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {editing.resources.map((res, rIdx) => (
                          <span key={rIdx} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-accent/30 bg-accent/10 text-accent text-xs font-semibold">
                            <FileText className="w-3 h-3" /> {res.title}
                            <button
                              type="button"
                              onClick={() => setEditing((prev) => ({
                                ...prev,
                                resources: prev.resources.filter((_, i) => i !== rIdx),
                              }))}
                              className="hover:text-red-500 ml-1"
                              title="Remove full course note"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Add Another Video Lesson */}
                  <div className="p-4 rounded-xl border border-line bg-sunken/40 space-y-3">
                    <p className="text-xs font-bold uppercase text-teal flex items-center gap-1.5"><Video className="w-4 h-4" /> Add Another Video ({editing.modules?.[0]?.lessons?.length || 0} current lessons)</p>
                    <div className="grid sm:grid-cols-12 gap-2.5 items-center">
                      <input
                        value={newLesson.title}
                        onChange={(e) => setNewLesson({ ...newLesson, title: e.target.value })}
                        placeholder="Lesson Title (e.g. Lesson 22: Spring REST)"
                        className="sm:col-span-4 px-3 py-2 rounded-xl border border-line bg-bg text-xs"
                      />
                      <select
                        value={newLesson.type}
                        onChange={(e) => setNewLesson({ ...newLesson, type: e.target.value })}
                        className="sm:col-span-3 px-3 py-2 rounded-xl border border-line bg-bg text-xs font-semibold"
                      >
                        <option value="gdrive">Google Drive Link / ID</option>
                        <option value="youtube">YouTube Link / ID</option>
                        <option value="mp4">MP4 Video</option>
                      </select>
                      <input
                        value={newLesson.source}
                        onChange={(e) => setNewLesson({ ...newLesson, source: e.target.value })}
                        placeholder="Paste Drive link, YouTube URL, or upload MP4"
                        className="sm:col-span-3 px-3 py-2 rounded-xl border border-line bg-bg text-xs"
                      />
                      <div className="sm:col-span-2 flex gap-1.5">
                        <label className="p-2 rounded-xl border border-line bg-raised cursor-pointer hover:border-accent" title="Upload MP4">
                          <Upload className="w-4 h-4 text-accent" />
                          <input type="file" accept="video/mp4,video/webm" className="hidden" onChange={uploadEditVideo} />
                        </label>
                        <button type="button" onClick={addVideoToCourse} className="flex-1 px-3 py-2 rounded-xl bg-teal text-white text-xs font-semibold">
                          + Add Video
                        </button>
                      </div>
                    </div>
                    {editing.resources?.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {editing.resources.map((res, rIdx) => (
                          <span key={rIdx} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-accent/30 bg-accent/10 text-accent text-xs font-semibold">
                            <FileText className="w-3 h-3" /> {res.title}
                            <button
                              type="button"
                              onClick={() => setEditing((prev) => ({
                                ...prev,
                                resources: prev.resources.filter((_, i) => i !== rIdx),
                              }))}
                              className="hover:text-red-500 ml-1"
                              title="Remove full course note"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Add Notes to Lesson(s) */}
                  <div className="p-4 rounded-xl border border-line bg-sunken/40 space-y-3">
                    <p className="text-xs font-bold uppercase text-accent flex items-center gap-1.5"><FileText className="w-4 h-4" /> Add Notes / Study Materials</p>
                    <div className="grid sm:grid-cols-12 gap-2.5 items-center">
                      <select
                        value={newNote.lessonIndex}
                        onChange={(e) => setNewNote({ ...newNote, lessonIndex: Number(e.target.value) })}
                        className="sm:col-span-3 px-3 py-2 rounded-xl border border-line bg-bg text-xs font-semibold"
                      >
                        <option value={-2}>Full Course Notes</option>
                        <option value={-1}>Attach to ALL Lessons</option>
                        {(editing.modules?.[0]?.lessons || []).map((l, idx) => (
                          <option key={idx} value={idx}>{l.title}</option>
                        ))}
                      </select>
                      <input
                        value={newNote.title}
                        onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                        placeholder="Note Title (e.g. Day 10 Notes PDF)"
                        className="sm:col-span-3 px-3 py-2 rounded-xl border border-line bg-bg text-xs"
                      />
                      <input
                        value={newNote.url}
                        onChange={(e) => setNewNote({ ...newNote, url: e.target.value })}
                        placeholder="Paste Google Drive Note URL or upload file"
                        className="sm:col-span-4 px-3 py-2 rounded-xl border border-line bg-bg text-xs"
                      />
                      <div className="sm:col-span-2 flex gap-1.5">
                        <label className="p-2 rounded-xl border border-line bg-raised cursor-pointer hover:border-accent" title="Upload PDF or TXT note">
                          <Upload className="w-4 h-4 text-accent" />
                          <input type="file" accept=".pdf,.txt,.md" className="hidden" onChange={uploadEditNote} />
                        </label>
                        <button type="button" onClick={addNoteToLesson} className="flex-1 px-3 py-2 rounded-xl bg-accent text-white text-xs font-semibold">
                          + Add Note
                        </button>
                      </div>
                    </div>
                    {editing.resources?.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {editing.resources.map((res, rIdx) => (
                          <span key={rIdx} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-accent/30 bg-accent/10 text-accent text-xs font-semibold">
                            <FileText className="w-3 h-3" /> {res.title}
                            <button
                              type="button"
                              onClick={() => setEditing((prev) => ({
                                ...prev,
                                resources: prev.resources.filter((_, i) => i !== rIdx),
                              }))}
                              className="hover:text-red-500 ml-1"
                              title="Remove full course note"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Lesson List Preview */}
                  <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                    {(editing.modules?.[0]?.lessons || []).map((l, idx) => (
                      <div key={idx} className="flex items-center justify-between px-3 py-2 rounded-xl border border-line bg-bg text-xs">
                        <span className="truncate font-medium">
                          {l.title} <span className="text-muted">({l.type} • {l.attachments?.length || 0} notes)</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const modules = structuredClone(editing.modules);
                            modules[0].lessons.splice(idx, 1);
                            setEditing({ ...editing, modules });
                          }}
                          className="text-muted hover:text-red-500 ml-2 shrink-0"
                          title="Remove lesson"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-line">
                    <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-xl border border-line text-xs font-semibold">Cancel</button>
                    <button type="submit" disabled={savingEdit} className="px-6 py-2 rounded-xl bg-accent text-white text-xs font-semibold">
                      {savingEdit ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              </SpotlightCard>
            )}

            <div className="grid md:grid-cols-2 gap-4">
              {courses.map((c) => (
                <SpotlightCard key={c._id} className="p-5 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    {c.thumbnail && (
                      <img src={c.thumbnail} alt={c.title} className="w-20 h-12 object-cover rounded-lg border border-line shrink-0" />
                    )}
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold text-teal uppercase">{c.spokenLanguage} • {c.status}</span>
                      <h3 className="font-display font-bold text-lg mt-0.5 truncate">{c.title}</h3>
                      <p className="text-xs text-muted mt-1">{c.lessonCount} lessons • ₹{c.price} • {c.enrollmentCount} students</p>
                    </div>
                    {editing.resources?.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {editing.resources.map((res, rIdx) => (
                          <span key={rIdx} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-accent/30 bg-accent/10 text-accent text-xs font-semibold">
                            <FileText className="w-3 h-3" /> {res.title}
                            <button
                              type="button"
                              onClick={() => setEditing((prev) => ({
                                ...prev,
                                resources: prev.resources.filter((_, i) => i !== rIdx),
                              }))}
                              className="hover:text-red-500 ml-1"
                              title="Remove full course note"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button type="button" onClick={() => startEdit(c)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-line text-xs font-semibold hover:border-accent hover:text-accent">
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button type="button" onClick={() => deleteCourse(c._id)} className="p-2 rounded-lg text-muted hover:text-red-500 hover:bg-red-500/10" title="Archive course">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </SpotlightCard>
              ))}
            </div>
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

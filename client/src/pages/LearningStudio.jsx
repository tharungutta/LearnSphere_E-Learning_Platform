import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import videojs from 'video.js';
import {
  CheckCircle2, PlayCircle, FileText, MessageSquare, Code2,
  Bot, ShieldAlert, FolderGit2, Award, Download, Sparkles, Layers
} from 'lucide-react';
import Layout from '../components/Layout';
import { SpotlightCard } from '../components/Brand';
import { get, post, put } from '../api/client';
import { pushToast } from '../store/slices';

function VideoJsPlayer({ src, initialPos = 0, onTimeSync }) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (!videoRef.current) return;
    const player = videojs(videoRef.current, { controls: true, fluid: true, sources: [{ src, type: 'video/mp4' }] });
    player.on('loadedmetadata', () => {
      if (initialPos > 2 && initialPos < player.duration() - 2) player.currentTime(initialPos);
    });
    const timer = setInterval(() => {
      if (!player.paused()) onTimeSync?.(player.currentTime(), player.duration());
    }, 12000);
    player.on('pause', () => onTimeSync?.(player.currentTime(), player.duration()));
    return () => { clearInterval(timer); player.dispose(); };
  }, [src, initialPos, onTimeSync]);

  return (
    <div data-vjs-player className="rounded-2xl overflow-hidden">
      <video ref={videoRef} className="video-js vjs-big-play-centered" />
    </div>
  );
}

export default function LearningStudio() {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [activeLesson, setActiveLesson] = useState(null);
  const [driveFallback, setDriveFallback] = useState(false);
  const [videoQ, setVideoQ] = useState('');
  const [videoAns, setVideoAns] = useState(null);
  const [askingVideo, setAskingVideo] = useState(false);
  const [leftTab, setLeftTab] = useState('notes');
  const [previewItem, setPreviewItem] = useState(null);
  const [previewBody, setPreviewBody] = useState('');
  const [noteText, setNoteText] = useState('');
  const [notes, setNotes] = useState([]);
  const [discussions, setDiscussions] = useState([]);
  const [threadForm, setThreadForm] = useState({ title: '', body: '' });
  const [code, setCode] = useState('// Practice code alongside the video\nconsole.log("Hello LearnSphere!");');
  const [codeOut, setCodeOut] = useState('');
  const [summary, setSummary] = useState(null);
  const [sumBusy, setSumBusy] = useState(false);
  const [fcBusy, setFcBusy] = useState(false);
  const [projectForm, setProjectForm] = useState({ repoUrl: '', summary: '' });
  const [quizAnswers, setQuizAnswers] = useState({});
  const [savedPos, setSavedPos] = useState(0);

  const load = useCallback(async () => {
    setError('');
    try {
      const res = await get(`/api/learn/${slug}`);
      setData(res);
      const allLessons = res.course?.modules?.flatMap((m) => m.lessons || []) || [];
      const resumed = res.lastLessonId
        ? allLessons.find((l) => String(l._id) === String(res.lastLessonId))
        : null;
      setActiveLesson((prev) => prev || resumed || allLessons[0] || null);
      if (res.course?._id) {
        get(`/api/community/discussions?courseId=${res.course._id}`).then((r) => setDiscussions(r.threads || [])).catch(() => {});
      }
    } catch (err) {
      setError(err.message || 'Could not load learning workspace.');
    }
  }, [slug]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!data?.course?._id || !activeLesson?._id) return;
    get(`/api/learn/${data.course._id}/lessons/${activeLesson._id}/notes`).then((r) => setNotes(r.items || [])).catch(() => {});
    get(`/api/progress/lessons/${activeLesson._id}`).then((r) => setSavedPos(r.progress?.positionSec || 0)).catch(() => {});
    get(`/api/ai/lessons/${activeLesson._id}/summaries`).then((r) => setSummary(r.summaries?.[0] || null)).catch(() => {});
  }, [data?.course?._id, activeLesson?._id]);

  const syncTimestamp = useCallback(async (pos, dur, delta = 15) => {
    if (!data?.course?._id || !activeLesson?._id) return;
    put(`/api/progress/lessons/${activeLesson._id}`, {
      courseId: data.course._id, positionSec: Math.round(pos || 0), durationSec: Math.round(dur || 0), deltaSec: delta,
    }).catch(() => {});
  }, [data?.course?._id, activeLesson?._id]);

  // Save active lesson immediately + advance timestamp & study time every 15s for YouTube/Drive
  useEffect(() => {
    if (!data?.course?._id || !activeLesson?._id) return;
    syncTimestamp(savedPos, activeLesson.durationSec || 600, 0);
    if (activeLesson?.type === 'mp4') return;
    const id = setInterval(() => {
      setSavedPos((prev) => {
        const next = prev + 15;
        syncTimestamp(next, activeLesson.durationSec || 600, 15);
        return next;
      });
    }, 15000);
    return () => clearInterval(id);
  }, [data?.course?._id, activeLesson?._id, activeLesson?.type, activeLesson?.durationSec, syncTimestamp]);

  if (error) {
    return (
      <Layout hideFooter fullWidth workspace="student">
        <div className="max-w-xl mx-auto px-4 py-16 text-center">
          <SpotlightCard className="p-8 space-y-4">
            <h2 className="font-display font-bold text-xl">Unable to open Learning Studio</h2>
            <p className="text-sm text-muted">{error}</p>
            <Link to={`/courses/${slug}`} className="inline-block px-5 py-2.5 rounded-xl bg-accent text-white text-xs font-semibold">Back to Course Page</Link>
          </SpotlightCard>
        </div>
      </Layout>
    );
  }

  if (!data?.course) {
    return (
      <Layout hideFooter fullWidth workspace="student">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-8 grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 h-[520px] rounded-2xl bg-sunken animate-pulse" />
          <div className="lg:col-span-7 h-[520px] rounded-2xl bg-sunken animate-pulse" />
        </div>
      </Layout>
    );
  }

  const { course, progress = {}, quizAttempts = [], projectSubmission, certificate } = data;
  const isCompleted = (lessonId) => Boolean(progress?.[String(lessonId)]?.completed);

  async function markComplete() {
    if (!activeLesson) return;
    await put(`/api/learn/${course._id}/lessons/${activeLesson._id}/progress`, {
      positionSec: 60, durationSec: 60, deltaSec: 60, completed: true,
    });
    dispatch(pushToast({ type: 'success', message: 'Lesson marked complete! +15 XP' }));
    load();
  }

  async function generateSummary() {
    if (!activeLesson) return;
    setSumBusy(true);
    try {
      const res = await post(`/api/ai/lessons/${activeLesson._id}/summaries`, {
        courseId: course._id, rawTranscript: activeLesson.transcript, language: 'English', summaryType: 'detailed',
      });
      setSummary(res.summary);
      dispatch(pushToast({ type: 'success', message: 'AI Lecture Summary generated!' }));
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.message }));
    } finally {
      setSumBusy(false);
    }
  }

  async function createFlashcardsFromSummary() {
    if (!summary || !activeLesson) return;
    const rawCards = [
      ...(summary.revisionQuestions || []).map((q) => ({ front: q.question, back: q.answer })),
      ...(summary.keyConcepts || []).map((c) => ({ front: c.term, back: c.definition })),
    ].filter((c) => c.front?.trim() && c.back?.trim());
    if (!rawCards.length && summary.overview) {
      rawCards.push({ front: `Key takeaway: ${activeLesson.title}`, back: summary.overview });
    }
    if (!rawCards.length) {
      dispatch(pushToast({ type: 'error', message: 'No revision questions or concepts found in summary.' }));
      return;
    }
    setFcBusy(true);
    try {
      const { deck } = await post('/api/flashcards/decks', {
        title: `${activeLesson.title} — Revision`,
        description: `Auto-created from ${course.title} lecture summary`,
        courseId: course._id,
        sourceType: 'summary',
      });
      for (const c of rawCards.slice(0, 12)) {
        await post(`/api/flashcards/decks/${deck._id}/cards`, {
          front: c.front,
          back: c.back,
          tags: [course.language || 'Engineering'],
        });
      }
      dispatch(pushToast({ type: 'success', message: `Saved ${Math.min(rawCards.length, 12)} flashcards to your deck!` }));
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.message }));
    } finally {
      setFcBusy(false);
    }
  }

  function downloadSummaryMarkdown() {
    if (!summary || !activeLesson) return;
    const lines = [
      `# ${course.title} — ${activeLesson.title}`,
      '',
      '## Overview',
      summary.overview || '',
      '',
    ];
    if (summary.keyConcepts?.length) {
      lines.push('## Key Concepts', ...summary.keyConcepts.map((c) => `- **${c.term}**: ${c.definition}`), '');
    }
    if (summary.detailedNotes?.length) {
      lines.push('## Detailed Notes', ...summary.detailedNotes.map((n) => `- ${n}`), '');
    }
    if (summary.revisionQuestions?.length) {
      lines.push('## Revision Questions', ...summary.revisionQuestions.flatMap((q, i) => [`### Q${i + 1}: ${q.question}`, `${q.answer}`, '']));
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${slug}-lesson-notes.md`;
    a.click();
  }

  async function askAboutVideo(e) {
    e.preventDefault();
    if (!videoQ.trim() || !course?._id) return;
    setAskingVideo(true);
    try {
      const res = await post('/api/ai/ask-video', {
        courseId: course._id,
        lessonId: activeLesson?._id || '',
        question: videoQ.trim(),
      });
      setVideoAns({ answer: res.answer, sources: res.sources || [] });
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.message }));
    } finally {
      setAskingVideo(false);
    }
  }

  function runCode() {
    const logs = [];
    const orig = console.log;
    console.log = (...args) => logs.push(args.map(String).join(' '));
    try {
      // eslint-disable-next-line no-new-func
      new Function(code)();
      setCodeOut(logs.join('\n') || '(no output)');
    } catch (err) {
      setCodeOut(`Error: ${err.message}`);
    } finally {
      console.log = orig;
    }
  }

  async function addNote(e) {
    e.preventDefault();
    if (!noteText.trim() || !activeLesson) return;
    const res = await post(`/api/learn/${course._id}/lessons/${activeLesson._id}/notes`, { timestampSec: savedPos, text: noteText });
    setNotes([res.note, ...notes]);
    setNoteText('');
  }

  async function submitProject(e) {
    e.preventDefault();
    await post(`/api/learn/${course._id}/project`, projectForm);
    dispatch(pushToast({ type: 'success', message: 'Capstone project submitted!' }));
    load();
  }

  async function postThread(e) {
    e.preventDefault();
    const res = await post('/api/community/discussions', { ...threadForm, courseId: course._id, lessonId: activeLesson?._id || '' });
    setDiscussions([res.thread, ...discussions]);
    setThreadForm({ title: '', body: '' });
  }

  const LEFT_NAV = [
    { id: 'notes', label: 'Notes & Examples', icon: FileText },
    { id: 'transcript', label: 'Transcript & AI Summary', icon: Sparkles },
    { id: 'code', label: 'Code Sandbox', icon: Code2 },
    { id: 'materials', label: 'PDFs & Quiz', icon: Download },
    { id: 'discuss', label: 'Q&A', icon: MessageSquare },
    { id: 'capstone', label: 'Capstone', icon: FolderGit2 },
  ];

  const resolveAssetUrl = (url = '') => {
    if (!url) return '#';
    if (url.startsWith('/api/') || url.startsWith('/uploads/')) {
      const apiBase = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
      return `${apiBase}${url}`;
    }
    return url;
  };

  async function openInlinePreview(att) {
    if (previewItem?.url === att.url) {
      setPreviewItem(null);
      setPreviewBody('');
      return;
    }
    setPreviewItem(att);
    const fullUrl = resolveAssetUrl(att.url);
    if (/\.(png|jpg|jpeg)$/i.test(att.title || '') || ['png', 'jpg', 'jpeg'].includes(att.fileType)) {
      setPreviewBody('__IMAGE__');
      return;
    }
    if (att.url?.startsWith('/api/courses/drive-asset/') || att.url?.startsWith('/uploads/')) {
      try {
        const res = await fetch(fullUrl);
        if (res.ok) {
          const txt = await res.text();
          setPreviewBody(txt.slice(0, 12000));
          return;
        }
      } catch {}
    }
    setPreviewBody('');
  }

  return (
    <Layout hideFooter fullWidth workspace="student">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-5 grid lg:grid-cols-12 gap-5">
        {/* LEFT SIDE OF VIDEO: Navbar of Transcript, Code, AI Summary, Notes, PDFs, Q&A, Capstone */}
        <aside className="lg:col-span-5 flex flex-col gap-3">
          <div className="flex flex-wrap gap-1 p-1 rounded-2xl border border-line bg-sunken/70">
            {LEFT_NAV.map((t) => (
              <button
                key={t.id}
                onClick={() => setLeftTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold transition ${
                  leftTab === t.id ? 'bg-raised text-ink shadow-sm' : 'text-muted hover:text-ink'
                }`}
              >
                <t.icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            ))}
          </div>

          <SpotlightCard className="p-5 flex-1 flex flex-col gap-4 max-h-[680px] overflow-y-auto">
            {leftTab === 'transcript' && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-sunken/60 border border-line space-y-2.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-accent">Ask AI About This Video (RAG)</p>
                  <form onSubmit={askAboutVideo} className="flex gap-2">
                    <input
                      value={videoQ}
                      onChange={(e) => setVideoQ(e.target.value)}
                      placeholder="Ask any doubt about this video, notes, or code..."
                      className="flex-1 px-3 py-2 rounded-xl border border-line bg-bg text-xs"
                    />
                    <button type="submit" disabled={askingVideo} className="px-3.5 py-2 rounded-xl bg-[#364BE8] text-white text-xs font-bold disabled:opacity-60">
                      {askingVideo ? '...' : 'Ask'}
                    </button>
                  </form>
                  {videoAns && (
                    <div className="p-3 rounded-xl bg-raised border border-line text-xs space-y-2">
                      <p className="whitespace-pre-wrap leading-relaxed">{videoAns.answer}</p>
                      {videoAns.sources?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1 border-t border-line">
                          {videoAns.sources.map((s) => (
                            <span key={s.index} className="px-2 py-0.5 rounded bg-accent/10 text-accent text-[10px] font-semibold">
                              [{s.index}] {s.lessonTitle}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-sm uppercase tracking-wider text-teal">Transcript & Key Data</h3>
                  <button onClick={generateSummary} disabled={sumBusy} className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-accent text-white text-[11px] font-semibold">
                    <Sparkles className="w-3 h-3" /> {sumBusy ? 'Summarizing...' : 'AI Summarize'}
                  </button>
                </div>
                <p className="text-xs text-muted">{activeLesson?.summary}</p>
                <div className="p-3 rounded-xl bg-sunken/60 text-xs whitespace-pre-wrap font-sans leading-relaxed">
                  {activeLesson?.transcript && !/^\s*\[[^\]]+\]\s*\n?[•\-]?\s*Drive ID:/i.test(activeLesson.transcript)
                    ? activeLesson.transcript
                    : 'Classroom recording synced. Click "AI Summarize" above for a full concept explanation, or ask any doubt in the RAG assistant.'}
                </div>

                {summary && (
                  <div className="p-3.5 rounded-xl border border-accent/30 bg-accent/5 space-y-2.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold text-accent">Lecture Intelligence Summary</p>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={createFlashcardsFromSummary}
                          disabled={fcBusy}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal text-white text-[11px] font-semibold disabled:opacity-60"
                        >
                          <Layers className="w-3 h-3" /> {fcBusy ? 'Saving...' : 'Create Flashcards'}
                        </button>
                        <button
                          type="button"
                          onClick={downloadSummaryMarkdown}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-line bg-raised text-[11px] font-semibold hover:bg-sunken"
                        >
                          <Download className="w-3 h-3" /> Download .md
                        </button>
                      </div>
                    </div>
                    <p>{summary.overview}</p>
                    {summary.detailedNotes?.length > 0 && (
                      <ul className="list-disc pl-4 space-y-1 text-muted">
                        {summary.detailedNotes.map((n, i) => <li key={i}>{n}</li>)}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )}

            {leftTab === 'code' && (
              <div className="space-y-3 flex-1 flex flex-col">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-sm uppercase text-accent">Live Code Sandbox</h3>
                  <div className="flex gap-2">
                    <Link to="/code-studio" className="px-2.5 py-1 rounded-lg border border-line text-[11px] font-semibold">Full IDE</Link>
                    <button onClick={runCode} className="px-3 py-1 rounded-lg bg-teal text-white text-xs font-semibold">Run</button>
                  </div>
                </div>
                <textarea rows={12} value={code} onChange={(e) => setCode(e.target.value)} className="w-full flex-1 p-3 rounded-xl bg-slate-950 text-sky-300 font-mono text-xs" />
                <pre className="p-3 rounded-xl bg-sunken/70 text-xs font-mono min-h-[60px]">{codeOut || 'Console output...'}</pre>
              </div>
            )}

            {leftTab === 'notes' && (
              <div className="space-y-4">
                {(() => {
                  const courseNotes = [];
                  const lessonExamples = [];
                  const seen = new Set();
                  (course.resources || []).forEach((a) => {
                    if (a?.url && !seen.has(a.url)) { seen.add(a.url); courseNotes.push(a); }
                  });
                  (activeLesson?.attachments || []).forEach((a) => {
                    if (!a?.url || seen.has(a.url)) return;
                    seen.add(a.url);
                    if (/^Classroom Note:/i.test(a.title || '')) courseNotes.push(a);
                    else lessonExamples.push(a);
                  });
                  return (
                    <>
                      {courseNotes.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-accent">
                            Classroom Notes ({courseNotes.length})
                          </p>
                          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                            {courseNotes.map((att, idx) => (
                              <div key={`cn-${idx}`} className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-accent/25 bg-accent/5 text-xs">
                                <span className="font-semibold truncate">{att.title}</span>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button type="button" onClick={() => openInlinePreview(att)} className="px-2 py-1 rounded-lg border border-line bg-raised text-[11px] font-semibold hover:bg-sunken">
                                    {previewItem?.url === att.url ? 'Hide' : 'View'}
                                  </button>
                                  <a href={`${resolveAssetUrl(att.url)}${att.url?.includes('/drive-asset/') ? '?download=1' : ''}`} target="_blank" rel="noreferrer" className="px-2.5 py-1 rounded-lg bg-accent text-white text-[11px] font-bold">
                                    Download
                                  </a>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {lessonExamples.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-teal">
                            Classroom Examples for This Lesson ({lessonExamples.length})
                          </p>
                          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                            {lessonExamples.map((att, idx) => (
                              <div key={`ex-${idx}`} className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-line bg-sunken/50 text-xs">
                                <span className="font-semibold truncate">{att.title}</span>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button type="button" onClick={() => openInlinePreview(att)} className="px-2 py-1 rounded-lg border border-line bg-raised text-[11px] font-semibold hover:bg-sunken">
                                    {previewItem?.url === att.url ? 'Hide' : 'View'}
                                  </button>
                                  <a href={`${resolveAssetUrl(att.url)}${att.url?.includes('/drive-asset/') ? '?download=1' : ''}`} target="_blank" rel="noreferrer" className="px-2.5 py-1 rounded-lg bg-teal text-white text-[11px] font-bold">
                                    Download
                                  </a>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {previewItem && (
                        <div className="p-3 rounded-xl border border-accent/30 bg-sunken/80 space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-accent truncate">{previewItem.title}</span>
                            <button type="button" onClick={() => { setPreviewItem(null); setPreviewBody(''); }} className="text-[11px] text-muted hover:text-ink">Close</button>
                          </div>
                          {previewBody === '__IMAGE__' ? (
                            <img src={resolveAssetUrl(previewItem.url)} alt={previewItem.title} className="max-h-72 rounded-lg border border-line object-contain bg-white" />
                          ) : previewBody ? (
                            <pre className="p-2.5 rounded-lg bg-raised border border-line text-[11px] font-mono whitespace-pre-wrap max-h-60 overflow-y-auto">{previewBody}</pre>
                          ) : (
                            <a href={resolveAssetUrl(previewItem.url)} target="_blank" rel="noreferrer" className="text-xs text-accent underline">Open file in new tab →</a>
                          )}
                        </div>
                      )}
                    </>
                  );
                })()}

                {activeLesson?.transcript && (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-teal">Archived Lesson Notes &amp; Code</p>
                    <pre className="p-3 rounded-xl bg-sunken/60 border border-line text-[11px] font-mono whitespace-pre-wrap max-h-44 overflow-y-auto">
                      {activeLesson.transcript}
                    </pre>
                  </div>
                )}

                <form onSubmit={addNote} className="flex gap-2 pt-2 border-t border-line">
                  <input value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Save a timestamped study note..." className="flex-1 px-3 py-2 rounded-xl border border-line bg-bg text-xs" />
                  <button type="submit" className="px-4 py-2 rounded-xl bg-accent text-white text-xs font-semibold">Save</button>
                </form>
                {notes.map((n) => <div key={n._id} className="p-3 rounded-xl bg-sunken/70 text-xs">{n.text}</div>)}
              </div>
            )}

            {leftTab === 'materials' && (
              <div className="space-y-4">
                <h3 className="font-display font-bold text-sm">Study Materials &amp; Lesson Quiz</h3>
                {(course.resources || []).map((att, i) => (
                  <div key={`course-res-${i}`} className="flex items-center justify-between border border-accent/30 bg-accent/5 rounded-xl p-3 text-xs">
                    <span className="font-semibold text-accent">Full Course Note: {att.title}</span>
                    <a href={att.url} target="_blank" rel="noreferrer" className="text-accent underline font-semibold">
                      Download ({att.fileType?.toUpperCase() || 'FILE'})
                    </a>
                  </div>
                ))}
                {activeLesson?.attachments?.map((att, i) => (
                  <div key={i} className="flex items-center justify-between border border-line rounded-xl p-3 text-xs">
                    <span className="font-semibold">{att.title}</span>
                    <a href={att.url} target="_blank" rel="noreferrer" className="text-accent underline">
                      Download ({att.fileType?.toUpperCase() || 'FILE'})
                    </a>
                  </div>
                ))}
                {activeLesson?.lessonQuiz?.map((q, qi) => (
                  <div key={qi} className="p-3 rounded-xl bg-sunken/60 space-y-2 text-xs">
                    <p className="font-semibold">{qi + 1}. {q.prompt}</p>
                    {q.options.map((opt, oi) => (
                      <button
                        key={oi}
                        onClick={() => setQuizAnswers({ ...quizAnswers, [qi]: oi })}
                        className={`block w-full text-left px-3 py-2 rounded-lg border ${
                          quizAnswers[qi] === oi
                            ? oi === q.correctIndex ? 'border-emerald bg-emerald/15 text-emerald font-bold' : 'border-red-500 bg-red-500/10 text-red-500'
                            : 'border-line bg-raised'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            )}

            {leftTab === 'discuss' && (
              <div className="space-y-3">
                <form onSubmit={postThread} className="space-y-2">
                  <input value={threadForm.title} onChange={(e) => setThreadForm({ ...threadForm, title: e.target.value })} placeholder="Question title..." className="w-full px-3 py-2 rounded-xl border border-line bg-bg text-xs" />
                  <textarea rows={2} value={threadForm.body} onChange={(e) => setThreadForm({ ...threadForm, body: e.target.value })} placeholder="Ask about this lesson..." className="w-full px-3 py-2 rounded-xl border border-line bg-bg text-xs" />
                  <button type="submit" className="px-4 py-2 rounded-xl bg-accent text-white text-xs font-semibold">Post Question</button>
                </form>
                {discussions.map((d) => <div key={d._id} className="p-3 rounded-xl border border-line text-xs"><p className="font-bold">{d.title}</p><p className="text-muted mt-1">{d.body}</p></div>)}
              </div>
            )}

            {leftTab === 'capstone' && (
              <div className="space-y-4">
                <h3 className="font-display font-bold text-base">{course.project?.title}</h3>
                <p className="text-xs text-muted">{course.project?.brief}</p>
                {projectSubmission ? (
                  <div className="p-3 rounded-xl bg-emerald/15 text-emerald text-xs font-semibold">Capstone submitted: {projectSubmission.repoUrl}</div>
                ) : (
                  <form onSubmit={submitProject} className="space-y-2.5">
                    <input required value={projectForm.repoUrl} onChange={(e) => setProjectForm({ ...projectForm, repoUrl: e.target.value })} placeholder="https://github.com/you/project" className="w-full px-3.5 py-2 rounded-xl border border-line bg-bg text-xs" />
                    <textarea required rows={3} value={projectForm.summary} onChange={(e) => setProjectForm({ ...projectForm, summary: e.target.value })} placeholder="Describe what you built (min 15 chars)..." className="w-full px-3.5 py-2 rounded-xl border border-line bg-bg text-xs" />
                    <button type="submit" className="px-4 py-2 rounded-xl bg-teal text-white text-xs font-semibold">Submit Capstone</button>
                  </form>
                )}
                {certificate && (
                  <Link to={`/verify/${certificate.code}`} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald text-white text-xs font-semibold">
                    <Award className="w-4 h-4" /> View Certificate ({certificate.code})
                  </Link>
                )}
              </div>
            )}
          </SpotlightCard>
        </aside>

        {/* RIGHT SIDE: Video Player + Multi-Lesson Playlist */}
        <section className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-accent">{course.title}</p>
              <h1 className="font-display font-bold text-xl">{activeLesson?.title}</h1>
            </div>
            <div className="flex gap-2">
              <button onClick={markComplete} className="px-3.5 py-2 rounded-xl bg-emerald text-white text-xs font-semibold inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Complete Lesson
              </button>
              <Link to={`/quiz/${slug}`} className="px-3.5 py-2 rounded-xl bg-accent text-white text-xs font-semibold inline-flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4" /> 25Q Exam
              </Link>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-line bg-slate-950 aspect-video shadow-card relative">
            {activeLesson?.type === 'mp4' ? (
              <VideoJsPlayer src={activeLesson.source} initialPos={savedPos} onTimeSync={syncTimestamp} />
            ) : activeLesson?.type === 'gdrive' && !driveFallback ? (
              <iframe
                title={activeLesson?.title || 'Google Drive Lesson Player'}
                src={`https://drive.google.com/file/d/${activeLesson?.source}/preview`}
                className="w-full h-full"
                allow="autoplay"
                allowFullScreen
              />
            ) : activeLesson?.type === 'gdrive' && driveFallback ? (
              <div className="w-full h-full p-6 overflow-y-auto bg-[#101626] text-[#FAF9F5] space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#C7F36B]">LearnSphere Saved Archive</span>
                    <h3 className="font-display font-bold text-lg">{activeLesson?.title}</h3>
                  </div>
                  <a
                    href={`https://drive.google.com/file/d/${activeLesson?.source}/view`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold"
                  >
                    Open Original Drive Link ↗
                  </a>
                </div>
                <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-sky-100/90 bg-black/30 p-4 rounded-xl border border-white/10">
                  {activeLesson?.transcript || activeLesson?.summary || 'Lesson metadata and notes archived in LearnSphere database.'}
                </pre>
                {activeLesson?.attachments?.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {activeLesson.attachments.map((a, i) => (
                      <a key={i} href={a.url} target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-lg bg-[#364BE8] text-white text-xs font-bold">
                        Download {a.title}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <iframe
                title={activeLesson?.title || 'Lesson player'}
                src={`https://www.youtube-nocookie.com/embed/${activeLesson?.source}?rel=0&start=${Math.floor(savedPos)}`}
                className="w-full h-full"
                allowFullScreen
              />
            )}
          </div>

          {activeLesson?.type === 'gdrive' && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-sunken/70 border border-line text-xs">
              <span className="text-muted">
                Saved in LearnSphere DB — if Google Drive access is stopped, open the archived notes &amp; code.
              </span>
              <button
                type="button"
                onClick={() => setDriveFallback((v) => !v)}
                className="px-3 py-1.5 rounded-lg bg-accent text-white font-semibold shrink-0"
              >
                {driveFallback ? 'Back to Drive Video' : 'Open Saved Archive'}
              </button>
            </div>
          )}

          <SpotlightCard className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base">Course Lessons ({data.progressPercent || 0}%)</h2>
              {savedPos > 0 && <span className="text-[11px] text-teal font-semibold">Resumed at {Math.floor(savedPos / 60)}m {savedPos % 60}s</span>}
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              {course.modules?.flatMap((m) => m.lessons || []).map((l, idx) => {
                const active = activeLesson?._id === l._id;
                const done = isCompleted(l._id);
                return (
                  <button
                    key={l._id}
                    onClick={() => { setActiveLesson(l); setDriveFallback(false); }}
                    className={`text-left px-3 py-2.5 rounded-xl text-xs flex items-center justify-between transition ${
                      active ? 'bg-accent text-white font-semibold' : 'bg-sunken/50 hover:bg-sunken'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <PlayCircle className="w-4 h-4 shrink-0" />
                      <span className="truncate">{l.title.startsWith('Lesson') ? l.title : `Lesson ${idx + 1}: ${l.title}`}</span>
                    </span>
                    {done && <CheckCircle2 className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-emerald'}`} />}
                  </button>
                );
              })}
            </div>
          </SpotlightCard>
        </section>
      </div>
    </Layout>
  );
}

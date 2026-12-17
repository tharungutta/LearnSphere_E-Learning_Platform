import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { ThumbsUp, ThumbsDown, MessageSquare, Video, Send, PenTool } from 'lucide-react';
import Layout from '../components/Layout';
import { SpotlightCard } from '../components/Brand';
import { get, post } from '../api/client';
import { pushToast } from '../store/slices';

export default function Community() {
  const { user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const [tab, setTab] = useState('discussions');
  const [threads, setThreads] = useState([]);
  const [liveSessions, setLiveSessions] = useState([]);
  const [messages, setMessages] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [recipientId, setRecipientId] = useState('');
  const [msgText, setMsgText] = useState('');
  const [newQ, setNewQ] = useState({ title: '', body: '' });
  const [replyMap, setReplyMap] = useState({});
  const [activeRoom, setActiveRoom] = useState(null);

  useEffect(() => {
    get('/api/community/discussions').then((r) => setThreads(r.threads || [])).catch(() => {});
    get('/api/community/live').then((r) => setLiveSessions(r.sessions || [])).catch(() => {});
    if (user) {
      get('/api/community/messages').then((r) => {
        setMessages(r.messages || []);
        setContacts(r.contacts || []);
        if (r.contacts?.[0]) setRecipientId(r.contacts[0]._id);
      }).catch(() => {});
    }
  }, [user]);

  async function createThread(e) {
    e.preventDefault();
    if (!user) return dispatch(pushToast({ type: 'error', message: 'Sign in to post a question' }));
    try {
      const res = await post('/api/community/discussions', newQ);
      setThreads([res.thread, ...threads]);
      setNewQ({ title: '', body: '' });
      dispatch(pushToast({ type: 'success', message: 'Question posted!' }));
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.message }));
    }
  }

  async function vote(id, direction) {
    if (!user) return dispatch(pushToast({ type: 'error', message: 'Sign in to vote' }));
    const res = await post(`/api/community/discussions/${id}/vote`, { direction });
    setThreads(threads.map((t) => (t._id === id ? { ...t, upvotesCount: res.upvotes, downvotesCount: res.downvotes, upvotes: Array(res.upvotes).fill(0), downvotes: Array(res.downvotes).fill(0) } : t)));
  }

  async function sendReply(id) {
    if (!user) return dispatch(pushToast({ type: 'error', message: 'Sign in to reply' }));
    const body = replyMap[id];
    if (!body?.trim()) return;
    const res = await post(`/api/community/discussions/${id}/reply`, { body });
    setThreads(threads.map((t) => (t._id === id ? res.thread : t)));
    setReplyMap({ ...replyMap, [id]: '' });
  }

  async function sendDirect(e) {
    e.preventDefault();
    if (!msgText.trim() || !recipientId) return;
    const res = await post('/api/community/messages', { recipientId, body: msgText });
    setMessages([...messages, res.message]);
    setMsgText('');
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display font-bold text-3xl">Community, Live Classes & Messaging</h1>
            <p className="text-sm text-muted mt-1">Ask engineering questions, join live webinars, and message verified instructors.</p>
          </div>
          <div className="inline-flex p-1 rounded-xl border border-line bg-sunken">
            {[
              { id: 'discussions', label: 'Q&A Forum', icon: MessageSquare },
              { id: 'live', label: 'Live Classes', icon: Video },
              { id: 'messages', label: 'Tutor Chat', icon: Send },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition ${
                  tab === t.id ? 'bg-raised text-ink shadow-sm' : 'text-muted hover:text-ink'
                }`}
              >
                <t.icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            ))}
          </div>
        </div>

        {tab === 'discussions' && (
          <div className="grid lg:grid-cols-12 gap-6">
            <SpotlightCard className="lg:col-span-4 p-5 h-fit space-y-3">
              <h2 className="font-display font-bold text-lg">Ask a Question</h2>
              <form onSubmit={createThread} className="space-y-3">
                <input
                  value={newQ.title}
                  onChange={(e) => setNewQ({ ...newQ, title: e.target.value })}
                  placeholder="Question title..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-bg text-sm"
                />
                <textarea
                  rows={4}
                  value={newQ.body}
                  onChange={(e) => setNewQ({ ...newQ, body: e.target.value })}
                  placeholder="Share code, course context, or doubt..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-bg text-sm"
                />
                <button type="submit" className="w-full py-2.5 rounded-xl bg-accent text-white text-sm font-semibold">Post to Forum</button>
              </form>
            </SpotlightCard>

            <div className="lg:col-span-8 space-y-4">
              {threads.map((t) => (
                <SpotlightCard key={t._id} className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-display font-bold text-lg">{t.title}</h3>
                      <p className="text-xs text-muted mt-0.5">by {t.author?.name || 'Learner'} {t.course?.title ? `• ${t.course.title}` : ''}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => vote(t._id, 'up')} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-line text-xs hover:bg-sunken">
                        <ThumbsUp className="w-3.5 h-3.5 text-emerald" /> {t.upvotes?.length || 0}
                      </button>
                      <button onClick={() => vote(t._id, 'down')} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-line text-xs hover:bg-sunken">
                        <ThumbsDown className="w-3.5 h-3.5 text-muted" /> {t.downvotes?.length || 0}
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-muted">{t.body}</p>

                  {t.replies?.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-line">
                      {t.replies.map((r, idx) => (
                        <div key={r._id || idx} className={`p-3 rounded-xl text-xs ${r.isInstructorReply ? 'bg-teal/10 border border-teal/25' : 'bg-sunken/70'}`}>
                          <span className="font-bold">{r.author?.name || 'Member'}</span>
                          {r.isInstructorReply && <span className="ml-2 px-2 py-0.5 rounded bg-teal text-white text-[10px]">Instructor</span>}
                          <p className="mt-1 text-ink">{r.body}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2 pt-1">
                    <input
                      value={replyMap[t._id] || ''}
                      onChange={(e) => setReplyMap({ ...replyMap, [t._id]: e.target.value })}
                      placeholder="Write a helpful reply..."
                      className="flex-1 px-3 py-2 rounded-xl border border-line bg-bg text-xs"
                    />
                    <button onClick={() => sendReply(t._id)} className="px-3.5 py-2 rounded-xl bg-accent text-white text-xs font-semibold">Reply</button>
                  </div>
                </SpotlightCard>
              ))}
            </div>
          </div>
        )}

        {tab === 'live' && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {liveSessions.map((s) => (
                <SpotlightCard key={s._id} className="p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full bg-signal/15 text-signal text-xs font-bold">{s.spokenLanguage} Live</span>
                    <span className="text-xs text-muted">Room: {s.roomCode}</span>
                  </div>
                  <h3 className="font-display font-bold text-lg">{s.title}</h3>
                  <p className="text-xs text-muted">Host: {s.instructor?.name} • {new Date(s.scheduledAt).toLocaleString()} • {s.durationMin} min</p>
                  <button
                    onClick={() => setActiveRoom(s)}
                    className="px-4 py-2 rounded-xl bg-accent text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <PenTool className="w-3.5 h-3.5" /> Enter Live Whiteboard & Q&A
                  </button>
                </SpotlightCard>
              ))}
            </div>

            {activeRoom && (
              <SpotlightCard className="p-6 space-y-4 border-accent">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-lg">Live Room: {activeRoom.title} ({activeRoom.roomCode})</h3>
                  <button onClick={() => setActiveRoom(null)} className="text-xs text-muted underline">Leave Room</button>
                </div>
                <div className="h-56 rounded-2xl border border-dashed border-accent/40 bg-slate-950 text-white flex flex-col items-center justify-center gap-2">
                  <Video className="w-8 h-8 text-teal" />
                  <p className="text-sm font-semibold">WebRTC / Interactive Whiteboard Ready</p>
                  <p className="text-xs text-slate-400">Host {activeRoom.instructor?.name} • Screen Share & Live Q&A Active</p>
                </div>
              </SpotlightCard>
            )}
          </div>
        )}

        {tab === 'messages' && (
          <SpotlightCard className="p-6 space-y-4">
            {!user ? (
              <p className="text-sm text-muted">Please sign in to message instructors directly.</p>
            ) : (
              <div className="grid md:grid-cols-12 gap-5">
                <div className="md:col-span-4 border-r border-line pr-4 space-y-2">
                  <p className="text-xs font-bold uppercase text-muted">Instructors & Peers</p>
                  {contacts.map((c) => (
                    <button
                      key={c._id}
                      onClick={() => setRecipientId(c._id)}
                      className={`w-full text-left p-2.5 rounded-xl text-xs transition ${recipientId === c._id ? 'bg-accent text-white' : 'hover:bg-sunken'}`}
                    >
                      <p className="font-bold">{c.name}</p>
                      <p className="opacity-80">{c.role} {c.specialty ? `• ${c.specialty}` : ''}</p>
                    </button>
                  ))}
                </div>
                <div className="md:col-span-8 flex flex-col h-80">
                  <div className="flex-1 overflow-y-auto space-y-2 p-3 rounded-xl bg-sunken/50">
                    {messages.filter((m) => m.sender?._id === recipientId || m.recipient?._id === recipientId).map((m) => (
                      <div key={m._id} className={`p-2.5 rounded-xl text-xs max-w-md ${m.sender?._id === user.id ? 'ml-auto bg-accent text-white' : 'bg-raised border border-line'}`}>
                        <p className="font-semibold text-[10px] opacity-80">{m.sender?.name}</p>
                        <p className="mt-0.5">{m.body}</p>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={sendDirect} className="flex gap-2 mt-3">
                    <input value={msgText} onChange={(e) => setMsgText(e.target.value)} placeholder="Message instructor..." className="flex-1 px-3.5 py-2 rounded-xl border border-line bg-bg text-sm" />
                    <button type="submit" className="px-4 py-2 rounded-xl bg-accent text-white text-sm font-semibold">Send</button>
                  </form>
                </div>
              </div>
            )}
          </SpotlightCard>
        )}
      </div>
    </Layout>
  );
}

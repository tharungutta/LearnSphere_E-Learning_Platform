import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Bot, Plus, Trash2, Send, Copy, Sparkles, AlertTriangle } from 'lucide-react';
import Layout from '../../components/Layout';
import { SpotlightCard } from '../../components/Brand';
import { get, post, del, patch } from '../../api/client';
import { pushToast } from '../../store/slices';

export default function AITutorPage() {
  const dispatch = useDispatch();
  const [configured, setConfigured] = useState(true);
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  async function loadList() {
    const [st, res] = await Promise.all([get('/api/ai/status'), get('/api/ai/conversations')]);
    setConfigured(st.configured);
    setConversations(res.conversations || []);
    if (!activeId && res.conversations?.[0]) setActiveId(res.conversations[0]._id);
  }

  useEffect(() => { loadList().catch(() => {}); }, []);

  useEffect(() => {
    if (!activeId) return;
    get(`/api/ai/conversations/${activeId}`).then((r) => {
      setActiveConv(r.conversation);
      setMessages(r.messages || []);
    }).catch(() => {});
  }, [activeId]);

  async function newChat() {
    const res = await post('/api/ai/conversations', { title: `Study Session ${conversations.length + 1}` });
    setConversations([res.conversation, ...conversations]);
    setActiveId(res.conversation._id);
  }

  async function deleteChat(id) {
    await del(`/api/ai/conversations/${id}`);
    const next = conversations.filter((c) => c._id !== id);
    setConversations(next);
    if (activeId === id) { setActiveId(next[0]?._id || null); setMessages([]); }
  }

  async function updateSettings(patchBody) {
    if (!activeId) return;
    const res = await patch(`/api/ai/conversations/${activeId}`, patchBody);
    setActiveConv(res.conversation);
  }

  async function sendMessage(e) {
    e.preventDefault();
    if (!input.trim() || sending) return;
    let convId = activeId;
    if (!convId) {
      const created = await post('/api/ai/conversations', { title: input.slice(0, 40) });
      setConversations([created.conversation, ...conversations]);
      convId = created.conversation._id;
      setActiveId(convId);
    }
    const text = input.trim();
    setInput('');
    setSending(true);
    try {
      const res = await post(`/api/ai/conversations/${convId}/messages`, { content: text });
      setMessages((m) => [...m, res.userMessage, res.assistantMessage]);
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.message }));
    } finally {
      setSending(false);
    }
  }

  return (
    <Layout hideFooter fullWidth workspace="student">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-5 grid lg:grid-cols-12 gap-5 h-[calc(100vh-84px)]">
        <aside className="lg:col-span-3 flex flex-col gap-3">
          <SpotlightCard className="p-4 flex-1 flex flex-col gap-3 overflow-hidden">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base flex items-center gap-2"><Bot className="w-4 h-4 text-accent" /> AI Tutor</h2>
              <button onClick={newChat} className="p-1.5 rounded-lg bg-accent text-white" title="New Conversation"><Plus className="w-4 h-4" /></button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-1.5">
              {conversations.map((c) => (
                <div key={c._id} className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs cursor-pointer ${activeId === c._id ? 'bg-accent text-white font-semibold' : 'hover:bg-sunken'}`}>
                  <span onClick={() => setActiveId(c._id)} className="truncate flex-1">{c.title}</span>
                  <button onClick={() => deleteChat(c._id)} className="opacity-70 hover:opacity-100 ml-2"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              ))}
            </div>
          </SpotlightCard>
        </aside>

        <section className="lg:col-span-9 flex flex-col gap-4 overflow-hidden">
          {!configured && (
            <div className="p-3.5 rounded-2xl border border-signal/40 bg-signal/10 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-signal shrink-0" />
              <span><strong>AI Provider Not Configured:</strong> Add <code>GEMINI_API_KEY</code> in <code>server/.env</code> to enable live Gemini responses.</span>
            </div>
          )}

          <SpotlightCard className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2 text-xs">
              <select value={activeConv?.language || 'English'} onChange={(e) => updateSettings({ language: e.target.value })} className="px-2.5 py-1.5 rounded-xl border border-line bg-bg">
                <option>English</option><option>Telugu</option><option>Hindi</option>
              </select>
              <select value={activeConv?.difficulty || 'intermediate'} onChange={(e) => updateSettings({ difficulty: e.target.value })} className="px-2.5 py-1.5 rounded-xl border border-line bg-bg">
                <option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
              </select>
              <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-line bg-bg cursor-pointer">
                <input type="checkbox" checked={Boolean(activeConv?.socraticMode)} onChange={(e) => updateSettings({ socraticMode: e.target.checked })} />
                Socratic Hints Mode
              </label>
            </div>
            <span className="text-[11px] text-muted">AI-generated responses should be verified against docs</span>
          </SpotlightCard>

          <SpotlightCard className="flex-1 p-5 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center gap-3 text-muted">
                  <Sparkles className="w-8 h-8 text-accent" />
                  <p className="font-display font-bold text-base text-ink">Ask LearnSphere AI Tutor</p>
                  <div className="flex flex-wrap gap-2 justify-center max-w-lg">
                    {['Explain Java HashMap internals', 'Debug my SQL JOIN query', 'Teach recursion in Telugu'].map((q) => (
                      <button key={q} onClick={() => setInput(q)} className="px-3 py-1.5 rounded-xl border border-line text-xs hover:bg-sunken">{q}</button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((m) => (
                  <div key={m._id} className={`p-3.5 rounded-2xl text-xs max-w-3xl whitespace-pre-wrap ${m.role === 'user' ? 'ml-auto bg-accent text-white' : 'bg-sunken/70 border border-line'}`}>
                    <div className="flex items-center justify-between mb-1 opacity-75 text-[10px]">
                      <span className="font-bold uppercase">{m.role}</span>
                      {m.role === 'assistant' && (
                        <button onClick={() => { navigator.clipboard.writeText(m.content); dispatch(pushToast({ type: 'success', message: 'Copied!' })); }}>
                          <Copy className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    {m.content}
                  </div>
                ))
              )}
            </div>

            <form onSubmit={sendMessage} className="flex gap-2 pt-3 border-t border-line mt-3">
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask an engineering or debugging question..." className="flex-1 px-4 py-2.5 rounded-xl border border-line bg-bg text-sm" />
              <button type="submit" disabled={sending} className="px-5 py-2.5 rounded-xl bg-accent text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60">
                <Send className="w-3.5 h-3.5" /> {sending ? 'Thinking...' : 'Send'}
              </button>
            </form>
          </SpotlightCard>
        </section>
      </div>
    </Layout>
  );
}

import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import Editor from '@monaco-editor/react';
import { Flame, CheckCircle2, Play, Send, Lightbulb, BookOpen, History } from 'lucide-react';
import Layout from '../../components/Layout';
import { SpotlightCard } from '../../components/Brand';
import { get, post } from '../../api/client';
import { pushToast } from '../../store/slices';

export default function ChallengesPage() {
  const dispatch = useDispatch();
  const [daily, setDaily] = useState(null);
  const [list, setList] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [active, setActive] = useState(null);
  const [leftTab, setLeftTab] = useState('description');
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    get('/api/challenges/daily').then((r) => {
      setDaily(r.challenge);
      setActive(r.challenge);
      setCode(r.challenge?.starterCode?.python || '');
    }).catch(() => {});
    get('/api/challenges').then((r) => setList(r.challenges || [])).catch(() => {});
    get('/api/challenges/my/submissions').then((r) => setSubmissions(r.submissions || [])).catch(() => {});
  }, []);

  function selectChallenge(c) {
    setActive(c);
    setCode(c.starterCode?.[language] || '');
    setResult(null);
    setLeftTab('description');
  }

  async function runSample() {
    if (!active) return;
    setBusy(true);
    try {
      const res = await post(`/api/challenges/${active._id}/run`, { language, sourceCode: code });
      setResult({ type: 'run', ...res.result });
    } catch (err) {
      setResult({ type: 'error', status: err.message });
    } finally {
      setBusy(false);
    }
  }

  async function submitSolution() {
    if (!active) return;
    setBusy(true);
    try {
      const res = await post(`/api/challenges/${active._id}/submit`, { language, sourceCode: code });
      setResult({ type: 'submit', ...res.submission });
      get('/api/challenges/my/submissions').then((r) => setSubmissions(r.submissions || [])).catch(() => {});
      dispatch(pushToast({ type: res.submission.status === 'Accepted' ? 'success' : 'error', message: `${res.submission.status} (+${res.submission.xpAwarded} XP)` }));
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.message }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Layout hideFooter fullWidth workspace="student">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-4 grid lg:grid-cols-12 gap-4 h-[calc(100vh-80px)]">
        {/* Problem List Sidebar */}
        <aside className="lg:col-span-3 flex flex-col gap-3 overflow-hidden">
          {daily && (
            <SpotlightCard className="p-3.5 border-accent/40 space-y-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-signal"><Flame className="w-3.5 h-3.5" /> Daily Challenge</span>
              <p className="font-display font-bold text-sm">{daily.title}</p>
              <button onClick={() => selectChallenge(daily)} className="text-xs font-semibold text-accent hover:underline">Solve Today (+{daily.xpReward} XP) →</button>
            </SpotlightCard>
          )}
          <SpotlightCard className="p-3.5 flex-1 flex flex-col overflow-hidden">
            <h2 className="font-display font-bold text-sm mb-2">Problems ({list.length})</h2>
            <div className="flex-1 overflow-y-auto space-y-1">
              {list.map((c, i) => (
                <button
                  key={c._id}
                  onClick={() => selectChallenge(c)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between ${active?._id === c._id ? 'bg-accent text-white font-semibold' : 'hover:bg-sunken'}`}
                >
                  <span className="truncate">{i + 1}. {c.title}</span>
                  {c.solved && <CheckCircle2 className="w-3.5 h-3.5 text-emerald shrink-0" />}
                </button>
              ))}
            </div>
          </SpotlightCard>
        </aside>

        {/* LeetCode-Style Problem Panel */}
        <SpotlightCard className="lg:col-span-4 p-5 flex flex-col overflow-hidden">
          <div className="flex gap-1.5 pb-3 border-b border-line mb-4">
            {[
              { id: 'description', label: 'Description', icon: BookOpen },
              { id: 'hints', label: 'Hints', icon: Lightbulb },
              { id: 'submissions', label: 'Submissions', icon: History },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setLeftTab(t.id)}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold ${leftTab === t.id ? 'bg-accent text-white' : 'text-muted hover:bg-sunken'}`}
              >
                <t.icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            {active && leftTab === 'description' && (
              <>
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-teal/15 text-teal text-[11px] font-bold capitalize">{active.difficulty} • {active.category}</span>
                  <span className="text-xs font-bold text-accent">+{active.xpReward} XP</span>
                </div>
                <h1 className="font-display font-bold text-xl">{active.title}</h1>
                <p className="text-xs text-muted leading-relaxed">{active.description}</p>

                <div className="space-y-2.5">
                  <p className="text-xs font-bold uppercase text-muted">Examples</p>
                  {active.examples?.map((ex, i) => (
                    <div key={i} className="p-3 rounded-xl bg-sunken/60 border border-line text-xs font-mono space-y-1">
                      <p><strong>Input:</strong> {ex.input}</p>
                      <p><strong>Output:</strong> {ex.output}</p>
                      {ex.explanation && <p className="text-muted font-sans">{ex.explanation}</p>}
                    </div>
                  ))}
                </div>

                {active.constraints?.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold uppercase text-muted">Constraints</p>
                    <ul className="list-disc pl-4 text-xs text-muted space-y-1 font-mono">
                      {active.constraints.map((con, i) => <li key={i}>{con}</li>)}
                    </ul>
                  </div>
                )}
              </>
            )}

            {active && leftTab === 'hints' && (
              <div className="space-y-3">
                <h3 className="font-display font-bold text-base">Problem Hints</h3>
                {(active.hints || []).map((h, i) => (
                  <div key={i} className="p-3 rounded-xl bg-sunken/60 border border-line text-xs">
                    <strong>Hint {i + 1}:</strong> {h}
                  </div>
                ))}
              </div>
            )}

            {leftTab === 'submissions' && (
              <div className="space-y-2">
                {submissions.map((s) => (
                  <div key={s._id} className="p-3 rounded-xl border border-line text-xs flex justify-between">
                    <div><p className="font-bold">{s.challenge?.title}</p><p className="text-muted">{s.language} • {s.passedTestCount}/{s.totalTestCount} tests</p></div>
                    <span className={`font-bold ${s.status === 'Accepted' ? 'text-emerald' : 'text-signal'}`}>{s.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </SpotlightCard>

        {/* Right LeetCode Editor + Testcase Console */}
        <section className="lg:col-span-5 flex flex-col gap-3 overflow-hidden">
          <SpotlightCard className="p-3 flex items-center justify-between">
            <select
              value={language}
              onChange={(e) => { setLanguage(e.target.value); setCode(active?.starterCode?.[e.target.value] || ''); }}
              className="px-3 py-1.5 rounded-xl border border-line bg-bg text-xs font-semibold"
            >
              <option value="python">Python 3</option><option value="javascript">JavaScript</option><option value="java">Java 22</option><option value="c">C</option><option value="cpp">C++</option>
            </select>
            <div className="flex gap-2">
              <button disabled={busy} onClick={runSample} className="px-3.5 py-1.5 rounded-xl border border-line text-xs font-semibold inline-flex items-center gap-1"><Play className="w-3.5 h-3.5" /> Run</button>
              <button disabled={busy} onClick={submitSolution} className="px-4 py-1.5 rounded-xl bg-emerald text-white text-xs font-semibold inline-flex items-center gap-1"><Send className="w-3.5 h-3.5" /> Submit</button>
            </div>
          </SpotlightCard>

          <SpotlightCard className="flex-1 overflow-hidden min-h-[260px]">
            <Editor height="100%" language={language === 'c' || language === 'cpp' ? 'cpp' : language} value={code} onChange={(v) => setCode(v || '')} theme="vs-dark" options={{ fontSize: 13, minimap: { enabled: false } }} />
          </SpotlightCard>

          <SpotlightCard className="h-40 p-4 overflow-auto text-xs font-mono">
            {result ? (
              <div className="space-y-1.5">
                <p className={`font-bold ${result.status === 'Accepted' ? 'text-emerald' : 'text-signal'}`}>
                  {result.status} {result.passedTestCount !== undefined ? `• ${result.passedTestCount}/${result.totalTestCount} hidden tests passed` : ''}
                </p>
                {result.stdout && <pre className="text-sky-300 whitespace-pre-wrap">{result.stdout}</pre>}
                {result.stderr && <pre className="text-red-400 whitespace-pre-wrap">{result.stderr}</pre>}
              </div>
            ) : (
              <p className="text-muted">Testcase & Console Output: Click Run or Submit to evaluate your solution.</p>
            )}
          </SpotlightCard>
        </section>
      </div>
    </Layout>
  );
}

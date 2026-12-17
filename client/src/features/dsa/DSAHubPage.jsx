import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Editor from '@monaco-editor/react';
import { motion } from 'motion/react';
import {
  BookOpen, PlayCircle, Code2, Building2, Search, Play,
  RotateCcw, ChevronRight, Lightbulb, CheckCircle2, Sparkles
} from 'lucide-react';
import Layout from '../../components/Layout';
import VisualizerPanel from './VisualizerPanel';
import { COMPLETE_30_DSA_TOPICS } from './data/dsaTopicsCatalog';
import {
  getAvailableQuestionTopicIds,
  getQuestionCountForTopic,
  getTotalQuestionsCount,
  loadQuestionsForTopic,
} from './data/questionBank';
import { TOP_MNCS, getCompanyQuestionCount, loadQuestionsForCompany } from './data/companyCatalog';
import { post } from '../../api/client';
import { pushToast, setUser } from '../../store/slices';

const TABS = [
  { id: 'learn', label: 'Learn DSA', icon: BookOpen },
  { id: 'visualizer', label: 'Visualizer', icon: PlayCircle },
  { id: 'practice', label: 'Practice', icon: Code2 },
  { id: 'company', label: 'Company Practice', icon: Building2 },
];

export default function DSAHubPage() {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const [activeTab, setActiveTab] = useState('learn');
  const [vizAlgo, setVizAlgo] = useState('two-pointers');

  // Learn DSA state
  const [learnCat, setLearnCat] = useState('ALL');
  const [learnSearch, setLearnSearch] = useState('');

  // Practice Arena state
  const availableTopics = useMemo(() => getAvailableQuestionTopicIds(), []);
  const practiceTopics = useMemo(() => COMPLETE_30_DSA_TOPICS.filter((t) => availableTopics.includes(t.id)), [availableTopics]);
  const [topicId, setTopicId] = useState('arrays');
  const [topicQuestions, setTopicQuestions] = useState([]);
  const [activeQ, setActiveQ] = useState(null);
  const [pSearch, setPSearch] = useState('');
  const [pDiff, setPDiff] = useState('All');
  const [lang, setLang] = useState('java');
  const [code, setCode] = useState('');
  const [stdin, setStdin] = useState('');
  const [runOut, setRunOut] = useState(null);
  const [running, setRunning] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  // Company Practice state
  const [company, setCompany] = useState('Google');
  const [compQuestions, setCompQuestions] = useState([]);
  const [compLoading, setCompLoading] = useState(false);
  const [compSearch, setCompSearch] = useState('');
  const [compDiff, setCompDiff] = useState('All');
  const [activeCompQ, setActiveCompQ] = useState(null);

  useEffect(() => {
    loadQuestionsForTopic(topicId).then((qs) => {
      setTopicQuestions(qs);
      if (qs[0]) {
        setActiveQ(qs[0]);
        setCode(qs[0].starterCode?.[lang] || qs[0].starterCode?.java || '');
        setShowSolution(false);
        setRunOut(null);
      }
    });
  }, [topicId]);

  useEffect(() => {
    if (activeTab !== 'company') return;
    setCompLoading(true);
    loadQuestionsForCompany(company).then((qs) => {
      setCompQuestions(qs);
      setCompLoading(false);
    });
  }, [company, activeTab]);

  function openVisualizerForTopic(id) {
    if (id === 'sliding-window') setVizAlgo('sliding-window');
    else if (id === 'binary-search') setVizAlgo('binary-search');
    else if (id === 'sorting') setVizAlgo('bubble-sort');
    else setVizAlgo('two-pointers');
    setActiveTab('visualizer');
  }

  function openPracticeForTopic(id) {
    setTopicId(id);
    setActiveTab('practice');
  }

  function openCompanyQuestion(q) {
    setActiveCompQ(q);
    setCode(q.starterCode?.[lang] || q.starterCode?.java || '');
    setShowSolution(false);
    setRunOut(null);
  }

  async function runCode() {
    setRunning(true);
    try {
      const res = await post('/api/playground/execute', { language: lang, sourceCode: code, stdin });
      setRunOut(res.execution);
    } catch (err) {
      setRunOut({ status: 'Error', stderr: err.message });
    } finally {
      setRunning(false);
    }
  }

  async function submitSolution() {
    if (!currentProblem) return;
    setRunning(true);
    try {
      const res = await post('/api/playground/execute', { language: lang, sourceCode: code, stdin });
      setRunOut(res.execution);
      if (res.execution?.status === 'Accepted') {
        const sync = await post('/api/activity/dsa-solve', { problemId: currentProblem.id, title: currentProblem.title, language: lang, sourceCode: code });
        if (user) dispatch(setUser({ ...user, xp: sync.xp }));
        dispatch(pushToast({
          type: 'success',
          message: sync.awardedXp > 0
            ? `Accepted! +${sync.awardedXp} XP & Heatmap updated.`
            : 'Accepted! Already solved earlier — streak & progress verified.',
        }));
      } else {
        dispatch(pushToast({ type: 'error', message: `Execution status: ${res.execution?.status || 'Error'}` }));
      }
    } catch (err) {
      setRunOut({ status: 'Error', stderr: err.message });
      dispatch(pushToast({ type: 'error', message: err.message }));
    } finally {
      setRunning(false);
    }
  }

  const filteredLearn = practiceTopics.filter((t) => {
    const okCat = learnCat === 'ALL' || t.category === learnCat;
    const okQ = !learnSearch.trim() || `${t.name} ${t.summary} ${t.keySubtopics.join(' ')}`.toLowerCase().includes(learnSearch.toLowerCase());
    return okCat && okQ;
  });

  const filteredPractice = topicQuestions.filter((q) => {
    const okDiff = pDiff === 'All' || q.difficulty === pDiff;
    const okQ = !pSearch.trim() || q.title.toLowerCase().includes(pSearch.toLowerCase());
    return okDiff && okQ;
  });

  const filteredCompany = compQuestions.filter((q) => {
    const okDiff = compDiff === 'All' || q.difficulty === compDiff;
    const okQ = !compSearch.trim() || `${q.title} ${q.topic}`.toLowerCase().includes(compSearch.toLowerCase());
    return okDiff && okQ;
  });

  const currentProblem = activeTab === 'company' ? activeCompQ : activeQ;

  return (
    <Layout hideFooter fullWidth workspace="student">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-5 space-y-6">
        {/* Exact 4-Section Pill Switcher inside DSA (Aether Studio Colors) */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-full bg-[#101626] text-[#FAF9F5] shadow-md">
            {TABS.map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`relative px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-2 transition ${
                    active ? 'text-[#101626]' : 'text-white/75 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="dsaActiveTab"
                      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                      className="absolute inset-0 rounded-full bg-[#C7F36B]"
                    />
                  )}
                  <t.icon className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">{t.label}</span>
                </button>
              );
            })}
          </div>
          <span className="text-xs font-bold text-muted">
            {getTotalQuestionsCount().toLocaleString()} Curated DSA Problems • 30 Topics • 12 Companies
          </span>
        </div>

        {/* 1. LEARN DSA */}
        {activeTab === 'learn' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-accent">Curated DSA Syllabus</span>
                <h1 className="font-display font-extrabold text-3xl mt-1">Practice {getTotalQuestionsCount().toLocaleString()} DSA Problems</h1>
                <p className="text-sm text-muted mt-1">Browse 30 structured topics with examples, constraints, hints, visualizers, and reference solutions.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {['ALL', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setLearnCat(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      learnCat === cat ? 'bg-[#364BE8] text-white' : 'bg-[var(--ae-surface)] border border-[var(--ae-border)] text-muted'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-2.5" />
                  <input value={learnSearch} onChange={(e) => setLearnSearch(e.target.value)} placeholder="Search topics..." className="pl-8 pr-3 py-1.5 rounded-xl border border-[var(--ae-border)] bg-[var(--ae-surface)] text-xs w-48" />
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredLearn.map((t) => (
                <motion.div
                  key={t.id}
                  whileHover={{ y: -3 }}
                  className="p-5 rounded-2xl bg-[var(--ae-surface)] border border-[var(--ae-border)] flex flex-col justify-between gap-4 shadow-sm"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="px-2.5 py-0.5 rounded-full bg-[var(--ae-stone)] text-ink">{t.badge}</span>
                      <span className="text-accent">{getQuestionCountForTopic(t.id)} problems</span>
                    </div>
                    <h3 className="font-display font-bold text-base">{t.name}</h3>
                    <p className="text-xs text-muted leading-relaxed">{t.summary}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {t.keySubtopics.map((st) => (
                        <span key={st} className="px-2 py-0.5 rounded-md bg-sunken/70 text-[10px] font-semibold">{st}</span>
                      ))}
                    </div>
                  </div>
                  <div className="pt-3 border-t border-[var(--ae-border)] flex items-center justify-between gap-2">
                    <button onClick={() => openVisualizerForTopic(t.id)} className="text-xs font-bold text-muted hover:text-ink inline-flex items-center gap-1">
                      <PlayCircle className="w-3.5 h-3.5 text-[#FF926F]" /> Visualize
                    </button>
                    <button onClick={() => openPracticeForTopic(t.id)} className="px-3.5 py-1.5 rounded-xl bg-[#364BE8] text-white text-xs font-bold inline-flex items-center gap-1">
                      Practice <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* 2. VISUALIZER */}
        {activeTab === 'visualizer' && (
          <VisualizerPanel algorithmId={vizAlgo} onChangeAlgorithm={setVizAlgo} />
        )}

        {/* 3. PRACTICE ARENA & 4. COMPANY PRACTICE IDE */}
        {(activeTab === 'practice' || (activeTab === 'company' && activeCompQ)) && currentProblem && (
          <div className="grid lg:grid-cols-12 gap-4">
            {/* Problem List Sidebar (Practice Mode) or Back Button (Company Mode) */}
            <aside className="lg:col-span-3 space-y-3">
              {activeTab === 'company' ? (
                <button onClick={() => setActiveCompQ(null)} className="w-full py-2.5 px-4 rounded-xl bg-[#101626] text-[#C7F36B] text-xs font-bold">
                  ← Back to {company} Questions
                </button>
              ) : (
                <div className="p-4 rounded-2xl bg-[var(--ae-surface)] border border-[var(--ae-border)] space-y-3">
                  <select value={topicId} onChange={(e) => setTopicId(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-line bg-bg text-xs font-bold">
                    {practiceTopics.map((t) => <option key={t.id} value={t.id}>{t.name} ({getQuestionCountForTopic(t.id)})</option>)}
                  </select>
                  <div className="flex gap-1.5">
                    <input value={pSearch} onChange={(e) => setPSearch(e.target.value)} placeholder="Filter..." className="flex-1 px-2.5 py-1.5 rounded-lg border border-line bg-bg text-xs" />
                    <select value={pDiff} onChange={(e) => setPDiff(e.target.value)} className="px-2 py-1.5 rounded-lg border border-line bg-bg text-xs">
                      {['All', 'Easy', 'Medium', 'Hard'].map((d) => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="max-h-[460px] overflow-y-auto space-y-1 pr-1">
                    {filteredPractice.slice(0, 60).map((q) => (
                      <button
                        key={q.id}
                        onClick={() => { setActiveQ(q); setCode(q.starterCode?.[lang] || q.starterCode?.java || ''); setShowSolution(false); setRunOut(null); }}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition ${
                          currentProblem.id === q.id ? 'bg-[#364BE8] text-white font-bold' : 'hover:bg-sunken/70'
                        }`}
                      >
                        <span className="truncate">{q.number}. {q.title}</span>
                        <span className={`text-[10px] ml-1 shrink-0 ${currentProblem.id === q.id ? 'text-[#C7F36B]' : 'text-muted'}`}>{q.difficulty}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </aside>

            {/* Problem Description */}
            <section className="lg:col-span-4 p-5 rounded-2xl bg-[var(--ae-surface)] border border-[var(--ae-border)] space-y-4 max-h-[650px] overflow-y-auto">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#C7F36B] text-[#101626] text-[11px] font-extrabold">{currentProblem.difficulty}</span>
                <span className="text-[11px] font-mono text-muted">{currentProblem.timeComplexity} • {currentProblem.spaceComplexity}</span>
              </div>
              <h2 className="font-display font-bold text-xl">{currentProblem.number}. {currentProblem.title}</h2>
              <p className="text-xs leading-relaxed whitespace-pre-wrap">{currentProblem.description}</p>
              {currentProblem.examples?.map((ex, i) => (
                <div key={i} className="p-3 rounded-xl bg-[var(--ae-stone)]/50 text-xs font-mono space-y-1">
                  <p><strong>Input:</strong> {ex.input}</p>
                  <p><strong>Output:</strong> {ex.output}</p>
                  {ex.explanation && <p className="text-muted font-sans">{ex.explanation}</p>}
                </div>
              ))}
              {currentProblem.hints?.length > 0 && (
                <div className="p-3 rounded-xl border border-[#FF926F]/40 bg-[#FF926F]/10 text-xs space-y-1">
                  <p className="font-bold flex items-center gap-1"><Lightbulb className="w-3.5 h-3.5 text-[#FF926F]" /> Hints</p>
                  {currentProblem.hints.map((h, i) => <p key={i} className="text-muted">• {h}</p>)}
                </div>
              )}
              <button onClick={() => setShowSolution((s) => !s)} className="text-xs font-bold text-accent underline">
                {showSolution ? 'Hide Reference Solution' : 'Show Reference Solution'}
              </button>
              {showSolution && (
                <pre className="p-3 rounded-xl bg-[#101626] text-[#C7F36B] text-[11px] font-mono overflow-x-auto">
                  {currentProblem.solutionCode?.[lang] || currentProblem.solutionCode?.java}
                </pre>
              )}
            </section>

            {/* Monaco Editor + Execution Output */}
            <section className="lg:col-span-5 space-y-3">
              <div className="p-3 rounded-2xl bg-[var(--ae-surface)] border border-[var(--ae-border)] flex items-center justify-between gap-2">
                <select
                  value={lang}
                  onChange={(e) => {
                    const next = e.target.value;
                    setLang(next);
                    setCode(currentProblem.starterCode?.[next] || '');
                  }}
                  className="px-3 py-1.5 rounded-xl border border-line bg-bg text-xs font-bold"
                >
                  <option value="java">Java 21</option>
                  <option value="python">Python 3</option>
                </select>
                <div className="flex gap-2">
                  <button onClick={() => setCode(currentProblem.starterCode?.[lang] || '')} className="px-3 py-1.5 rounded-xl border border-line text-xs font-semibold inline-flex items-center gap-1"><RotateCcw className="w-3.5 h-3.5" /> Reset</button>
                  <button onClick={runCode} disabled={running} className="px-3.5 py-1.5 rounded-xl border border-[#364BE8] text-[#364BE8] dark:text-[#C7F36B] text-xs font-bold inline-flex items-center gap-1">
                    <Play className="w-3.5 h-3.5" /> Run
                  </button>
                  <button onClick={submitSolution} disabled={running} className="px-4 py-1.5 rounded-xl bg-[#364BE8] text-white text-xs font-bold inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {running ? 'Running...' : 'Submit (+25 XP)'}
                  </button>
                </div>
              </div>
              <div className="rounded-2xl overflow-hidden border border-line h-[380px]">
                <Editor height="100%" language={lang} theme="vs-dark" value={code} onChange={(v) => setCode(v || '')} options={{ fontSize: 13, minimap: { enabled: false } }} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <textarea rows={3} value={stdin} onChange={(e) => setStdin(e.target.value)} placeholder="Custom STDIN..." className="p-3 rounded-xl border border-line bg-[var(--ae-surface)] font-mono text-xs" />
                <pre className="p-3 rounded-xl bg-[#101626] text-[#C7F36B] font-mono text-xs overflow-auto max-h-28">
                  {runOut ? `${runOut.status}\n${runOut.stdout || runOut.stderr || ''}` : 'Run output appears here...'}
                </pre>
              </div>
            </section>
          </div>
        )}

        {/* 4. COMPANY PRACTICE CATALOG */}
        {activeTab === 'company' && !activeCompQ && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
              {TOP_MNCS.map((c) => (
                <button
                  key={c.name}
                  onClick={() => setCompany(c.name)}
                  className={`p-3.5 rounded-2xl border text-left transition ${
                    company === c.name ? 'bg-[#101626] text-[#FAF9F5] border-[#364BE8] shadow-md' : 'bg-[var(--ae-surface)] border-[var(--ae-border)] hover:bg-sunken/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold text-white" style={{ backgroundColor: c.accent }}>{c.logo}</span>
                    <span className="text-[10px] font-bold opacity-75">{getCompanyQuestionCount(c.name)} Qs</span>
                  </div>
                  <p className="font-display font-bold text-sm mt-2">{c.name}</p>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display font-bold text-xl">{company} Interview Track ({filteredCompany.length} questions)</h2>
              <div className="flex gap-2">
                <input value={compSearch} onChange={(e) => setCompSearch(e.target.value)} placeholder="Search company questions..." className="px-3 py-1.5 rounded-xl border border-line bg-[var(--ae-surface)] text-xs w-56" />
                <select value={compDiff} onChange={(e) => setCompDiff(e.target.value)} className="px-3 py-1.5 rounded-xl border border-line bg-[var(--ae-surface)] text-xs font-semibold">
                  {['All', 'Easy', 'Medium', 'Hard'].map((d) => <option key={d}>{d}</option>)}
                </select>
              </div>
            </div>

            {compLoading ? (
              <p className="text-xs text-muted">Loading {company} problems...</p>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredCompany.slice(0, 48).map((q) => (
                  <button
                    key={q.id}
                    onClick={() => openCompanyQuestion(q)}
                    className="p-4 rounded-2xl bg-[var(--ae-surface)] border border-[var(--ae-border)] text-left hover:border-[#364BE8] transition space-y-2"
                  >
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-accent">{q.topic}</span>
                      <span className="px-2 py-0.5 rounded bg-[#C7F36B]/70 text-[#101626]">{q.difficulty}</span>
                    </div>
                    <p className="font-display font-bold text-sm line-clamp-1">{q.number}. {q.title}</p>
                    <p className="text-[11px] text-muted">{q.timeComplexity} • Click to solve in IDE →</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}

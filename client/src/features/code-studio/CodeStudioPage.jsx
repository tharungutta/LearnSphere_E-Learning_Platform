import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import Editor from '@monaco-editor/react';
import { Play, Save, RotateCcw, Download, Trash2, Code2 } from 'lucide-react';
import Layout from '../../components/Layout';
import { SpotlightCard } from '../../components/Brand';
import { get, post, del } from '../../api/client';
import { pushToast } from '../../store/slices';

const STARTERS = {
  javascript: 'console.log("LearnSphere Code Studio — JavaScript");',
  python: 'print("LearnSphere Code Studio — Python")',
  java: 'public class Main {\n  public static void main(String[] args) {\n    System.out.println("LearnSphere Code Studio — Java");\n  }\n}',
  c: '#include <stdio.h>\nint main() {\n  printf("LearnSphere Code Studio — C\\n");\n  return 0;\n}',
  cpp: '#include <iostream>\nusing namespace std;\nint main() {\n  cout << "LearnSphere Code Studio — C++" << endl;\n  return 0;\n}',
};

export default function CodeStudioPage() {
  const dispatch = useDispatch();
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState(STARTERS.python);
  const [stdin, setStdin] = useState('');
  const [title, setTitle] = useState('My Program');
  const [programs, setPrograms] = useState([]);
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    get('/api/playground/programs').then((r) => setPrograms(r.programs || [])).catch(() => {});
  }, []);

  async function runCode() {
    setRunning(true);
    setResult(null);
    try {
      const res = await post('/api/playground/execute', { language, sourceCode: code, stdin });
      setResult(res.execution);
    } catch (err) {
      setResult({ status: 'Error', stderr: err.message });
    } finally {
      setRunning(false);
    }
  }

  async function saveProgram() {
    try {
      const res = await post('/api/playground/programs', { title, language, sourceCode: code, standardInput: stdin });
      setPrograms([res.program, ...programs]);
      dispatch(pushToast({ type: 'success', message: 'Program saved!' }));
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.message }));
    }
  }

  async function removeProgram(id) {
    await del(`/api/playground/programs/${id}`);
    setPrograms(programs.filter((p) => p._id !== id));
  }

  function downloadCode() {
    const blob = new Blob([code], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${title.replace(/\s+/g, '_')}.${language === 'python' ? 'py' : language === 'javascript' ? 'js' : language}`;
    a.click();
  }

  return (
    <Layout hideFooter fullWidth workspace="student">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-5 grid lg:grid-cols-12 gap-5">
        <aside className="lg:col-span-3 space-y-4">
          <SpotlightCard className="p-4 space-y-3">
            <h2 className="font-display font-bold text-base flex items-center gap-2"><Code2 className="w-4 h-4 text-accent" /> Saved Programs</h2>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Program title" className="w-full px-3 py-2 rounded-xl border border-line bg-bg text-xs" />
            <div className="space-y-1.5 max-h-80 overflow-y-auto">
              {programs.map((p) => (
                <div key={p._id} className="flex items-center justify-between p-2.5 rounded-xl border border-line text-xs hover:bg-sunken">
                  <button onClick={() => { setLanguage(p.language); setCode(p.sourceCode); setStdin(p.standardInput || ''); setTitle(p.title); }} className="text-left flex-1 truncate">
                    <p className="font-semibold truncate">{p.title}</p>
                    <p className="text-[10px] text-muted uppercase">{p.language}</p>
                  </button>
                  <button onClick={() => removeProgram(p._id)} className="text-muted hover:text-red-500 ml-2"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              ))}
              {programs.length === 0 && <p className="text-xs text-muted">Save programs to revisit them anytime.</p>}
            </div>
          </SpotlightCard>
        </aside>

        <section className="lg:col-span-9 space-y-4">
          <SpotlightCard className="p-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <select
                value={language}
                onChange={(e) => { setLanguage(e.target.value); setCode(STARTERS[e.target.value]); }}
                className="px-3 py-1.5 rounded-xl border border-line bg-bg text-xs font-semibold"
              >
                <option value="python">Python 3</option>
                <option value="java">Java 15</option>
                <option value="c">C (GCC)</option>
                <option value="cpp">C++ (G++)</option>
                <option value="javascript">JavaScript</option>
              </select>
              <button onClick={() => setCode(STARTERS[language])} className="px-3 py-1.5 rounded-xl border border-line text-xs font-semibold inline-flex items-center gap-1"><RotateCcw className="w-3.5 h-3.5" /> Reset</button>
              <button onClick={downloadCode} className="px-3 py-1.5 rounded-xl border border-line text-xs font-semibold inline-flex items-center gap-1"><Download className="w-3.5 h-3.5" /> Download</button>
            </div>
            <div className="flex gap-2">
              <button onClick={saveProgram} className="px-3.5 py-1.5 rounded-xl border border-accent text-accent text-xs font-semibold inline-flex items-center gap-1"><Save className="w-3.5 h-3.5" /> Save</button>
              <button onClick={runCode} disabled={running} className="px-4 py-1.5 rounded-xl bg-teal text-white text-xs font-semibold inline-flex items-center gap-1">
                <Play className="w-3.5 h-3.5" /> {running ? 'Running...' : 'Run Code'}
              </button>
            </div>
          </SpotlightCard>

          <div className="grid lg:grid-cols-12 gap-4">
            <SpotlightCard className="lg:col-span-8 overflow-hidden h-[460px]">
              <Editor height="100%" language={language === 'c' || language === 'cpp' ? 'cpp' : language} value={code} onChange={(v) => setCode(v || '')} theme="vs-dark" options={{ fontSize: 14, minimap: { enabled: false } }} />
            </SpotlightCard>

            <SpotlightCard className="lg:col-span-4 p-4 flex flex-col gap-3 h-[460px]">
              <div>
                <p className="text-xs font-bold uppercase text-muted mb-1">Standard Input (stdin)</p>
                <textarea rows={4} value={stdin} onChange={(e) => setStdin(e.target.value)} placeholder="Optional input lines..." className="w-full p-2.5 rounded-xl border border-line bg-bg text-xs font-mono" />
              </div>
              <div className="flex-1 flex flex-col overflow-hidden">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-bold uppercase text-muted">Output</p>
                  {result && <span className={`text-[11px] font-bold ${result.status === 'Accepted' ? 'text-emerald' : 'text-signal'}`}>{result.status} {result.executionTimeMs ? `(${result.executionTimeMs}ms)` : ''}</span>}
                </div>
                <pre className="flex-1 p-3 rounded-xl bg-slate-950 text-sky-200 text-xs font-mono overflow-auto whitespace-pre-wrap">
                  {result ? (result.stdout || result.stderr || '(no output)') : 'Click Run Code to execute in isolated sandbox...'}
                </pre>
              </div>
            </SpotlightCard>
          </div>
        </section>
      </div>
    </Layout>
  );
}

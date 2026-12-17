import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import Editor from '@monaco-editor/react';
import initSqlJs from 'sql.js';
import { motion } from 'motion/react';
import { Database, Play, CheckCircle2, RotateCcw, Download, ChevronDown, ChevronRight, GitMerge } from 'lucide-react';
import Layout from '../../components/Layout';
import { GlassPanel } from '../../components/GlassSystem';
import { get, post } from '../../api/client';
import { pushToast } from '../../store/slices';

const SQL_MODULES = [
  {
    id: 'm1', title: '1. SELECT & Projection',
    subtopics: [
      { id: 'select-all', label: 'SELECT Columns & Aliases', sql: 'SELECT name AS student_name, major, gpa FROM students;', desc: 'Retrieve specific columns with readable AS aliases.' },
      { id: 'distinct', label: 'DISTINCT Unique Values', sql: 'SELECT DISTINCT major FROM students;', desc: 'Eliminate duplicate values from a result column.' },
    ],
  },
  {
    id: 'm2', title: '2. WHERE & Logical Filters',
    subtopics: [
      { id: 'where-cmp', label: 'Comparison & AND/OR', sql: 'SELECT name, gpa FROM students WHERE major = "CS" AND gpa >= 3.6;', desc: 'Filter rows using equality, ranges, and boolean logic.' },
      { id: 'between-in', label: 'BETWEEN, IN & LIKE', sql: 'SELECT name, major FROM students WHERE major IN ("CS", "Data") AND name LIKE "A%";', desc: 'Match sets, inclusive ranges, and wildcard patterns.' },
    ],
  },
  {
    id: 'm3', title: '3. Sorting & Pagination',
    subtopics: [
      { id: 'order-by', label: 'ORDER BY ASC / DESC', sql: 'SELECT name, gpa FROM students ORDER BY gpa DESC, name ASC;', desc: 'Sort rows by multiple columns in descending or ascending order.' },
      { id: 'limit-offset', label: 'LIMIT & OFFSET', sql: 'SELECT name, gpa FROM students ORDER BY gpa DESC LIMIT 3 OFFSET 0;', desc: 'Paginate query results cleanly.' },
    ],
  },
  {
    id: 'm4', title: '4. NULL Handling',
    subtopics: [
      { id: 'is-null', label: 'IS NULL & COALESCE', sql: 'SELECT s.name, COALESCE(e.grade, "Pending") AS status FROM students s LEFT JOIN enrollments e ON s.id = e.student_id;', desc: 'Detect missing values and substitute defaults safely.' },
    ],
  },
  {
    id: 'm5', title: '5. Aggregate Functions',
    subtopics: [
      { id: 'agg-basic', label: 'COUNT, SUM, AVG, MIN, MAX', sql: 'SELECT COUNT(*) AS total_students, ROUND(AVG(gpa), 2) AS avg_gpa, MAX(gpa) AS top_gpa FROM students;', desc: 'Compute summary statistics across rows.' },
    ],
  },
  {
    id: 'm6', title: '6. GROUP BY & HAVING',
    subtopics: [
      { id: 'group-by', label: 'GROUP BY Buckets', sql: 'SELECT major, COUNT(*) AS count, ROUND(AVG(gpa), 2) AS avg_gpa FROM students GROUP BY major;', desc: 'Group rows sharing a key and aggregate each bucket.' },
      { id: 'having', label: 'HAVING Post-Group Filter', sql: 'SELECT major, AVG(gpa) AS avg_gpa FROM students GROUP BY major HAVING AVG(gpa) >= 3.5;', desc: 'Filter groups after aggregation (unlike WHERE).' },
    ],
  },
  {
    id: 'm7', title: '7. INNER JOIN',
    subtopics: [
      { id: 'inner-join', label: 'INNER JOIN (Matching Rows)', sql: 'SELECT s.name AS student, e.course_id, e.grade FROM students s INNER JOIN enrollments e ON s.id = e.student_id;', desc: 'Combines rows from Left (students) and Right (enrollments) only where s.id = e.student_id matches.', visual: 'inner' },
    ],
  },
  {
    id: 'm8', title: '8. LEFT & RIGHT JOIN',
    subtopics: [
      { id: 'left-join', label: 'LEFT JOIN (Keep All Left)', sql: 'SELECT s.name AS student, e.course_id, e.grade FROM students s LEFT JOIN enrollments e ON s.id = e.student_id;', desc: 'Keeps every row from the Left table and fills NULL when no Right match exists.', visual: 'left' },
      { id: 'anti-join', label: 'Left Anti-Join (Unmatched)', sql: 'SELECT s.name FROM students s LEFT JOIN enrollments e ON s.id = e.student_id WHERE e.student_id IS NULL;', desc: 'Find Left rows that have zero matches in the Right table.' },
    ],
  },
  {
    id: 'm9', title: '9. Multi-Table & Self Joins',
    subtopics: [
      { id: 'three-way', label: '3-Table Join Chain', sql: 'SELECT s.name, c.title, e.grade FROM enrollments e JOIN students s ON s.id = e.student_id JOIN courses c ON c.id = e.course_id;', desc: 'Join across junction tables to connect entities.' },
      { id: 'cross-join', label: 'CROSS JOIN (Cartesian)', sql: 'SELECT s.name, c.title FROM students s CROSS JOIN courses c LIMIT 8;', desc: 'Generate every pair combination across two tables.' },
    ],
  },
  {
    id: 'm10', title: '10. Subqueries',
    subtopics: [
      { id: 'scalar-sub', label: 'Scalar & IN Subqueries', sql: 'SELECT name, gpa FROM students WHERE gpa > (SELECT AVG(gpa) FROM students);', desc: 'Compare each row against a dynamic subquery aggregate.' },
      { id: 'exists-sub', label: 'EXISTS Correlated Check', sql: 'SELECT name FROM students s WHERE EXISTS (SELECT 1 FROM enrollments e WHERE e.student_id = s.id);', desc: 'Short-circuit existence check for related records.' },
    ],
  },
  {
    id: 'm11', title: '11. Common Table Expressions (CTEs)',
    subtopics: [
      { id: 'cte-with', label: 'WITH Named CTEs', sql: 'WITH top_students AS (SELECT id, name, gpa FROM students WHERE gpa >= 3.7)\nSELECT t.name, e.grade FROM top_students t LEFT JOIN enrollments e ON t.id = e.student_id;', desc: 'Break complex queries into readable named stages.' },
    ],
  },
  {
    id: 'm12', title: '12. Window Functions',
    subtopics: [
      { id: 'rank-over', label: 'RANK() & ROW_NUMBER() OVER', sql: 'SELECT name, major, gpa, RANK() OVER (PARTITION BY major ORDER BY gpa DESC) AS major_rank FROM students;', desc: 'Rank rows inside partitions without collapsing rows.' },
    ],
  },
  {
    id: 'm13', title: '13. Conditional CASE & Expressions',
    subtopics: [
      { id: 'case-when', label: 'CASE WHEN Bucketing', sql: 'SELECT name, gpa, CASE WHEN gpa >= 3.8 THEN "Honors" WHEN gpa >= 3.4 THEN "Merit" ELSE "Standard" END AS tier FROM students;', desc: 'Compute conditional labels directly inside SELECT.' },
    ],
  },
  {
    id: 'm14', title: '14. Set Operations (UNION / INTERSECT)',
    subtopics: [
      { id: 'union-all', label: 'UNION & EXCEPT', sql: 'SELECT name AS label FROM students\nUNION\nSELECT title AS label FROM courses;', desc: 'Combine result sets vertically with matching columns.' },
    ],
  },
  {
    id: 'm15', title: '15. DDL, Indexes & Transactions',
    subtopics: [
      { id: 'ddl-index', label: 'CREATE TABLE & INDEX', sql: 'CREATE TABLE IF NOT EXISTS study_logs (id INTEGER PRIMARY KEY, note TEXT);\nINSERT INTO study_logs VALUES (1, "Practiced SQLite joins");\nSELECT * FROM study_logs;', desc: 'Define tables, primary keys, and test isolated mutations.' },
    ],
  },
];

export default function SQLLabPage() {
  const dispatch = useDispatch();
  const [datasets, setDatasets] = useState([]);
  const [activeDs, setActiveDs] = useState(null);
  const [sqlEngine, setSqlEngine] = useState(null);
  const [db, setDb] = useState(null);
  const [openMod, setOpenMod] = useState('m7');
  const [activeSub, setActiveSub] = useState(SQL_MODULES[6].subtopics[0]);
  const [query, setQuery] = useState(SQL_MODULES[6].subtopics[0].sql);
  const [output, setOutput] = useState({ columns: [], rows: [], error: '' });
  const [activeEx, setActiveEx] = useState(null);
  const [gradeMsg, setGradeMsg] = useState('');
  const [labMode, setLabMode] = useState('concepts');

  useEffect(() => {
    get('/api/sql/datasets').then((r) => {
      setDatasets(r.datasets || []);
      if (r.datasets?.[0]) {
        setActiveDs(r.datasets[0]);
        setActiveEx(r.datasets[0].exercises?.[0] || null);
      }
    }).catch(() => {});
    initSqlJs({ locateFile: (file) => `/sql-wasm/${file}` }).then(setSqlEngine).catch(() => {});
  }, []);

  useEffect(() => {
    if (!sqlEngine || !activeDs) return;
    const instance = new sqlEngine.Database();
    instance.run(activeDs.schemaSql);
    setDb(instance);
    setActiveEx(activeDs.exercises?.[0] || null);
    try {
      const res = instance.exec(query);
      if (res.length) setOutput({ columns: res[0].columns, rows: res[0].values, error: '' });
    } catch {}
    return () => { try { instance.close(); } catch {} };
  }, [sqlEngine, activeDs]);

  function runLocalQuery(sqlOverride) {
    if (!db) return;
    const sql = sqlOverride || query;
    try {
      const res = db.exec(sql);
      if (!res.length) return setOutput({ columns: [], rows: [], error: 'Executed (0 rows).' });
      setOutput({ columns: res[0].columns, rows: res[0].values, error: '' });
    } catch (err) {
      setOutput({ columns: [], rows: [], error: err.message });
    }
  }

  function pickSubtopic(sub) {
    setActiveSub(sub);
    setQuery(sub.sql);
    runLocalQuery(sub.sql);
  }

  async function submitExercise() {
    if (!activeEx || !activeDs) return;
    try {
      const res = await post(`/api/sql/exercises/${activeEx.id}/submit`, { datasetId: activeDs.id, query });
      setGradeMsg(res.feedback);
      dispatch(pushToast({ type: res.passed ? 'success' : 'error', message: res.feedback }));
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.message }));
    }
  }

  function exportCsv() {
    if (!output.columns.length) return;
    const csv = [output.columns.join(','), ...output.rows.map((r) => r.join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `${activeDs?.id || 'query'}.csv`;
    a.click();
  }

  return (
    <Layout hideFooter fullWidth workspace="student">
      {labMode === 'concepts' ? (
        <div className="relative w-full h-[calc(100vh-68px)] overflow-hidden">
          <div className="absolute top-2.5 right-16 z-30 inline-flex items-center gap-1 p-1 rounded-xl bg-raised/90 backdrop-blur-md border border-line shadow-sm">
            <button
              type="button"
              onClick={() => setLabMode('concepts')}
              className="px-3 py-1 rounded-lg text-xs font-semibold bg-accent text-white shadow-sm transition"
            >
              SQL Concepts
            </button>
            <button
              type="button"
              onClick={() => setLabMode('lab')}
              className="px-3 py-1 rounded-lg text-xs font-semibold text-muted hover:text-ink transition"
            >
              SQLite Lab (7 DBs)
            </button>
          </div>
          <iframe
            src="/sql-concepts.html"
            className="w-full h-full border-0 block"
            title="Interactive SQL Concepts"
          />
        </div>
      ) : (
        <>
          <div className="w-full px-4 sm:px-6 lg:px-8 pt-3 pb-1 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-sunken/70 border border-line">
              <button
                type="button"
                onClick={() => setLabMode('concepts')}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-muted hover:text-ink transition"
              >
                SQL Concepts (Interactive)
              </button>
              <button
                type="button"
                onClick={() => setLabMode('lab')}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-accent text-white shadow-sm transition"
              >
                SQLite Query Lab (7 DBs)
              </button>
            </div>
          </div>
          <div className="w-full px-4 sm:px-6 lg:px-8 py-4 grid lg:grid-cols-12 gap-4 h-[calc(100vh-135px)]">
        {/* Left Sidebar: Curriculum Modules + Subtopics + 7 App DBs */}
        <aside className="lg:col-span-3 flex flex-col gap-3 overflow-y-auto pr-1">
          <GlassPanel variant="opal" className="p-4 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-accent flex items-center gap-1.5">
              <GitMerge className="w-3.5 h-3.5" /> Well-Structured SQL Track
            </p>
            {SQL_MODULES.map((mod) => (
              <div key={mod.id} className="space-y-1">
                <button
                  onClick={() => setOpenMod(openMod === mod.id ? '' : mod.id)}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-bold hover:bg-sunken/60"
                >
                  <span>{mod.title}</span>
                  {openMod === mod.id ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                </button>
                {openMod === mod.id && (
                  <div className="pl-2 space-y-1">
                    {mod.subtopics.map((sub) => (
                      <button
                        key={sub.id}
                        onClick={() => pickSubtopic(sub)}
                        className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition ${
                          activeSub.id === sub.id ? 'bg-accent text-white font-semibold' : 'text-muted hover:text-ink hover:bg-sunken/50'
                        }`}
                      >
                        {sub.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </GlassPanel>

          <GlassPanel variant="opal" className="p-4 space-y-2.5">
            <span className="text-[11px] font-bold uppercase text-teal flex items-center gap-1.5"><Database className="w-3.5 h-3.5" /> Practice Databases (7)</span>
            <select
              value={activeDs?.id || ''}
              onChange={(e) => setActiveDs(datasets.find((d) => d.id === e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-line bg-bg text-xs font-semibold"
            >
              {datasets.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            {activeEx && (
              <div className="p-3 rounded-xl glass-peach text-xs space-y-1.5">
                <p className="font-bold">Challenge: {activeEx.title}</p>
                <p className="text-muted">{activeEx.prompt}</p>
                <button onClick={submitExercise} className="w-full py-2 rounded-lg bg-accent text-white font-semibold inline-flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Grade Query (+30 XP)
                </button>
                {gradeMsg && <p className="font-semibold text-teal">{gradeMsg}</p>}
              </div>
            )}
          </GlassPanel>
        </aside>

        {/* Center/Right: Visual Step-by-Step Animator + SQL Editor + Live Results */}
        <section className="lg:col-span-9 flex flex-col gap-3 overflow-hidden">
          {/* Interactive Visual Join / Query Stepper (Well-Structured Queries Workflow) */}
          <GlassPanel variant="prism" className="p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display font-bold text-base">{activeSub.label}</h2>
                <p className="text-xs text-muted">{activeSub.desc}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setActiveDs({ ...activeDs })} className="px-3 py-1.5 rounded-xl glass-crystal text-xs font-semibold inline-flex items-center gap-1"><RotateCcw className="w-3.5 h-3.5" /> Reset</button>
                <button onClick={exportCsv} className="px-3 py-1.5 rounded-xl glass-crystal text-xs font-semibold inline-flex items-center gap-1"><Download className="w-3.5 h-3.5" /> CSV</button>
                <button onClick={() => runLocalQuery()} className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#075985] to-[#0F766E] text-white text-xs font-semibold inline-flex items-center gap-1"><Play className="w-3.5 h-3.5" /> Execute SQL</button>
              </div>
            </div>

            {activeSub.visual && (
              <div className="grid sm:grid-cols-3 gap-3 items-center text-[11px] pt-1">
                <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="p-2.5 rounded-xl bg-raised/80 border border-line font-mono">
                  <p className="font-bold text-accent mb-1">Left: students</p>
                  <div className="space-y-0.5">
                    <div className="px-2 py-0.5 rounded bg-emerald/15 text-emerald">id=1 • Tharun (match)</div>
                    <div className="px-2 py-0.5 rounded bg-emerald/15 text-emerald">id=2 • Maya (match)</div>
                    <div className={`px-2 py-0.5 rounded ${activeSub.visual === 'left' ? 'bg-sky-400/20 text-accent' : 'opacity-40'}`}>id=5 • Unenrolled</div>
                  </div>
                </motion.div>

                <div className="text-center space-y-1">
                  <span className="px-3 py-1 rounded-full bg-accent/15 text-accent font-bold uppercase text-[10px]">
                    {activeSub.visual === 'inner' ? 'INNER JOIN ON s.id = e.student_id' : 'LEFT JOIN (Preserve Left + NULL)'}
                  </span>
                  <p className="text-muted text-[10px]">Matching keys link rows dynamically</p>
                </div>

                <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="p-2.5 rounded-xl bg-raised/80 border border-line font-mono">
                  <p className="font-bold text-teal mb-1">Right: enrollments</p>
                  <div className="space-y-0.5">
                    <div className="px-2 py-0.5 rounded bg-emerald/15 text-emerald">student_id=1 • Grade A</div>
                    <div className="px-2 py-0.5 rounded bg-emerald/15 text-emerald">student_id=2 • Grade B</div>
                    <div className="px-2 py-0.5 rounded opacity-40">No row for id=5</div>
                  </div>
                </motion.div>
              </div>
            )}
          </GlassPanel>

          <GlassPanel variant="opal" className="h-44 overflow-hidden">
            <Editor height="100%" language="sql" value={query} onChange={(v) => setQuery(v || '')} theme="vs-dark" options={{ fontSize: 13, minimap: { enabled: false } }} />
          </GlassPanel>

          <GlassPanel variant="opal" className="flex-1 p-4 overflow-auto">
            {output.error ? (
              <p className="text-xs text-red-500 font-mono">{output.error}</p>
            ) : output.columns.length > 0 ? (
              <table className="w-full text-xs text-left">
                <thead className="border-b border-line text-muted uppercase">
                  <tr>{output.columns.map((c) => <th key={c} className="py-2 px-3">{c}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {output.rows.map((row, i) => (
                    <tr key={i} className="hover:bg-sunken/30">{row.map((cell, j) => <td key={j} className="py-2 px-3 font-mono">{cell === null ? 'NULL' : String(cell)}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-xs text-muted">Execute a SQL query to inspect live rows.</p>
            )}
          </GlassPanel>
        </section>
      </div>
      </>
      )}
    </Layout>
  );
}

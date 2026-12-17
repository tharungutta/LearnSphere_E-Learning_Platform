import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Play, Pause, SkipBack, SkipForward, RotateCcw, Sparkles } from 'lucide-react';

const ALGORITHMS = {
  'two-pointers': {
    title: 'Two Pointers (Sorted Two Sum)',
    time: 'O(n)',
    space: 'O(1)',
    code: [
      'int left = 0, right = arr.length - 1;',
      'while (left < right) {',
      '  int sum = arr[left] + arr[right];',
      '  if (sum == target) return new int[]{left, right};',
      '  if (sum < target) left++; else right--;',
      '}',
    ],
    buildSteps: (arr, target = 16) => {
      const a = [...arr].sort((x, y) => x - y);
      const steps = [];
      let l = 0, r = a.length - 1;
      while (l < r) {
        const sum = a[l] + a[r];
        steps.push({
          arr: a,
          active: [l, r],
          found: sum === target ? [l, r] : [],
          line: sum === target ? 3 : 2,
          vars: { left: l, right: r, 'arr[L]+arr[R]': sum, target },
          note: sum === target ? `Match found! ${a[l]} + ${a[r]} = ${target}` : sum < target ? `${sum} < ${target}, move left++` : `${sum} > ${target}, move right--`,
        });
        if (sum === target) break;
        if (sum < target) l++; else r--;
      }
      return steps;
    },
  },
  'sliding-window': {
    title: 'Sliding Window (Max Sum k=3)',
    time: 'O(n)',
    space: 'O(1)',
    code: [
      'int sum = 0, maxSum = 0;',
      'for (int i = 0; i < arr.length; i++) {',
      '  sum += arr[i];',
      '  if (i >= k) sum -= arr[i - k];',
      '  if (i >= k - 1) maxSum = Math.max(maxSum, sum);',
      '}',
    ],
    buildSteps: (arr) => {
      const k = 3;
      const steps = [];
      let sum = 0, maxSum = 0;
      for (let i = 0; i < arr.length; i++) {
        sum += arr[i];
        if (i >= k) sum -= arr[i - k];
        if (i >= k - 1) maxSum = Math.max(maxSum, sum);
        const start = Math.max(0, i - k + 1);
        const win = [];
        for (let idx = start; idx <= i; idx++) win.push(idx);
        steps.push({
          arr,
          active: win,
          found: [],
          line: i >= k - 1 ? 4 : 2,
          vars: { i, windowSum: sum, maxSum, k },
          note: `Window [${start}..${i}] sum = ${sum}, maxSum = ${maxSum}`,
        });
      }
      return steps;
    },
  },
  'binary-search': {
    title: 'Binary Search (Target = 11)',
    time: 'O(log n)',
    space: 'O(1)',
    code: [
      'int low = 0, high = arr.length - 1;',
      'while (low <= high) {',
      '  int mid = low + (high - low) / 2;',
      '  if (arr[mid] == target) return mid;',
      '  if (arr[mid] < target) low = mid + 1; else high = mid - 1;',
      '}',
    ],
    buildSteps: (arr, target = 11) => {
      const a = [...arr].sort((x, y) => x - y);
      const steps = [];
      let low = 0, high = a.length - 1;
      while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        steps.push({
          arr: a,
          active: [low, mid, high],
          found: a[mid] === target ? [mid] : [],
          line: a[mid] === target ? 3 : 2,
          vars: { low, mid, high, 'arr[mid]': a[mid], target },
          note: a[mid] === target ? `Found ${target} at index ${mid}!` : a[mid] < target ? `${a[mid]} < ${target}, search right half` : `${a[mid]} > ${target}, search left half`,
        });
        if (a[mid] === target) break;
        if (a[mid] < target) low = mid + 1; else high = mid - 1;
      }
      return steps;
    },
  },
  'bubble-sort': {
    title: 'Bubble Sort (In-Place Swap)',
    time: 'O(n²)',
    space: 'O(1)',
    code: [
      'for (int i = 0; i < n - 1; i++)',
      '  for (int j = 0; j < n - i - 1; j++)',
      '    if (arr[j] > arr[j + 1])',
      '      swap(arr[j], arr[j + 1]);',
    ],
    buildSteps: (arr) => {
      const a = [...arr];
      const steps = [];
      for (let i = 0; i < a.length - 1; i++) {
        for (let j = 0; j < a.length - i - 1; j++) {
          const swapped = a[j] > a[j + 1];
          if (swapped) [a[j], a[j + 1]] = [a[j + 1], a[j]];
          steps.push({
            arr: [...a],
            active: [j, j + 1],
            found: [],
            line: swapped ? 3 : 2,
            vars: { i, j, 'arr[j]': a[j], 'arr[j+1]': a[j + 1], swapped },
            note: swapped ? `Swapped indices ${j} & ${j + 1}` : `Order OK at ${j}, ${j + 1}`,
          });
        }
      }
      return steps;
    },
  },
};

export default function VisualizerPanel({ algorithmId, onChangeAlgorithm }) {
  const [inputText, setInputText] = useState('2, 5, 7, 9, 11, 14, 19');
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const spec = ALGORITHMS[algorithmId] || ALGORITHMS['two-pointers'];
  const parsed = inputText.split(',').map((s) => Number(s.trim())).filter((n) => !Number.isNaN(n)).slice(0, 12);
  const steps = spec.buildSteps(parsed.length >= 3 ? parsed : [2, 5, 7, 9, 11, 14]);
  const cur = steps[Math.min(stepIdx, Math.max(0, steps.length - 1))] || { arr: [], active: [], found: [], vars: {}, line: 0, note: '' };

  useEffect(() => { setStepIdx(0); setPlaying(false); }, [algorithmId, inputText]);

  useEffect(() => {
    if (!playing) return;
    if (stepIdx >= steps.length - 1) { setPlaying(false); return; }
    const t = setTimeout(() => setStepIdx((i) => Math.min(steps.length - 1, i + 1)), 750);
    return () => clearTimeout(t);
  }, [playing, stepIdx, steps.length]);

  const maxVal = Math.max(1, ...cur.arr);

  return (
    <div className="space-y-6">
      {/* Top Selector Banner */}
      <div className="p-6 rounded-3xl bg-[#101626] text-[#FAF9F5] flex flex-col md:flex-row md:items-center justify-between gap-4 border border-white/10">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C7F36B]">
            <Sparkles className="w-3.5 h-3.5" /> Interactive Execution Engine
          </span>
          <h2 className="font-display font-extrabold text-2xl mt-1">{spec.title}</h2>
          <p className="text-xs text-white/70 mt-1">{cur.note}</p>
        </div>
        <div className="flex flex-wrap gap-3 items-end">
          <div>
            <label className="block text-[10px] font-bold uppercase text-white/60 mb-1">Array Input</label>
            <input value={inputText} onChange={(e) => setInputText(e.target.value)} className="px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-mono text-white w-48" />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-white/60 mb-1">Algorithm</label>
            <select value={algorithmId} onChange={(e) => onChangeAlgorithm(e.target.value)} className="px-3.5 py-2 rounded-xl bg-[#364BE8] text-white text-xs font-bold">
              {Object.entries(ALGORITHMS).map(([id, a]) => <option key={id} value={id}>{a.title}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Animated Bar Stage */}
      <div className="p-6 rounded-3xl bg-[var(--ae-surface)] border border-[var(--ae-border)] aether-grid">
        <div className="h-56 flex items-end justify-center gap-3">
          {cur.arr.map((val, idx) => {
            const isFound = cur.found.includes(idx);
            const isActive = cur.active.includes(idx);
            return (
              <motion.div
                key={`${idx}-${val}`}
                layout
                animate={{ scale: isActive || isFound ? 1.06 : 1 }}
                className="flex flex-col items-center gap-2 w-12"
              >
                <span className="text-xs font-mono font-bold">{val}</span>
                <div
                  className={`w-full rounded-t-xl transition-colors ${
                    isFound ? 'bg-[#C7F36B]' : isActive ? 'bg-[#FF926F]' : 'bg-[#364BE8]'
                  }`}
                  style={{ height: `${Math.max(24, Math.round((val / maxVal) * 150))}px` }}
                />
                <span className="text-[10px] font-mono text-muted">[{idx}]</span>
              </motion.div>
            );
          })}
        </div>

        {/* Playback Controls */}
        <div className="mt-6 pt-4 border-t border-[var(--ae-border)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button onClick={() => { setPlaying(false); setStepIdx(0); }} className="p-2 rounded-xl border border-[var(--ae-border)] hover:bg-sunken"><RotateCcw className="w-4 h-4" /></button>
            <button onClick={() => { setPlaying(false); setStepIdx((i) => Math.max(0, i - 1)); }} className="p-2 rounded-xl border border-[var(--ae-border)] hover:bg-sunken"><SkipBack className="w-4 h-4" /></button>
            <button onClick={() => setPlaying((p) => !p)} className="px-4 py-2 rounded-xl bg-[#364BE8] text-white text-xs font-bold inline-flex items-center gap-1.5">
              {playing ? <><Pause className="w-3.5 h-3.5" /> Pause</> : <><Play className="w-3.5 h-3.5" /> Play</>}
            </button>
            <button onClick={() => { setPlaying(false); setStepIdx((i) => Math.min(steps.length - 1, i + 1)); }} className="p-2 rounded-xl border border-[var(--ae-border)] hover:bg-sunken"><SkipForward className="w-4 h-4" /></button>
          </div>
          <span className="text-xs font-mono font-bold text-muted">Step {stepIdx + 1} / {Math.max(1, steps.length)}</span>
        </div>
      </div>

      {/* Lower Dual Grid: Variables + Synchronized Code */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl bg-[var(--ae-surface)] border border-[var(--ae-border)] space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-accent">Variable State</p>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(cur.vars || {}).map(([k, v]) => (
                <div key={k} className="p-2.5 rounded-xl bg-[var(--ae-stone)]/50 font-mono text-xs flex justify-between">
                  <span className="text-muted">{k}</span>
                  <span className="font-bold">{String(v)}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-[var(--ae-stone)]/60 border border-[var(--ae-border)] flex justify-between text-xs font-bold">
            <span>Time: <span className="text-[#364BE8] font-mono">{spec.time}</span></span>
            <span>Space: <span className="text-teal font-mono">{spec.space}</span></span>
          </div>
        </div>

        <div className="lg:col-span-7 p-5 rounded-2xl bg-[#101626] text-[#FAF9F5] font-mono text-xs space-y-1">
          <p className="text-[11px] uppercase tracking-wider text-[#C7F36B] font-bold mb-2">Synchronized Code Trace</p>
          {spec.code.map((ln, idx) => (
            <div key={idx} className={`px-3 py-1.5 rounded-lg ${cur.line === idx ? 'bg-[#364BE8] text-white font-bold' : 'text-white/75'}`}>
              <span className="opacity-40 mr-3">{idx + 1}</span>{ln}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

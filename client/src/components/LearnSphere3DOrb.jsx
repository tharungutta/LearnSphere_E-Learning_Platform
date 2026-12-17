import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

const NODES = [
  { id: 'java', label: 'Java 21', detail: 'Virtual Threads · OOP · 20 Lab Modules', color: '#364BE8', lat: 0.42, lon: 0.2 },
  { id: 'sql', label: 'SQL Labs', detail: 'Animated JOINs · 7 Live SQLite DBs', color: '#0D7A6F', lat: -0.35, lon: 1.3 },
  { id: 'dsa', label: 'DSA Studio', detail: '27-Day Cohort · Algorithm Visualizer', color: '#C6F432', lat: 0.25, lon: 2.4 },
  { id: 'ai', label: 'AI Tutor', detail: 'Grounded RAG · Summary to Flashcards', color: '#38BDF8', lat: -0.45, lon: 3.5 },
  { id: 'exam', label: '25Q Exam', detail: 'Camera & Mic Guard · 70% Pass Gate', color: '#FF926F', lat: 0.5, lon: 4.6 },
  { id: 'qr', label: 'QR Cert', detail: 'Instant Public Verification Badge', color: '#C6F432', lat: -0.15, lon: 5.6 },
];

export default function LearnSphere3DOrb() {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const [selected, setSelected] = useState(NODES[0]);
  const [projectedNodes, setProjectedNodes] = useState([]);
  const rotRef = useRef({ rx: 0.25, ry: 0, vx: 0, vy: 0.0045, dragging: false, lx: 0, ly: 0, pulse: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Generate 520 Fibonacci sphere points
    const N = 520;
    const pts = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = golden * i;
      pts.push({
        x: Math.cos(theta) * r,
        y,
        z: Math.sin(theta) * r,
        color: i % 11 === 0 ? '#C6F432' : i % 5 === 0 ? '#2DD4BF' : '#364BE8',
        size: i % 11 === 0 ? 2.4 : 1.55,
      });
    }

    // Orbit arcs (3 rings at different tilts)
    const rings = [
      { tiltX: 0.45, tiltZ: 0.2, color: 'rgba(198, 244, 50, 0.36)', speed: 0.015 },
      { tiltX: -0.55, tiltZ: -0.35, color: 'rgba(54, 75, 232, 0.42)', speed: -0.012 },
      { tiltX: 0.15, tiltZ: 0.78, color: 'rgba(45, 212, 191, 0.32)', speed: 0.01 },
    ];

    let raf = 0;
    let t = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const project = (x, y, z, rx, ry, cx, cy, R) => {
      // Rotate Y
      const cosY = Math.cos(ry), sinY = Math.sin(ry);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      // Rotate X
      const cosX = Math.cos(rx), sinX = Math.sin(rx);
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;
      const fov = 3.2;
      const scale = fov / (fov - z2 * 0.9);
      return {
        sx: cx + x1 * R * scale,
        sy: cy + y2 * R * scale,
        z: z2,
        scale,
      };
    };

    const draw = () => {
      raf = requestAnimationFrame(draw);
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (!w || !h) return;

      const cx = w / 2;
      const cy = h / 2;
      const R = Math.min(w, h) * 0.37;
      const st = rotRef.current;

      if (!st.dragging && !reduced) {
        st.ry += st.vy;
        st.rx += st.vx;
        st.vx *= 0.94;
        st.vy = st.vy * 0.96 + 0.0042 * 0.04;
      }
      if (st.pulse > 0) st.pulse = Math.max(0, st.pulse - 0.025);
      t += 0.02;

      ctx.clearRect(0, 0, w, h);

      // Soft core halo
      const halo = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, R * 1.35);
      halo.addColorStop(0, 'rgba(54, 75, 232, 0.22)');
      halo.addColorStop(0.55, 'rgba(45, 212, 191, 0.08)');
      halo.addColorStop(1, 'rgba(10, 11, 16, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.35, 0, Math.PI * 2);
      ctx.fill();

      // Pulse shockwave ring on node click
      if (st.pulse > 0) {
        ctx.strokeStyle = `rgba(198, 244, 50, ${st.pulse * 0.7})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, R * (1 + (1 - st.pulse) * 0.5), 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw orbital rings
      rings.forEach((ring, ri) => {
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        for (let a = 0; a <= 64; a++) {
          const ang = (a / 64) * Math.PI * 2;
          const lx = Math.cos(ang) * 1.16;
          const ly = Math.sin(ang) * Math.sin(ring.tiltX) * 1.16;
          const lz = Math.sin(ang) * Math.cos(ring.tiltX) * 1.16;
          const p = project(lx, ly, lz, st.rx + ring.tiltZ * 0.2, st.ry + t * ring.speed, cx, cy, R);
          if (a === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.stroke();

        // Traveling signal dot along ring
        const sigAng = t * (ri % 2 === 0 ? 1.2 : -1.0) + ri * 2.1;
        const sx = Math.cos(sigAng) * 1.16;
        const sy = Math.sin(sigAng) * Math.sin(ring.tiltX) * 1.16;
        const sz = Math.sin(sigAng) * Math.cos(ring.tiltX) * 1.16;
        const sp = project(sx, sy, sz, st.rx + ring.tiltZ * 0.2, st.ry + t * ring.speed, cx, cy, R);
        ctx.fillStyle = ri === 0 ? '#C6F432' : ri === 1 ? '#60A5FA' : '#2DD4BF';
        ctx.beginPath();
        ctx.arc(sp.sx, sp.sy, 3.2 * sp.scale, 0, Math.PI * 2);
        ctx.fill();
      });

      // Project & depth-sort Fibonacci points
      const renderedPts = pts.map((pt) => ({
        ...pt,
        ...project(pt.x, pt.y, pt.z, st.rx, st.ry, cx, cy, R),
      })).sort((a, b) => a.z - b.z);

      for (const p of renderedPts) {
        const alpha = Math.max(0.14, Math.min(0.95, (p.z + 1.15) * 0.45));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, p.size * p.scale, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Project interactive HTML skill nodes
      const nextNodes = NODES.map((n) => {
        const x = Math.cos(n.lat) * Math.cos(n.lon) * 1.08;
        const y = Math.sin(n.lat) * 1.08;
        const z = Math.cos(n.lat) * Math.sin(n.lon) * 1.08;
        const p = project(x, y, z, st.rx, st.ry, cx, cy, R);
        return { ...n, ...p };
      });
      setProjectedNodes(nextNodes);
    };

    draw();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  const onPointerDown = (e) => {
    if (e.target.closest('button')) return;
    rotRef.current.dragging = true;
    rotRef.current.lx = e.clientX;
    rotRef.current.ly = e.clientY;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    const st = rotRef.current;
    if (!st.dragging) return;
    const dx = e.clientX - st.lx;
    const dy = e.clientY - st.ly;
    st.lx = e.clientX;
    st.ly = e.clientY;
    st.ry += dx * 0.008;
    st.rx = Math.max(-1.1, Math.min(1.1, st.rx + dy * 0.008));
    st.vy = dx * 0.0025;
    st.vx = dy * 0.0025;
  };

  const onPointerUp = () => {
    rotRef.current.dragging = false;
  };

  return (
    <div className="relative h-[430px] sm:h-[480px] w-full flex flex-col items-center justify-center select-none">
      {/* Interactive 3D Canvas Stage */}
      <div
        ref={wrapRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative w-full h-[380px] sm:h-[420px] cursor-grab active:cursor-grabbing touch-none"
      >
        <canvas ref={canvasRef} className="w-full h-full block" />

        {/* 3D Depth-Projected Clickable Skill Pins */}
        {projectedNodes.map((n) => {
          const front = n.z > -0.25;
          const isSel = selected.id === n.id;
          const opacity = Math.max(0.28, Math.min(1, (n.z + 1.1) * 0.55));
          return (
            <button
              key={n.id}
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                setSelected(n);
                rotRef.current.pulse = 1;
              }}
              style={{
                left: `${n.sx}px`,
                top: `${n.sy}px`,
                transform: `translate(-50%, -50%) scale(${(n.scale * (isSel ? 1.12 : 0.94)).toFixed(3)})`,
                opacity,
                zIndex: Math.round((n.z + 2) * 20),
              }}
              className={`absolute inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-mono font-bold border shadow-md transition-colors ${
                isSel
                  ? 'bg-[#C6F432] text-[#0E1016] border-[#0E1016]'
                  : front
                    ? 'bg-[#0A0B10]/90 text-[#F3EFE6] border-white/20 hover:border-[#C6F432]'
                    : 'bg-[#0A0B10]/60 text-white/70 border-white/10'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: isSel ? '#0E1016' : n.color }} />
              {n.label}
            </button>
          );
        })}
      </div>

      {/* Whisper-thin Floating Telemetry Bar */}
      <div className="w-full max-w-[380px] rounded-full border border-line bg-raised/90 backdrop-blur px-4 py-2 flex items-center justify-between gap-3 shadow-card">
        <AnimatePresence mode="wait">
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="flex items-center gap-2 min-w-0 text-xs"
          >
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: selected.color }} />
            <span className="font-bold shrink-0">{selected.label}</span>
            <span className="text-muted truncate">{selected.detail}</span>
          </motion.div>
        </AnimatePresence>
        <span className="text-[10px] font-mono text-muted shrink-0">Drag ↻</span>
      </div>
    </div>
  );
}

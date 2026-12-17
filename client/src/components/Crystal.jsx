// WebGL obsidian crystal. three is loaded lazily so it never blocks the first paint.
// Install once:  npm i three
import { useEffect, useRef } from 'react';

export default function Crystal({ mode = 'hero', className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    let stopped = false, raf = 0, dispose = () => {};
    import('three').then((THREE) => {
      const cv = ref.current;
      if (stopped || !cv) return;
      let renderer;
      try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch { return; }
      const hero = mode === 'hero';
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      const scene = new THREE.Scene();
      const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      cam.position.z = 8;

      const mat = new THREE.MeshStandardMaterial({ color: 0x0d0e14, metalness: 0.92, roughness: 0.2, flatShading: true });
      const geo = new THREE.IcosahedronGeometry(1.9, 1);
      const core = new THREE.Mesh(geo, mat);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0xc6f432, transparent: true, opacity: 0.5 }));
      const inner = new THREE.Mesh(new THREE.OctahedronGeometry(0.7, 0), new THREE.MeshBasicMaterial({ color: 0xc6f432 }));
      core.add(edges, inner); scene.add(core);

      const shards = new THREE.Group(), list = [];
      for (let i = 0; i < 90; i++) {
        const m = new THREE.Mesh(new THREE.TetrahedronGeometry(0.05 + Math.random() * 0.12), mat);
        const a = Math.random() * 6.28, b = Math.acos(2 * Math.random() - 1), d = 3 + Math.random() * 3.2;
        m.position.set(d * Math.sin(b) * Math.cos(a), d * Math.sin(b) * Math.sin(a) * 0.8, d * Math.cos(b) - 1);
        m.rotation.set(Math.random() * 6, Math.random() * 6, 0);
        m.userData.v = 0.004 + Math.random() * 0.012;
        list.push(m); shards.add(m);
      }
      scene.add(shards);

      // Physical light units (three r155+): intensity is in candela and falls off with distance².
      scene.add(new THREE.AmbientLight(0x3a3f66, 1.2));
      const l1 = new THREE.PointLight(0x6d73ff, 150, 0, 2); l1.position.set(-5, 4, 5);
      const l2 = new THREE.PointLight(0xc6f432, 110, 0, 2); l2.position.set(5, -3, 4);
      const l3 = new THREE.PointLight(0xffffff, 80, 0, 2); l3.position.set(0, 6, 7);
      scene.add(l1, l2, l3);

      let tx = 0, ty = 0, cx = 0, cy = 0, visible = true;
      const onMove = (e) => { tx = e.clientX / window.innerWidth - 0.5; ty = e.clientY / window.innerHeight - 0.5; };
      window.addEventListener('pointermove', onMove, { passive: true });
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const ro = new ResizeObserver(() => {
        const w = cv.clientWidth, h = cv.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
      });
      ro.observe(cv);
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
      io.observe(cv);

      const tick = () => {
        raf = requestAnimationFrame(tick);
        if (!visible) return;
        cx += (tx - cx) * 0.05; cy += (ty - cy) * 0.05;
        if (!still) {
          core.rotation.y += 0.0045; shards.rotation.y -= 0.0018;
          list.forEach((m) => { m.rotation.x += m.userData.v; m.rotation.y += m.userData.v; });
        }
        core.rotation.x = cy * 0.9 + 0.2;
        core.position.x = (hero ? 2.3 : 0) + cx * 0.6;
        core.position.y = hero ? 0.6 - window.scrollY * 0.002 : 0;
        core.scale.setScalar(hero ? 1.25 : 1);
        inner.scale.setScalar(1 + Math.sin(performance.now() * 0.002) * 0.08);
        l2.position.x = 5 + cx * 8; l1.position.y = 4 - cy * 8;
        renderer.render(scene, cam);
      };
      tick();

      dispose = () => {
        cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
        window.removeEventListener('pointermove', onMove);
        geo.dispose(); mat.dispose(); renderer.dispose();
      };
    });
    return () => { stopped = true; cancelAnimationFrame(raf); dispose(); };
  }, [mode]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}

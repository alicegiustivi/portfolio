/* 06 — The Personal Universe
   Six abstract wireframe sculptures orbit the name in a small 3D space (hand-rolled projection,
   no library). Drag to rotate. Hover a form to reveal what is inside it and which forms it relates to.
   Forms behind the name's plane draw on a back canvas, forms in front on a front canvas. */

type V3 = [number, number, number];
type Obj = { pts: V3[]; edges: [number, number][]; pos: V3; scale: number; spin: [number, number]; rot: [number, number]; rel: number[]; inner: number };

const TAU = Math.PI * 2;

function torus(R = 1, r = 0.38, nu = 28, nv = 10) {
  const pts: V3[] = [], edges: [number, number][] = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const u = (i / nu) * TAU, v = (j / nv) * TAU;
    pts.push([(R + r * Math.cos(v)) * Math.cos(u), r * Math.sin(v), (R + r * Math.cos(v)) * Math.sin(u)]);
    edges.push([i * nv + j, ((i + 1) % nu) * nv + j], [i * nv + j, i * nv + ((j + 1) % nv)]);
  }
  return { pts, edges };
}
function tower(layers = 11, sides = 6) {
  const pts: V3[] = [], edges: [number, number][] = [];
  for (let l = 0; l < layers; l++) {
    const t = l / (layers - 1), rad = 0.5 + 0.45 * Math.sin(t * Math.PI), tw = t * 1.9;
    for (let s = 0; s < sides; s++) { const a = (s / sides) * TAU + tw; pts.push([Math.cos(a) * rad, (t - 0.5) * 2.2, Math.sin(a) * rad]); }
  }
  for (let l = 0; l < layers; l++) for (let s = 0; s < sides; s++) {
    const i = l * sides + s; edges.push([i, l * sides + ((s + 1) % sides)]);
    if (l < layers - 1) edges.push([i, (l + 1) * sides + s], [i, (l + 1) * sides + ((s + 1) % sides)]);
  }
  return { pts, edges };
}
function helix(n = 56) {
  const pts: V3[] = [], edges: [number, number][] = [];
  for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) { const t = i / (n - 1), a = t * TAU * 3 + k * Math.PI; pts.push([Math.cos(a) * 0.55, (t - 0.5) * 2.6, Math.sin(a) * 0.55]); if (i) edges.push([k * n + i - 1, k * n + i]); }
  for (let i = 0; i < n; i += 4) edges.push([i, n + i]);
  return { pts, edges };
}
function sphere(n = 70, k = 3) {
  const pts: V3[] = [], edges: [number, number][] = [], seen = new Set<string>();
  for (let i = 0; i < n; i++) { const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), a = i * 2.399963; pts.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
  pts.forEach((p, i) => {
    const d = pts.map((q, j) => [j, (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2] as [number, number]).filter(([j]) => j !== i).sort((a, b) => a[1] - b[1]).slice(0, k);
    d.forEach(([j]) => { const key = i < j ? `${i}-${j}` : `${j}-${i}`; if (!seen.has(key)) { seen.add(key); edges.push([i, j]); } });
  });
  return { pts, edges };
}
function shards(n = 5) {
  const pts: V3[] = [], edges: [number, number][] = [];
  const rnd = (i: number) => { const x = Math.sin(i * 127.1) * 43758.5; return x - Math.floor(x) - 0.5; };
  for (let s = 0; s < n; s++) {
    const o: V3 = [rnd(s * 3) * 1.6, rnd(s * 3 + 1) * 1.6, rnd(s * 3 + 2) * 1.6], b = pts.length;
    for (let v = 0; v < 4; v++) pts.push([o[0] + rnd(s * 9 + v * 2) * 1.1, o[1] + rnd(s * 9 + v * 2 + 1) * 1.1, o[2] + rnd(s * 9 + v * 5) * 1.1]);
    for (let a = 0; a < 4; a++) for (let c = a + 1; c < 4; c++) edges.push([b + a, b + c]);
  }
  return { pts, edges };
}
function arch(n = 22, m = 6) {
  const pts: V3[] = [], edges: [number, number][] = [];
  for (let i = 0; i < n; i++) { const a = (i / (n - 1)) * Math.PI; for (let j = 0; j < m; j++) { const b = (j / m) * TAU, rr = 0.16; pts.push([Math.cos(a) * (1 + rr * Math.cos(b)), Math.sin(a) * (1 + rr * Math.cos(b)) - 0.5, rr * Math.sin(b)]); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const k = i * m + j; edges.push([k, i * m + ((j + 1) % m)]); if (i < n - 1) edges.push([k, (i + 1) * m + j]); }
  return { pts, edges };
}

export function initUniverse(stage: HTMLElement) {
  const back = stage.querySelector<HTMLCanvasElement>('[data-back]')!, front = stage.querySelector<HTMLCanvasElement>('[data-front]')!;
  const bx = back.getContext('2d')!, fx = front.getContext('2d')!;
  const cap = stage.querySelector<HTMLElement>('[data-caption]')!;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, U = 1;

  const mk = (g: { pts: V3[]; edges: [number, number][] }, pos: V3, scale: number, spin: [number, number], rel: number[]): Obj => ({ ...g, pos, scale, spin, rot: [Math.random() * 6, Math.random() * 6], rel, inner: 0 });
  const objs: Obj[] = [
    mk(torus(), [-1.9, -0.7, -0.9], 0.75, [0.004, 0.006], [1, 3]),
    mk(tower(), [1.9, 0.3, 0.9], 0.62, [0.002, 0.005], [0, 4]),
    mk(helix(), [-0.3, -1.1, 1.5], 0.55, [0.001, 0.007], [2, 5]),
    mk(sphere(), [0.8, 0.85, -1.6], 0.7, [0.003, 0.003], [0, 2]),
    mk(shards(), [-1.7, 0.95, 1.1], 0.8, [0.005, 0.004], [1, 5]),
    mk(arch(), [1.5, -0.95, -0.7], 0.8, [0.002, 0.004], [2, 4]),
  ];

  let yaw = 0.5, pitch = -0.25, vy = 0, vp = 0, drag = false, lx = 0, ly = 0, hover = -1, mouse = [0, 0], t = 0;
  const F = 5;

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = stage.clientWidth; H = stage.clientHeight; U = Math.min(W, H) * (W < 640 ? 0.3 : 0.27);
    [back, front].forEach((c) => { c.width = W * dpr; c.height = H * dpr; c.style.width = W + 'px'; c.style.height = H + 'px'; c.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0); });
  }

  const rotate = (p: V3, rx: number, ry: number): V3 => {
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
    const x1 = p[0] * cy + p[2] * sy, z1 = -p[0] * sy + p[2] * cy;
    return [x1, p[1] * cx - z1 * sx, p[1] * sx + z1 * cx];
  };
  const project = (p: V3) => { const k = F / (F - p[2]); return { x: W / 2 + p[0] * U * k, y: H / 2 + p[1] * U * k, k, z: p[2] }; };

  function world(o: Obj, p: V3, s = 1): V3 {
    const q = rotate([p[0] * o.scale * s, p[1] * o.scale * s, p[2] * o.scale * s], o.rot[0], o.rot[1]);
    return rotate([q[0] + o.pos[0], q[1] + o.pos[1], q[2] + o.pos[2]], pitch, yaw);
  }

  function frame() {
    t++;
    if (!drag) { yaw += vy; pitch = Math.max(-1.2, Math.min(1.2, pitch + vp)); vy *= 0.94; vp *= 0.94; if (!reduce) yaw += 0.0012; }
    objs.forEach((o) => { if (!reduce) { o.rot[0] += o.spin[0]; o.rot[1] += o.spin[1]; } });
    bx.clearRect(0, 0, W, H); fx.clearRect(0, 0, W, H);

    // centres for hover + relations
    const centres = objs.map((o) => project(rotate(o.pos, pitch, yaw)));
    hover = -1; let best = 1e9;
    centres.forEach((c, i) => { const d = Math.hypot(c.x - mouse[0], c.y - mouse[1]), rad = objs[i].scale * U * c.k * 1.15; if (d < rad && d < best) { best = d; hover = i; } });
    objs.forEach((o, i) => { o.inner += ((i === hover ? 1 : 0) - o.inner) * 0.12; });

    objs.forEach((o, i) => {
      const P = o.pts.map((p) => world(o, p)).map(project);
      const hot = o.inner > 0.02;
      for (const [a, b] of o.edges) {
        const pa = P[a], pb = P[b], z = (pa.z + pb.z) / 2, ctx = z > 0 ? fx : bx;
        const al = Math.max(0.07, Math.min(0.75, 0.3 + z * 0.2));
        ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y);
        ctx.strokeStyle = hot ? `rgba(18,59,255,${Math.min(1, al + 0.3 * o.inner)})` : `rgba(11,11,14,${al})`; ctx.lineWidth = 0.8 + o.inner * 0.9; ctx.stroke();
      }
      for (let k = 0; k < P.length; k += 3) { const p = P[k], ctx = p.z > 0 ? fx : bx; ctx.beginPath(); ctx.arc(p.x, p.y, 1.1 * p.k + o.inner * 0.8, 0, TAU); ctx.fillStyle = '#123bff'; ctx.fill(); }
      if (o.inner > 0.02) { // the hidden interior: a smaller copy, electric blue
        const Q = o.pts.map((p) => world(o, p, 0.5)).map(project);
        for (const [a, b] of o.edges) { const pa = Q[a], pb = Q[b], ctx = (pa.z + pb.z) / 2 > 0 ? fx : bx; ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.strokeStyle = `rgba(18,59,255,${0.55 * o.inner})`; ctx.lineWidth = 0.8; ctx.stroke(); }
        // relations: curved lines to the related forms
        o.rel.forEach((r) => { const c = centres[i], d = centres[r]; fx.beginPath(); fx.moveTo(c.x, c.y); fx.quadraticCurveTo((c.x + d.x) / 2, (c.y + d.y) / 2 - 50, d.x, d.y); fx.strokeStyle = `rgba(18,59,255,${0.8 * o.inner})`; fx.lineWidth = 1.2; fx.setLineDash([5, 5]); fx.stroke(); fx.setLineDash([]); });
      }
    });

    if (hover >= 0) {
      cap.hidden = false;
      cap.textContent = `Form ${String(hover + 1).padStart(2, '0')} → ${objs[hover].rel.map((r) => String(r + 1).padStart(2, '0')).join(' · ')}`;
      cap.style.translate = `${Math.min(W - 160, mouse[0] + 16)}px ${mouse[1] + 12}px`;
    } else cap.hidden = true;
    raf = requestAnimationFrame(frame);
  }
  let raf = 0;

  stage.addEventListener('pointerdown', (e) => { drag = true; lx = e.clientX; ly = e.clientY; vy = vp = 0; stage.setPointerCapture(e.pointerId); stage.classList.add('drag'); });
  stage.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect(); mouse = [e.clientX - r.left, e.clientY - r.top];
    if (!drag) return;
    const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
    yaw += dx * 0.006; pitch = Math.max(-1.2, Math.min(1.2, pitch + dy * 0.005)); vy = reduce ? 0 : dx * 0.0016; vp = reduce ? 0 : dy * 0.0012;
  });
  const end = (e: PointerEvent) => { drag = false; stage.classList.remove('drag'); stage.releasePointerCapture?.(e.pointerId); };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  stage.addEventListener('pointerleave', () => { mouse = [-9999, -9999]; });
  stage.addEventListener('keydown', (e) => { const d: Record<string, [number, number]> = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }; if (d[e.key]) { e.preventDefault(); yaw += d[e.key][0]; pitch = Math.max(-1.2, Math.min(1.2, pitch + d[e.key][1])); } });

  new ResizeObserver(resize).observe(stage);
  resize();
  raf = requestAnimationFrame(frame);
}

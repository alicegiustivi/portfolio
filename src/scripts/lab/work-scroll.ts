/* Lab — twelve scroll-driven artwork concepts. One shared engine, one small function per concept.
   Engine: every .trk[data-scene] is a tall track holding a sticky stage (.st). While the track scrolls past, the stage gets
   --p (0 → 1). Pointer position becomes --mx/--my (px), --nx/--ny (−.5….5) and --in (0/1). Touch only scrolls. */
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seeded = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const NS = 'http://www.w3.org/2000/svg';
const svg = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}, parent?: Element) => {
  const e = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, String(v))); parent?.append(e); return e;
};
const pad = (n: number) => String(n).padStart(2, '0');
const eur = (n: number) => n.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');

type Ptr = { x: number; y: number; nx: number; ny: number; in: boolean };
type Ctx = {
  st: HTMLElement; p: number; ptr: Ptr; W: () => number; H: () => number;
  onP: (f: (p: number) => void) => void; onPtr: (f: (q: Ptr) => void) => void; onSize: (f: () => void) => void;
};

/* ───────────── VAULT A — the running balance ───────────── */
function v1(c: Ctx) {
  const rows = [...c.st.querySelectorAll<HTMLElement>('.v1 .led li')];
  const amt = rows.map((r) => Number(r.dataset.a));
  const cum = [0]; amt.forEach((a) => cum.push(cum[cum.length - 1] + a));
  const top = Math.max(...cum), N = rows.length;
  const iEl = c.st.querySelector('.v1 .int')!, dEl = c.st.querySelector('.v1 .dec')!, nEl = c.st.querySelector('.v1 .cnt')!;
  rows.forEach((r, i) => { const t = r.querySelector('.rt'); if (t) t.textContent = eur(cum[i + 1]); });
  c.onP((p) => {
    const f = clamp((p - 0.04) / 0.88) * N, k = Math.min(N - 1, Math.floor(f)), u = f >= N ? 1 : f - k;
    const v = lerp(cum[k], cum[k + 1], sm(0, 1, u));
    const [a, b] = eur(v).split(',');
    iEl.textContent = a; dEl.textContent = ',' + b;
    nEl.textContent = `${Math.min(N, Math.floor(f + 0.15))} / ${N}`;
    c.st.style.setProperty('--lv', `${(clamp(v / top) * 100).toFixed(1)}%`);
    rows.forEach((r, i) => r.classList.toggle('on', f > i + 0.1));
  });
  c.onPtr((q) => {
    let hit = -1;
    rows.forEach((r, i) => { const b = r.getBoundingClientRect(), s = c.st.getBoundingClientRect(); const y = q.y + s.top; if (q.in && y >= b.top && y <= b.bottom && r.classList.contains('on')) hit = i; });
    rows.forEach((r, i) => r.classList.toggle('hot', i === hit));
  });
}

/* ───────────── VAULT B — the threshold ───────────── */
function v2(c: Ctx) {
  const root = c.st.querySelector<SVGSVGElement>('.v2 svg')!, N = 120, R = 232, CX = 300, CY = 300;
  const ticks = Array.from({ length: N }, (_, i) => {
    const big = i % 12 === 0, ln = svg('line', { class: 'tk' }, root); const base = big ? 34 : 14;
    return { ln, base, big, ex: 0, a: (i / N) * Math.PI * 2 - Math.PI / 2 };
  });
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, t = svg('text', { class: 'mono lbl', x: CX + Math.cos(a) * (R + 58), y: CY + Math.sin(a) * (R + 58) + 4, 'text-anchor': 'middle' }, root); t.textContent = String(i * 10); }
  const draw = (i: number) => { const t = ticks[i], len = t.base + t.ex; t.ln.setAttribute('x1', String(CX + Math.cos(t.a) * R)); t.ln.setAttribute('y1', String(CY + Math.sin(t.a) * R)); t.ln.setAttribute('x2', String(CX + Math.cos(t.a) * (R + len))); t.ln.setAttribute('y2', String(CY + Math.sin(t.a) * (R + len))); };
  ticks.forEach((_, i) => draw(i));
  const pc = c.st.querySelector('.v2 .pc')!; let was = false;
  c.onP((p) => {
    const v = clamp((p - 0.06) / 0.86);
    ticks.forEach((t, i) => { const f = i / N; t.ln.classList.toggle('on', f < Math.min(v, 0.8)); t.ln.classList.toggle('hi', f >= 0.8 && f < v); t.ln.classList.toggle('thr', i === N * 0.8); });
    ticks[N * 0.8].base = v >= 0.8 ? 64 : 34; draw(N * 0.8);
    pc.textContent = String(Math.round(v * 100));
    const past = v >= 0.8; c.st.classList.toggle('past', past);
    if (past && !was) { root.classList.remove('ping'); void root.getBoundingClientRect(); root.classList.add('ping'); }
    was = past;
  });
  const rd = c.st.querySelector<HTMLElement>('.v2 .rd')!;
  c.onPtr((q) => {
    const r = root.getBoundingClientRect(), s = c.st.getBoundingClientRect();
    const px = q.x + s.left - (r.left + r.width / 2), py = q.y + s.top - (r.top + r.height / 2), dist = Math.hypot(px, py), unit = r.width / 600;
    const near = q.in && dist > R * unit * 0.5 && dist < (R + 140) * unit;
    let idx = ((Math.atan2(py, px) + Math.PI / 2) / (Math.PI * 2)) * N; idx = (idx + N) % N;
    ticks.forEach((t, i) => { const d = Math.min(Math.abs(i - idx), N - Math.abs(i - idx)); const ex = near ? Math.exp(-(d * d) / 50) * 44 : 0; if (Math.abs(ex - t.ex) > 0.3) { t.ex = ex; draw(i); } });
    rd.textContent = near ? `${Math.round((idx / N) * 100)}%` : '';
  });
}

/* ───────────── VAULT C — expected, then recorded ───────────── */
function v3(c: Ctx) {
  const days = [...c.st.querySelectorAll<HTMLElement>('.v3 .day')], TODAY = 19;
  const a = c.st.querySelector('.v3 .rec')!, b = c.st.querySelector('.v3 .exp')!;
  c.onP((p) => {
    const f = sm(0.04, 0.84, p) * TODAY;
    days.forEach((d, i) => { const k = clamp(f - i); d.style.setProperty('--f', k.toFixed(3)); d.toggleAttribute('data-rec', k >= 1); });
    a.textContent = String(Math.min(TODAY, Math.floor(f + 0.001))); b.textContent = String(days.length - Math.min(TODAY, Math.floor(f + 0.001)));
    c.st.classList.toggle('done', f >= TODAY);
  });
}

/* ───────────── GARDEN A — the herbarium (the lens is a clone) ───────────── */
function g1(c: Ctx) {
  const sheet = c.st.querySelector<SVGSVGElement>('.g1 .sheet')!, lens = c.st.querySelector('.g1 .lens')!;
  const clone = sheet.cloneNode(true) as SVGSVGElement; clone.removeAttribute('aria-label'); clone.setAttribute('aria-hidden', 'true'); clone.classList.add('neg'); lens.append(clone);
}

/* ───────────── GARDEN B — order from the tags ───────────── */
function g2(c: Ctx) {
  const tgs = [...c.st.querySelectorAll<HTMLElement>('.g2 .tg')], N = tgs.length, rnd = seeded(11), cap = c.st.querySelector<HTMLElement>('.g2 .cap')!;
  const d = tgs.map((el) => ({ el, c: Number(el.dataset.c), g: Number(el.dataset.g), z: 0.35 + rnd() * 1.25, sx: rnd(), sy: rnd() }));
  const draw = () => {
    const W = c.W(), H = c.H(), p = c.p, q = c.ptr, cols = 4, per = Math.ceil(N / cols);
    d.forEach((w, i) => {
      const e = sm(0.42 + (i / N) * 0.18, 0.7 + (i / N) * 0.18, p);
      let x = W * (0.05 + 0.8 * w.sx), y = H * (0.12 + 0.72 * w.sy) + (0.5 - p) * w.z * H * 0.55;
      if (q.in && e < 0.6) { const dx = x - q.x, dy = y - q.y, r = Math.hypot(dx, dy); if (r < 190 && r > 1) { const k = ((190 - r) / 190) * 70; x += (dx / r) * k; y += (dy / r) * k; } }
      const ox = W * 0.07 + Math.floor(i / per) * W * 0.235, oy = H * 0.24 + (i % per) * (H * 0.64 / per);
      const s = lerp(0.85 + w.c * 0.1, 1, e);
      w.el.style.transform = `translate(${lerp(x, ox, e).toFixed(1)}px,${lerp(y, oy, e).toFixed(1)}px) scale(${s.toFixed(3)})`;
      w.el.style.opacity = lerp(0.3 + 0.7 * (w.z / 1.6), 1, e).toFixed(2);
    });
    cap.style.setProperty('--o', sm(0.78, 0.92, p).toFixed(2));
  };
  c.onP(draw); c.onPtr(draw); c.onSize(draw);
  tgs.forEach((el) => { el.addEventListener('pointerenter', () => d.forEach((w) => w.el.classList.toggle('lit', w.g === Number(el.dataset.g)))); el.addEventListener('pointerleave', () => d.forEach((w) => w.el.classList.remove('lit'))); });
}

/* ───────────── GARDEN C — ask the Garden (night) ───────────── */
function g3(c: Ctx) {
  const q = c.st.querySelector('.g3 .q')!, dots = c.st.querySelector<HTMLElement>('.g3 .dots')!, lbls = c.st.querySelector<HTMLElement>('.g3 .lbls')!;
  const net = c.st.querySelector<SVGSVGElement>('.g3 svg')!, out = c.st.querySelector('.g3 .out')!;
  const full = 'What connects these notes?', rnd = seeded(5), types = ['Source', 'Concept', 'Thought', 'Person', 'Quote', 'Definition'];
  const pts = Array.from({ length: 26 }, (_, i) => ({ x: 0.43 + rnd() * 0.53, y: 0.08 + rnd() * 0.84, priv: rnd() < 0.36, t: types[Math.floor(rnd() * 6)], i }));
  pts.forEach((o) => {
    const d = document.createElement('i'); d.className = 'dot' + (o.priv ? ' priv' : ''); d.style.left = `${o.x * 100}%`; d.style.top = `${o.y * 100}%`; dots.append(d);
    const l = document.createElement('span'); l.className = 'mono lb'; l.style.left = `${o.x * 100}%`; l.style.top = `${o.y * 100}%`; l.textContent = o.priv ? `${o.t} · private` : `${o.t} ${pad(o.i + 1)}`; lbls.append(l);
  });
  const pub = pts.filter((o) => !o.priv);
  const ax = 0.37, ay = 0.5; let paths: SVGPathElement[] = [];
  const build = () => {
    const W = c.W(), H = c.H(); net.setAttribute('viewBox', `0 0 ${W} ${H}`); net.replaceChildren(); paths = [];
    pub.sort((a, b) => Math.hypot(a.x - ax, a.y - ay) - Math.hypot(b.x - ax, b.y - ay)).slice(0, 11).forEach((o) => {
      const x1 = ax * W, y1 = ay * H, x2 = o.x * W, y2 = o.y * H, mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + (y2 > y1 ? -1 : 1) * 34;
      paths.push(svg('path', { d: `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`, pathLength: 1, class: 'th' }, net) as SVGPathElement);
    });
  };
  build(); c.onSize(build);
  const dEls = [...dots.children] as HTMLElement[];
  c.onP((p) => {
    q.textContent = full.slice(0, Math.floor(sm(0.02, 0.2, p) * full.length)) + (p < 0.2 ? '' : '');
    dEls.forEach((d, i) => d.style.setProperty('--o', sm(0.2 + i * 0.012, 0.3 + i * 0.012, p).toFixed(2)));
    paths.forEach((t, i) => t.style.strokeDashoffset = String(1 - sm(0.5 + i * 0.03, 0.6 + i * 0.03, p)));
    c.st.classList.toggle('read', p > 0.86);
    out.textContent = `read ${Math.min(paths.length, Math.floor(sm(0.5, 0.9, p) * paths.length + 0.5))} · private, skipped ${pts.filter((o) => o.priv).length}`;
  });
}

/* ───────────── LOOM A — from a sentence to a manuscript ───────────── */
function l1(c: Ctx) {
  const st = c.st;
  c.onP((p) => {
    const z = (lo: number, hi: number, e: number) => Math.exp(lerp(Math.log(lo), Math.log(hi), e));
    st.style.setProperty('--a1', z(1, 0.07, sm(0, 0.44, p)).toFixed(4)); st.style.setProperty('--o1', (1 - sm(0.2, 0.42, p)).toFixed(3));
    st.style.setProperty('--a2', z(3.4, 0.9, sm(0.12, 0.64, p)).toFixed(4)); st.style.setProperty('--o2', (sm(0.12, 0.3, p) * (1 - sm(0.5, 0.7, p))).toFixed(3));
    st.style.setProperty('--a3', z(3.6, 1, sm(0.48, 0.96, p)).toFixed(4)); st.style.setProperty('--o3', sm(0.5, 0.68, p).toFixed(3));
    st.style.setProperty('--o4', sm(0.86, 0.98, p).toFixed(3));
  });
}

/* ───────────── LOOM B — the thread ───────────── */
function l2(c: Ctx) {
  const host = c.st.querySelector<HTMLElement>('.l2 .cards')!, net = c.st.querySelector<SVGSVGElement>('.l2 svg')!, N = 11, rnd = seeded(23);
  const words = [412, 880, 265, 1040, 530, 702, 318, 956, 441, 610, 290];
  const cards = Array.from({ length: N }, (_, i) => {
    const el = document.createElement('div'); el.className = 'cd';
    el.innerHTML = `<i class="pin"></i><b class="mono">Scene ${pad(i + 1)}</b><span class="ln"></span><span class="ln s"></span><span class="ln"></span><em class="mono">${words[i]} words</em>`; host.append(el);
    return { el, x0: 0.3 + rnd() * 0.4, y0: -0.4 - rnd() * 0.5, r0: (rnd() - 0.5) * 70, r1: (rnd() - 0.5) * 6 };
  });
  const thread = svg('path', { class: 'thread', pathLength: 1 }, net) as SVGPathElement, tail = svg('path', { class: 'tail' }, net) as SVGPathElement;
  const fin = (i: number) => ({ x: 0.075 + (i / (N - 1)) * 0.85, y: 0.6 - 0.2 * Math.sin((i / (N - 1)) * Math.PI) * (1 + 0.28 * Math.sin((i / (N - 1)) * 5)) });
  let pins: [number, number][] = [], tx = 0, ty = 0, near = -1, run = 0;
  const layout = () => {
    const W = c.W(), H = c.H(); net.setAttribute('viewBox', `0 0 ${W} ${H}`);
    pins = cards.map((_, i) => [fin(i).x * W, fin(i).y * H - H * 0.075] as [number, number]);
    thread.setAttribute('d', pins.map((q, i) => `${i ? 'L' : 'M'} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' ').replace(/L/g, 'L'));
    frame(c.p);
  };
  const frame = (p: number) => {
    const W = c.W(), H = c.H();
    cards.forEach((k, i) => {
      const e = sm(0.04 + i * 0.035, 0.2 + i * 0.035, p), f = fin(i);
      const x = lerp(k.x0, f.x, e) * W, y = lerp(k.y0, f.y, e) * H, up = i === near && e > 0.95;
      k.el.style.transform = `translate(${x.toFixed(1)}px,${(y - (up ? 18 : 0)).toFixed(1)}px) translate(-50%,-50%) rotate(${(up ? 0 : lerp(k.r0, k.r1, e)).toFixed(2)}deg)`;
      k.el.classList.toggle('up', up); k.el.style.setProperty('--e', e.toFixed(2));
    });
    thread.style.strokeDashoffset = String(1 - sm(0.56, 0.93, p));
  };
  c.onP(frame); c.onSize(layout);
  const loop = () => {
    run = 0; const last = pins[N - 1]; if (!last) return;
    const live = c.ptr.in && c.p > 0.93; const gx = live ? c.ptr.x : last[0], gy = live ? c.ptr.y : last[1] + 60;
    tx = lerp(tx, gx, 0.14); ty = lerp(ty, gy, 0.14);
    const sag = Math.min(90, Math.hypot(tx - last[0], ty - last[1]) * 0.25 + 18);
    tail.setAttribute('d', `M ${last[0]} ${last[1]} Q ${(last[0] + tx) / 2} ${(last[1] + ty) / 2 + sag} ${tx} ${ty}`);
    tail.style.opacity = c.p > 0.93 ? '1' : '0';
    if (Math.hypot(gx - tx, gy - ty) > 0.5) run = requestAnimationFrame(loop);
  };
  c.onPtr((q) => {
    let best = -1, bd = 1e9; cards.forEach((k, i) => { const b = k.el.getBoundingClientRect(), s = c.st.getBoundingClientRect(); const d = Math.hypot(q.x + s.left - (b.left + b.width / 2), q.y + s.top - (b.top + b.height / 2)); if (d < bd) { bd = d; best = i; } });
    near = q.in && bd < 130 ? best : -1; frame(c.p);
    if (!run) run = requestAnimationFrame(loop);
  });
  layout();
}

/* ───────────── LOOM C — the long page ───────────── */
function l3(c: Ctx) {
  const chap = Number(c.st.dataset.chap), per = 54;               // cqw per chapter
  const rd = c.st.querySelector('.l3 .rd')!, cur = c.st.querySelector('.l3 .cur')!, goal = c.st.querySelector('.l3 .gl b')!;
  const marks = [...c.st.querySelectorAll<HTMLElement>('.l3 .mk')];
  const at = (xpx: number, p: number) => { const W = c.W(), total = chap * per * W / 100, rib = total - W; return ((p * rib + xpx) / (per * W / 100)); };
  c.onP((p) => {
    const ch = clamp(Math.floor(at(c.W() * 0.34, p)), 0, chap - 1);
    rd.textContent = `Chapter ${pad(ch + 1)}`; goal.textContent = `${Math.round(p * 100)}`;
  });
  c.onPtr((q) => {
    cur.textContent = q.in ? `Ch. ${pad(clamp(Math.floor(at(q.x, c.p)), 0, chap - 1) + 1)}` : '';
    marks.forEach((m) => { const b = m.getBoundingClientRect(), s = c.st.getBoundingClientRect(); const d = Math.hypot(q.x + s.left - (b.left + b.width / 2), q.y + s.top - (b.top + b.height / 2)); m.style.setProperty('--near', q.in ? clamp(1 - d / 150).toFixed(2) : '0'); });
  });
}

/* ───────────── GLOW A — light across the skin ───────────── */
function w1(c: Ctx) {
  const img = c.st.querySelector<HTMLElement>('.w1 .fa img')!, frames = [...c.st.querySelectorAll<HTMLElement>('.w1 .fr')], fig = c.st.querySelector('.w1 .fig b')!;
  const k = [[1, 50, 50], [2.3, 32, 16], [2.7, 52, 52], [3.2, 92, 72]];
  c.onP((p) => {
    const t = clamp(p * 3 * 0.999), i = Math.floor(t), u = sm(0.15, 0.85, t - i), a = k[i], b = k[Math.min(3, i + 1)];
    img.style.setProperty('--s', lerp(a[0], b[0], u).toFixed(3)); img.style.setProperty('--ox', `${lerp(a[1], b[1], u).toFixed(1)}%`); img.style.setProperty('--oy', `${lerp(a[2], b[2], u).toFixed(1)}%`);
    fig.textContent = String(Math.min(4, Math.round(t) + 1));
    c.st.style.setProperty('--bx', `${(p * 150 - 25).toFixed(1)}%`); c.st.style.setProperty('--w', sm(0.5, 0.8, p).toFixed(3)); c.st.style.setProperty('--tt', p.toFixed(3));
  });
  c.onPtr((q) => { const s = c.st.getBoundingClientRect(); frames.forEach((f) => { const b = f.getBoundingClientRect(); f.style.setProperty('--sx', q.in ? `${q.x + s.left - b.left}px` : '-999px'); f.style.setProperty('--sy', q.in ? `${q.y + s.top - b.top}px` : '-999px'); }); });
}

/* ───────────── GLOW B — from the feed to the page ───────────── */
function w2(c: Ctx) {
  c.onP((p) => {
    c.st.style.setProperty('--e', sm(0.1, 0.56, p).toFixed(3)); c.st.style.setProperty('--f', sm(0.6, 0.78, p).toFixed(3));
    c.st.style.setProperty('--l', sm(0.72, 0.96, p).toFixed(3));
  });
}

/* ───────────── GLOW C — the slit ───────────── */
function w3(c: Ctx) {
  const items = [...c.st.querySelectorAll<HTMLElement>('.w3 .it')], plates = [...c.st.querySelectorAll<HTMLElement>('.w3 .pl')], big = c.st.querySelector('.w3 .bg')!, cap = c.st.querySelector('.w3 .cp')!;
  const names = items.map((i) => i.querySelector('.nm')!.textContent);
  c.onP((p) => {
    const p4 = p * 4;
    c.st.style.setProperty('--ty', `${(-p4).toFixed(4)}`);
    items.forEach((it, k) => it.style.setProperty('--d', Math.abs(p4 - (k + 0.5)).toFixed(3)));
    plates.forEach((pl, k) => pl.style.setProperty('--r', k === 0 ? '1' : sm(k - 0.62, k - 0.08, p4).toFixed(3)));
    const now = clamp(Math.floor(p4), 0, 3); big.textContent = pad(now + 1); cap.textContent = `Fig. ${pad(now + 1)} — ${names[now]}`;
  });
  c.onPtr((q) => { const pl = c.st.querySelector<HTMLElement>('.w3 .win')!.getBoundingClientRect(), s = c.st.getBoundingClientRect(); const inside = q.in && q.x + s.left > pl.left && q.x + s.left < pl.right && q.y + s.top > pl.top && q.y + s.top < pl.bottom; c.st.style.setProperty('--pin', inside ? '1' : '0'); });
}

const scenes: Record<string, (c: Ctx) => void> = { v1, v2, v3, g1, g2, g3, l1, l2, l3, w1, w2, w3 };

/* ───────────── engine ───────────── */
type Entry = { trk: HTMLElement; st: HTMLElement; ctx: Ctx; pl: ((p: number) => void)[]; last: number };
const entries: Entry[] = []; let bound = false, raf = 0;
function tick() {
  raf = 0;
  entries.forEach((e) => {
    if (!e.trk.isConnected) return;
    const r = e.trk.getBoundingClientRect(); if (r.bottom < -300 || r.top > innerHeight + 300) return;
    const range = Math.max(1, e.trk.offsetHeight - e.st.offsetHeight), top = parseFloat(getComputedStyle(e.st).top) || 0;
    const p = clamp((top - r.top) / range);
    if (Math.abs(p - e.last) > 1e-4) { e.last = p; e.ctx.p = p; e.st.style.setProperty('--p', p.toFixed(4)); e.pl.forEach((f) => f(p)); }
  });
}
const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

export function initScenes() {
  document.querySelectorAll<HTMLElement>('.trk[data-scene]').forEach((trk) => {
    if (trk.dataset.ready) return; trk.dataset.ready = '1';
    const st = trk.querySelector<HTMLElement>('.st')!;
    const pl: ((p: number) => void)[] = [], ql: ((q: Ptr) => void)[] = [], sl: (() => void)[] = [];
    const ctx: Ctx = { st, p: 0, ptr: { x: 0, y: 0, nx: 0, ny: 0, in: false }, W: () => st.clientWidth, H: () => st.clientHeight, onP: (f) => pl.push(f), onPtr: (f) => ql.push(f), onSize: (f) => sl.push(f) };
    scenes[trk.dataset.scene!]?.(ctx);
    const setPtr = (inn: boolean, e?: PointerEvent) => {
      const r = st.getBoundingClientRect();
      if (e) { ctx.ptr.x = e.clientX - r.left; ctx.ptr.y = e.clientY - r.top; ctx.ptr.nx = ctx.ptr.x / r.width - 0.5; ctx.ptr.ny = ctx.ptr.y / r.height - 0.5; }
      ctx.ptr.in = inn;
      st.style.setProperty('--mx', `${ctx.ptr.x.toFixed(0)}px`); st.style.setProperty('--my', `${ctx.ptr.y.toFixed(0)}px`);
      st.style.setProperty('--nx', ctx.ptr.nx.toFixed(3)); st.style.setProperty('--ny', ctx.ptr.ny.toFixed(3)); st.style.setProperty('--in', inn ? '1' : '0');
      ql.forEach((f) => f(ctx.ptr));
    };
    st.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; setPtr(true, e); });
    st.addEventListener('pointerleave', () => setPtr(false));
    st.style.setProperty('--mx', '-999px'); st.style.setProperty('--my', '-999px'); st.style.setProperty('--nx', '0'); st.style.setProperty('--ny', '0'); st.style.setProperty('--in', '0');
    const entry: Entry = { trk, st, ctx, pl, last: -1 }; entries.push(entry);
    new ResizeObserver(() => { sl.forEach((f) => f()); entry.last = -1; kick(); }).observe(st);
    sl.forEach((f) => f());
  });
  if (!bound) { bound = true; addEventListener('scroll', kick, { passive: true }); addEventListener('resize', () => { entries.forEach((e) => (e.last = -1)); kick(); }); }
  kick();
}

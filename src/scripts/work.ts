/* Section 03 — Selected work. Four scroll-driven compositions, one per project:
   glow   → from the feed to the page (nine posts close into one plate, a line runs to the booking button)
   vault  → the running balance (a ledger writes itself, the outlined figure fills like a tide)
   garden → ask the Garden (a question types itself, threads reach only the notes it may read)
   loom   → the desk (scene cards lie untidy; scrolling sets them in order, in a grid, pinned row by row)
   Engine: every .trk[data-scene] is a tall track holding a sticky stage (.st). While the track scrolls past, the stage gets
   --p (0 → 1). The pointer adds --mx/--my (px), --nx/--ny (−.5….5) and --in (0/1). Touch only scrolls; nothing here is draggable.
   Every figure, tag and label in the artworks is a demo value. */
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seeded = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const NS = 'http://www.w3.org/2000/svg';
const svg = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}, parent?: Element) => {
  const e = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, String(v))); parent?.append(e); return e;
};
const pad = (n: number) => String(n).padStart(2, '0');
/** money as [integer part, decimals]; Italian groups with dots, English with commas */
const money = (n: number, it: boolean): [string, string] => { const [a, b] = n.toFixed(2).split('.'); return [a.replace(/\B(?=(\d{3})+(?!\d))/g, it ? '.' : ','), b]; };

type Ptr = { x: number; y: number; nx: number; ny: number; in: boolean };
type Ctx = {
  st: HTMLElement; p: number; ptr: Ptr; W: () => number; H: () => number;
  onP: (f: (p: number) => void) => void; onPtr: (f: (q: Ptr) => void) => void; onSize: (f: () => void) => void;
};

/* ───────────── VAULT — the running balance ───────────── */
function vault(c: Ctx) {
  const it = c.st.dataset.lang === 'it', sep = it ? ',' : '.';
  const rows = [...c.st.querySelectorAll<HTMLElement>('.vl-led li')];
  const amt = rows.map((r) => Number(r.dataset.a));
  const cum = [0]; amt.forEach((a) => cum.push(cum[cum.length - 1] + a));
  const top = Math.max(...cum), N = rows.length;
  const iEl = c.st.querySelector('.vl-int')!, dEl = c.st.querySelector('.vl-dec')!, nEl = c.st.querySelector('.vl-cnt')!;
  rows.forEach((r, i) => { const t = r.querySelector('.vl-rt'); if (t) { const [a, b] = money(cum[i + 1], it); t.textContent = a + sep + b; } });
  c.onP((p) => {
    const f = clamp((p - 0.04) / 0.88) * N, k = Math.min(N - 1, Math.floor(f)), u = f >= N ? 1 : f - k;
    const v = lerp(cum[k], cum[k + 1], sm(0, 1, u));
    const [a, b] = money(v, it);
    iEl.textContent = a; dEl.textContent = sep + b;
    nEl.textContent = `${Math.min(N, Math.floor(f + 0.15))} / ${N}`;
    c.st.style.setProperty('--lv', `${(clamp(v / top) * 100).toFixed(1)}%`);
    rows.forEach((r, i) => r.classList.toggle('on', f > i + 0.1));
  });
  c.onPtr((q) => {
    const s = c.st.getBoundingClientRect(); let hit = -1;
    rows.forEach((r, i) => { const b = r.getBoundingClientRect(), y = q.y + s.top; if (q.in && y >= b.top && y <= b.bottom && r.classList.contains('on')) hit = i; });
    rows.forEach((r, i) => r.classList.toggle('hot', i === hit));
  });
}

/* ───────────── GARDEN — ask the Garden (night) ───────────── */
function garden(c: Ctx) {
  const q = c.st.querySelector('.gd-q')!, dots = c.st.querySelector<HTMLElement>('.gd-dots')!, lbls = c.st.querySelector<HTMLElement>('.gd-lbls')!;
  const net = c.st.querySelector<SVGSVGElement>('.gd-net')!, out = c.st.querySelector('.gd-out')!;
  const full = c.st.dataset.q ?? '', types = (c.st.dataset.types ?? '').split('|'), privW = c.st.dataset.priv ?? 'private', tpl = c.st.dataset.out ?? '{r} / {s}';
  const rnd = seeded(5), lo = c.W() / Math.max(1, c.H()) < 1.5 ? 0.58 : 0.43;   // on a portrait stage the notes sit right of the question
  const pts = Array.from({ length: 26 }, (_, i) => ({ x: lo + rnd() * (0.96 - lo), y: 0.08 + rnd() * 0.84, priv: rnd() < 0.36, t: types[Math.floor(rnd() * types.length)] ?? '', i }));
  pts.forEach((o) => {
    const d = document.createElement('i'); d.className = 'gd-dot' + (o.priv ? ' priv' : ''); d.style.left = `${o.x * 100}%`; d.style.top = `${o.y * 100}%`; dots.append(d);
    const l = document.createElement('span'); l.className = 'mono gd-lb'; l.style.left = `${o.x * 100}%`; l.style.top = `${o.y * 100}%`; l.textContent = o.priv ? `${o.t} · ${privW}` : `${o.t} ${pad(o.i + 1)}`; lbls.append(l);
  });
  const pub = pts.filter((o) => !o.priv), skipped = pts.length - pub.length;
  let paths: SVGPathElement[] = [];
  const build = () => {
    const W = c.W(), H = c.H();
    const qr = q.getBoundingClientRect(), sr = c.st.getBoundingClientRect();   // the threads leave from the end of the question itself
    const ax = (qr.right - sr.left) / W + 0.012, ay = (qr.top + qr.height / 2 - sr.top) / H; net.setAttribute('viewBox', `0 0 ${W} ${H}`); net.replaceChildren(); paths = [];
    [...pub].sort((a, b) => Math.hypot(a.x - ax, a.y - ay) - Math.hypot(b.x - ax, b.y - ay)).slice(0, 11).forEach((o) => {
      const x1 = ax * W, y1 = ay * H, x2 = o.x * W, y2 = o.y * H, mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + (y2 > y1 ? -1 : 1) * 34;
      paths.push(svg('path', { d: `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`, pathLength: 1, class: 'gd-th' }, net) as SVGPathElement);
    });
    paint(c.p);
  };
  const dEls = [...dots.children] as HTMLElement[];
  const paint = (p: number) => {
    q.textContent = full.slice(0, Math.floor(sm(0.02, 0.2, p) * full.length));
    dEls.forEach((d, i) => d.style.setProperty('--o', sm(0.2 + i * 0.012, 0.3 + i * 0.012, p).toFixed(2)));
    paths.forEach((t, i) => { t.style.strokeDashoffset = String(1 - sm(0.5 + i * 0.03, 0.6 + i * 0.03, p)); });
    c.st.classList.toggle('read', p > 0.86);
    out.textContent = tpl.replace('{r}', String(Math.min(paths.length, Math.floor(sm(0.5, 0.9, p) * paths.length + 0.5)))).replace('{s}', String(skipped));
  };
  c.onP(paint); c.onSize(build); build();
}

/* ───────────── LOOM — the thread ───────────── */
function loom(c: Ctx) {
  const host = c.st.querySelector<HTMLElement>('.lm-cards')!, net = c.st.querySelector<SVGSVGElement>('.lm-net')!, N = 11, rnd = seeded(23);
  const sc = c.st.dataset.sl ?? 'Scene', wd = c.st.dataset.wl ?? 'words';
  const words = [412, 880, 265, 1040, 530, 702, 318, 956, 441, 610, 290];
  /* The desk: cards lie where they fell, out of order and at angles. Scene numbers are shuffled across them; scrolling carries each to its own place along the story curve. */
  const perm = Array.from({ length: N }, (_, i) => i);
  for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  const cards = perm.map((s, j) => {
    const el = document.createElement('div'); el.className = 'lm-cd'; el.style.zIndex = String(1 + Math.floor(rnd() * 8));
    el.innerHTML = `<i class="lm-pin"></i><b class="mono">${sc} ${pad(s + 1)}</b><span class="lm-ln"></span><span class="lm-ln s"></span><span class="lm-ln"></span><em class="mono">${words[s]} ${wd}</em>`; host.append(el);
    return { el, s, x0: 0.1 + rnd() * 0.8, y0: 0.14 + rnd() * 0.72, r0: (rnd() - 0.5) * 62, r1: (rnd() - 0.5) * 6, d: rnd() * 6.28 };
  });
  const thread = svg('path', { class: 'lm-thread', pathLength: 1 }, net) as SVGPathElement;
  const COLS = 4, fin = (i: number) => ({ x: 0.17 + (i % COLS) * 0.22, y: 0.31 + Math.floor(i / COLS) * 0.24 });   // reading order: left to right, then down
  let pins: [number, number][] = [], near = -1;
  const layout = () => {
    const W = c.W(), H = c.H(); net.setAttribute('viewBox', `0 0 ${W} ${H}`);
    pins = Array.from({ length: N }, (_, i) => [fin(i).x * W, fin(i).y * H - H * 0.075] as [number, number]);
    thread.setAttribute('d', pins.map((q, i) => `${i % COLS ? 'L' : 'M'} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' '));   // one string per row
    frame(c.p);
  };
  const frame = (p: number) => {
    const W = c.W(), H = c.H();
    cards.forEach((k, i) => {
      const e = sm(0.08 + k.s * 0.03, 0.3 + k.s * 0.03, p), f = fin(k.s), settled = e > 0.95, up = i === near;
      const wob = (1 - e) * Math.sin(p * 9 + k.d) * 0.012;          // loose cards shift a little as the desk is disturbed
      const x = (lerp(k.x0, f.x, e) + wob) * W, y = (lerp(k.y0, f.y, e) + wob) * H;
      k.el.style.transform = `translate(${x.toFixed(1)}px,${(y - (up ? 18 : 0)).toFixed(1)}px) translate(-50%,-50%) rotate(${(up && settled ? 0 : lerp(k.r0, k.r1, e)).toFixed(2)}deg)`;
      k.el.classList.toggle('up', up); k.el.style.setProperty('--e', e.toFixed(2));
    });
    thread.style.strokeDashoffset = String(1 - sm(0.6, 0.93, p));
  };
  c.onP(frame); c.onSize(layout);
  c.onPtr((q) => {
    const s = c.st.getBoundingClientRect(); let best = -1, bd = 1e9;
    cards.forEach((k, i) => { const b = k.el.getBoundingClientRect(); const d = Math.hypot(q.x + s.left - (b.left + b.width / 2), q.y + s.top - (b.top + b.height / 2)); if (d < bd) { bd = d; best = i; } });
    near = q.in && bd < 130 ? best : -1; frame(c.p);
  });
  layout();
}

/* ───────────── GLOW — from the feed to the page ───────────── */
function glow(c: Ctx) {
  c.onP((p) => {
    c.st.style.setProperty('--e', sm(0.1, 0.56, p).toFixed(3)); c.st.style.setProperty('--f', sm(0.6, 0.78, p).toFixed(3));
    c.st.style.setProperty('--l', sm(0.72, 0.96, p).toFixed(3));
  });
}

const scenes: Record<string, (c: Ctx) => void> = { vault, garden, loom, glow };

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

export function initWork(root: HTMLElement) {
  if (root.dataset.ready) return;
  root.dataset.ready = '1';
  const projs = [...root.querySelectorAll<HTMLElement>('[data-proj]')];
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.2 });
  projs.forEach((p) => io.observe(p));

  root.querySelectorAll<HTMLElement>('.trk[data-scene]').forEach((trk) => {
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

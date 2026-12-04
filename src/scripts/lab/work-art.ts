/* Lab — twelve artwork alternatives for the four projects. Each toy is self-contained and keyed by data-toy. */
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const NS = 'http://www.w3.org/2000/svg';
const svgEl = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}, parent?: Element) => {
  const e = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, String(v))); parent?.append(e); return e;
};
const seeded = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
function svgPoint(svg: SVGSVGElement, e: PointerEvent) { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM()!.inverse()); }

/* ───── GLOW A: the beauty editorial ───── */
function glowEditorial(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>('.ga')!;
  const frames = [...stage.querySelectorAll<HTMLElement>('.fr')].map((el) => ({ el, crops: JSON.parse(el.dataset.crops!) as [number, number, number][], i: 0, cap: el.querySelector('b')! }));
  const depth: [HTMLElement, number][] = [[stage.querySelector('.fA')!, 10], [stage.querySelector('.fB')!, -7], [stage.querySelector('.fC')!, 14], [stage.querySelector('.ttl')!, -4]];
  const crop = (f: (typeof frames)[number], next: number) => { f.i = next % f.crops.length; const [s, x, y] = f.crops[f.i]; f.el.style.setProperty('--s', String(s)); f.el.style.setProperty('--ox', `${x}%`); f.el.style.setProperty('--oy', `${y}%`); f.cap.textContent = String(f.i + 1); };
  frames.forEach((f, k) => { crop(f, 0); f.el.addEventListener('click', () => crop(f, f.i + 1)); f.el.setAttribute('role', 'button'); f.el.tabIndex = 0; f.el.setAttribute('aria-label', `Change crop, figure ${k + 1}`); f.el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); crop(f, f.i + 1); } }); });
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let hover = false;
  if (!still) frames.forEach((f, k) => setInterval(() => { if (!hover && stage.isConnected) crop(f, f.i + 1); }, 6500 + k * 2400));
  stage.addEventListener('pointermove', (e) => {
    hover = true; const r = stage.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
    depth.forEach(([el, d]) => { el.style.setProperty('--pxx', (nx * d).toFixed(1)); el.style.setProperty('--pxy', (ny * d).toFixed(1)); });
    frames.forEach((f) => { const b = f.el.getBoundingClientRect(); f.el.style.setProperty('--sx', `${e.clientX - b.left}px`); f.el.style.setProperty('--sy', `${e.clientY - b.top}px`); });
    const c = stage.querySelector<HTMLElement>('.fC')!; const b = c.getBoundingClientRect(); c.style.setProperty('--lx', `${clamp((e.clientX - b.left) / b.width) * 100}%`); c.style.setProperty('--ly', `${clamp((e.clientY - b.top) / b.height) * 100}%`);
  });
  stage.addEventListener('pointerleave', () => { hover = false; frames.forEach((f) => { f.el.style.setProperty('--sx', '-999px'); f.el.style.setProperty('--sy', '-999px'); }); depth.forEach(([el]) => { el.style.setProperty('--pxx', '0'); el.style.setProperty('--pxy', '0'); }); });
}

/* ───── GLOW B: the transformation ───── */
function glowTransform(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>('.gb')!, layer = stage.querySelector<HTMLElement>('.tiles')!, fm = stage.querySelector<HTMLElement>('.fm')!;
  const svg = stage.querySelector<SVGSVGElement>('.pth')!, path = svg.querySelector('path')!, pill = stage.querySelector<HTMLElement>('.pill')!;
  const steps = [...stage.querySelectorAll<HTMLElement>('.steps li')], l1 = stage.querySelector<HTMLElement>('.l1')!, l2 = stage.querySelector<HTMLElement>('.l2')!, hint = stage.querySelector<HTMLElement>('.hint')!, dot = stage.querySelector<HTMLElement>('.rail i')!;
  const COLS = 9, ROWS = 10, R = seeded(31), IMG = '/lab/glow/glass.png', AR = 594 / 665;
  const tiles = Array.from({ length: COLS * ROWS }, (_, k) => { const el = document.createElement('div'); el.className = 'tile'; layer.append(el); return { el, c: k % COLS, r: Math.floor(k / COLS), sx: R(), sy: R(), sr: (R() - 0.5) * 80, ss: 0.55 + R() * 0.7, d: R() * 0.5, hx: 0, hy: 0 }; });
  let W = 0, H = 0, fx = 0, fy = 0, fw = 0, fh = 0, tw = 0, th = 0, t = 0, touched = false, raf = 0;
  const sm = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const layout = () => {
    const r = stage.getBoundingClientRect(); W = r.width; H = r.height; fh = H * 0.8; fw = fh * AR; if (fw > W * 0.5) { fw = W * 0.5; fh = fw / AR; } fx = W * 0.07; fy = (H - fh) / 2 - 4; tw = fw / COLS; th = fh / ROWS;
    tiles.forEach((p) => { p.hx = fx + p.c * tw; p.hy = fy + p.r * th; const s = p.el.style; s.width = `${tw + 0.8}px`; s.height = `${th + 0.8}px`; s.backgroundImage = `url(${IMG})`; s.backgroundSize = `${fw}px ${fh}px`; s.backgroundPosition = `${-p.c * tw}px ${-p.r * th}px`; });
    Object.assign(fm.style, { left: `${fx - 6}px`, top: `${fy - 6}px`, width: `${fw + 12}px`, height: `${fh + 12}px` });
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const y = fy + fh / 2, x0 = fx + fw + 18, x1 = W - W * 0.2; path.setAttribute('d', `M ${x0} ${y} L ${x1} ${y}`); (path as SVGPathElement).style.strokeDasharray = String(x1 - x0);
    pill.style.left = `${x1 + (W - x1) * 0.2}px`; pill.style.top = `${y}px`;
    steps.forEach((li, i) => { li.style.left = `${x0 + ((i + 1) / 4) * (x1 - x0)}px`; li.style.top = `${y}px`; });
    paint();
  };
  function paint() {
    tiles.forEach((p) => { const k = sm((t - p.d) / 0.5); const x = (p.sx * (W - tw) - p.hx) * (1 - k) + p.hx, y = (p.sy * (H - th) - p.hy) * (1 - k) + p.hy; p.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${(p.sr * (1 - k)).toFixed(1)}deg) scale(${(p.ss + (1 - p.ss) * k).toFixed(3)})`; p.el.style.opacity = String(0.5 + 0.5 * k); });
    const y = fy + fh / 2, x0 = fx + fw + 18, x1 = W - W * 0.2, len = x1 - x0; (path as SVGPathElement).style.strokeDashoffset = String(len * (1 - sm((t - 0.55) / 0.4)));
    steps.forEach((li, i) => (li.style.opacity = String(sm((t - (0.62 + i * 0.1)) / 0.1)))); void y;
    pill.style.opacity = String(sm((t - 0.86) / 0.12)); l1.style.opacity = String(clamp(1 - t * 1.8)); l2.style.opacity = String(sm((t - 0.7) / 0.25));
    hint.style.opacity = touched ? '0' : '1'; stage.classList.toggle('whole', t > 0.98); stage.setAttribute('aria-valuenow', String(Math.round(t * 100)));
    dot.style.left = `${t * 100}%`; dot.style.transform = `translateX(${-t * 7}px)`;
  }
  const to = (target: number) => { cancelAnimationFrame(raf); const go = () => { t += (target - t) * 0.12; if (Math.abs(target - t) < 0.002) t = target; paint(); if (t !== target) raf = requestAnimationFrame(go); }; go(); };
  let down = false, lx = 0;
  stage.addEventListener('pointerdown', (e) => { down = true; touched = true; lx = e.clientX; cancelAnimationFrame(raf); stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', (e) => { if (!down) return; t = clamp(t + (e.clientX - lx) / (W * 0.55)); lx = e.clientX; paint(); });
  const up = () => { if (!down) return; down = false; if (t > 0.88) to(1); else if (t < 0.06) to(0); };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  stage.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); touched = true; to(clamp(t + (e.key === 'ArrowRight' ? 0.12 : -0.12))); } });
  new ResizeObserver(layout).observe(stage); layout();
}

/* ───── GLOW C: the service catalogue ───── */
function glowCatalogue(root: HTMLElement) {
  const rows = [...root.querySelectorAll<HTMLButtonElement>('.row')], plates = [...root.querySelectorAll<HTMLElement>('.plate')];
  const big = root.querySelector<HTMLElement>('.big')!, cap = root.querySelector<HTMLElement>('.cap')!, host = root.querySelector<HTMLElement>('.plates')!, stage = root.querySelector<HTMLElement>('.stage')!;
  let z = 1, cur = 0;
  const pick = (i: number, first = false) => {
    if (i === cur && !first) return; cur = i;
    rows.forEach((r, k) => r.setAttribute('aria-pressed', String(k === i)));
    const p = plates[i]; p.style.transition = 'none'; p.style.zIndex = String(++z); p.style.clipPath = first ? 'inset(0)' : 'inset(100% 0 0 0)'; void p.offsetHeight;
    p.style.transition = 'clip-path .9s cubic-bezier(.65,0,.15,1)'; p.style.clipPath = 'inset(0)';
    big.classList.add('swap'); setTimeout(() => { big.textContent = String(i + 1).padStart(2, '0'); big.classList.remove('swap'); }, 220);
    cap.textContent = `Fig. ${String(i + 1).padStart(2, '0')} — ${rows[i].querySelector('.nm')!.textContent}`;
  };
  rows.forEach((r, i) => {
    r.addEventListener('click', () => pick(i)); r.addEventListener('focus', () => pick(i));
    r.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pick(i); });
    r.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); rows[(i + (e.key === 'ArrowDown' ? 1 : rows.length - 1)) % rows.length].focus(); } });
  });
  stage.addEventListener('pointermove', (e) => { const b = stage.getBoundingClientRect(); host.style.setProperty('--rx', String((((e.clientX - b.left) / b.width) * 2 - 1) * 5)); host.style.setProperty('--ry', String((-(((e.clientY - b.top) / b.height) * 2 - 1)) * 4)); });
  stage.addEventListener('pointerleave', () => { host.style.setProperty('--rx', '0'); host.style.setProperty('--ry', '0'); });
  plates.forEach((p, i) => { p.style.zIndex = i === 0 ? '1' : '0'; if (i) p.style.clipPath = 'inset(100% 0 0 0)'; });
  pick(0, true);
}

/* ───── VAULT A: the number ───── */
function vaultNumber(root: HTMLElement) {
  const big = root.querySelector('[data-big]')!, i = big.querySelector('.i')!, d = big.querySelector('.d')!;
  const bar = root.querySelector<HTMLElement>('[data-bar]')!, chip = root.querySelector('[data-chip]')!;
  let v = 0, shown = 0, kept = 0, spends = [5.9, 12.5, 40, 8.2], n = 0, inc = 0, out = 0;
  const fmt = (x: number) => x.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const paint = () => { const [a, b] = fmt(shown).split(','); i.textContent = a; d.textContent = ',' + b; };
  const tick = () => { shown += (v - shown) * 0.14; if (Math.abs(v - shown) < 0.005) shown = v; paint(); if (shown !== v) requestAnimationFrame(tick); };
  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-act]'); if (!b) return;
    if (b.dataset.act === 'in') { v += 100; inc += 100; } else { const s = spends[n++ % spends.length]; v -= s; out += s; }
    kept = inc - out; bar.style.width = `${clamp(v / 500) * 100}%`;
    chip.textContent = `${kept >= 0 ? '+' : '−'}€${fmt(Math.abs(kept))} kept`; requestAnimationFrame(tick);
  });
  paint();
}

/* ───── VAULT B: the budget ring ───── */
function vaultRing(root: HTMLElement) {
  const svg = root.querySelector('svg')!, arc = svg.querySelector<SVGCircleElement>('.arc')!, knob = svg.querySelector<SVGCircleElement>('.knob')!, warn = svg.querySelector<SVGLineElement>('.warn')!;
  const c1 = svg.querySelector('.c1')!, st = root.querySelector('[data-st]')!;
  const C = 2 * Math.PI * 88, cx = 120, cy = 120, r = 88;
  const at = (f: number, rad = r) => { const a = -Math.PI / 2 + f * 2 * Math.PI; return [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad] as const; };
  const [w1x, w1y] = at(0.8, r - 17), [w2x, w2y] = at(0.8, r + 17); warn.setAttribute('x1', String(w1x)); warn.setAttribute('y1', String(w1y)); warn.setAttribute('x2', String(w2x)); warn.setAttribute('y2', String(w2y));
  let f = 0.35, down = false;
  const paint = () => {
    arc.style.strokeDasharray = `${f * C} ${C}`; const [x, y] = at(f); knob.setAttribute('cx', String(x)); knob.setAttribute('cy', String(y));
    c1.textContent = `${Math.round((1 - f) * 100)}%`; const hot = f >= 0.8;
    st.textContent = f >= 0.995 ? 'limit reached' : hot ? 'warning · past 80%' : 'on track'; st.classList.toggle('hot', hot); arc.style.stroke = f >= 0.995 ? 'var(--black)' : 'var(--blue)';
  };
  const set = (e: PointerEvent) => { const p = svgPoint(svg, e); let a = Math.atan2(p.y - cy, p.x - cx) + Math.PI / 2; if (a < 0) a += 2 * Math.PI; const nf = a / (2 * Math.PI); if (Math.abs(nf - f) < 0.5) f = clamp(nf); paint(); };
  svg.addEventListener('pointerdown', (e) => { down = true; svg.setPointerCapture(e.pointerId); set(e); });
  svg.addEventListener('pointermove', (e) => down && set(e)); svg.addEventListener('pointerup', () => (down = false)); svg.addEventListener('pointercancel', () => (down = false));
  paint();
}

/* ───── VAULT C: expected → recorded ───── */
function vaultCal(root: HTMLElement) {
  const grid = root.querySelector('.grid')!, foot = root.querySelector('[data-foot]')!;
  const cells: HTMLButtonElement[] = [];
  const mk = (txt: string, other: boolean) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'c' + (other ? ' o' : ''); b.textContent = txt; b.dataset.s = '0'; if (other) b.disabled = true; grid.append(b); cells.push(b); return b; };
  for (let k = 26; k <= 31; k++) mk(String(k), true);       // November 2026 starts on a Sunday (Mon-first grid)
  for (let k = 1; k <= 30; k++) { const b = mk(String(k), false); b.setAttribute('aria-label', `November ${k}`); if (k === 5) b.dataset.s = '1'; }
  for (let k = 1; k <= 6; k++) mk(String(k), true);
  const count = () => { const e = cells.filter((c) => c.dataset.s === '1').length, r = cells.filter((c) => c.dataset.s === '2').length; foot.textContent = `expected ${e} · recorded ${r} — balances change only when you record`; };
  grid.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.c:not(.o)'); if (!b) return; b.dataset.s = String((+b.dataset.s! + 1) % 3); count(); });
  count();
}

/* ───── GARDEN A: concepts as blobs ───── */
function gardenBlobs(root: HTMLElement) {
  const svg = root.querySelector('svg')!; const R = seeded(11);
  const data = [['Philosophy', 7, 110, 100], ['Writing', 6, 300, 90], ['Potential', 6, 120, 235], ['Reflection', 10, 305, 230]] as const;
  const bl = data.map(([name, n, x, y], k) => {
    const g = svgEl('g', { class: 'b' }, svg); const path = svgEl('path', {}, g); const num = svgEl('text', { x, y: y + 6, 'font-size': 22 }, g); const nm = svgEl('text', { x, y: y + 66, class: 'nm' }, g); nm.textContent = name;
    const segs = [0, 1, 2, 3].map((s) => svgEl('rect', { y: y + 76, height: 5, rx: 2.5, fill: ['#123bff', '#0b0b0e', '#9aa6ff', '#cfd4ff'][s] }, g));
    return { g, path, num, x, y, n, ph: Array.from({ length: 10 }, () => R() * 6.28), w: [0.4, 0.25, 0.2, 0.15], k, segs, near: 0 };
  });
  svg.addEventListener('pointermove', (e) => { const p = svgPoint(svg, e); bl.forEach((b) => (b.near = clamp(1 - Math.hypot(p.x - b.x, p.y - b.y) / 110))); });
  svg.addEventListener('pointerleave', () => bl.forEach((b) => (b.near = 0)));
  bl.forEach((b) => b.g.addEventListener('click', () => { b.n++; const s = Math.floor(R() * 4); b.w[s] += 0.15; const t = b.w.reduce((a, c) => a + c, 0); b.w = b.w.map((c) => c / t); }));
  const draw = (t: number) => {
    bl.forEach((b) => {
      const pts = b.ph.map((p, i) => { const a = (i / 10) * 6.283; const rr = (44 + b.n * 1.3) * (1 + (0.11 + 0.1 * b.near) * Math.sin(t * 0.0012 + p)) * (1 - b.near * 0.05); return [b.x + Math.cos(a) * rr * 1.18, b.y + Math.sin(a) * rr * 0.9] as const; });
      let d = ''; const n = pts.length;
      for (let i = 0; i < n; i++) { const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n]; if (i === 0) d += `M ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`; d += ` C ${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)}, ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`; }
      b.path.setAttribute('d', d + ' Z'); b.num.textContent = String(b.n);
      let x0 = b.x - 52; b.segs.forEach((s, i) => { const w = b.w[i] * 104; s.setAttribute('x', x0.toFixed(1)); s.setAttribute('width', Math.max(0, w - 2).toFixed(1)); x0 += w; });
    });
    if (root.isConnected) requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

/* ───── GARDEN B: capture + the Archivist ───── */
function gardenCapture(root: HTMLElement) {
  const svg = root.querySelector('svg')!; const R = seeded(23);
  const tagDef = [['philosophy', 80, 54], ['writing', 210, 38], ['psychology', 340, 60], ['fashion', 70, 200], ['potential', 210, 230], ['personal-growth', 345, 195]] as const;
  const links = svgEl('g', {}, svg), nodes = svgEl('g', {}, svg);
  const tags = tagDef.map(([name, x, y]) => { const g = svgEl('g', { class: 'tag' }, svg); const w = name.length * 6 + 26; const rect = svgEl('rect', { x: x - w / 2, y: y - 11, width: w, height: 22, rx: 11 }, g); const t = svgEl('text', { x, y: y + 4 }, g); return { name, x, y, g, t, n: 0, rect }; });
  const hint = svgEl('text', { class: 'hint', x: 210, y: 148, 'text-anchor': 'middle' }, svg); hint.textContent = 'Capture a note →';
  type L = { a: [number, number]; ti: number; ok: boolean; line: SVGLineElement; yes: SVGTextElement; no: SVGTextElement };
  const paintTags = () => tags.forEach((t) => { t.t.textContent = `#${t.name}${t.n ? ' · ' + t.n : ''}`; t.g.classList.toggle('on', t.n > 0); });
  const all: { dot: SVGCircleElement; ls: L[] }[] = [];
  const kill = (L: L) => { L.line.remove(); L.yes.remove(); L.no.remove(); };
  root.querySelector('[data-capture]')!.addEventListener('click', () => {
    hint.textContent = ''; if (all.length >= 5) { const o = all.shift()!; o.dot.remove(); o.ls.forEach((l) => { if (l.ok) tags[l.ti].n--; kill(l); }); paintTags(); }
    const a: [number, number] = [150 + R() * 120, 105 + R() * 90]; const dot = svgEl('circle', { class: 'nd', cx: a[0], cy: a[1], r: 5 }, nodes);
    const pick = [...Array(tags.length).keys()].sort(() => R() - 0.5).slice(0, 3); const ls: L[] = [];
    pick.forEach((ti) => {
      const t = tags[ti]; const line = svgEl('line', { class: 'lk p', x1: a[0], y1: a[1], x2: t.x, y2: t.y }, links) as SVGLineElement;
      const mx = (a[0] + t.x) / 2, my = (a[1] + t.y) / 2; const yes = svgEl('text', { class: 'ok', x: mx - 9, y: my + 4 }, nodes) as SVGTextElement; yes.textContent = '✓'; const no = svgEl('text', { class: 'no', x: mx + 9, y: my + 4 }, nodes) as SVGTextElement; no.textContent = '✕';
      const L: L = { a, ti, ok: false, line, yes, no }; ls.push(L);
      yes.addEventListener('click', () => { L.ok = true; line.setAttribute('class', 'lk'); yes.remove(); no.remove(); t.n++; paintTags(); });
      no.addEventListener('click', () => { kill(L); ls.splice(ls.indexOf(L), 1); });
    });
    all.push({ dot, ls });
  });
  paintTags();
}

/* ───── GARDEN C: ask the garden ───── */
function gardenAsk(root: HTMLElement) {
  const svg = root.querySelector('svg')!, st = root.querySelector('[data-st]')!; const R = seeded(5);
  const priv = new Set([2, 6, 10]);
  const pts = Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * 6.283 + R() * 0.4, r = 55 + R() * 40 + (i % 2) * 22; return [210 + Math.cos(a) * r * 1.9, 105 + Math.sin(a) * r * 0.95] as const; });
  const lines = svgEl('g', {}, svg);
  const dots = pts.map(([x, y], i) => svgEl('circle', { class: `dot${priv.has(i) ? ' priv' : ''}`, cx: x, cy: y, r: 8 }, svg));
  const sets: { lit: number[]; pairs: [number, number][] }[] = [
    { lit: [0, 1, 3, 5, 7, 9, 11], pairs: [] },
    { lit: [1, 4, 8, 12], pairs: [[1, 8], [4, 12]] },
    { lit: [0, 3, 4, 7, 9], pairs: [[0, 3], [3, 7], [7, 9], [9, 4]] },
  ];
  const qs = [...root.querySelectorAll<HTMLButtonElement>('[data-q]')];
  qs.forEach((b) => b.addEventListener('click', () => {
    qs.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); const s = sets[+b.dataset.q!];
    dots.forEach((d, i) => d.classList.toggle('lit', s.lit.includes(i))); lines.innerHTML = '';
    s.pairs.forEach(([a, c]) => svgEl('line', { class: 'ln', x1: pts[a][0], y1: pts[a][1], x2: pts[c][0], y2: pts[c][1] }, lines));
    st.textContent = `read ${s.lit.length} of 13 · ${priv.size} private, never read`;
  }));
}

/* ───── LOOM A: the corkboard ───── */
function loomCork(root: HTMLElement) {
  const board = root.querySelector<HTMLElement>('[data-board]')!, words = root.querySelector('[data-words]')!, cbar = root.querySelector<HTMLElement>('[data-cbar]')!;
  const defs: [string, number, number, number][] = [['Chapter 1', 125, 8, 14], ['Chapter 2', 126, 150, 30], ['Chapter 3', 0, 290, 12], ['Part two', 0, 80, 150]];
  const cards = defs.map(([title, w, x, y], i) => {
    const el = document.createElement('div'); el.className = 'card'; el.style.left = `${x}px`; el.style.top = `${y}px`; el.style.transform = `rotate(${(i % 2 ? 1 : -1) * 1.2}deg)`;
    el.innerHTML = `<b>${title}</b><span class="mono"><span>${w ? w + ' words' : i === 3 ? 'folder' : '0 words'}</span><span>${w ? 'draft' : ''}</span></span>`; board.append(el);
    return { el, w, x, y, rot: 0, done: false, moved: 0 };
  });
  const total = () => { const n = cards.filter((c) => c.done).reduce((a, c) => a + (c.w || 0), 0); words.textContent = String(n); cbar.style.width = `${clamp(n / 80000) * 100 + (n ? 2 : 0)}%`; };
  cards.forEach((c) => {
    let ox = 0, oy = 0, lx = 0, drag = false;
    c.el.addEventListener('pointerdown', (e) => { drag = true; c.moved = 0; c.el.classList.add('drag'); c.el.setPointerCapture(e.pointerId); const r = board.getBoundingClientRect(); ox = e.clientX - r.left - c.x; oy = e.clientY - r.top - c.y; lx = e.clientX; });
    c.el.addEventListener('pointermove', (e) => { if (!drag) return; const r = board.getBoundingClientRect(); c.x = clamp(e.clientX - r.left - ox, 0, r.width - c.el.offsetWidth); c.y = clamp(e.clientY - r.top - oy, 0, r.height - c.el.offsetHeight); const vx = e.clientX - lx; lx = e.clientX; c.moved += Math.abs(vx); c.rot = clamp(vx * 0.7, -9, 9); c.el.style.left = `${c.x}px`; c.el.style.top = `${c.y}px`; c.el.style.transform = `rotate(${c.rot}deg)`; });
    const up = () => { if (!drag) return; drag = false; c.el.classList.remove('drag'); c.el.style.transition = 'transform .4s cubic-bezier(.22,1,.36,1)'; c.el.style.transform = `rotate(${(cards.indexOf(c) % 2 ? 1 : -1) * 1.2}deg)`; setTimeout(() => (c.el.style.transition = ''), 420); if (c.moved < 5 && c.w) { c.done = !c.done; c.el.classList.toggle('done', c.done); total(); } };
    c.el.addEventListener('pointerup', up); c.el.addEventListener('pointercancel', up);
  });
  total();
}

/* ───── LOOM B: the binder ───── */
function loomBinder(root: HTMLElement) {
  const tree = root.querySelector('[data-tree]')!, ty = root.querySelector('[data-ty]')!, ti = root.querySelector('[data-ti]')!;
  const data: [string, string, string[]][] = [['Manuscript', 'Manuscript', ['Chapter 1', 'Chapter 2', 'Chapter 3', 'Part two']], ['Characters', 'Character', ['Protagonist']], ['Places', 'Place', ['The house']], ['Research', 'Research', ['Notes from a trip']], ['Notes', 'Note', ['Opening ideas', 'Open questions']], ['Maps', 'Map', ['Map of themes']], ['Timeline', 'Timeline', []]];
  const sel = (b: HTMLElement, type: string, title: string) => { tree.querySelectorAll('button').forEach((x) => x.removeAttribute('aria-current')); b.setAttribute('aria-current', 'true'); ty.textContent = type.toUpperCase(); ti.textContent = title; };
  data.forEach(([name, type, kids], idx) => {
    const li = document.createElement('li'); if (idx === 0) li.className = 'open';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ts'; b.innerHTML = `<span class="chev">›</span>${name.toUpperCase()}`; li.append(b);
    const ul = document.createElement('ul');
    kids.forEach((k, j) => { const l = document.createElement('li'); const kb = document.createElement('button'); kb.type = 'button'; kb.innerHTML = `${k}<span class="dot"></span>`; kb.addEventListener('click', () => sel(kb, type === 'Manuscript' && k === 'Part two' ? 'Folder' : type === 'Manuscript' ? 'Chapter' : type, k)); l.append(kb); ul.append(l); void j; });
    li.append(ul);
    b.addEventListener('click', () => { li.classList.toggle('open'); sel(b, 'Section', name); });
    tree.append(li);
  });
  sel(tree.querySelector<HTMLElement>('button')!, 'Section', 'Manuscript');
}

/* ───── LOOM C: the page ───── */
function loomPage(root: HTMLElement) {
  const paper = root.querySelector<HTMLElement>('.paper')!, words = root.querySelector('[data-words]')!, cbar = root.querySelector<HTMLElement>('[data-cbar]')!, saved = root.querySelector<HTMLElement>('[data-saved]')!;
  let t = 0;
  paper.addEventListener('input', () => {
    const n = (paper.innerText.trim().match(/\S+/g) ?? []).length; words.textContent = String(n); cbar.style.width = `${n ? Math.max(2, clamp(n / 80000) * 100) : 0}%`;
    saved.classList.remove('on'); clearTimeout(t); t = window.setTimeout(() => saved.classList.add('on'), 700);
  });
}

const toys: Record<string, (el: HTMLElement) => void> = {
  'glow-editorial': glowEditorial, 'glow-transform': glowTransform, 'glow-catalogue': glowCatalogue,
  'vault-number': vaultNumber, 'vault-ring': vaultRing, 'vault-cal': vaultCal,
  'garden-blobs': gardenBlobs, 'garden-capture': gardenCapture, 'garden-ask': gardenAsk,
  'loom-cork': loomCork, 'loom-binder': loomBinder, 'loom-page': loomPage,
};
export function initWorkArt() {
  document.querySelectorAll<HTMLElement>('[data-toy]').forEach((el) => { if (el.dataset.ready) return; el.dataset.ready = '1'; toys[el.dataset.toy!]?.(el); });
}

/* The index: a persistent, explorable map of projects, experiences and interests.
   - Overlay opens from the header (or the "i" key), closes with Esc.
   - Nodes can be dragged (neighbours follow, then everything springs back); select one to read it.
   - The same data drives a plain list, so nothing depends on dragging or hovering. */
import { nodes, edges, layouts, type GNode } from '../data/graph';
import { ui, type Lang } from '../data/ui';

const NS = 'http://www.w3.org/2000/svg';
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const currentLang = (): Lang => (document.documentElement.lang === 'it' ? 'it' : 'en');

const root = document.getElementById('index') as HTMLElement | null;
const svg = document.getElementById('graph') as SVGSVGElement | null;

if (root && svg) {
  const listEl = root.querySelector<HTMLElement>('[data-list]')!;
  const panelEl = root.querySelector<HTMLElement>('[data-panel]')!;
  const stage = root.querySelector<HTMLElement>('.index-stage')!;

  /* ---------- state ---------- */
  let open = false;
  let lang: Lang = currentLang();
  let selected: string | null = null;
  let hovered: string | null = null;
  let layoutKey: 'wide' | 'tall' = 'wide';
  let lastToggle: HTMLElement | null = null;

  const byId = new Map(nodes.map((n) => [n.id, n]));
  const neighbours = new Map<string, Set<string>>(nodes.map((n) => [n.id, new Set()]));
  edges.forEach(([a, b]) => { neighbours.get(a)!.add(b); neighbours.get(b)!.add(a); });

  const phys = new Map(nodes.map((n) => [n.id, { ox: 0, oy: 0, vx: 0, vy: 0 }]));
  let dragId: string | null = null;
  let raf = 0;

  /* ---------- svg helpers ---------- */
  const mk = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, parent?: Element) => {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    parent?.appendChild(el);
    return el;
  };
  const base = (n: GNode) => (layoutKey === 'wide' ? n.wide : n.tall);
  const pos = (n: GNode) => { const [x, y] = base(n); const p = phys.get(n.id)!; return [x + p.ox, y + p.oy] as const; };

  let edgeEls: SVGPathElement[] = [];
  const nodeEls = new Map<string, SVGGElement>();

  function buildGraph() {
    svg!.replaceChildren();
    const { w, h } = layouts[layoutKey];
    svg!.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg!.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    const big = layoutKey === 'wide';
    const eg = mk('g', {}, svg!);
    edgeEls = edges.map(() => mk('path', { class: 'edge' }, eg) as SVGPathElement);
    const ng = mk('g', {}, svg!);
    nodeEls.clear();
    for (const n of nodes) {
      const g = mk('g', { class: 'node', tabindex: 0, role: 'button', 'data-id': n.id }, ng) as SVGGElement;
      mk('circle', { class: 'hit', r: big ? 34 : 30 }, g);
      if (n.kind === 'project') mk('circle', { class: 'p-dot', r: big ? 12 : 10 }, g);
      if (n.kind === 'experience') mk('circle', { class: 'e-dot', r: big ? 10 : 8.5 }, g);
      if (n.kind === 'interest') mk('circle', { class: 'i-dot', r: big ? 5 : 4 }, g);
      const t = mk('text', { class: n.kind === 'interest' ? 'lbl lbl-i' : 'lbl', 'text-anchor': 'middle',
        x: 0, y: n.kind === 'interest' ? (big ? -14 : -12) : (big ? 33 : 28),
        'font-size': n.kind === 'interest' ? (big ? 34 : 27) : (big ? 14 : 11) }, g);
      t.setAttribute('data-lbl', '');
      bindNode(g, n);
      nodeEls.set(n.id, g);
    }
    applyLabels();
    geometry();
    paint();
  }

  function applyLabels() {
    const t = ui[lang];
    svg!.setAttribute('aria-label', t.graphLabel);
    for (const n of nodes) {
      const g = nodeEls.get(n.id)!;
      g.querySelector('[data-lbl]')!.textContent = n.label[lang];
      g.setAttribute('aria-label', `${n.label[lang]}, ${t.kind1[n.kind]}`);
    }
  }

  function geometry() {
    nodes.forEach((n) => { const [x, y] = pos(n); nodeEls.get(n.id)?.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); });
    edges.forEach(([a, b], i) => {
      const [ax, ay] = pos(byId.get(a)!); const [bx, by] = pos(byId.get(b)!);
      const dx = bx - ax, dy = by - ay;
      let d: string;
      if (Math.abs(dy) > Math.abs(dx) * 0.35) {
        // mostly vertical link: a soft S-curve that leaves and arrives vertically
        const k = dy * 0.5;
        d = `M${ax.toFixed(1)},${ay.toFixed(1)} C${ax.toFixed(1)},${(ay + k).toFixed(1)} ${bx.toFixed(1)},${(by - k).toFixed(1)} ${bx.toFixed(1)},${by.toFixed(1)}`;
      } else {
        // mostly horizontal link: a gentle arc
        const sag = Math.min(60, Math.abs(dx) * 0.28) * (dx >= 0 ? -1 : 1);
        d = `M${ax.toFixed(1)},${ay.toFixed(1)} C${(ax + dx * 0.3).toFixed(1)},${(ay + sag).toFixed(1)} ${(ax + dx * 0.7).toFixed(1)},${(by + sag).toFixed(1)} ${bx.toFixed(1)},${by.toFixed(1)}`;
      }
      edgeEls[i]?.setAttribute('d', d);
    });
  }

  /* ---------- highlight / selection ---------- */
  function paint() {
    const focus = hovered ?? selected;
    const linked = new Set<string>(focus ? [focus, ...neighbours.get(focus)!] : []);
    edges.forEach(([a, b], i) => edgeEls[i]?.classList.toggle('on', !!focus && (a === focus || b === focus)));
    nodeEls.forEach((el, id) => {
      el.classList.toggle('dim', !!focus && !linked.has(id));
      el.classList.toggle('hl', id === hovered);
      el.classList.toggle('active', id === selected);
      el.setAttribute('aria-pressed', String(id === selected));
    });
    listEl.querySelectorAll<HTMLElement>('.item').forEach((el) => {
      el.classList.toggle('on', el.dataset.id === selected);
      el.classList.toggle('hl', el.dataset.id === hovered);
    });
  }
  function hover(id: string | null) { hovered = id; paint(); }
  function select(id: string | null) { selected = id; renderPanel(); paint(); }

  function renderPanel() {
    const t = ui[lang];
    panelEl.replaceChildren();
    root!.classList.toggle('has-selection', !!selected);
    if (!selected) { panelEl.classList.remove('show'); root!.classList.remove('panel-top', 'panel-bottom'); return; }
    const n = byId.get(selected)!;
    // keep the panel away from the highlighted cluster (the node and everything it touches)
    const { w: lw, h: lh } = layouts[layoutKey];
    const cluster = [n.id, ...neighbours.get(n.id)!].map((id) => base(byId.get(id)!));
    const corners: [boolean, boolean, number, number][] = layoutKey === 'wide'
      ? [[false, false, 0, lh], [false, true, lw, lh], [true, false, 0, 0], [true, true, lw, 0]] // [top, right, x, y]
      : [[false, false, lw / 2, lh], [true, false, lw / 2, 0]];
    let bestCorner = corners[0], bestDist = -1;
    for (const c of corners) {
      const d = Math.min(...cluster.map(([x, y]) => Math.hypot(x - c[2], y - c[3])));
      if (d > bestDist) { bestDist = d; bestCorner = c; }
    }
    panelEl.classList.toggle('top', bestCorner[0]);
    panelEl.classList.toggle('right', bestCorner[1]);
    // on the tall layout the map shrinks to leave a band for the panel instead of sitting under it
    root!.classList.toggle('panel-top', layoutKey === 'tall' && bestCorner[0]);
    root!.classList.toggle('panel-bottom', layoutKey === 'tall' && !bestCorner[0]);
    const k = document.createElement('span'); k.className = 'mono small k'; k.textContent = t.kind1[n.kind];
    const h = document.createElement('h4'); h.textContent = n.label[lang];
    panelEl.append(k, h);
    if (n.blurb) { const p = document.createElement('p'); p.textContent = n.blurb[lang]; panelEl.append(p); }
    const c = document.createElement('p'); c.className = 'mono small'; c.textContent = t.connected; panelEl.append(c);
    const chips = document.createElement('div'); chips.className = 'chips';
    [...neighbours.get(n.id)!].forEach((id) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = byId.get(id)!.label[lang];
      b.addEventListener('click', () => select(id));
      chips.append(b);
    });
    panelEl.append(chips);
    if (n.slug) {
      const a = document.createElement('a'); a.className = 'go'; a.href = `/${lang}/${n.slug}/`; a.textContent = `${t.open} →`;
      panelEl.append(a);
    }
    panelEl.classList.add('show');
  }

  function renderList() {
    const t = ui[lang];
    listEl.replaceChildren();
    (['project', 'experience', 'interest'] as const).forEach((kind) => {
      const h = document.createElement('h3'); h.className = 'mono small'; h.textContent = t.kinds[kind];
      const ul = document.createElement('ul');
      nodes.filter((n) => n.kind === kind).forEach((n, i) => {
        const li = document.createElement('li');
        const el = (n.slug ? document.createElement('a') : document.createElement('button')) as HTMLElement;
        el.className = 'item'; el.dataset.id = n.id;
        if (n.slug) (el as HTMLAnchorElement).href = `/${lang}/${n.slug}/`; else (el as HTMLButtonElement).type = 'button';
        const name = document.createElement('span'); name.textContent = n.label[lang];
        const num = document.createElement('span'); num.className = 'mono small n'; num.textContent = kind === 'project' ? `0${i + 1}` : '';
        el.append(name, num);
        el.addEventListener('pointerenter', () => hover(n.id));
        el.addEventListener('pointerleave', () => hover(null));
        el.addEventListener('focus', () => { if (el.matches(':focus-visible')) hover(n.id); });
        el.addEventListener('blur', () => hover(null));
        if (!n.slug) el.addEventListener('click', () => select(selected === n.id ? null : n.id));
        li.append(el); ul.append(li);
      });
      listEl.append(h, ul);
    });
  }

  function renderText() {
    const t = ui[lang];
    root!.setAttribute('aria-label', t.index);
    root!.querySelector('[data-title]')!.textContent = t.indexTitle;
    root!.querySelector('[data-hint]')!.textContent = t.hint;
    root!.querySelector('[data-draft]')!.textContent = t.draft;
    renderList(); applyLabels(); renderPanel(); paint();
  }

  /* ---------- drag + springs ---------- */
  function svgPoint(e: PointerEvent) {
    const m = svg!.getScreenCTM()!.inverse();
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
    return [pt.x, pt.y] as const;
  }
  function loop() {
    let moving = !!dragId;
    const drag = dragId ? phys.get(dragId)! : null;
    phys.forEach((p, id) => {
      if (id === dragId) return;
      const near = dragId && neighbours.get(dragId)!.has(id);
      const tx = near && drag ? drag.ox * 0.3 : 0, ty = near && drag ? drag.oy * 0.3 : 0;
      if (reduce()) { p.ox = tx; p.oy = ty; p.vx = p.vy = 0; return; }
      p.vx = (p.vx + (tx - p.ox) * 0.12) * 0.78; p.vy = (p.vy + (ty - p.oy) * 0.12) * 0.78;
      p.ox += p.vx; p.oy += p.vy;
      if (Math.abs(p.ox - tx) > 0.15 || Math.abs(p.oy - ty) > 0.15 || Math.abs(p.vx) > 0.15 || Math.abs(p.vy) > 0.15) moving = true;
      else { p.ox = tx; p.oy = ty; p.vx = p.vy = 0; }
    });
    if (dragId && !reduce()) { /* dragged node is moved directly by the pointer */ }
    geometry();
    raf = moving ? requestAnimationFrame(loop) : 0;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

  function bindNode(g: SVGGElement, n: GNode) {
    let start: readonly [number, number] | null = null, startClient = [0, 0], moved = false;
    g.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      g.setPointerCapture(e.pointerId);
      start = svgPoint(e); startClient = [e.clientX, e.clientY]; moved = false;
      dragId = n.id; g.classList.add('dragging');
      if (e.pointerType === 'mouse') hover(n.id);
      kick();
    });
    g.addEventListener('pointermove', (e) => {
      if (dragId !== n.id || !start) return;
      if (Math.hypot(e.clientX - startClient[0], e.clientY - startClient[1]) > 5) moved = true;
      if (!moved) return;
      const [x, y] = svgPoint(e);
      const p = phys.get(n.id)!;
      p.ox = x - start[0]; p.oy = y - start[1];
      const L = Math.hypot(p.ox, p.oy), max = layoutKey === 'wide' ? 190 : 110;
      if (L > max) { p.ox *= max / L; p.oy *= max / L; }
      kick();
    });
    const end = (e: PointerEvent) => {
      if (dragId !== n.id) return;
      g.releasePointerCapture?.(e.pointerId); g.classList.remove('dragging');
      dragId = null; start = null;
      if (!moved) select(selected === n.id ? null : n.id);
      if (reduce()) phys.forEach((p) => { p.ox = p.oy = 0; });
      kick();
    };
    g.addEventListener('pointerup', end);
    g.addEventListener('pointercancel', end);
    g.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover(n.id); });
    g.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hover(null); });
    g.addEventListener('focus', () => { if (g.matches(':focus-visible')) hover(n.id); });
    g.addEventListener('blur', () => hover(null));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(selected === n.id ? null : n.id); } });
  }

  /* ---------- open / close ---------- */
  function setOpen(v: boolean) {
    open = v;
    root!.classList.toggle('open', v);
    root!.inert = !v;
    root!.setAttribute('aria-hidden', String(!v));
    document.documentElement.classList.toggle('index-open', v);
    document.querySelectorAll('[data-index-toggle]').forEach((b) => b.setAttribute('aria-expanded', String(v)));
    if (v) {
      requestAnimationFrame(() => root!.focus({ preventScroll: true }));
    } else {
      (lastToggle ?? document.querySelector<HTMLElement>('[data-index-toggle]'))?.focus({ preventScroll: true });
      hover(null);
    }
  }

  document.addEventListener('click', (e) => {
    const t = e.target as Element;
    const toggle = t.closest<HTMLElement>('[data-index-toggle]');
    if (toggle) { lastToggle = toggle; setOpen(!open); return; }
    if (open && t.closest('#index a[href]')) setOpen(false); // navigating away
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) { e.preventDefault(); setOpen(false); }
    const typing = (e.target as HTMLElement).closest?.('input, textarea, [contenteditable]');
    if (e.key.toLowerCase() === 'i' && !e.metaKey && !e.ctrlKey && !e.altKey && !typing) { setOpen(!open); }
  });

  /* Pick the composition that fits the space the map actually has (not just the viewport width). */
  new ResizeObserver(() => {
    const r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const key = r.width / r.height < 1.15 ? 'tall' : 'wide';
    if (key !== layoutKey) { layoutKey = key; buildGraph(); }
  }).observe(stage);

  /* The overlay persists across navigations; refresh text when the language changes, and re-sync toggles. */
  document.addEventListener('astro:page-load', () => {
    const l = currentLang();
    if (l !== lang) { lang = l; renderText(); }
    setOpen(false);
  });

  /* init */
  buildGraph();
  renderText();
}

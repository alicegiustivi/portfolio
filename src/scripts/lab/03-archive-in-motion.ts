/* 03 — The Archive in Motion
   Cards (the index's own nodes, dressed as archive specimens) continuously reorganise through
   different arrangements around the name. Hover turns a card over; select one to bring its
   connections forward and draw the links. */
import { nodes, edges } from '../../data/graph';
import { art, artKinds } from './art';

type Card = { id: string; el: HTMLElement; x: number; y: number; r: number; tx: number; ty: number; tr: number; s: number; ts: number };
const layoutNames = ['Ring', 'Bands', 'Columns', 'Scatter', 'Spiral'];

export function initArchive(stage: HTMLElement) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const field = stage.querySelector<HTMLElement>('[data-cards]')!;
  const svg = stage.querySelector<SVGSVGElement>('[data-links]')!;
  const label = stage.querySelector<HTMLElement>('[data-layout]');
  const narrow = stage.clientWidth < 700;
  const pool = narrow ? nodes.filter((_, i) => i % 3 !== 2).slice(0, 12) : nodes;
  const CW = narrow ? 74 : 112, CH = narrow ? 100 : 150;

  const nbr = new Map<string, Set<string>>(pool.map((n) => [n.id, new Set()]));
  edges.forEach(([a, b]) => { nbr.get(a)?.add(b); nbr.get(b)?.add(a); });

  const cards: Card[] = pool.map((n, i) => {
    const el = document.createElement('button');
    el.type = 'button'; el.className = `card k-${n.kind}`; el.style.width = CW + 'px'; el.style.height = CH + 'px';
    const kind = { project: 'Project', experience: 'Experience', interest: 'Interest' }[n.kind];
    const links = [...(nbr.get(n.id) ?? [])].map((id) => nodes.find((x) => x.id === id)!.label.en);
    el.innerHTML = `
      <span class="face front">
        <span class="img">${art(artKinds[i % artKinds.length], i + 3)}</span>
        <span class="meta"><span class="mono n">N° ${String(i + 1).padStart(2, '0')}</span><span class="mono k">${kind}</span></span>
        <span class="ttl">${n.label.en}</span>
      </span>
      <span class="face back">
        <span class="mono k">${kind}</span>
        <span class="ttl">${n.label.en}</span>
        <span class="mono links">${links.length ? '↔ ' + links.join('<br>↔ ') : '—'}</span>
      </span>`;
    el.setAttribute('aria-label', `${n.label.en}, ${kind}. ${links.length} connections.`);
    field.appendChild(el);
    return { id: n.id, el, x: 0, y: 0, r: 0, tx: 0, ty: 0, tr: 0, s: 1, ts: 1 };
  });

  let W = 0, H = 0, layout = 0, selected: string | null = null, hoverHold = false, raf = 0, timer = 0;
  const rnd = (n: number) => { const x = Math.sin(n * 91.7 + layout * 13.3) * 10000; return x - Math.floor(x); };

  function arrange(kind: number) {
    const n = cards.length, cx = W / 2, cy = H / 2;
    cards.forEach((c, i) => {
      let x = cx, y = cy, r = 0;
      if (kind === 0) { const a = (i / n) * Math.PI * 2 - Math.PI / 2; x = cx + Math.cos(a) * W * 0.4; y = cy + Math.sin(a) * H * 0.4; r = (Math.cos(a) * 8); }
      if (kind === 1) { const half = Math.ceil(n / 2), top = i < half, k = top ? i : i - half, m = top ? half : n - half; x = W * (0.09 + 0.82 * (k / Math.max(1, m - 1))); y = H * (top ? 0.15 : 0.85); r = (k % 2 ? 4 : -4); }
      if (kind === 2) { const half = Math.ceil(n / 2), left = i < half, k = left ? i : i - half, m = left ? half : n - half; x = W * (left ? 0.09 : 0.91); y = H * (0.1 + 0.8 * (k / Math.max(1, m - 1))); r = left ? -3 : 3; }
      if (kind === 3) { let tries = 0, px = 0, py = 0; do { px = (0.06 + rnd(i * 2 + tries) * 0.88) * W; py = (0.08 + rnd(i * 2 + 1 + tries * 3) * 0.84) * H; tries++; } while (Math.abs(px - cx) < W * 0.27 && Math.abs(py - cy) < H * 0.2 && tries < 20); x = px; y = py; r = (rnd(i + 9) - 0.5) * 26; }
      if (kind === 4) { const a = i * 0.8 + 0.4, rad = Math.min(W, H) * (0.26 + (i / n) * 0.24); x = cx + Math.cos(a) * rad * (W / H) * 0.78; y = cy + Math.sin(a) * rad; r = (a * 20) % 24 - 12; }
      c.tx = Math.min(W - CW / 2 - 6, Math.max(CW / 2 + 6, x)); c.ty = Math.min(H - CH / 2 - 6, Math.max(CH / 2 + 6, y)); c.tr = r;
      if (c.x === 0 && c.y === 0) { c.x = cx; c.y = cy; }
    });
    if (label) label.textContent = `${String(kind + 1).padStart(2, '0')} / ${String(layoutNames.length).padStart(2, '0')} · ${layoutNames[kind]}`;
  }
  const focusSet = () => selected ? new Set([selected, ...(nbr.get(selected) ?? [])]) : null;

  function frame() {
    const fs = focusSet();
    let moving = false;
    for (const c of cards) {
      const k = reduce ? 1 : 0.075;
      c.x += (c.tx - c.x) * k; c.y += (c.ty - c.y) * k; c.r += (c.tr - c.r) * k;
      c.ts = fs ? (c.id === selected ? 1.22 : fs.has(c.id) ? 1.1 : 0.9) : 1;
      c.s += (c.ts - c.s) * 0.14;
      if (Math.abs(c.tx - c.x) > 0.3 || Math.abs(c.ty - c.y) > 0.3) moving = true;
      c.el.style.transform = `translate3d(${(c.x - CW / 2).toFixed(1)}px, ${(c.y - CH / 2).toFixed(1)}px, 0) rotate(${c.r.toFixed(2)}deg) scale(${c.s.toFixed(3)})`;
      c.el.classList.toggle('dim', !!fs && !fs.has(c.id));
      c.el.classList.toggle('sel', c.id === selected);
      c.el.style.zIndex = fs?.has(c.id) ? '5' : '1';
    }
    // links from the selected card
    svg.replaceChildren();
    if (selected) {
      const s = cards.find((c) => c.id === selected)!;
      for (const o of cards) if (nbr.get(selected)?.has(o.id)) {
        const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const mx = (s.x + o.x) / 2, my = (s.y + o.y) / 2 - 40;
        p.setAttribute('d', `M${s.x},${s.y} Q${mx},${my} ${o.x},${o.y}`);
        p.setAttribute('class', 'ln'); svg.appendChild(p);
      }
    }
    raf = moving || selected ? requestAnimationFrame(frame) : 0;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  function go(next?: number) {
    layout = next ?? (layout + 1) % layoutNames.length;
    arrange(layout); kick();
  }
  const schedule = () => { clearInterval(timer); if (!reduce) timer = window.setInterval(() => { if (!selected && !hoverHold) go(); }, 6500); };

  const size = () => { W = stage.clientWidth; H = stage.clientHeight; arrange(layout); kick(); };
  new ResizeObserver(size).observe(stage);
  size(); schedule();

  cards.forEach((c) => {
    c.el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hoverHold = true; c.el.classList.add('flip'); } });
    c.el.addEventListener('pointerleave', () => { hoverHold = false; c.el.classList.remove('flip'); });
    c.el.addEventListener('click', (e) => { e.stopPropagation(); selected = selected === c.id ? null : c.id; c.el.classList.toggle('flip', selected === c.id); kick(); });
  });
  stage.addEventListener('click', (e) => { if (!(e.target as HTMLElement).closest('.card, button')) { selected = null; cards.forEach((c) => c.el.classList.remove('flip')); kick(); } });
  stage.querySelector('[data-act=next]')?.addEventListener('click', () => go());
  kick();
}

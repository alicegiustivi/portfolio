/* Specimen interactions: proximity-reactive name, draggable word, index graph. */
import { initProximityName } from './outlined-name';

/* ---------- 1. Proximity name ---------- */
const nameHero = document.getElementById('hero');
if (nameHero) initProximityName(nameHero);

/* ---------- 2. Draggable word ---------- */
(() => {
  const el = document.getElementById('floater');
  const hero = document.getElementById('hero');
  if (!el || !hero) return;
  let ox = 0, oy = 0, sx = 0, sy = 0, x = 0, y = 0;
  const clamp = () => {
    const h = hero.getBoundingClientRect(), r = el.getBoundingClientRect();
    const dx = Math.min(Math.max(r.left, h.left), h.right - r.width) - r.left;
    const dy = Math.min(Math.max(r.top, h.top), h.bottom - r.height) - r.top;
    x += dx; y += dy; apply();
  };
  const apply = () => { el.style.translate = `${x}px ${y}px`; };

  el.addEventListener('pointerdown', (e) => {
    el.setPointerCapture(e.pointerId);
    el.classList.add('dragging');
    sx = e.clientX; sy = e.clientY; ox = x; oy = y;
  });
  el.addEventListener('pointermove', (e) => {
    if (!el.hasPointerCapture(e.pointerId)) return;
    x = ox + e.clientX - sx; y = oy + e.clientY - sy; apply();
  });
  const end = (e: PointerEvent) => { el.releasePointerCapture?.(e.pointerId); el.classList.remove('dragging'); clamp(); };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 80 : 24;
    const m: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (!m[e.key]) return;
    e.preventDefault(); x += m[e.key][0]; y += m[e.key][1]; apply(); clamp();
  });
})();

/* ---------- 3. Index graph (illustrative data) ---------- */
(() => {
  const svg = document.getElementById('graph');
  const status = document.getElementById('graph-status');
  if (!svg || !status) return;
  const NS = 'http://www.w3.org/2000/svg';
  type Kind = 'p' | 'e' | 'i';
  const nodes: Record<string, { x: number; y: number; k: Kind; label: string }> = {
    vault: { x: 120, y: 105, k: 'p', label: 'The Vault' },
    garden: { x: 365, y: 60, k: 'p', label: 'The Garden' },
    loom: { x: 625, y: 100, k: 'p', label: 'Loom' },
    glow: { x: 690, y: 335, k: 'p', label: 'Glow Beauty' },
    radio: { x: 150, y: 385, k: 'e', label: 'H-FARM Radio' },
    lumina: { x: 470, y: 410, k: 'e', label: 'Lumina' },
    tech: { x: 255, y: 235, k: 'i', label: 'technology' },
    culture: { x: 440, y: 215, k: 'i', label: 'culture' },
    marketing: { x: 585, y: 255, k: 'i', label: 'marketing' },
    fashion: { x: 360, y: 340, k: 'i', label: 'fashion' },
  };
  const edges: [string, string][] = [
    ['vault', 'tech'], ['garden', 'tech'], ['garden', 'culture'], ['loom', 'culture'], ['loom', 'tech'],
    ['glow', 'marketing'], ['lumina', 'marketing'], ['lumina', 'fashion'], ['radio', 'culture'], ['radio', 'tech'],
    ['glow', 'fashion'], ['vault', 'garden'],
  ];

  const mk = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, parent?: Element) => {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    parent?.appendChild(el); return el;
  };

  const edgeEls = edges.map(([a, b]) => {
    const A = nodes[a], B = nodes[b];
    const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2 - 24;
    return mk('path', { class: 'edge', d: `M${A.x},${A.y} Q${mx},${my} ${B.x},${B.y}` }, svg);
  });

  const nodeEls: Record<string, SVGGElement> = {};
  for (const [id, n] of Object.entries(nodes)) {
    const g = mk('g', { class: 'node', tabindex: 0, role: 'button', 'aria-pressed': 'false', 'aria-label': `${n.label}, ${n.k === 'p' ? 'project' : n.k === 'e' ? 'experience' : 'interest'}`, transform: `translate(${n.x} ${n.y})` }, svg) as SVGGElement;
    mk('circle', { class: 'hit', r: 34 }, g);
    if (n.k === 'p') mk('circle', { class: 'p-dot', r: 11 }, g);
    if (n.k === 'e') mk('circle', { class: 'e-dot', r: 10 }, g);
    if (n.k === 'i') mk('circle', { class: 'i-dot', r: 4.5 }, g);
    const t = mk('text', { class: n.k === 'i' ? 'lbl lbl-i' : 'lbl', x: 0, y: n.k === 'i' ? -14 : 30, 'text-anchor': 'middle' }, g);
    t.textContent = n.label;
    nodeEls[id] = g;
  }

  let current: string | null = null;
  const select = (id: string | null) => {
    current = id;
    const linked = new Set<string>(id ? [id] : []);
    edges.forEach(([a, b], i) => {
      const on = !!id && (a === id || b === id);
      edgeEls[i].classList.toggle('on', on);
      if (on) { linked.add(a); linked.add(b); }
    });
    for (const [nid, el] of Object.entries(nodeEls)) {
      el.classList.toggle('dim', !!id && !linked.has(nid));
      el.classList.toggle('active', nid === id);
      el.setAttribute('aria-pressed', String(nid === id));
    }
    status.textContent = id
      ? `${nodes[id].label} → ${[...linked].filter((x) => x !== id).map((x) => nodes[x].label).join(' · ')}`
      : 'Nothing selected';
  };

  for (const [id, el] of Object.entries(nodeEls)) {
    el.addEventListener('pointerenter', (e) => { if ((e as PointerEvent).pointerType === 'mouse') select(id); });
    el.addEventListener('click', () => select(current === id ? null : id));
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(current === id ? null : id); } });
  }
  svg.addEventListener('pointerleave', (e) => { if ((e as PointerEvent).pointerType === 'mouse') select(null); });
  svg.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Escape') select(null); });
})();

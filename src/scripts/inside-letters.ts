/* Prototype B — inside the letters.
   The name is an empty outline. Moving across it reveals, inside the glyphs only, drifting rows of
   small mono words (labels from the index: projects, experiences, interests). The reveal fades behind you. */

const NS = 'http://www.w3.org/2000/svg';
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const mk = (tag: string, attrs: Record<string, string | number>, parent?: Element) => {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  parent?.appendChild(el);
  return el;
};

export async function initInside(host: HTMLElement, labels: string[]) {
  await Promise.all([document.fonts.load('800 200px Figtree'), document.fonts.load('400 20px "DM Mono"')]);
  host.replaceChildren();

  const FS = 240;
  const lines = ['ALICE', 'GIUSTIVI'];
  const base1 = FS * 0.78, lh = FS * 0.86;
  const nameStyle = `font-family:Figtree,system-ui,sans-serif;font-weight:800;font-size:${FS}px;letter-spacing:${-0.035 * FS}px`;

  const svg = mk('svg', { class: 'inside', role: 'img', 'aria-label': 'Alice Giustivi' }, host) as SVGSVGElement;
  const defs = mk('defs', {}, svg);
  const addText = (parent: Element, extra: Record<string, string | number> = {}) =>
    lines.map((s, i) => { const t = mk('text', { x: 0, y: base1 + i * lh, style: nameStyle, ...extra }, parent); t.textContent = s; return t; });

  const clip = mk('clipPath', { id: 'il-clip' }, defs);
  addText(clip);

  const outline = mk('g', { fill: '#0b0b0e', stroke: '#0b0b0e', 'stroke-linejoin': 'round' }, svg);
  const outlineTexts = addText(outline);
  const solid = mk('g', { fill: '#fafaf8' }, svg);
  addText(solid);

  // measure the name and fit the viewBox to it
  const boxes = outlineTexts.map((t) => (t as SVGTextElement).getBBox());
  const x0 = Math.min(...boxes.map((b) => b.x)), y0 = Math.min(...boxes.map((b) => b.y));
  const x1 = Math.max(...boxes.map((b) => b.x + b.width)), y1 = Math.max(...boxes.map((b) => b.y + b.height));
  const pad = 18, vbX = x0 - pad, vbY = y0 - pad, vbW = x1 - x0 + pad * 2, vbH = y1 - y0 + pad * 2;
  svg.setAttribute('viewBox', `${vbX} ${vbY} ${vbW} ${vbH}`);

  const fitStroke = () => { const k = vbW / (svg.clientWidth || vbW); outline.setAttribute('stroke-width', String((3 * k).toFixed(2))); };
  new ResizeObserver(fitStroke).observe(svg);
  fitStroke();

  // soft torch mask
  const grad = mk('radialGradient', { id: 'il-soft' }, defs);
  [[0, 1], [0.55, 0.95], [1, 0]].forEach(([o, a]) => mk('stop', { offset: o, 'stop-color': '#fff', 'stop-opacity': a }, grad));
  const mask = mk('mask', { id: 'il-mask', maskUnits: 'userSpaceOnUse', x: vbX, y: vbY, width: vbW, height: vbH }, defs);
  mk('rect', { x: vbX, y: vbY, width: vbW, height: vbH, fill: '#000' }, mask);
  const stampLayer = mk('g', {}, mask);

  // the hidden field: blue, with rows of drifting mono words
  const clipped = mk('g', { 'clip-path': 'url(#il-clip)' }, svg);
  const masked = mk('g', { mask: 'url(#il-mask)' }, clipped);
  mk('rect', { x: vbX, y: vbY, width: vbW, height: vbH, fill: '#123bff' }, masked);
  const rowH = 34, fs = 22;
  const rows = Math.ceil(vbH / rowH) + 1;
  for (let r = 0; r < rows; r++) {
    const rot = labels.slice(r % labels.length).concat(labels.slice(0, r % labels.length));
    const cycle = rot.map((l) => l.toUpperCase()).join('   /   ') + '   /   ';
    const t = mk('text', { class: 'row', x: vbX, y: vbY + r * rowH + fs, fill: '#fff', 'fill-opacity': 0.92,
      style: `font-family:'DM Mono',ui-monospace,monospace;font-size:${fs}px;letter-spacing:.04em` }, masked) as SVGTextElement;
    t.textContent = cycle + cycle + cycle;
    const shift = t.getComputedTextLength() / 3;
    t.style.setProperty('--shift', `${shift}px`);
    t.style.setProperty('--d', `${(shift / (28 + (r % 4) * 12)).toFixed(1)}s`);
    if (r % 2) t.style.animationDirection = 'reverse';
  }

  // stamps (the reveal)
  type Stamp = { el: SVGCircleElement; x: number; y: number; r: number; born: number };
  const stamps: Stamp[] = [];
  const LIFE = reduce() ? Infinity : 1800;
  const R = vbW * 0.085;
  let raf = 0, lastX = -1e9, lastY = -1e9;

  const toSvg = (cx: number, cy: number) => {
    const m = svg.getScreenCTM()!.inverse();
    const p = new DOMPoint(cx, cy).matrixTransform(m);
    return [p.x, p.y] as const;
  };
  const add = (x: number, y: number) => {
    if (reduce()) { stamps.splice(0).forEach((s) => s.el.remove()); }
    const el = mk('circle', { cx: x, cy: y, r: R, fill: 'url(#il-soft)' }, stampLayer) as SVGCircleElement;
    stamps.push({ el, x, y, r: R, born: performance.now() });
    if (stamps.length > 60) stamps.shift()!.el.remove();
    if (!raf) raf = requestAnimationFrame(tick);
  };
  function tick(now: number) {
    for (let i = stamps.length - 1; i >= 0; i--) {
      const s = stamps[i], a = (now - s.born) / LIFE;
      if (a >= 1) { s.el.remove(); stamps.splice(i, 1); continue; }
      s.el.setAttribute('opacity', String((1 - a) ** 1.3));
      s.el.setAttribute('r', String(s.r * (0.85 + 0.35 * a)));
    }
    raf = stamps.length && LIFE !== Infinity ? requestAnimationFrame(tick) : 0;
  }
  host.addEventListener('pointermove', (e) => {
    const [x, y] = toSvg(e.clientX, e.clientY);
    if (Math.hypot(x - lastX, y - lastY) > R * 0.22) { lastX = x; lastY = y; add(x, y); }
  });
  host.addEventListener('pointerleave', () => { lastX = lastY = -1e9; if (reduce()) { stamps.splice(0).forEach((s) => s.el.remove()); } });

  // one slow sweep on load, so the surface announces itself
  if (!reduce()) {
    const n = 14;
    for (let i = 0; i < n; i++) {
      setTimeout(() => add(vbX + vbW * (0.08 + (0.84 * i) / (n - 1)), vbY + vbH * (0.3 + 0.4 * Math.sin((i / n) * Math.PI * 1.4))), 500 + i * 90);
    }
  }
}

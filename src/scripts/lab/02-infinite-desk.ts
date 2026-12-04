/* 02 — The Infinite Desk
   The name sits at the centre of a pannable desk. Fragments can be dragged, piled and overlapped;
   overlaps multiply into blue/black and get numbered relationships. */
import { art, artKinds, type ArtKind } from './art';

type Item = { id: number; el: HTMLElement; x: number; y: number; w: number; h: number; rot: number; z: number };

export function initDesk(stage: HTMLElement, words: string[]) {
  const world = stage.querySelector<HTMLElement>('[data-world]')!;
  const layer = stage.querySelector<SVGSVGElement>('[data-rel]')!;
  const count = stage.querySelector<HTMLElement>('[data-overlaps]');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items: Item[] = [];
  let pan = { x: 0, y: 0 }, zTop = 10;

  const m = () => Math.min(stage.clientWidth, stage.clientHeight);
  const spec: { kind: 'img' | 'word' | 'shape'; sub: string; w: number; h: number }[] = [
    ...artKinds.slice(0, 6).map((k) => ({ kind: 'img' as const, sub: k, w: 0.2, h: 0.26 })),
    ...words.slice(0, 5).map((w) => ({ kind: 'word' as const, sub: w, w: 0.24, h: 0.11 })),
    { kind: 'shape', sub: 'circle', w: 0.2, h: 0.2 }, { kind: 'shape', sub: 'arch', w: 0.14, h: 0.22 },
    { kind: 'shape', sub: 'bar', w: 0.34, h: 0.035 }, { kind: 'shape', sub: 'ring', w: 0.17, h: 0.17 },
    { kind: 'shape', sub: 'cross', w: 0.07, h: 0.07 },
  ];

  function render(i: number, s: (typeof spec)[number]): string {
    if (s.kind === 'img') return `<div class="art">${art(s.sub as ArtKind, i)}</div><span class="mono tag">Fig. ${String(i + 1).padStart(2, '0')}</span>`;
    if (s.kind === 'word') return `<div class="word ${i % 2 ? 'ink' : 'blue'}"><span>${s.sub}</span></div>`;
    return `<div class="shape ${s.sub}"></div>`;
  }

  function scatter(animate: boolean) {
    const M = m();
    items.forEach((it, i) => {
      const a = (i / items.length) * Math.PI * 2 + Math.random() * 0.6;
      const rad = M * (i % 3 === 2 ? 0.95 + Math.random() * 0.45 : 0.4 + Math.random() * 0.32); // most in view, a few waiting off-screen
      it.x = Math.cos(a) * rad * 1.55; it.y = Math.sin(a) * rad * 0.78;
      it.rot = (Math.random() - 0.5) * 18;
      place(it, animate);
    });
    relations();
  }
  function tidy() {
    const M = m(), cols = 4;
    items.forEach((it, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      const side = col < 2 ? -1 : 1, k = col % 2;
      it.x = side * (M * 0.62 + k * M * 0.33) * 1.3; it.y = (row - 1.6) * M * 0.3; it.rot = 0;
      place(it, true);
    });
    relations();
  }
  function place(it: Item, animate: boolean) {
    it.el.style.transition = animate && !reduce ? 'translate .9s cubic-bezier(.22,1,.36,1), rotate .9s cubic-bezier(.22,1,.36,1)' : 'none';
    it.el.style.translate = `${it.x - it.w / 2}px ${it.y - it.h / 2}px`;
    it.el.style.rotate = `${it.rot}deg`;
    it.el.style.zIndex = String(it.z);
  }

  const M0 = m();
  spec.forEach((s, i) => {
    const el = document.createElement('div');
    el.className = `item ${s.kind}-item`; el.tabIndex = 0;
    el.setAttribute('role', 'group'); el.setAttribute('aria-label', `Desk fragment ${i + 1}. Arrow keys move it.`);
    el.innerHTML = render(i, s);
    const w = s.w * M0 * 1.2, h = s.h * M0 * 1.2;
    el.style.width = w + 'px'; el.style.height = h + 'px';
    world.appendChild(el);
    items.push({ id: i, el, x: 0, y: 0, w, h, rot: 0, z: i + 1 });
  });
  scatter(false);

  // ---- relations: overlapping fragments get a numbered link ----
  function relations() {
    layer.replaceChildren();
    let n = 0;
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j];
      const ox = Math.min(a.x + a.w / 2, b.x + b.w / 2) - Math.max(a.x - a.w / 2, b.x - b.w / 2);
      const oy = Math.min(a.y + a.h / 2, b.y + b.h / 2) - Math.max(a.y - a.h / 2, b.y - b.h / 2);
      if (ox > 14 && oy > 14) {
        n++;
        const cx = Math.max(a.x - a.w / 2, b.x - b.w / 2) + ox / 2, cy = Math.max(a.y - a.h / 2, b.y - b.h / 2) + oy / 2;
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('transform', `translate(${cx} ${cy})`);
        g.innerHTML = `<circle r="15" fill="#123bff"/><text y="4" text-anchor="middle" fill="#fafaf8" font-family="DM Mono, monospace" font-size="10">${String(a.id + 1).padStart(2, '0')}×${String(b.id + 1).padStart(2, '0')}</text>`;
        layer.appendChild(g);
      }
    }
    if (count) count.textContent = String(n).padStart(2, '0');
  }

  // ---- dragging items ----
  items.forEach((it) => {
    let sx = 0, sy = 0, ox = 0, oy = 0, drag = false, lastX = 0;
    it.el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.stopPropagation();
      it.el.setPointerCapture(e.pointerId); drag = true; it.el.classList.add('lift');
      sx = e.clientX; sy = e.clientY; ox = it.x; oy = it.y; lastX = e.clientX; it.z = ++zTop; it.el.style.zIndex = String(it.z);
      it.el.style.transition = 'none';
    });
    it.el.addEventListener('pointermove', (e) => {
      if (!drag) return;
      it.x = ox + e.clientX - sx; it.y = oy + e.clientY - sy;
      it.rot += Math.max(-1.2, Math.min(1.2, (e.clientX - lastX) * 0.12)) * 0.5; it.rot *= 0.97; lastX = e.clientX;
      it.el.style.translate = `${it.x - it.w / 2}px ${it.y - it.h / 2}px`; it.el.style.rotate = `${it.rot}deg`;
      relations();
    });
    const end = (e: PointerEvent) => { drag = false; it.el.classList.remove('lift'); it.el.releasePointerCapture?.(e.pointerId); };
    it.el.addEventListener('pointerup', end); it.el.addEventListener('pointercancel', end);
    it.el.addEventListener('keydown', (e) => {
      const s = e.shiftKey ? 60 : 18; const d: Record<string, [number, number]> = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] };
      if (!d[e.key]) return; e.preventDefault(); it.x += d[e.key][0]; it.y += d[e.key][1]; place(it, false); relations();
    });
  });

  // ---- panning the desk ----
  const applyPan = () => { world.style.translate = `${pan.x}px ${pan.y}px`; stage.style.setProperty('--px', `${pan.x}px`); stage.style.setProperty('--py', `${pan.y}px`); };
  let panning = false, psx = 0, psy = 0, pox = 0, poy = 0;
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('.item, button')) return;
    panning = true; stage.setPointerCapture(e.pointerId); stage.classList.add('panning'); psx = e.clientX; psy = e.clientY; pox = pan.x; poy = pan.y;
  });
  stage.addEventListener('pointermove', (e) => { if (!panning) return; pan.x = pox + e.clientX - psx; pan.y = poy + e.clientY - psy; applyPan(); });
  const stopPan = (e: PointerEvent) => { panning = false; stage.classList.remove('panning'); stage.releasePointerCapture?.(e.pointerId); };
  stage.addEventListener('pointerup', stopPan); stage.addEventListener('pointercancel', stopPan);
  stage.addEventListener('wheel', (e) => { e.preventDefault(); pan.x -= e.deltaX; pan.y -= e.deltaY; applyPan(); }, { passive: false });

  stage.querySelector('[data-act=scatter]')?.addEventListener('click', () => scatter(true));
  stage.querySelector('[data-act=tidy]')?.addEventListener('click', tidy);
  stage.querySelector('[data-act=center]')?.addEventListener('click', () => {
    world.style.transition = reduce ? 'none' : 'translate .8s cubic-bezier(.22,1,.36,1)'; pan = { x: 0, y: 0 }; applyPan();
    setTimeout(() => (world.style.transition = ''), 900);
  });
  applyPan();
}

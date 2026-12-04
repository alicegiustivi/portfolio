/* 05 — The Composition
   The screen is one graphic composition. Elements drift at different depths with the pointer,
   swell when the cursor nears them, and the whole scene recomposes on every press. */

type Spec = [number, number, number, number, number]; // centre x%, centre y%, width (% of min side), height (% of min side), rotation

// Element order: 0 blue disc, 1 black bar, 2 outline ring, 3 image A, 4 image B, 5 arch, 6 hairline,
// 7 numeral, 8 blue square, 9 dot grid, 10 cross, 11 caption
const compositions: Spec[][] = [
  [[78, 30, 50, 50, 0], [20, 84, 64, 6, 0], [24, 26, 34, 34, 0], [84, 78, 22, 29, -6], [8, 56, 15, 20, 5], [66, 72, 16, 24, 0], [50, 14, 80, 0.3, -9], [30, 74, 38, 26, 0], [92, 12, 5, 5, 12], [50, 91, 30, 8, 0], [70, 12, 6, 6, 45], [14, 10, 24, 6, 0]],
  [[22, 74, 44, 44, 0], [84, 24, 8, 62, 0], [74, 70, 30, 30, 0], [14, 22, 20, 26, 5], [58, 16, 22, 15, -4], [90, 80, 14, 21, 0], [50, 50, 90, 0.3, 24], [78, 52, 34, 24, 0], [6, 50, 6, 6, -10], [24, 12, 26, 8, 0], [48, 86, 7, 7, 45], [80, 92, 24, 6, 0]],
  [[50, 84, 62, 62, 0], [50, 12, 70, 5, 0], [12, 40, 28, 28, 0], [30, 24, 18, 24, 3], [76, 28, 24, 32, -3], [88, 62, 15, 22, 0], [50, 40, 100, 0.3, 0], [14, 82, 30, 22, 0], [64, 66, 7, 7, 20], [86, 90, 28, 7, 0], [38, 60, 5, 5, 45], [72, 10, 24, 6, 0]],
  [[14, 20, 36, 36, 0], [60, 90, 46, 7, 0], [88, 40, 30, 30, 0], [74, 76, 20, 26, 7], [34, 80, 18, 12, 0], [12, 70, 16, 24, 0], [40, 8, 70, 0.3, 14], [84, 22, 30, 22, 0], [50, 62, 4, 4, 0], [24, 52, 26, 8, 0], [92, 88, 7, 7, 45], [64, 50, 24, 6, 0]],
];

export function initComposition(stage: HTMLElement) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const els = [...stage.querySelectorAll<HTMLElement>('[data-el]')];
  const label = stage.querySelector<HTMLElement>('[data-comp]');
  const depths = els.map((e) => parseFloat(e.dataset.depth!));
  let idx = 0, W = 0, H = 0;
  const target = els.map(() => ({ x: 0, y: 0, s: 1 }));
  const cur = els.map(() => ({ x: 0, y: 0, s: 1 }));
  const ptr = { x: 0.5, y: 0.5, px: -9999, py: -9999 };
  let raf = 0;

  function apply(i: number) {
    const M = Math.min(W, H), set = compositions[i];
    els.forEach((el, k) => {
      const [x, y, w, h, r] = set[k];
      const inner = el.firstElementChild as HTMLElement;
      el.style.left = `${x}%`; el.style.top = `${y}%`;
      inner.style.width = `${(w / 100) * M * 1.0}px`; inner.style.height = `${(h / 100) * M * 1.0}px`;
      inner.style.rotate = `${r}deg`;
      el.style.setProperty('--fs', `${(w / 100) * M * 0.62}px`);
    });
    if (label) label.textContent = `Composition ${String(i + 1).padStart(2, '0')} / ${String(compositions.length).padStart(2, '0')}`;
  }
  function next() { idx = (idx + 1) % compositions.length; apply(idx); kick(); }

  function loop() {
    let moving = false;
    els.forEach((el, k) => {
      const d = depths[k];
      const r = el.getBoundingClientRect(), sr = stage.getBoundingClientRect();
      const cx = r.left - sr.left + r.width / 2, cy = r.top - sr.top + r.height / 2;
      const dist = Math.hypot(cx - ptr.px, cy - ptr.py), near = Math.max(0, 1 - dist / (Math.min(W, H) * 0.3));
      target[k].x = (0.5 - ptr.x) * 70 * d; target[k].y = (0.5 - ptr.y) * 46 * d; target[k].s = 1 + near * 0.12 * (0.4 + d * 0.4);
      const c = cur[k], q = reduce ? 1 : 0.09;
      c.x += (target[k].x - c.x) * q; c.y += (target[k].y - c.y) * q; c.s += (target[k].s - c.s) * q;
      if (Math.abs(target[k].x - c.x) > 0.05 || Math.abs(target[k].y - c.y) > 0.05 || Math.abs(target[k].s - c.s) > 0.001) moving = true;
      el.style.transform = `translate(-50%, -50%) translate(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px) scale(${c.s.toFixed(3)})`;
    });
    raf = moving ? requestAnimationFrame(loop) : 0;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

  stage.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    ptr.px = e.clientX - r.left; ptr.py = e.clientY - r.top; ptr.x = ptr.px / r.width; ptr.y = ptr.py / r.height; kick();
  });
  stage.addEventListener('pointerleave', () => { ptr.px = ptr.py = -9999; ptr.x = ptr.y = 0.5; kick(); });
  stage.addEventListener('click', (e) => { if (!(e.target as HTMLElement).closest('button, a')) next(); });
  stage.querySelector('[data-act=next]')?.addEventListener('click', (e) => { e.stopPropagation(); next(); });
  stage.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); next(); } });

  new ResizeObserver(() => { W = stage.clientWidth; H = stage.clientHeight; apply(idx); kick(); }).observe(stage);
  W = stage.clientWidth; H = stage.clientHeight; apply(idx); kick();
}

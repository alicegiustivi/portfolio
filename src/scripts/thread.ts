/* Prototype A — the thread.
   One blue thread passes through the name. Drag its three handles to bend it;
   every letter it crosses fills with blue. */

const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initThread(stage: HTMLElement) {
  const svg = stage.querySelector<SVGSVGElement>('[data-thread]')!;
  const path = svg.querySelector<SVGPathElement>('path.t')!;
  const handles = [...svg.querySelectorAll<SVGGElement>('[data-h]')];
  const chars = [...stage.querySelectorAll<HTMLElement>('[data-ch]')];
  const fill = chars.map(() => 0);

  const pts = [{ x: 0.03, y: 0.7 }, { x: 0.5, y: 0.34 }, { x: 0.97, y: 0.6 }];
  let W = 0, H = 0, touched = false, raf = 0, last = 0;

  function build() {
    const P = pts.map((p) => [p.x * W, p.y * H]);
    const a = [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]];
    const c = [2 * P[2][0] - P[1][0], 2 * P[2][1] - P[1][1]];
    const S = [a, P[0], P[1], P[2], c];
    let d = `M${P[0][0].toFixed(1)},${P[0][1].toFixed(1)}`;
    for (let i = 1; i <= 2; i++) { // two segments: P0→P1 and P1→P2
      const [p0, p1, p2, p3] = [S[i - 1], S[i], S[i + 1], S[i + 2]];
      d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    path.setAttribute('d', d);
    handles.forEach((h, i) => h.setAttribute('transform', `translate(${P[i][0].toFixed(1)} ${P[i][1].toFixed(1)})`));
  }

  function measure() {
    const sr = stage.getBoundingClientRect();
    const total = path.getTotalLength();
    const N = 150;
    const samples: [number, number][] = [];
    for (let i = 0; i <= N; i++) { const p = path.getPointAtLength((total * i) / N); samples.push([p.x, p.y]); }
    let moving = false;
    chars.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const px = r.width * 0.1, py = r.height * 0.1;
      const l = r.left - sr.left + px, rr = r.right - sr.left - px, t = r.top - sr.top + py, b = r.bottom - sr.top - py;
      let best = Infinity;
      for (const [x, y] of samples) {
        const dx = Math.max(l - x, 0, x - rr), dy = Math.max(t - y, 0, y - b);
        const d = Math.hypot(dx, dy);
        if (d < best) best = d;
      }
      const target = Math.max(0, 1 - best / 26);
      fill[i] = reduce() ? target : fill[i] + (target - fill[i]) * 0.16;
      if (Math.abs(fill[i] - target) > 0.003) moving = true;
      el.style.setProperty('--p', fill[i].toFixed(3));
    });
    return moving;
  }

  function frame(t: number) {
    if (!touched && !reduce()) { // gentle idle sway until the visitor takes hold
      pts[1].y = 0.34 + 0.07 * Math.sin(t / 1500);
      pts[1].x = 0.5 + 0.05 * Math.sin(t / 2300 + 1);
      pts[2].y = 0.6 + 0.05 * Math.sin(t / 1900 + 2);
    }
    build();
    const moving = measure();
    raf = (!touched && !reduce()) || moving ? requestAnimationFrame(frame) : 0;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  const size = () => { W = stage.clientWidth; H = stage.clientHeight; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); kick(); };
  new ResizeObserver(size).observe(stage);
  size();

  handles.forEach((h, i) => {
    h.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      h.setPointerCapture(e.pointerId); h.classList.add('drag'); touched = true;
    });
    h.addEventListener('pointermove', (e) => {
      if (!h.hasPointerCapture(e.pointerId)) return;
      const r = stage.getBoundingClientRect();
      pts[i].x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      pts[i].y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      kick();
    });
    const end = (e: PointerEvent) => { h.classList.remove('drag'); h.releasePointerCapture?.(e.pointerId); };
    h.addEventListener('pointerup', end);
    h.addEventListener('pointercancel', end);
    h.addEventListener('keydown', (e) => {
      const s = e.shiftKey ? 0.08 : 0.025;
      const m: Record<string, [number, number]> = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] };
      if (!m[e.key]) return;
      e.preventDefault(); touched = true;
      pts[i].x = Math.min(1, Math.max(0, pts[i].x + m[e.key][0]));
      pts[i].y = Math.min(1, Math.max(0, pts[i].y + m[e.key][1]));
      kick();
    });
  });
}

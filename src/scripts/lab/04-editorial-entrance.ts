/* 04 — The Editorial Entrance
   The name as a magazine cover. Peel the page corner (drag, or press the button / Enter) to reveal
   the contents beneath; layered cover elements drift at different depths with the pointer. */

type V = [number, number];

export function initCover(stage: HTMLElement) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cover = stage.querySelector<HTMLElement>('[data-cover]')!;
  const flap = stage.querySelector<SVGPolygonElement>('[data-flap]')!;
  const fold = stage.querySelector<SVGLineElement>('[data-fold]')!;
  const svg = flap.ownerSVGElement!;
  const toc = stage.querySelector<HTMLElement>('[data-toc]')!;
  const layers = [...stage.querySelectorAll<HTMLElement>('[data-depth]')];
  const btn = stage.querySelector<HTMLButtonElement>('[data-turn]');
  let W = 0, H = 0, C: V = [0, 0], done = false, dragging = false, anim = 0;

  const idle = (): V => [W - 46, H - 46];
  const corner = (): V => [W, H];

  function clipHalf(poly: V[], M: V, n: V): { keep: V[]; cut: V[] } {
    const side = (p: V) => (p[0] - M[0]) * n[0] + (p[1] - M[1]) * n[1];
    const keep: V[] = [], cut: V[] = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], sa = side(a), sb = side(b);
      if (sa <= 0) keep.push(a); else cut.push(a);
      if ((sa < 0 && sb > 0) || (sa > 0 && sb < 0)) {
        const t = sa / (sa - sb), p: V = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        keep.push(p); cut.push(p);
      }
    }
    return { keep, cut };
  }

  function draw() {
    const K = corner();
    const dx = C[0] - K[0], dy = C[1] - K[1], len = Math.hypot(dx, dy) || 1;
    const n: V = [dx / len, dy / len], M: V = [(K[0] + C[0]) / 2, (K[1] + C[1]) / 2];
    const rect: V[] = [[0, 0], [W, 0], [W, H], [0, H]];
    const { keep, cut } = clipHalf(rect, M, [-n[0], -n[1]]); // keep the side away from the dragged corner
    cover.style.clipPath = keep.length > 2 ? `polygon(${keep.map((p) => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(',')})` : 'polygon(0 0,0 0,0 0)';
    // flap = the cut-off triangle, reflected across the fold
    const refl = cut.map((p): V => { const d = (p[0] - M[0]) * n[0] + (p[1] - M[1]) * n[1]; return [p[0] - 2 * d * n[0], p[1] - 2 * d * n[1]]; });
    flap.setAttribute('points', refl.map((p) => p.join(',')).join(' '));
    flap.style.display = refl.length > 2 && keep.length > 2 ? '' : 'none';
    const t: V = [-n[1], n[0]];
    fold.setAttribute('x1', String(M[0] - t[0] * 2000)); fold.setAttribute('y1', String(M[1] - t[1] * 2000));
    fold.setAttribute('x2', String(M[0] + t[0] * 2000)); fold.setAttribute('y2', String(M[1] + t[1] * 2000));
    fold.style.display = flap.style.display;
  }

  function tween(to: V, ms: number, then?: () => void) {
    cancelAnimationFrame(anim);
    const from: V = [...C]; const t0 = performance.now();
    if (reduce) { C = to; draw(); then?.(); return; }
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / ms), e = 1 - (1 - k) ** 3;
      C = [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e]; draw();
      if (k < 1) anim = requestAnimationFrame(step); else then?.();
    };
    anim = requestAnimationFrame(step);
  }
  function complete() {
    if (done) return; done = true;
    tween([-W * 0.9, H * 0.35], 900, () => { cover.style.display = 'none'; svg.style.display = 'none'; });
    cover.setAttribute('aria-hidden', 'true'); (cover as HTMLElement).inert = true;
    toc.inert = false; toc.removeAttribute('aria-hidden'); stage.classList.add('open');
    btn?.setAttribute('hidden', '');
  }

  function size() { W = stage.clientWidth; H = stage.clientHeight; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); if (!done && !dragging) C = idle(); draw(); }
  new ResizeObserver(size).observe(stage);
  size();

  // invite: the corner breathes until touched
  let hint = !reduce, t0 = performance.now();
  const breathe = (now: number) => {
    if (!hint || done || dragging) return;
    const k = (Math.sin((now - t0) / 700) + 1) / 2; C = [W - 34 - k * 22, H - 34 - k * 22]; draw();
    requestAnimationFrame(breathe);
  };
  requestAnimationFrame(breathe);

  const handle = stage.querySelector<HTMLElement>('[data-handle]')!;
  handle.addEventListener('pointerdown', (e) => { if (done) return; hint = false; dragging = true; cancelAnimationFrame(anim); handle.setPointerCapture(e.pointerId); stage.classList.add('peeling'); });
  handle.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const r = stage.getBoundingClientRect();
    C = [Math.min(W, Math.max(-W, e.clientX - r.left)), Math.min(H, Math.max(0, e.clientY - r.top))]; draw();
  });
  const release = (e: PointerEvent) => {
    if (!dragging) return; dragging = false; stage.classList.remove('peeling'); handle.releasePointerCapture?.(e.pointerId);
    if (C[0] < W * 0.55) complete(); else { tween(idle(), 500, () => { hint = !reduce; t0 = performance.now(); requestAnimationFrame(breathe); }); }
  };
  handle.addEventListener('pointerup', release); handle.addEventListener('pointercancel', release);
  btn?.addEventListener('click', () => { hint = false; complete(); });
  handle.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowLeft') { e.preventDefault(); hint = false; complete(); } });

  // layered cover: elements drift at different depths
  let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
  const move = () => {
    cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
    layers.forEach((l) => { const d = parseFloat(l.dataset.depth!); l.style.translate = `${(cx * d).toFixed(1)}px ${(cy * d).toFixed(1)}px`; });
    raf = Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1 ? requestAnimationFrame(move) : 0;
  };
  stage.addEventListener('pointermove', (e) => {
    if (reduce || done) return;
    const r = stage.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - 0.5) * -40; ty = ((e.clientY - r.top) / r.height - 0.5) * -26;
    if (!raf) raf = requestAnimationFrame(move);
  });
}

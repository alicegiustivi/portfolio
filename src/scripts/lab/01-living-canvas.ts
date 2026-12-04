/* 01 — The Living Canvas
   A flow field of thin lines. The pointer stirs it; clicks plant vortices that slowly fade;
   interaction raises "energy", which makes more of the field electric blue. The name sits above,
   its white letters acting as paper cut-outs: the field only shows around them. */

export function initLivingCanvas(stage: HTMLElement) {
  const cv = stage.querySelector<HTMLCanvasElement>('canvas')!;
  const ctx = cv.getContext('2d')!;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const meter = stage.querySelector<HTMLElement>('[data-energy]');
  let W = 0, H = 0;

  type P = { x: number; y: number; life: number; blue: boolean; sp: number };
  let parts: P[] = [];
  const pointer = { x: -9999, y: -9999, vx: 0, vy: 0, down: false, active: false };
  const vortices: { x: number; y: number; born: number; s: number }[] = [];
  const rings: { x: number; y: number; born: number }[] = [];
  let energy = 0, t = 0, ghost = true, ghostT = 0, raf = 0;

  const spawn = (p?: P): P => {
    const q = p ?? { x: 0, y: 0, life: 0, blue: false, sp: 1 };
    q.x = Math.random() * W; q.y = Math.random() * H;
    q.life = 80 + Math.random() * 220; q.sp = 0.7 + Math.random() * 0.9;
    q.blue = Math.random() < 0.1 + energy * 0.55;
    return q;
  };

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = stage.clientWidth; H = stage.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#fafaf8'; ctx.fillRect(0, 0, W, H);
    const n = W < 700 ? 420 : 1050;
    parts = Array.from({ length: n }, () => spawn());
  }

  const field = (x: number, y: number) =>
    (Math.sin(x * 0.0021 + t * 0.2) + Math.cos(y * 0.0029 - t * 0.15) + 1.3 * Math.sin((x + y) * 0.0016 + t * 0.1)) * Math.PI;

  function step() {
    t += 0.008;
    if (ghost && !reduce) { // an invisible hand stirs the canvas until a visitor arrives
      ghostT += 0.012;
      pointer.x = W * (0.5 + 0.36 * Math.sin(ghostT)); pointer.y = H * (0.5 + 0.3 * Math.sin(ghostT * 1.7 + 1));
      pointer.vx = Math.cos(ghostT) * 6; pointer.vy = Math.cos(ghostT * 1.7) * 5;
    }
    energy = Math.max(0, energy - 0.0009);
    if (pointer.down) energy = Math.min(1, energy + 0.01);
    ctx.fillStyle = `rgba(250,250,248,${0.07 + (reduce ? 0.2 : 0)})`;
    ctx.fillRect(0, 0, W, H);

    const R = Math.min(W, H) * 0.22;
    const now = performance.now();
    for (const p of parts) {
      const a = field(p.x, p.y);
      let vx = Math.cos(a) * p.sp * (1 + energy), vy = Math.sin(a) * p.sp * (1 + energy);

      const dx = p.x - pointer.x, dy = p.y - pointer.y, d = Math.hypot(dx, dy);
      if (d < R) {
        const s = (1 - d / R) ** 2, inv = 1 / (d + 0.001);
        vx += (-dy * inv * 3.2 + dx * inv * (pointer.down ? -2.6 : 1.1)) * s + pointer.vx * 0.06 * s;
        vy += (dx * inv * 3.2 + dy * inv * (pointer.down ? -2.6 : 1.1)) * s + pointer.vy * 0.06 * s;
      }
      for (let i = vortices.length - 1; i >= 0; i--) {
        const v = vortices[i], age = (now - v.born) / 24000;
        if (age >= 1) { vortices.splice(i, 1); continue; }
        const vdx = p.x - v.x, vdy = p.y - v.y, vd = Math.hypot(vdx, vdy), VR = R * 1.5;
        if (vd < VR) { const s = (1 - vd / VR) ** 2 * (1 - age) * v.s, inv = 1 / (vd + 0.001); vx += -vdy * inv * 2.6 * s; vy += vdx * inv * 2.6 * s; }
      }
      for (let i = rings.length - 1; i >= 0; i--) {
        const g = rings[i], age = (now - g.born) / 1100;
        if (age >= 1) { rings.splice(i, 1); continue; }
        const rdx = p.x - g.x, rdy = p.y - g.y, rd = Math.hypot(rdx, rdy), rr = age * Math.max(W, H) * 0.6;
        if (Math.abs(rd - rr) < 46) { const k = (1 - age) * 5 / (rd + 1); vx += rdx * k; vy += rdy * k; }
      }

      const nx = p.x + vx, ny = p.y + vy;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(nx, ny);
      ctx.strokeStyle = p.blue ? `rgba(18,59,255,${0.55 + energy * 0.4})` : 'rgba(11,11,14,0.55)';
      ctx.lineWidth = 0.7 + energy * 0.9 + (p.blue ? 0.3 : 0);
      ctx.stroke();
      p.x = nx; p.y = ny; p.life--;
      if (p.life <= 0 || nx < -10 || ny < -10 || nx > W + 10 || ny > H + 10) spawn(p);
    }
    if (meter) meter.textContent = String(Math.round(energy * 100)).padStart(3, '0');
  }

  const loop = () => { step(); raf = requestAnimationFrame(loop); };

  stage.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (ghost) { ghost = false; }
    pointer.vx = x - pointer.x; pointer.vy = y - pointer.y;
    if (Math.abs(pointer.vx) > 200) { pointer.vx = pointer.vy = 0; }
    pointer.x = x; pointer.y = y; pointer.active = true;
    energy = Math.min(1, energy + Math.min(0.02, Math.hypot(pointer.vx, pointer.vy) * 0.0006));
  });
  stage.addEventListener('pointerleave', () => { pointer.x = pointer.y = -9999; pointer.vx = pointer.vy = 0; pointer.down = false; });
  stage.addEventListener('pointerdown', (e) => {
    const r = stage.getBoundingClientRect();
    ghost = false; pointer.down = true; pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
    vortices.push({ x: pointer.x, y: pointer.y, born: performance.now(), s: (Math.random() < 0.5 ? -1 : 1) * (1 + energy) });
    if (vortices.length > 8) vortices.shift();
    rings.push({ x: pointer.x, y: pointer.y, born: performance.now() });
    energy = Math.min(1, energy + 0.12);
  });
  window.addEventListener('pointerup', () => { pointer.down = false; });

  new ResizeObserver(resize).observe(stage);
  resize();
  if (reduce) { for (let i = 0; i < 260; i++) step(); } else { loop(); }
}

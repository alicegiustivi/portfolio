/* 07 — Aether Flow (port)
   A faithful vanilla port of the "Aether Flow" hero: a drifting particle network whose nodes are pushed
   away by the pointer and joined by lines. Recoloured to the identity: white ground, electric-blue nodes,
   hairlines in ink, and lines near the pointer turn soft gray. */

const BLUE = '18, 59, 255', GRAY = '206, 206, 212', PAPER = '#fafaf8';

type Particle = { x: number; y: number; dx: number; dy: number; size: number };

export function initAetherFlow(stage: HTMLElement) {
  if (stage.dataset.flow) return; // never start two animation loops on one stage
  stage.dataset.flow = '1';
  const canvas = stage.querySelector<HTMLCanvasElement>('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse: { x: number | null; y: number | null; radius: number } = { x: null, y: null, radius: 200 };
  let W = 0, H = 0, particles: Particle[] = [], raf = 0;

  function init() {
    particles = [];
    const count = (W * H) / (W < 700 ? 6500 : 9000); // the original's density rule; denser on phones so the network still reads
    for (let i = 0; i < count; i++) {
      const size = Math.random() * 2 + 1;
      particles.push({
        x: Math.random() * (W - size * 4) + size * 2,
        y: Math.random() * (H - size * 4) + size * 2,
        dx: Math.random() * 0.4 - 0.2,
        dy: Math.random() * 0.4 - 0.2,
        size,
      });
    }
  }

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = stage.clientWidth; H = stage.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    init();
    if (reduce) draw();
  }

  function update(p: Particle) {
    if (p.x > W || p.x < 0) p.dx = -p.dx;
    if (p.y > H || p.y < 0) p.dy = -p.dy;
    if (mouse.x !== null && mouse.y !== null) { // the pointer draws nearby nodes towards it
      const dx = mouse.x - p.x, dy = mouse.y - p.y, d = Math.hypot(dx, dy) || 1;
      if (d < mouse.radius + p.size) {
        const force = (mouse.radius - d) / mouse.radius;
        const core = 80; // a wider, softer halo: nodes lean toward the cursor without gathering tightly
        const pull = d > core ? force * 0.9 : -(1 - d / core) * 1.4;
        p.x += (dx / d) * pull;
        p.y += (dy / d) * pull;
      }
    }
    p.x += p.dx; p.y += p.dy;
  }

  function connect() {
    const maxD = Math.max((W / 7) * (H / 7), 20000); // squared distance, as in the original, with a floor so small screens still connect
    ctx.lineWidth = 1;
    for (let a = 0; a < particles.length; a++) {
      for (let b = a; b < particles.length; b++) {
        const A = particles[a], B = particles[b];
        const d = (A.x - B.x) ** 2 + (A.y - B.y) ** 2;
        if (d >= maxD) continue;
        const alpha = Math.max(0, 1 - d / 20000);
        if (alpha <= 0.02) continue;
        const nearPointer = mouse.x !== null && Math.hypot(A.x - mouse.x, A.y - (mouse.y as number)) < mouse.radius;
        ctx.strokeStyle = nearPointer ? `rgba(${GRAY}, ${Math.min(1, alpha) * 0.6})` : `rgba(${BLUE}, ${alpha * 0.45})`;
        ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
      }
    }
  }

  function draw() {
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
    for (const p of particles) {
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${BLUE}, 0.85)`; ctx.fill();
    }
    connect();
  }

  function animate() {
    for (const p of particles) update(p);
    draw();
    raf = requestAnimationFrame(animate);
  }

  stage.addEventListener('pointermove', (e) => {
    if (reduce) return;
    const r = stage.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  stage.addEventListener('pointerleave', () => { mouse.x = null; mouse.y = null; });

  new ResizeObserver(resize).observe(stage);
  resize();
  if (!reduce) animate();
}

/** Proximity-reactive outlined name: letters fill with blue as the pointer (or a finger) approaches. */
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initProximityName(hero: HTMLElement) {
  const chars = [...hero.querySelectorAll<HTMLElement>('[data-ch]')];
  const state = chars.map(() => 0);
  let px = -9999, py = -9999, raf = 0;
  const radius = () => Math.max(160, Math.min(window.innerWidth * 0.18, 340));

  const tick = () => {
    let moving = false;
    const r = radius();
    chars.forEach((el, i) => {
      const b = el.getBoundingClientRect();
      const d = Math.hypot(px - (b.left + b.width / 2), py - (b.top + b.height / 2));
      const target = Math.max(0, 1 - d / r) ** 1.6;
      state[i] = reduce() ? target : state[i] + (target - state[i]) * 0.14;
      if (Math.abs(state[i] - target) > 0.002) moving = true;
      el.style.setProperty('--p', state[i].toFixed(3));
    });
    raf = moving ? requestAnimationFrame(tick) : 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

  hero.addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; kick(); });
  hero.addEventListener('pointerdown', (e) => { px = e.clientX; py = e.clientY; kick(); });
  hero.addEventListener('pointerleave', () => { px = py = -9999; kick(); });
}

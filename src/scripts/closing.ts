/* Section 05 — Personal Closing. The blue thread is drawn by the scroll itself: it runs from the top of the section to the
   bottom as you read down, eased so it glides rather than jumps. Each line surfaces as the thread reaches it, and the
   hollow mark at the end appears last. With reduced motion (or no scroll) everything is simply there. */
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export function initClosing(root: HTMLElement) {
  if (root.dataset.ready) return;
  root.dataset.ready = '1';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { root.style.setProperty('--p', '1'); root.classList.add('still'); return; }

  root.classList.add('armed');
  const body = root.querySelector<HTMLElement>('.cl-body')!;
  const slots = [...root.querySelectorAll<HTMLElement>('.cl-slot')];
  let target = 0, cur = 0, raf = 0;

  const measure = () => {
    const r = body.getBoundingClientRect();
    // the thread completes when the bottom of the lines' area reaches the bottom of the viewport, so the last line is
    // already on screen while the section is still being read, not only once it has scrolled almost out of view
    target = clamp((innerHeight - r.top) / Math.max(1, r.height));
    kick();
  };
  const frame = () => {
    raf = 0;
    cur += (target - cur) * 0.1;                     // ease toward the scroll position
    if (Math.abs(target - cur) < 0.0005) cur = target;
    root.style.setProperty('--p', cur.toFixed(4));
    const h = body.offsetHeight, bt = body.getBoundingClientRect().top;
    slots.forEach((s) => s.classList.toggle('on', cur * h > s.getBoundingClientRect().top - bt + 24));
    root.classList.toggle('end', cur > 0.985);
    if (cur !== target) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  addEventListener('scroll', measure, { passive: true });
  addEventListener('resize', measure);
  measure();
}

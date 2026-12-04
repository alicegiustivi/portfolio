/* Section 04 — Beyond the Projects. The running order opens line by line as you scroll; at the end the lines step aside
   and the skills appear as an index. Pointing at (or focusing) a skill lights up the lines it came from. Touch only scrolls.
   Same engine as Section 03: a tall track holds a sticky stage that receives --p (0 → 1) while the track scrolls past. */
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export function initBeyond(root: HTMLElement) {
  if (root.dataset.ready) return;
  root.dataset.ready = '1';
  const trk = root.querySelector<HTMLElement>('.bd-trk')!, st = root.querySelector<HTMLElement>('.bd-st')!;
  const rows = [...st.querySelectorAll<HTMLElement>('.bd-row')], n = rows.length;

  const hit = (k: string | null) => rows.forEach((r) => r.classList.toggle('hit', !!k && (r.dataset.s ?? '').split('|').includes(k)));
  st.addEventListener('pointerover', (e) => { if (e.pointerType === 'touch') return; const t = (e.target as HTMLElement).closest<HTMLElement>('[data-k]'); hit(t ? t.dataset.k! : null); });
  st.addEventListener('pointerleave', () => hit(null));
  st.addEventListener('focusin', (e) => { const t = (e.target as HTMLElement).closest<HTMLElement>('[data-k]'); hit(t ? t.dataset.k! : null); });
  st.addEventListener('focusout', () => hit(null));

  let last = -1, raf = 0;
  const paint = (p: number) => {
    const f = clamp(p / 0.82) * n;
    rows.forEach((r, k) => r.style.setProperty('--o', clamp(1 - (Math.abs(f - (k + 0.5)) - 0.3) / 0.25).toFixed(3)));
    const ix = sm(0.82, 0.92, p);
    st.style.setProperty('--ix', ix.toFixed(3));
    st.classList.toggle('ix-on', ix > 0.02);   // keeps the index out of the tab order until it appears
  };
  const tick = () => {
    raf = 0;
    const r = trk.getBoundingClientRect(); if (r.bottom < -300 || r.top > innerHeight + 300) return;
    const range = Math.max(1, trk.offsetHeight - st.offsetHeight), top = parseFloat(getComputedStyle(st).top) || 0, p = clamp((top - r.top) / range);
    if (Math.abs(p - last) > 1e-4) { last = p; st.style.setProperty('--p', p.toFixed(4)); paint(p); }
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', () => { last = -1; kick(); });
  new ResizeObserver(() => { last = -1; kick(); }).observe(st);
  paint(0); kick();
}

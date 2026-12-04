/* Lab — three ways to show the skills in the running order. Same engine as the other Section 04 prototypes:
   each .trk[data-scene] holds a sticky .st that receives --p while the track scrolls past. */
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

function scene(st: HTMLElement, mode: 'c1' | 'c2' | 'c3') {
  const R = [...st.querySelectorAll<HTMLElement>('.cr')], n = R.length;
  const words = [...st.querySelectorAll<HTMLElement>('.pw')];
  const hit = (k: string | null) => R.forEach((r) => r.classList.toggle('hit', !!k && (r.dataset.s ?? '').split('|').includes(k)));
  st.addEventListener('pointerover', (e) => { const t = (e.target as HTMLElement).closest<HTMLElement>('[data-k]'); hit(t ? t.dataset.k! : null); });
  st.addEventListener('pointerleave', () => hit(null));
  st.addEventListener('focusin', (e) => { const t = (e.target as HTMLElement).closest<HTMLElement>('[data-k]'); hit(t ? t.dataset.k! : null); });
  st.addEventListener('focusout', () => hit(null));
  return (p: number) => {
    const endAt = mode === 'c2' ? 0.97 : 0.82, f = clamp(p / endAt) * n;
    R.forEach((r, k) => r.style.setProperty('--o', clamp(1 - (Math.abs(f - (k + 0.5)) - 0.3) / 0.25).toFixed(3)));
    const ix = mode === 'c2' ? 0 : sm(0.82, 0.92, p);
    st.style.setProperty('--ix', ix.toFixed(3));
    if (mode === 'c3') words.forEach((w, i) => w.style.setProperty('--wo', sm(0.88 + (i / words.length) * 0.1, 0.9 + (i / words.length) * 0.1, p).toFixed(3)));
  };
}

const entries: { trk: HTMLElement; st: HTMLElement; f: (p: number) => void; last: number }[] = []; let bound = false, raf = 0;
const tick = () => {
  raf = 0;
  entries.forEach((e) => {
    if (!e.trk.isConnected) return;
    const r = e.trk.getBoundingClientRect(); if (r.bottom < -300 || r.top > innerHeight + 300) return;
    const range = Math.max(1, e.trk.offsetHeight - e.st.offsetHeight), top = parseFloat(getComputedStyle(e.st).top) || 0, p = clamp((top - r.top) / range);
    if (Math.abs(p - e.last) > 1e-4) { e.last = p; e.st.style.setProperty('--p', p.toFixed(4)); e.f(p); }
  });
};
const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

export function initSkills() {
  document.querySelectorAll<HTMLElement>('.trk[data-scene]').forEach((trk) => {
    if (trk.dataset.ready) return; trk.dataset.ready = '1';
    const st = trk.querySelector<HTMLElement>('.st')!;
    entries.push({ trk, st, f: scene(st, trk.dataset.scene as 'c1' | 'c2' | 'c3'), last: -1 });
    new ResizeObserver(() => { entries.forEach((e) => (e.last = -1)); kick(); }).observe(st);
  });
  if (!bound) { bound = true; addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); }
  kick();
}

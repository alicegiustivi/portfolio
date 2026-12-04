/* Lab — Section 04 prototypes. Same engine as Section 03: each .trk[data-scene] holds a sticky .st that receives --p (0→1) while the track scrolls past,
   plus --in (0/1) when the pointer is over it. */
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const pad = (n: number) => String(n).padStart(2, '0');
type F = (p: number) => void;

/** A — layers slide up over each other; the layer beneath dims and settles back */
function a(st: HTMLElement): F {
  const L = [...st.querySelectorAll<HTMLElement>('.am')], n = L.length;
  return (p) => {
    const e = L.map((_, k) => (k === 0 ? 1 : sm((k - 1) / (n - 1) * 0.94 + 0.02, k / (n - 1) * 0.94 + 0.02, p)));
    L.forEach((l, k) => { l.style.setProperty('--e', e[k].toFixed(3)); l.style.setProperty('--u', (k + 1 < n ? e[k + 1] : 0).toFixed(3)); });
  };
}

/** B — one beat per experience, plus a last beat that lights the rest of the skills */
function b(st: HTMLElement): F {
  const X = [...st.querySelectorAll<HTMLElement>('.bx')], chips = [...st.querySelectorAll<HTMLElement>('.b-sk li')], cnt = st.querySelector('.b-n')!, n = X.length;
  const lit = (x: HTMLElement) => x.dataset.all ? chips.filter((c) => !X.some((o) => !o.dataset.all && (o.dataset.s ?? '').split('|').includes(c.dataset.k!))).map((c) => c.dataset.k!) : (x.dataset.s ?? '').split('|');
  const sets = X.map((x) => new Set(lit(x)));
  return (p) => {
    const f = p * n;
    X.forEach((x, k) => { const s = f - (k + 0.5); x.style.setProperty('--s', s.toFixed(3)); x.style.setProperty('--o', clamp(1 - (Math.abs(s) - 0.28) / 0.2).toFixed(3)); });
    const i = clamp(Math.floor(f), 0, n - 1);
    chips.forEach((c) => c.classList.toggle('on', i === n - 1 ? true : sets[i].has(c.dataset.k!)));
    cnt.textContent = `${pad(i + 1)} / ${pad(n)}`;
  };
}

/** C — the open line grows, the others compress; the skills column follows */
function c(st: HTMLElement): F {
  const R = [...st.querySelectorAll<HTMLElement>('.cr')], chips = [...st.querySelectorAll<HTMLElement>('.c-sk li')], n = R.length;
  const sets = R.map((r) => new Set((r.dataset.s ?? '').split('|')));
  return (p) => {
    const f = clamp(p / 0.94) * n;
    R.forEach((r, k) => r.style.setProperty('--o', clamp(1 - (Math.abs(f - (k + 0.5)) - 0.3) / 0.25).toFixed(3)));
    const i = clamp(Math.floor(f), 0, n - 1), all = p > 0.96;
    chips.forEach((ch) => ch.classList.toggle('on', all || sets[i].has(ch.dataset.k!)));
  };
}

const scenes: Record<string, (st: HTMLElement) => F> = { a, b, c };
const entries: { trk: HTMLElement; st: HTMLElement; f: F; last: number }[] = []; let bound = false, raf = 0;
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

export function initBeyond() {
  document.querySelectorAll<HTMLElement>('.trk[data-scene]').forEach((trk) => {
    if (trk.dataset.ready) return; trk.dataset.ready = '1';
    const st = trk.querySelector<HTMLElement>('.st')!;
    st.style.setProperty('--in', '0');
    st.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') st.style.setProperty('--in', '1'); });
    st.addEventListener('pointerleave', () => st.style.setProperty('--in', '0'));
    entries.push({ trk, st, f: scenes[trk.dataset.scene!](st), last: -1 });
    new ResizeObserver(() => { entries.forEach((e) => (e.last = -1)); kick(); }).observe(st);
  });
  if (!bound) { bound = true; addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); }
  kick();
}

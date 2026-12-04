/* Section 02 — a pinned, scroll-driven story.
   One persistent word. As you scroll, its letters change IN PLACE: each cell rolls from the old letter to the
   new one (left to right, so the change ripples through the word) while the word's width eases between lengths.
   Timeline per scene i:  fully in at p = i+.5 · holds to i+1 · rolls into the next word during [i+1, i+1.5]. */

const sm = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const pad = (n: number) => String(n).padStart(2, '0');
const shade = (c: Cell, e: number) => { c.out.style.setProperty('--k', (1 - 0.7 * e).toFixed(2)); c.inn.style.setProperty('--k', (0.3 + 0.7 * e).toFixed(2)); }; // the face turning away goes dim
const cube = (e: number) => `translateZ(calc(var(--d) * -1)) rotateX(${(e * 90).toFixed(2)}deg)`; // e: 0 = old face to the front, 1 = new face

type Cell = { el: HTMLElement; box: HTMLElement; out: HTMLElement; inn: HTMLElement };

function makeCell(host: HTMLElement): Cell {
  const el = document.createElement('span'); el.className = 'cell';
  const out = document.createElement('span'); out.className = 'ch';
  const inn = document.createElement('span'); inn.className = 'ch';
  const box = document.createElement('span'); box.className = 'box';
  box.append(out, inn); el.append(box); host.append(el);
  return { el, box, out, inn };
}
const setCh = (el: HTMLElement, c: string) => { el.textContent = c; el.dataset.c = c; };

export function initStory(root: HTMLElement) {
  if (root.dataset.ready) return;
  root.dataset.ready = '1';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; // CSS shows a static stack

  const scenes = [...root.querySelectorAll<HTMLElement>('[data-scene]')];
  const words = scenes.map((s) => [...(s.dataset.word ?? '').toLowerCase()]);
  const N = scenes.length, nMax = Math.max(...words.map((w) => w.length));
  const wl = root.querySelector<HTMLElement>('[data-wordline]')!, gh = root.querySelector<HTMLElement>('[data-ghost]')!;
  const ticks = [...root.querySelectorAll<HTMLButtonElement>('[data-tick]')];
  const cur = root.querySelector<HTMLElement>('[data-cur]');
  const hint = root.querySelector<HTMLElement>('[data-hint]');
  const PMAX = N - 0.15;

  const wc = Array.from({ length: nMax }, () => makeCell(wl));
  const gc = Array.from({ length: 2 }, () => makeCell(gh));
  wc.forEach((c) => c.out.style.setProperty('--p', '1'));

  // ---- glyph widths (so the word can ease between lengths) ----
  const wW = new Map<string, number>(), gW = new Map<string, number>();
  function measure(host: HTMLElement, chars: string[], into: Map<string, number>) {
    host.querySelectorAll('.probe').forEach((n) => n.remove());
    const probes = chars.map((c) => { const p = document.createElement('span'); p.className = 'probe'; p.textContent = c; host.append(p); return [c, p] as const; });
    probes.forEach(([c, p]) => into.set(c, p.getBoundingClientRect().width));
    probes.forEach(([, p]) => p.remove());
  }
  const remeasure = () => {
    measure(wl, [...new Set(words.flat())], wW);
    measure(gh, [...'0123456789'], gW);
    buildX();
    const dw = `${(gW.get('0') ?? 0).toFixed(1)}px`;
    gc.forEach((c) => (c.el.style.width = dw));
  };
  const wOf = (c: string | undefined) => (c ? wW.get(c) ?? 0 : 0);
  let xs: number[][] = [];
  const buildX = () => { xs = words.map((w) => { let x = 0; return w.map((c) => { const at = x; x += wOf(c); return at; }); }); };

  let key = '', raf = 0, active = -1;
  function update() {
    raf = 0;
    const r = root.getBoundingClientRect();
    const range = Math.max(1, root.offsetHeight - window.innerHeight);
    const p = clamp(-r.top / range) * PMAX;

    // which words are on stage, and how far the roll has gone
    let A = 0, B = -1, u = 0, fill = 0;
    if (p < 1) fill = sm(0, 0.5, p);           // first word: outline fills in
    else { const j = Math.min(N - 2, Math.floor(p - 1)); A = j; B = j + 1; u = clamp((p - (j + 1)) / 0.5); }

    const k = `${A}/${B}`;
    if (k !== key) {
      key = k;
      wc.forEach((c, i) => { setCh(c.out, B < 0 ? '' : words[A][i] ?? ''); setCh(c.inn, B < 0 ? words[A][i] ?? '' : words[B][i] ?? ''); });
      const a = pad(A + 1), b = pad(B < 0 ? A + 1 : B + 1);
      gc.forEach((c, i) => { setCh(c.out, a[i]); setCh(c.inn, b[i]); });
    }

    // the word: each letter is a cube. Its two faces sit at their OWN word's column, so nothing ever overlaps.
    wc.forEach((c, i) => {
      const xa = xs[A]?.[i], xb = B < 0 ? undefined : xs[B]?.[i];
      const ca = wOf(words[A][i]), cb = B < 0 ? 0 : wOf(words[B][i]);
      const fa = xa ?? xb ?? 0, fb = xb ?? xa ?? 0;
      c.out.style.setProperty('--x', `${fa.toFixed(1)}px`);
      c.inn.style.setProperty('--x', `${(B < 0 ? fa : fb).toFixed(1)}px`);
      if (B < 0) { // phase 0: the first word fills in
        c.box.style.transform = cube(1); shade(c, 1);
        c.inn.style.setProperty('--p', sm(0, 1, fill).toFixed(3));
        c.el.style.perspectiveOrigin = `${(fa + ca / 2).toFixed(1)}px 50%`;
      } else {
        const e = sm(0, 1, clamp(u));
        c.box.style.transform = cube(e); shade(c, e);
        c.inn.style.setProperty('--p', e.toFixed(3));
        c.el.style.perspectiveOrigin = `${((1 - e) * (fa + ca / 2) + e * (fb + cb / 2)).toFixed(1)}px 50%`; // vanish between the two faces' centres
      }
    });
    // the ghost numeral turns with it
    gc.forEach((c) => {
      c.box.style.transform = cube(B < 0 ? 1 : sm(0, 1, clamp(u)));
    });

    // lines and lists: each scene's own window
    scenes.forEach((s, i) => {
      const last = i === N - 1;
      const line = sm(i + 0.25, i + 0.5, p) * (last ? 1 : 1 - sm(i + 0.85, i + 1.1, p));
      s.style.setProperty('--line', line.toFixed(3));
      s.inert = line < 0.3;
    });

    const now = clamp(Math.floor(p - 0.5), 0, N - 1);
    if (now !== active) {
      active = now;
      ticks.forEach((t, i) => t.setAttribute('aria-current', String(i === now)));
      if (cur) cur.textContent = pad(now + 1);
    }
    hint?.classList.toggle('gone', p > 0.08);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(update); };

  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', () => { remeasure(); kick(); });
  ticks.forEach((t, i) => t.addEventListener('click', () => {
    const r = root.getBoundingClientRect(), top = r.top + window.scrollY, range = root.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + ((i + 0.7) / PMAX) * range, behavior: 'smooth' });
  }));

  Promise.all([document.fonts.load('800 100px Figtree'), document.fonts.ready]).then(() => { remeasure(); key = ''; update(); });
  update();
}

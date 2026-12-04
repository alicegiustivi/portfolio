/* Lab — Section 07, concept 1 (the cover), second round: three ways to divide it. English only. */
import { item, verbs, issues, items } from '../../data/edition';
import { nodes, edges } from '../../data/graph';

const L = 'en' as const;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const today = () => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const forLine = (name: HTMLInputElement) => (name.value.trim() ? `For ${esc(name.value.trim())}` : 'For you');
/** Largest size (in cqw) at which a word of n letters fits a width of w cqw, capped at max. */
const fit = (n: number, w: number, max: number) => Math.min(max, w / (n * 0.54)).toFixed(2);
const swap = (poster: HTMLElement) => { if (reduced()) return; poster.classList.add('swap'); requestAnimationFrame(() => requestAnimationFrame(() => poster.classList.remove('swap'))); };

/* ───────────── A — Crossings ───────────── */
const interests = nodes.filter((n) => n.kind === 'interest');
const touching = (id: string) => edges.filter(([a, b]) => b === id && nodes.find((n) => n.id === a)!.kind !== 'interest').map(([a]) => nodes.find((n) => n.id === a)!);
const near = (id: string) => edges.filter(([a, b]) => (a === id || b === id) && nodes.find((n) => n.id === (a === id ? b : a))!.kind === 'interest').map(([a, b]) => (a === id ? b : a));

export function initCrossing(root: HTMLElement) {
  const poster = root.querySelector<HTMLElement>('.c')!;
  const name = root.querySelector<HTMLInputElement>('input')!;
  const btns = [...root.querySelectorAll<HTMLButtonElement>('[data-id]')];
  let sel = ['fashion', 'business'];
  const label = (id: string) => interests.find((n) => n.id === id)!.label[L];
  const list = (ns: ReturnType<typeof touching>, cls = '') => ns.length ? `<ul class="${cls}">${ns.map((n) => `<li><b>${n.label[L]}</b>${n.blurb ? `<span>${n.blurb[L]}</span>` : ''}</li>`).join('')}</ul>` : '';
  const draw = () => {
    btns.forEach((b) => { const i = sel.indexOf(b.dataset.id!); b.setAttribute('aria-pressed', String(i >= 0)); b.dataset.n = i >= 0 ? String(i + 1) : ''; });
    if (sel.length === 1) {
      const a = sel[0], t = touching(a), nr = near(a);
      poster.className = 'c c1 one';
      poster.innerHTML = `
        <p class="c-top mono"><span>The Personal Edition</span><span>N° ${a.slice(0, 3).toUpperCase()}</span></p>
        <h3 class="c1-a" style="font-size:${fit(label(a).length, 90, 30)}cqw">${label(a)}</h3>
        <div class="c1-body">
          <p class="mono c1-k">${t.length ? `Touches ${t.length} ${t.length === 1 ? 'thing' : 'things'}` : 'Touches nothing yet'}</p>
          ${t.length ? list(t, 'c1-big') : `<p class="c1-none script">Nothing yet. Still working out how.</p>`}
          ${nr.length ? `<p class="mono c1-near">Next to · ${nr.map(label).join(', ')}</p>` : ''}
        </div>
        <p class="c-foot mono"><span>${forLine(name)}</span><span>${today()}</span></p>`;
    } else {
      const [a, b] = sel, ta = touching(a), tb = touching(b), shared = ta.filter((x) => tb.some((y) => y.id === x.id));
      const onlyA = ta.filter((x) => !shared.includes(x)), onlyB = tb.filter((x) => !shared.includes(x));
      poster.className = 'c c1 two';
      const bw = Number(fit(label(b).length, 100, 20)) * 0.92;
      poster.style.setProperty('--bw', `${bw.toFixed(1)}cqw`);
      poster.innerHTML = `
        <p class="c-top mono"><span>The Personal Edition</span><span>${a.slice(0, 3).toUpperCase()} × ${b.slice(0, 3).toUpperCase()}</span></p>
        <h3 class="c1-a" style="font-size:${fit(label(a).length, 90, 26)}cqw">${label(a)}</h3>
        <h3 class="c1-b" style="font-size:${fit(label(b).length, 100, 20)}cqw">${label(b)}</h3>
        <div class="c1-meet">
          <p class="mono c1-k">Where they meet</p>
          ${shared.length ? list(shared, 'c1-big') : `<p class="c1-none script">Nothing yet.</p><p class="c1-sub">Still working out how.</p>`}
        </div>
        <div class="c1-only">
          <div><span class="mono">Only ${label(a)}</span>${onlyA.length ? `<p>${onlyA.map((n) => n.label[L]).join(' · ')}</p>` : '<p>—</p>'}</div>
          <div><span class="mono">Only ${label(b)}</span>${onlyB.length ? `<p>${onlyB.map((n) => n.label[L]).join(' · ')}</p>` : '<p>—</p>'}</div>
        </div>
        <p class="c-foot mono"><span>${forLine(name)}</span><span>${today()}</span></p>`;
    }
    swap(poster);
  };
  btns.forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.id!;
    sel = sel.includes(id) ? (sel.length > 1 ? sel.filter((x) => x !== id) : sel) : [...sel, id].slice(-2);
    draw();
  }));
  name.addEventListener('input', () => { const f = poster.querySelector('.c-foot span'); if (f) f.innerHTML = forLine(name); });
  draw();
}

/* ───────────── B — What she does ───────────── */
export function initVerbs(root: HTMLElement) {
  const poster = root.querySelector<HTMLElement>('.c')!;
  const name = root.querySelector<HTMLInputElement>('input')!;
  const btns = [...root.querySelectorAll<HTMLButtonElement>('[data-id]')];
  let cur = verbs[0], first = true;
  const draw = () => {
    btns.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.id === cur.id)));
    const n = cur.rows.length;
    poster.className = `c c2 n${n}`;
    poster.innerHTML = `
      <p class="c-top mono"><span>The Personal Edition</span><span>N° 0${verbs.indexOf(cur) + 1} / 06</span></p>
      <h3 class="c2-word" style="font-size:${fit(cur.word[L].length, 90, 31)}cqw">${cur.word[L]}</h3>
      <p class="c2-sub script">${cur.sub[L]}</p>
      <ol class="c2-rows">${cur.rows.map((r, i) => { const it = item(r.id); return `<li><span class="mono c2-n">0${i + 1}</span><strong>${it.title[L]}</strong><span class="mono c2-p">${it.period[L]}</span><p>${(r.line ?? it.line)[L]}</p></li>`; }).join('')}</ol>
      <p class="c2-idx mono">${verbs.map((v) => `<span class="${v.id === cur.id ? 'on' : ''}">${v.word[L]}</span>`).join('')}</p>
      <p class="c-foot mono"><span>${forLine(name)}</span><span>${today()}</span></p>`;
    if (!first) swap(poster); first = false;
  };
  btns.forEach((b) => b.addEventListener('click', () => { cur = verbs.find((v) => v.id === b.dataset.id)!; draw(); }));
  name.addEventListener('input', () => { const f = poster.querySelector('.c-foot span'); if (f) f.innerHTML = forLine(name); });
  draw();
}

/* ───────────── C — Back issues ───────────── */
export function initIssues(root: HTMLElement) {
  const poster = root.querySelector<HTMLElement>('.c')!;
  const name = root.querySelector<HTMLInputElement>('input')!;
  const btns = [...root.querySelectorAll<HTMLButtonElement>('[data-id]')];
  let cur = issues[2], first = true;
  const draw = () => {
    btns.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.id === cur.id)));
    const list = items.filter((i) => i.years.some((y) => cur.years.includes(y)))
      .sort((a, b) => a.years[0] - b.years[0] || a.period[L].localeCompare(b.period[L]));
    const dense = list.length > 4;
    poster.className = `c c3 ${dense ? 'dense' : 'sparse'}`;
    poster.innerHTML = `
      <p class="c-top mono"><span>The Personal Edition</span><span>Issue ${cur.label}</span></p>
      <h3 class="c3-y" style="font-size:${cur.label.length > 4 ? 33 : 40}cqw" aria-label="${cur.label}">${[...cur.label].map((c) => `<span>${c}</span>`).join('')}</h3>
      <p class="c3-k mono">${list.length} ${list.length === 1 ? 'thing' : 'things'} on the cover</p>
      <ol class="c3-rows">${list.map((it) => `<li><strong>${it.title[L]}</strong><span class="mono">${it.period[L]}</span><p>${it.line[L]}</p></li>`).join('')}</ol>
      <p class="c-foot mono"><span>${forLine(name)}</span><span>${today()}</span></p>`;
    if (!first) swap(poster); first = false;
  };
  btns.forEach((b) => b.addEventListener('click', () => { cur = issues.find((i) => i.id === b.dataset.id)!; draw(); }));
  name.addEventListener('input', () => { const f = poster.querySelector('.c-foot span'); if (f) f.innerHTML = forLine(name); });
  draw();
}

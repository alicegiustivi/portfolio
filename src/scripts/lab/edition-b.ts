/* Lab — Section 07, "What she does", third round: the same six editions, three ways of giving each one its own layout. English only. */
import { item, verbs } from '../../data/edition';

const L = 'en' as const;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const today = () => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const fit = (n: number, w: number, max: number) => Math.min(max, w / (n * 0.54));

type V = (typeof verbs)[number];
const markup = (v: V, ver: string, who: string) => {
  const w = v.word[L], n = v.rows.length, i = verbs.indexOf(v);
  const fs = fit(w.length, 90, 31).toFixed(2);
  return `<div class="pw"><div class="p ${ver} ${ver}-${v.id} n${n}" data-l="${esc(w[0])}" data-l2="${esc(w.slice(0, 2))}" style="--fs:${fs}cqw;--n:${w.length}">
    <p class="p-top mono"><span>The Personal Edition</span><span>N° 0${i + 1} / 06</span></p>
    <h3 class="p-word" aria-label="${w}" data-w="${w}">${[...w].map((c) => `<span>${c}</span>`).join('')}</h3>
    <p class="p-sub script">${v.sub[L]}</p>
    <ol class="p-rows">${v.rows.map((r, k) => { const it = item(r.id); return `<li><span class="mono p-n">0${k + 1}</span><strong>${it.title[L]}</strong><span class="mono p-p">${it.period[L]}</span><p>${(r.line ?? it.line)[L]}</p></li>`; }).join('')}</ol>
    <p class="p-idx mono">${verbs.map((x) => `<span class="${x.id === v.id ? 'on' : ''}">${x.word[L]}</span>`).join('')}</p>
    <p class="p-foot mono"><span class="p-for">${who}</span><span>${today()}</span></p>
  </div></div>`;
};

export function initVersion(root: HTMLElement, ver: string) {
  const stage = root.querySelector<HTMLElement>('.ed-stage > .host')!;
  const sheet = root.nextElementSibling as HTMLElement;
  const name = root.querySelector<HTMLInputElement>('input')!;
  const btns = [...root.querySelectorAll<HTMLButtonElement>('[data-id]')];
  const toggle = root.querySelector<HTMLButtonElement>('[data-sheet]')!;
  const who = () => (name.value.trim() ? `For ${esc(name.value.trim())}` : 'For you');
  let cur = verbs[0], first = true;
  const draw = () => {
    btns.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.id === cur.id)));
    stage.innerHTML = markup(cur, ver, who());
    if (!first && !reduced()) { stage.classList.add('swap'); requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.remove('swap'))); }
    first = false;
  };
  const drawSheet = () => { sheet.innerHTML = verbs.map((v) => `<button type="button" class="sh" data-pick="${v.id}" aria-label="${v.word[L]}">${markup(v, ver, who())}</button>`).join(''); };
  btns.forEach((b) => b.addEventListener('click', () => { cur = verbs.find((v) => v.id === b.dataset.id)!; draw(); }));
  sheet.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-pick]'); if (!t) return;
    cur = verbs.find((v) => v.id === t.dataset.pick)!; draw(); stage.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' });
  });
  toggle.addEventListener('click', () => {
    const open = sheet.hidden; sheet.hidden = !open; toggle.textContent = open ? 'Hide the six' : 'See all six';
    toggle.setAttribute('aria-pressed', String(open)); if (open) drawSheet();
  });
  name.addEventListener('input', () => { root.querySelectorAll('.p-for').forEach((f) => { f.innerHTML = who(); }); });
  draw();
}

/* Lab — Section 07, three directions. English only; the real build is bilingual. */
import { lenses, starts, exp, project, skill, facts, sentence, projects, experiences } from '../../data/edition';

const L = 'en' as const;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const today = () => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const seg = (root: HTMLElement, onPick: (id: string) => void, initial: string) => {
  const btns = [...root.querySelectorAll<HTMLButtonElement>('[data-id]')];
  const set = (id: string) => btns.forEach((b) => { const on = b.dataset.id === id; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
  btns.forEach((b, i) => {
    b.addEventListener('click', () => { set(b.dataset.id!); onPick(b.dataset.id!); });
    b.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (!d) return; e.preventDefault();
      const n = btns[(i + d + btns.length) % btns.length]; n.focus(); n.click();
    });
  });
  set(initial);
};

/* ───────────── 1 — The cover ───────────── */
export function initCover(root: HTMLElement) {
  const poster = root.querySelector<HTMLElement>('.e1')!;
  const name = root.querySelector<HTMLInputElement>('input')!;
  let lens = lenses[0], first = true;
  const draw = () => {
    const p = project(lens.project), x = exp(lens.exp), no = `${lens.id[0].toUpperCase()}·0${lenses.indexOf(lens) + 1}`;
    poster.className = `e1 e1--${lens.id}`;
    poster.innerHTML = `
      <p class="e1-top mono"><span>The Personal Edition</span><span>N° ${no}</span></p>
      <h3 class="e1-word" aria-label="${lens.word[L]}">${[...lens.word[L]].map((c, i) => `<span style="--i:${i}">${c}</span>`).join('')}</h3>
      <p class="e1-sig script" aria-hidden="true">Alice Giustivi</p>
      <div class="e1-lines">
        <div><span class="mono">Project · ${p.num}</span><strong>${p.title}</strong><p>${p.idea[L]}</p></div>
        <div><span class="mono">Experience</span><strong>${x.org[L].split(' · ')[0]}</strong><p>${x.role[L]} · ${x.period[L]}</p></div>
        <div><span class="mono">Keeps showing up</span><p class="e1-sk">${lens.skills.map((s) => `<i>${skill(s, L)}</i>`).join('')}</p></div>
      </div>
      <p class="e1-q">${sentence(L)}</p>
      <p class="e1-for mono"><span>${esc(name.value.trim() ? `For ${name.value.trim()}` : 'For you')}</span><span>${today()}</span></p>`;
    if (!first && !reduced()) { poster.classList.add('swap'); requestAnimationFrame(() => requestAnimationFrame(() => poster.classList.remove('swap'))); }
    first = false;
  };
  seg(root.querySelector<HTMLElement>('[role=radiogroup]')!, (id) => { lens = lenses.find((l) => l.id === id)!; draw(); }, lens.id);
  name.addEventListener('input', () => { const f = poster.querySelector('.e1-for span'); if (f) f.textContent = name.value.trim() ? `For ${name.value.trim()}` : 'For you'; });
  draw();
}

/* ───────────── 2 — The fold ───────────── */
export function initFold(root: HTMLElement) {
  const sheet = root.querySelector<HTMLElement>('.e2')!;
  const name = root.querySelector<HTMLInputElement>('input')!;
  const toggle = root.querySelector<HTMLButtonElement>('[data-fold]')!;
  const pick = { lens: '', proj: '', exp: '' };
  const panels = [...sheet.querySelectorAll<HTMLElement>('.pn')];
  const set = (i: number, html: string) => { const p = panels[i]; p.innerHTML = html; p.classList.remove('empty'); if (!reduced()) { p.classList.remove('stamp'); void p.offsetWidth; p.classList.add('stamp'); } };
  const word = () => lenses.find((l) => l.id === pick.lens)?.word[L] ?? '';
  const sentenceHtml = () => {
    const s = sentence(L), w = word();
    return w && s.toLowerCase().includes(w.toLowerCase()) ? esc(s).replace(new RegExp(w, 'i'), (m) => `<em>${m}</em>`) : esc(s);
  };
  const empty = (i: number, label: string) => { panels[i].classList.add('empty'); panels[i].innerHTML = `<span class="mono">${label}</span>`; };
  const f = facts(L);
  const base = () => {
    set(1, `<span class="mono">Studying</span><p>${f.studying}</p><span class="mono">Based in</span><p>${f.based}</p>`);
    set(2, `<span class="mono">Way of working</span><p class="big">${f.way}</p>`);
    panels[1].classList.remove('stamp'); panels[2].classList.remove('stamp');
  };
  const cover = () => set(0, `<span class="mono">The Personal Edition</span><h3>Alice<br>Giustivi</h3><b class="script">${word() || 'a little piece of her'}</b>`);
  const back = () => set(7, `<span class="mono">Made for</span><p class="big">${esc(name.value.trim() || 'you')}</p><span class="mono">${today()}<br>© 2026 Alice Giustivi</span>`);
  const skills = () => {
    const e = pick.exp ? exp(pick.exp) : null, l = lenses.find((x) => x.id === pick.lens);
    if (!e && !l) return empty(5, '3 · Skills follow your picks');
    const ids = [...new Set([...(l?.skills ?? []), ...(e?.skills ?? [])])].slice(0, 6);
    set(5, `<span class="mono">Keeps showing up</span><ul>${ids.map((s) => `<li>${skill(s, L)}</li>`).join('')}</ul>`);
  };
  const refresh = () => {
    if (pick.lens) { cover(); set(6, `<span class="mono">In her words</span><p class="big q">${sentenceHtml()}</p>`); skills(); } else { empty(0, '1 · Pick a language'); empty(6, 'Her sentence'); skills(); }
    if (pick.proj) { const p = project(pick.proj); set(3, `<span class="mono">Project · ${p.num}</span><h4>${p.title}</h4><p>${p.idea[L]}</p><span class="mono">${p.status[L]}</span>`); } else empty(3, '2 · Pick a project');
    if (pick.exp) { const e = exp(pick.exp); set(4, `<span class="mono">Experience</span><h4>${e.org[L].split(' · ')[0]}</h4><p>${e.role[L]} · ${e.period[L]}</p><p class="sm">${e.facts[L][0]}</p>`); } else empty(4, '3 · Pick an experience');
    back();
  };
  const chips = (sel: string, key: 'lens' | 'proj' | 'exp') => {
    const g = root.querySelector<HTMLElement>(sel)!;
    seg(g, (id) => { pick[key] = id; refresh(); }, '');
    g.querySelectorAll('[data-id]').forEach((b) => { (b as HTMLElement).tabIndex = 0; });
  };
  chips('[data-g=lens]', 'lens'); chips('[data-g=proj]', 'proj'); chips('[data-g=exp]', 'exp');
  name.addEventListener('input', back);
  toggle.addEventListener('click', () => {
    const folded = sheet.classList.toggle('folded');
    toggle.textContent = folded ? 'Unfold' : 'Fold it up';
    toggle.setAttribute('aria-pressed', String(folded));
  });
  base(); refresh();
}

/* ───────────── 3 — Where would you start ───────────── */
export function initRunning(root: HTMLElement) {
  const list = root.querySelector<HTMLElement>('.e3-rows')!;
  const head = root.querySelector<HTMLElement>('.e3-head')!;
  const btns = [...root.querySelectorAll<HTMLButtonElement>('[data-id]')];
  const reset = root.querySelector<HTMLButtonElement>('[data-reset]')!;
  let order: string[] = [];
  const rows = new Map<string, HTMLElement>();
  const detail = (id: string) => {
    const s = starts.find((x) => x.id === id)!;
    if (s.kind === 'exp') { const e = exp(s.ref); return { t: e.org[L].split(' · ')[0], sub: `${e.role[L]} · ${e.period[L]}`, f: e.facts[L][s.fact] }; }
    const p = project(s.ref); return { t: p.title, sub: p.status[L], f: p.idea[L] };
  };
  starts.forEach((s) => {
    const d = detail(s.id), li = document.createElement('li');
    li.className = 'e3-row'; li.dataset.id = s.id;
    li.innerHTML = `<span class="e3-n mono"></span><h4 class="e3-w">${s.word[L]}</h4><div class="e3-d"><strong>${d.t}</strong><span class="mono">${d.sub}</span><p>${d.f}</p></div>`;
    rows.set(s.id, li); list.append(li);
  });
  const layout = () => {
    const before = new Map([...rows].map(([k, el]) => [k, el.getBoundingClientRect()]));
    const all = [...order, ...starts.map((s) => s.id).filter((id) => !order.includes(id))];
    all.forEach((id, i) => {
      const el = rows.get(id)!, rank = order.indexOf(id);
      el.style.order = String(i); el.dataset.rank = String(rank);
      (el.querySelector('.e3-n') as HTMLElement).textContent = rank >= 0 ? `0${rank + 1}` : '—';
      el.setAttribute('aria-hidden', String(rank < 0));
      list.append(el);
    });
    head.innerHTML = order.length ? `Your edition starts from <em>${starts.find((s) => s.id === order[0])!.word[L]}</em>.` : `Where would you <em>start</em>?`;
    btns.forEach((b) => { const r = order.indexOf(b.dataset.id!); b.setAttribute('aria-pressed', String(r >= 0)); b.dataset.n = r >= 0 ? String(r + 1) : ''; });
    reset.hidden = !order.length;
    if (reduced()) return;
    rows.forEach((el, k) => {
      const a = before.get(k)!, b = el.getBoundingClientRect(); const dy = a.top - b.top;
      if (Math.abs(dy) > 1) el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.22,1,.36,1)' });
    });
  };
  btns.forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.id!; order = order.includes(id) ? order.filter((x) => x !== id) : [...order, id]; layout();
  }));
  reset.addEventListener('click', () => { order = []; layout(); });
  layout();
}
void projects; void experiences;

/* Section 07 — The Personal Edition. Pick an area, the poster is recomposed; type a name, it is printed on it; save it as an image. */
import { verbs } from '../data/edition';
import { posterHTML, dateLabel, forLine, type PosterText } from './edition-poster';
import { posterToPng } from './edition-export';
import type { Lang } from '../data/ui';

export function initEdition(root: HTMLElement) {
  if (root.dataset.ready) return;
  root.dataset.ready = '1';
  const lang = root.dataset.lang as Lang;
  const t = JSON.parse(root.dataset.t!) as PosterText & { saving: string; save: string; failed: string; showing: string };
  const stage = root.querySelector<HTMLElement>('.pe-stage')!;
  const name = root.querySelector<HTMLInputElement>('input')!;
  const btns = [...root.querySelectorAll<HTMLButtonElement>('[data-id]')];
  const save = root.querySelector<HTMLButtonElement>('[data-save]')!;
  const live = root.querySelector<HTMLElement>('[data-live]')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = verbs.find((v) => v.id === (btns.find((b) => b.getAttribute('aria-checked') === 'true')?.dataset.id ?? 'build'))!, first = true;
  const html = () => posterHTML(cur, lang, t, name.value, dateLabel(lang));

  const draw = () => {
    btns.forEach((b) => { const on = b.dataset.id === cur.id; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
    stage.innerHTML = html();
    live.textContent = `${t.showing}: ${cur.word[lang]}`;
    if (!first && !reduced) print();
    first = false;
  };
  /* "Printing": the sheet is revealed line by line from the top, in short steps, behind a moving print head. */
  let run: Animation[] = [];
  const print = () => {
    run.forEach((a) => a.cancel());
    const pw = stage.querySelector<HTMLElement>('.pe-pw')!;
    const head = document.createElement('i');
    head.className = 'pe-head'; head.setAttribute('aria-hidden', 'true');
    stage.append(head);
    const o = { duration: 1500, easing: 'steps(18, end)', fill: 'both' as const };
    const a = pw.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], o);
    const b = head.animate([{ top: '0%', opacity: 1 }, { top: '100%', opacity: 1, offset: .98 }, { top: '100%', opacity: 0 }], o);
    run = [a, b];
    b.onfinish = () => { head.remove(); a.cancel(); };
    b.oncancel = () => head.remove();
  };
  btns.forEach((b, i) => {
    b.addEventListener('click', () => { cur = verbs.find((v) => v.id === b.dataset.id)!; draw(); });
    b.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return; e.preventDefault();
      const n = btns[(i + d + btns.length) % btns.length]; n.focus(); n.click();
    });
  });
  name.addEventListener('input', () => { const f = stage.querySelector('.pe-for'); if (f) f.innerHTML = forLine(t, name.value); });

  save.addEventListener('click', async () => {
    const label = save.querySelector('span')!, before = label.textContent;
    save.disabled = true; label.textContent = t.saving;
    try {
      const blob = await posterToPng(html());
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `alice-giustivi-personal-edition-${cur.id}.png`;
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    } catch { live.textContent = t.failed; }
    finally { save.disabled = false; label.textContent = before; }
  });
  draw();
}

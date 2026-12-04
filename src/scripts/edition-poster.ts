/* Section 07 — the poster markup. Pure string building, so the same function runs on the server (first paint) and in the browser (every change). */
import { item, verbs, type Verb } from '../data/edition';
import type { Lang } from '../data/ui';

export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const fit = (n: number, w: number, max: number) => Math.min(max, w / (n * 0.54));

export type PosterText = { poster: string; forYou: string; forName: string };
export const dateLabel = (lang: Lang, d = new Date()) => d.toLocaleDateString(lang === 'it' ? 'it-IT' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export const forLine = (t: PosterText, name: string) => (name.trim() ? esc(t.forName.replace('{name}', name.trim())) : esc(t.forYou));

export function posterHTML(v: Verb, lang: Lang, t: PosterText, name: string, date: string) {
  const w = v.word[lang], n = v.rows.length, i = verbs.indexOf(v);
  const fs = fit(w.length, 90, 31).toFixed(2), fv = fit(w.length, 108, 52).toFixed(2);
  return `<div class="pe-pw"><article class="pe-p pe-${v.id} n${n}" aria-label="${esc(t.poster)} — ${esc(w)}" data-l="${esc(w[0])}" data-l2="${esc(w.slice(0, 2))}" style="--fs:${fs}cqw;--fv:${fv}cqw;--n:${[...w].length}">
    <p class="pe-top mono"><span>${esc(t.poster)}</span><span>N° 0${i + 1} / 0${verbs.length}</span></p>
    <h3 class="pe-word" aria-label="${esc(w)}" data-w="${esc(w)}">${[...w].map((c) => `<span aria-hidden="true">${c}</span>`).join('')}</h3>
    <p class="pe-sub script">${esc(v.sub[lang])}</p>
    <ol class="pe-rows">${v.rows.map((r) => { const it = item(r.id); return `<li><strong>${esc(it.title[lang])}</strong><span class="mono pe-pp">${esc(it.period[lang])}</span><p>${esc((r.line ?? it.line)[lang])}</p></li>`; }).join('')}</ol>
    <p class="pe-foot mono"><span class="pe-for">${forLine(t, name)}</span><span>${esc(date)}</span></p>
  </article></div>`;
}

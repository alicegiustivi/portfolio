/* Section 07 — save the poster as a PNG, without any library.
   The poster is rendered offscreen at 1080 px wide, every element gets its computed style written inline (pseudo-elements become real nodes),
   the fonts it uses are embedded, and the result is drawn into a canvas through an SVG foreignObject. */
const W = 1080, H = 1350, SCALE = 2;
const FAMILIES = ['Figtree', 'Figtree Variable', 'Pinyon Script', 'DM Mono'];

let fontCss: Promise<string> | null = null;
const toDataUrl = async (url: string) => {
  const blob = await (await fetch(url)).blob();
  return new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(blob); });
};
const embedFonts = () => fontCss ??= (async () => {
  const out: string[] = [];
  for (const sheet of [...document.styleSheets]) {
    let rules: CSSRuleList; try { rules = sheet.cssRules; } catch { continue; }
    for (const rule of [...rules]) {
      if (!(rule instanceof CSSFontFaceRule)) continue;
      const fam = rule.style.getPropertyValue('font-family').replace(/["']/g, '').trim();
      const range = rule.style.getPropertyValue('unicode-range');
      if (!FAMILIES.includes(fam) || (range && !range.includes('U+0000-00FF'))) continue;
      let css = rule.cssText;
      for (const m of css.matchAll(/url\(["']?([^"')]+)["']?\)\s*format\(["']?(woff2|woff)["']?\)/g)) {
        try { css = css.replace(m[0], `url(${await toDataUrl(new URL(m[1], sheet.href || location.href).href)}) format("${m[2]}")`); } catch { /* font stays referenced by URL */ }
      }
      css = css.replace(/url\([^)]*\)\s*format\(["']?woff["']?\)\s*,?/g, (x) => (x.startsWith('url(data') ? x : ''));
      out.push(css);
    }
  }
  return out.join('\n');
})();

const SKIP = new Set(['width', 'height', 'inline-size', 'block-size', 'perspective-origin', 'transform-origin']);
const copyStyle = (cs: CSSStyleDeclaration, dst: HTMLElement) => {
  let css = '';
  for (let i = 0; i < cs.length; i++) { const p = cs[i]; if (!SKIP.has(p)) css += `${p}:${cs.getPropertyValue(p)};`; }
  dst.style.cssText = css;
  dst.style.width = cs.width; dst.style.height = cs.height; dst.style.transformOrigin = cs.transformOrigin;
};
const pseudo = (src: Element, which: '::before' | '::after') => {
  const cs = getComputedStyle(src, which), c = cs.content;
  if (!c || c === 'none' || c === 'normal') return null;
  const el = document.createElement('span');
  copyStyle(cs, el);
  el.textContent = c.startsWith('"') ? c.slice(1, -1) : '';
  return el;
};
const inline = (src: Element, dst: Element) => {
  if (!(dst instanceof HTMLElement)) return;
  copyStyle(getComputedStyle(src), dst);
  const kids = [...src.children], dkids = [...dst.children];
  kids.forEach((k, i) => inline(k, dkids[i]));
  const b = pseudo(src, '::before'), a = pseudo(src, '::after');
  if (b) dst.insertBefore(b, dst.firstChild);
  if (a) dst.appendChild(a);
};

export async function posterToPng(html: string): Promise<Blob> {
  const host = document.createElement('div');
  host.setAttribute('aria-hidden', 'true');
  host.style.cssText = `position:fixed;left:-20000px;top:0;width:${W}px;pointer-events:none`;
  host.innerHTML = html;
  document.body.append(host);
  try {
    await document.fonts.ready;
    const src = host.querySelector<HTMLElement>('.pe-p')!;
    const clone = src.cloneNode(true) as HTMLElement;
    inline(src, clone);
    clone.style.margin = '0'; clone.style.boxShadow = 'none';
    clone.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
    const fonts = await embedFonts();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><foreignObject width="100%" height="100%"><style>${fonts}</style>${new XMLSerializer().serializeToString(clone)}</foreignObject></svg>`;
    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = W * SCALE; canvas.height = H * SCALE;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#fafaf8'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('no blob'))), 'image/png'));
  } finally { host.remove(); }
}

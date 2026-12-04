/* Procedural placeholder "photographs" (inline SVG) — stand-ins until real imagery exists.
   Palette is strictly electric blue / white / black. */
const B = '#123bff', K = '#0b0b0e', W = '#fafaf8';

export const artKinds = ['halftone', 'arch', 'stripes', 'rings', 'blob', 'grid', 'split', 'sun'] as const;
export type ArtKind = (typeof artKinds)[number];

export function art(kind: ArtKind, seed = 0): string {
  const r = (n: number) => ((Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  const svg = (inner: string, bg: string) => `<svg viewBox="0 0 100 130" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="130" fill="${bg}"/>${inner}</svg>`;
  switch (kind) {
    case 'halftone': {
      let d = '';
      for (let y = 0; y < 14; y++) for (let x = 0; x < 11; x++) {
        const cx = x * 9.5 + 4, cy = y * 9.5 + 4, dist = Math.hypot(cx - 50 - r(1) * 20, cy - 60);
        const rad = Math.max(0.4, 4.4 - dist / 14);
        d += `<circle cx="${cx}" cy="${cy}" r="${rad.toFixed(1)}" fill="${B}"/>`;
      }
      return svg(d, W);
    }
    case 'arch': return svg(`<path d="M18 130V62a32 32 0 0 1 64 0v68z" fill="${W}"/><circle cx="${40 + r(2) * 20}" cy="30" r="12" fill="${K}"/>`, B);
    case 'stripes': { let d = ''; for (let i = 0; i < 12; i++) d += `<rect x="${i * 9}" y="0" width="${4 + r(i) * 3}" height="130" fill="${K}" transform="rotate(${-14} 50 65)"/>`; return svg(d, W); }
    case 'rings': { let d = ''; for (let i = 1; i < 8; i++) d += `<circle cx="${50 + r(3) * 14 - 7}" cy="66" r="${i * 9}" fill="none" stroke="${i % 2 ? W : K}" stroke-width="${1.2 + r(i)}"/>`; return svg(d, B); }
    case 'blob': return svg(`<path d="M20 70c-6-26 20-44 42-38s34 28 26 50-30 34-52 24S26 90 20 70z" fill="${B}"/><circle cx="72" cy="30" r="8" fill="${W}"/>`, K);
    case 'grid': { let d = ''; for (let i = 1; i < 6; i++) d += `<path d="M0 ${i * 22}H100M${i * 17} 0V130" stroke="${K}" stroke-width=".8"/>`; return svg(d + `<rect x="${17 * 2}" y="${22 * 2}" width="34" height="44" fill="${B}"/>`, W); }
    case 'split': return svg(`<rect y="65" width="100" height="65" fill="${K}"/><circle cx="50" cy="65" r="26" fill="${W}"/>`, B);
    case 'sun': return svg(`<circle cx="50" cy="52" r="30" fill="${B}"/><rect y="78" width="100" height="52" fill="${K}"/><rect y="86" width="100" height="3" fill="${W}"/><rect y="96" width="100" height="2" fill="${W}"/>`, W);
  }
}

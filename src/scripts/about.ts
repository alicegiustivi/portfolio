/* Section 06 — About & Contact (the back cover). One reveal: the pieces surface in sequence when the section comes into view.
   Armed only here, so without JavaScript (or with reduced motion) everything is simply visible. */
export function initAbout(root: HTMLElement) {
  if (root.dataset.ready) return;
  root.dataset.ready = '1';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  root.classList.add('armed');
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { root.classList.add('on'); io.disconnect(); } }, { threshold: 0.2 });
  io.observe(root);
}

/* أدوات الموشن: كشف تقليل الحركة + ظهور مع السكرول. */

export function reducedMotion() {
  return typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function finePointer() {
  return typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches
}

let io = null

function observer() {
  if (io || typeof window === 'undefined' || !('IntersectionObserver' in window)) return null
  io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add('in')
        io.unobserve(e.target)
      }
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
  return io
}

export function observeReveal(el) {
  if (!el) return () => {}
  if (reducedMotion()) { el.classList.add('in'); return () => {} }
  const ob = observer()
  if (!ob) { el.classList.add('in'); return () => {} }
  ob.observe(el)
  return () => ob.unobserve(el)
}

import { useCallback, useEffect, useRef, useState } from 'react'
import { reducedMotion } from './motion.js'

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v)

/**
 * شريط أفقي بيتسحب بالماوس واللمس مع مومنتوم وسناب.
 * - الحركة كلها transform + rAF (مفيش مكتبة موشن).
 * - المشروع اللي في نص الشريط بيكبر وينزل شوية، وباقي الشريط بيهدى.
 * - prefers-reduced-motion: الشريط بيبقى scroll عادي بالكيبورد/اللمس.
 */
export default function useRail(itemCount) {
  const railRef = useRef(null)
  const trackRef = useRef(null)
  const progressRef = useRef(null)
  const slots = useRef([])
  const [active, setActive] = useState(0)
  const [isDragging, setDragging] = useState(false)
  const st = useRef({
    x: 0,
    minX: 0,
    maxX: 0,
    centers: [],
    widths: [],
    vw: 0,
    mode: 'idle',
    v: 0,
    target: 0,
    raf: 0,
    last: 0,
    focus: 0,
    dragging: false,
    moved: false,
    pointerId: null,
    startX: 0,
    startOffset: 0,
    samples: [],
    cache: [],
  })

  const setSlot = useCallback((i, el) => {
    if (el) slots.current[i] = el
    else delete slots.current[i]
  }, [])

  const snapX = useCallback((i) => {
    const s = st.current
    if (!s.centers.length) return 0
    const idx = clamp(i, 0, s.centers.length - 1)
    return clamp(s.vw / 2 - s.centers[idx], s.minX, s.maxX)
  }, [])

  const snapFor = useCallback((x) => {
    const s = st.current
    let best = 0
    let bd = Infinity
    for (let i = 0; i < s.centers.length; i++) {
      const d = Math.abs(snapX(i) - x)
      if (d < bd) { bd = d; best = i }
    }
    return snapX(best)
  }, [snapX])

  const paint = useCallback(() => {
    const s = st.current
    const track = trackRef.current
    if (!track) return
    track.style.transform = 'translate3d(' + s.x.toFixed(2) + 'px,0,0)'
    const cx = s.vw / 2
    const span = Math.max(220, s.vw * 0.36)
    let best = 0
    let bd = Infinity
    for (let i = 0; i < s.centers.length; i++) {
      const ad = Math.abs(s.centers[i] + s.x - cx)
      if (ad < bd) { bd = ad; best = i }
      const t = clamp(1 - ad / span, 0, 1)
      const key = Math.round(t * 100) / 100
      const el = slots.current[i]
      if (!el || s.cache[i] === key) continue
      s.cache[i] = key
      el.style.setProperty('--t', String(key))
      el.style.transform =
        'translate3d(0,' + (18 * key).toFixed(1) + 'px,0) scale(' + (0.9 + 0.16 * key).toFixed(3) + ')'
      el.style.zIndex = String(1 + Math.round(key * 10))
    }
    s.focus = best
    const p = progressRef.current
    if (p) {
      const range = s.maxX - s.minX
      const k = range > 0.5 ? clamp((s.maxX - s.x) / range, 0, 1) : 0
      p.style.transform = 'scaleX(' + k.toFixed(4) + ')'
    }
  }, [])

  const measure = useCallback(() => {
    const rail = railRef.current
    const track = trackRef.current
    if (!rail || !track) return
    const list = slots.current.slice(0, itemCount).filter((el) => el && el.isConnected)
    if (!list.length) return
    const s = st.current
    list.forEach((el) => { el.style.transform = '' })
    const trackRect = track.getBoundingClientRect()
    const cs = getComputedStyle(rail)
    const padL = parseFloat(cs.paddingLeft) || 0
    const padR = parseFloat(cs.paddingRight) || 0
    // عرض منطقة المحتوى (من غير الـpadding اللي بيعمل الحافة) — والمركز البصري هو نصها
    const vw = Math.max(1, rail.clientWidth - padL - padR)
    const centers = []
    const widths = []
    list.forEach((el) => {
      const r = el.getBoundingClientRect()
      widths.push(r.width)
      centers.push(r.left - trackRect.left + r.width / 2)
    })
    s.centers = centers
    s.widths = widths
    s.vw = vw
    s.cache = []
    const firstLeft = centers[0] - widths[0] / 2
    const lastRight = centers[centers.length - 1] + widths[widths.length - 1] / 2
    const contentW = lastRight - firstLeft
    if (contentW <= vw) {
      const x = (vw - contentW) / 2 - firstLeft
      s.minX = x
      s.maxX = x
      s.x = x
    } else {
      s.maxX = -firstLeft
      s.minX = vw - lastRight
      s.x = clamp(s.x, s.minX, s.maxX)
    }
    paint()
  }, [paint, itemCount])

  const stop = useCallback(() => {
    const s = st.current
    if (s.raf) { cancelAnimationFrame(s.raf); s.raf = 0 }
  }, [])

  const tick = useCallback((t) => {
    const s = st.current
    s.raf = 0
    const dt = s.last ? Math.min(34, t - s.last) : 16.7
    s.last = t
    if (s.mode === 'fling') {
      s.x += s.v * dt
      if (s.x > s.maxX || s.x < s.minX) {
        s.x = clamp(s.x, s.minX, s.maxX)
        s.v = 0
        s.mode = 'snap'
        s.target = snapFor(s.x)
      } else {
        s.v *= Math.exp(-dt / 340)
        if (Math.abs(s.v) < 0.02) {
          s.mode = 'snap'
          s.target = snapFor(s.x)
        }
      }
    } else if (s.mode === 'snap') {
      const k = 1 - Math.exp(-dt / 120)
      s.x += (s.target - s.x) * k
      if (Math.abs(s.target - s.x) < 0.4) {
        s.x = s.target
        s.mode = 'idle'
      }
    }
    paint()
    if (s.mode === 'idle') {
      s.last = 0
      setActive(s.focus)
    } else {
      s.raf = requestAnimationFrame(tick)
    }
  }, [paint, snapFor])

  const start = useCallback(() => {
    const s = st.current
    if (!s.raf) {
      s.last = 0
      s.raf = requestAnimationFrame(tick)
    }
  }, [tick])

  const goTo = useCallback((i) => {
    const s = st.current
    if (!s.centers.length) return
    const idx = clamp(i, 0, s.centers.length - 1)
    const target = snapX(idx)
    if (Math.abs(target - s.x) < 1) {
      setActive(idx)
      return
    }
    s.mode = 'snap'
    s.target = target
    s.v = 0
    start()
  }, [snapX, start])

  const reset = useCallback(() => {
    const s = st.current
    s.x = snapX(0)
    s.v = 0
    s.mode = 'idle'
    setActive(0)
    paint()
  }, [paint, snapX])

  const onPointerDown = useCallback((e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    const s = st.current
    s.dragging = true
    s.moved = false
    s.captured = false
    s.pointerId = e.pointerId
    s.startX = e.clientX
    s.startOffset = s.x
    s.samples = [{ t: performance.now(), x: e.clientX }]
    s.v = 0
    s.mode = 'drag'
    stop()
    setDragging(true)
    // مفيش capture هنا: لو الضغط ده تاپ عادي، الكليك لازم يوصل لكارت المشروع
    if (!reducedMotion()) start()
  }, [start, stop])

  const onPointerMove = useCallback((e) => {
    const s = st.current
    if (!s.dragging) return
    const dx = e.clientX - s.startX
    if (!s.moved && Math.abs(dx) > 6) {
      s.moved = true
      // بنمسك المؤشر بس لما يبقى سحب حقيقي، عشان الشريط يكمل معانا بره حدود السكة
      if (!s.captured && railRef.current) {
        try { railRef.current.setPointerCapture(s.pointerId); s.captured = true } catch (err) { /* ignore */ }
      }
    }
    let nx = s.startOffset + dx
    if (nx > s.maxX) nx = s.maxX + (nx - s.maxX) * 0.32
    else if (nx < s.minX) nx = s.minX + (nx - s.minX) * 0.32
    s.x = nx
    s.samples.push({ t: performance.now(), x: e.clientX })
    if (s.samples.length > 12) s.samples.shift()
    if (reducedMotion()) paint()
  }, [paint])

  const endDrag = useCallback((e) => {
    const s = st.current
    if (!s.dragging) return
    s.dragging = false
    setDragging(false)
    if (s.captured) {
      try { railRef.current.releasePointerCapture(s.pointerId) } catch (err) { /* ignore */ }
      s.captured = false
    }
    if (reducedMotion()) {
      s.samples = []
      s.x = snapFor(s.x)
      s.mode = 'idle'
      paint()
      setActive(s.focus)
      return
    }
    const now = performance.now()
    const pts = s.samples.filter((p) => now - p.t < 150)
    let v = 0
    if (pts.length >= 2) {
      const a = pts[0]
      const b = pts[pts.length - 1]
      const dt = Math.max(10, b.t - a.t)
      v = (b.x - a.x) / dt
    }
    if (reducedMotion() || Math.abs(v) < 0.06) {
      s.mode = 'snap'
      s.target = snapFor(s.x)
    } else {
      s.v = clamp(v, -3.4, 3.4)
      s.mode = 'fling'
    }
    s.samples = []
    start()
  }, [snapFor, start])

  /* تاپ على الموبايل: بنفتح الكارت بنفسنا عشان ما نعتمدش على click بعد pointerup */
  const tapOpen = useCallback((e) => {
    const s = st.current
    if (s.moved || e.pointerType === 'mouse') return
    const el = document.elementFromPoint(e.clientX, e.clientY)
    const card = el && el.closest ? el.closest('.rail-card') : null
    if (!card) return
    s.moved = false
    card.click()
    s.moved = true
  }, [])

  /* منع فتح المشروع بعد السحب */
  const suppressClick = useCallback(() => st.current.moved, [])
  const resetClick = useCallback(() => { st.current.moved = false }, [])

  useEffect(() => {
    measure()
    reset()
  }, [measure, reset, itemCount])

  useEffect(() => {
    const rail = railRef.current
    if (!rail) return
    const onResize = () => {
      const s = st.current
      const keep = s.focus
      measure()
      s.x = snapX(keep)
      paint()
    }
    window.addEventListener('resize', onResize)
    let ro = null
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(onResize)
      ro.observe(rail)
    }
    return () => {
      window.removeEventListener('resize', onResize)
      if (ro) ro.disconnect()
      stop()
    }
  }, [measure, paint, snapX, stop])

  /* عجلة الماوس الأفقية بتتحرك بالشريط */
  useEffect(() => {
    const rail = railRef.current
    if (!rail) return
    let t = 0
    const onWheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      const s = st.current
      s.mode = 'drag'
      s.x = clamp(s.x - e.deltaX, s.minX, s.maxX)
      paint()
      clearTimeout(t)
      t = setTimeout(() => {
        s.mode = 'snap'
        s.target = snapFor(s.x)
        start()
      }, 90)
    }
    rail.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      rail.removeEventListener('wheel', onWheel)
      clearTimeout(t)
    }
  }, [paint, snapFor, start])

  const onKeyDown = useCallback((e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(active + 1) }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(active - 1) }
  }, [active, goTo])

  return {
    railRef,
    trackRef,
    progressRef,
    setSlot,
    active,
    isDragging,
    goTo,
    measure,
    reset,
    resetClick,
    suppressClick,
    railProps: {
      onPointerDown,
      onPointerMove,
      onPointerUp: (e) => { endDrag(e); tapOpen(e) },
      onPointerCancel: endDrag,
      onKeyDown,
    },
  }
}

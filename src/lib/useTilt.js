import { useEffect, useRef } from 'react'
import { finePointer, reducedMotion } from './motion.js'

/**
 * ميل 3D خفيف مع حركة الماوس.
 * بيرجّع ref تحطه على العنصر اللي بيميل.
 */
export default function useTilt(strength = 6) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !finePointer() || reducedMotion()) return

    let raf = 0
    let rect = null
    let tx = 0
    let ty = 0
    let live = false

    const paint = () => {
      raf = 0
      if (!live || !rect) return
      el.style.transform =
        'perspective(900px) rotateX(' + (-ty * strength).toFixed(2) + 'deg) rotateY(' +
        (tx * strength).toFixed(2) + 'deg)'
    }

    const enter = () => {
      rect = el.getBoundingClientRect()
      live = true
      el.style.transition = 'transform .16s ease-out'
    }

    const move = (e) => {
      if (!rect) rect = el.getBoundingClientRect()
      tx = (e.clientX - rect.left) / rect.width - 0.5
      ty = (e.clientY - rect.top) / rect.height - 0.5
      if (!raf) raf = requestAnimationFrame(paint)
    }

    const leave = () => {
      live = false
      if (raf) { cancelAnimationFrame(raf); raf = 0 }
      el.style.transition = 'transform .5s cubic-bezier(.2,.7,.2,1)'
      el.style.transform = ''
    }

    el.addEventListener('pointerenter', enter)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointerenter', enter)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [strength])

  return ref
}

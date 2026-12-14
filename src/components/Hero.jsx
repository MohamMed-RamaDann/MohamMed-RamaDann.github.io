import { useEffect, useRef, useState } from 'react'
import useTilt from '../lib/useTilt.js'
import { reducedMotion } from '../lib/motion.js'

function useCountUp(target, enabled) {
  const [n, setN] = useState(enabled ? 0 : target)
  const ref = useRef(null)
  useEffect(() => {
    if (!enabled) { setN(target); return }
    const el = ref.current
    let raf = 0
    let io = null
    const run = () => {
      const t0 = performance.now()
      const step = (now) => {
        const k = Math.min((now - t0) / 1100, 1)
        setN(Math.round(target * (1 - Math.pow(1 - k, 3))))
        if (k < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }
    if (el && 'IntersectionObserver' in window) {
      io = new IntersectionObserver((es) => {
        if (es[0].isIntersecting) { run(); io.disconnect() }
      }, { threshold: 0.4 })
      io.observe(el)
    } else {
      run()
    }
    return () => {
      cancelAnimationFrame(raf)
      if (io) io.disconnect()
    }
  }, [target, enabled])
  return [n, ref]
}

function useRotator(words, enabled) {
  const [txt, setTxt] = useState(words[0] || '')
  const key = words.join('|')
  useEffect(() => {
    if (!enabled) { setTxt(words[0] || ''); return }
    let i = 0
    let c = (words[0] || '').length
    let del = true
    let tid = 0
    setTxt(words[0] || '')
    const tick = () => {
      const s = words[i % words.length] || ''
      if (!del) {
        c += 1
        setTxt(s.slice(0, c))
        if (c >= s.length) { del = true; tid = setTimeout(tick, 1900); return }
        tid = setTimeout(tick, 55)
        return
      }
      c -= 1
      setTxt(s.slice(0, Math.max(c, 0)))
      if (c <= 0) { del = false; i = (i + 1) % words.length; c = 0; tid = setTimeout(tick, 260); return }
      tid = setTimeout(tick, 26)
    }
    tid = setTimeout(tick, 1900)
    return () => clearTimeout(tid)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled])
  return txt
}

export default function Hero({ t, site, lang, projects }) {
  const tilt = useTilt(7)
  const still = reducedMotion()
  const [count, countRef] = useCountUp(projects || 18, !still)
  const words = lang === 'ar'
    ? ['بوستات سوشيال', 'كاروسيل', 'هويات بصرية', 'تصميمات أدوية', 'بوسترات أفلام', 'فيديوهات AI']
    : ['Social posts', 'Carousels', 'Brand identities', 'Pharma visuals', 'Movie posters', 'AI videos']
  const rot = useRotator(words, !still)

  const full = (lang === 'ar' ? site.name_ar : site.name_en) || 'Mohamed Ramadan'
  const parts = String(full).trim().split(/\s+/)
  const first = parts[0] || ''
  const rest = parts.slice(1).join(' ')

  return (
    <section className="relative overflow-hidden px-5 pb-8 pt-10 md:px-14 md:pt-16" id="top">
      <div className="glow glow-a glow-anim -left-24 -top-24 h-[380px] w-[380px]" />
      <div className="glow glow-b glow-anim2 -right-28 -bottom-28 h-[420px] w-[420px]" />
      <div className="hairlines hidden md:block" />

      <div className="relative z-10 mx-auto grid max-w-[1400px] items-center gap-12 lg:grid-cols-[1.12fr_0.88fr]">
        <div>
          <p className="m-0 flex items-center gap-2.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-accent">
            <i className="dot-pulse block h-2 w-2 rounded-full bg-accent" />
            {t('open')}
          </p>

          <p className="mb-2 mt-6 text-[15px] text-mut md:text-[17px]">{t('hi')}</p>

          <h1 className="display m-0 text-[clamp(2.9rem,10.5vw,7.6rem)]">
            <span className="block">{first}</span>
            <span className="block text-accent">{rest}</span>
          </h1>

          <p className="mt-4 text-[clamp(1.15rem,2.6vw,1.9rem)] font-extrabold leading-tight">
            <span className="text-accent">{t('role1')}</span> {t('role2')}
            <span className="mt-1 block min-h-[1.5em] text-[0.6em] font-normal text-mut" aria-hidden="true">
              <span className="inline-block align-top">
                {rot}
                <span className="ml-0.5 inline-block w-[2px] animate-pulse bg-accent align-middle" style={{ height: '1em' }} />
              </span>
            </span>
          </p>

          <p className="lead mt-2">{t('lead')}</p>

          <div className="mt-8 flex flex-wrap gap-2.5">
            <a className="btn btn-solid" href="#work">
              {t('cta_work')} <b>→</b>
            </a>
            <a className="btn" href={site.behance || 'https://www.behance.net/mohamed_max'} target="_blank" rel="noopener">
              Behance <b>↗</b>
            </a>
            <a className="btn" href="#contact">
              {t('cta_contact')} <b>↓</b>
            </a>
          </div>

          <ul className="mt-10 flex flex-wrap gap-x-9 gap-y-5 p-0 list-none">
            <li className="flex flex-col">
              <b ref={countRef} className="mono text-[clamp(1.5rem,3vw,2rem)] leading-none text-accent">{count}</b>
              <span className="mt-1 max-w-[16ch] text-[12px] text-mut">{t('st1')}</span>
            </li>
            <li className="flex flex-col">
              <b className="mono text-[clamp(1.5rem,3vw,2rem)] leading-none text-accent">2</b>
              <span className="mt-1 max-w-[16ch] text-[12px] text-mut">{t('st2')}</span>
            </li>
            <li className="flex flex-col">
              <b className="mono text-[clamp(1.5rem,3vw,2rem)] leading-none text-accent">2026</b>
              <span className="mt-1 max-w-[16ch] text-[12px] text-mut">{t('st3')}</span>
            </li>
          </ul>
        </div>

        <div className="relative">
          <div ref={tilt} className="tilt relative mx-auto max-w-[380px] rounded-[26px] border border-line bg-card p-4 shadow-[0_40px_90px_-40px_rgba(106,36,104,0.75)]">
            <div className="relative overflow-hidden rounded-[18px] border border-accent/60">
              <img
                src={site.photo || 'photo.webp'}
                alt={full}
                width="540"
                height="540"
                className="aspect-[1/1.08] w-full object-cover object-[50%_12%]"
                fetchPriority="high"
              />
            </div>

            <a
              href="#contact"
              className="badge-spin absolute -top-6 right-2 grid h-[92px] w-[92px] place-items-center rounded-full bg-accent text-center text-[10px] font-extrabold uppercase leading-tight text-white"
              aria-label={t('cta_contact')}
            >
              <span className="max-w-[68px]">{lang === 'ar' ? 'متاح للشغل ↗' : 'OPEN FOR WORK ↗'}</span>
            </a>

            <div className="mt-4 grid grid-cols-4 gap-2.5">
              <i className="aspect-[1.6] rounded-lg border border-line bg-[#0a0a0d]" />
              <i className="aspect-[1.6] rounded-lg border border-line bg-[#6a2468]" />
              <i className="aspect-[1.6] rounded-lg border border-line bg-[#f47a20]" />
              <i className="aspect-[1.6] rounded-lg border border-line bg-[#f5f0e8]" />
            </div>
            <p className="mt-4 text-[17px] font-extrabold leading-tight">{full}</p>
            <p className="mt-1 text-[10px] tracking-[0.16em] text-mut">{t('sub')}</p>
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto mt-10 flex max-w-[1400px] items-center gap-3 text-[10px] uppercase tracking-[0.22em] text-mut">
        <span className="block h-8 w-[1px] bg-gradient-to-b from-accent to-transparent" />
        {t('scroll')}
      </div>
    </section>
  )
}

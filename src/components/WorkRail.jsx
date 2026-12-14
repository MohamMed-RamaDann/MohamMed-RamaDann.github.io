import { useEffect, useMemo, useState } from 'react'
import useRail from '../lib/useRail.js'
import { isVid } from '../data/parse.js'
import { pickLang } from '../i18n.js'
import Reveal from '../lib/Reveal.jsx'

const FILTERS = [
  ['all', 'f_all'],
  ['pharma', 'f_pharma'],
  ['brand', 'f_brand'],
  ['social', 'f_social'],
  ['posters', 'f_posters'],
  ['ai', 'f_ai'],
]

export default function WorkRail({ projects, t, lang, onOpen }) {
  const [filter, setFilter] = useState('all')
  const [broken, setBroken] = useState(() => new Set())

  /* ملفات الفيديو المحلية: لو الملف مش موجود، الكارت بيرجع لصورة عادية. */
  useEffect(() => {
    const srcs = new Set()
    ;(projects || []).forEach((p) => p.imgs.forEach((s) => {
      if (isVid(s) && !/^https?:/i.test(s)) srcs.add(s)
    }))
    let alive = true
    const fail = (src) => { if (alive) setBroken((prev) => new Set(prev).add(src)) }
    srcs.forEach((src) => {
      fetch(src, { method: 'HEAD' }).then((r) => { if (!r.ok) fail(src) }).catch(() => fail(src))
    })
    return () => { alive = false }
  }, [projects])

  const list = useMemo(() => {
    const all = projects || []
    if (filter === 'all') return all
    return all.filter((p) => p.cat === filter || (p.feat && filter === 'pharma'))
  }, [projects, filter])

  const rail = useRail(list.length)
  const { railRef, trackRef, progressRef, setSlot, active, isDragging, goTo, suppressClick, resetClick, railProps } = rail

  useEffect(() => {
    rail.measure()
    rail.reset()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter])

  const pad = (n) => String(n).padStart(2, '0')

  return (
    <section id="work" className="relative overflow-hidden px-5 py-16 md:px-14 md:py-24">
      <div className="mx-auto max-w-[1400px]">
        <div>
          <p className="eyebrow">
            <b className="mono">01</b> {t('nav_work')}
          </p>
          <Reveal as="h2" className="h2">
            {t('work_h')}
          </Reveal>
        </div>

        <div className="mt-9 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {FILTERS.map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                aria-pressed={filter === key}
                className={
                  'rounded-full border px-4 py-2 text-[13px] font-bold transition-colors ' +
                  (filter === key
                    ? 'chip-on'
                    : 'border-line text-mut hover:border-accent hover:text-cream')
                }
              >
                {t(label)}
              </button>
            ))}
          </div>

          <p className="m-0 text-[12px] text-mut">
            <span className="mono text-accent">{pad(Math.min(active + 1, list.length))}</span>
            <span className="mx-1 opacity-50">/</span>
            <span className="mono">{pad(list.length)}</span>
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-4">
          <p className="m-0 max-w-[46ch] text-[12px] leading-relaxed text-mut">{t('rail_hint')}</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => goTo(active - 1)}
              aria-label={t('rail_prev')}
              className="grid h-10 w-10 place-items-center rounded-full border border-line text-cream transition-colors hover:border-accent hover:text-accent"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => goTo(active + 1)}
              aria-label={t('rail_next')}
              className="grid h-10 w-10 place-items-center rounded-full border border-line text-cream transition-colors hover:border-accent hover:text-accent"
            >
              ›
            </button>
          </div>
        </div>

        <div className="rail-wrap">
          <div className="rail-rack" aria-hidden="true" />
          <div
            ref={railRef}
            className={'rail' + (isDragging ? ' is-dragging' : '')}
            role="region"
            aria-label={t('nav_work')}
            {...railProps}
          >
            <div ref={trackRef} className="rail-track">
              {list.map((p, i) => {
                const hasVid = p.imgs.some((s) => isVid(s) && !broken.has(s))
                return (
                  <div
                    key={p._i + '-' + i}
                    ref={(el) => setSlot(i, el)}
                    className={'rail-slot' + (p.feat ? ' feat' : '') + (p.wide ? ' wide' : '')}
                  >
                    <button
                      type="button"
                      className="rail-card"
                      onClick={(e) => {
                        if (suppressClick()) { e.preventDefault(); resetClick(); return }
                        onOpen(list, i)
                      }}
                      aria-label={t('open_project') + ': ' + pickLang(p.t, lang)}
                    >
                      <span className="rail-shot-wrap">
                        <img
                          className="rail-shot"
                          src={p.poster}
                          alt=""
                          loading={i < 4 ? 'eager' : 'lazy'}
                          decoding="async"
                          draggable="false"
                        />
                        <span className="rail-clip" aria-hidden="true" />
                        {hasVid && <span className="rail-play" aria-hidden="true">▶</span>}
                        {p.imgs.length > 1 && (
                          <span className="rail-count" dir="ltr">
                            {p.imgs.length} {t('slides')}
                          </span>
                        )}
                        <span className="rail-dim" aria-hidden="true" />
                      </span>
                      <span className="rail-meta">
                        <span className="rail-kind">{pickLang(p.k, lang)}</span>
                        <span className="rail-title">{pickLang(p.t, lang)}</span>
                      </span>
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <div className="mt-2 flex items-center gap-4">
          <div className="rail-progress h-[2px] flex-1">
            <i ref={progressRef} />
          </div>
        </div>

        <p className="mt-5 text-[13px] text-mut">{t('work_note')}</p>
      </div>
    </section>
  )
}

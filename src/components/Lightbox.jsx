import { useEffect, useRef, useState } from 'react'
import { isVid } from '../data/parse.js'
import { pickLang } from '../i18n.js'

export default function Lightbox({ items, index, t, lang, onClose, onChange }) {
  const [slide, setSlide] = useState(0)
  const [vidFailed, setVidFailed] = useState(false)
  const closeRef = useRef(null)
  const touchX = useRef(null)

  const p = items[index] || items[0]
  const total = p ? p.imgs.length : 0

  useEffect(() => { setSlide(0) }, [index])
  useEffect(() => { setVidFailed(false) }, [slide, index])

  useEffect(() => {
    const prevFocus = document.activeElement
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    if (closeRef.current) closeRef.current.focus()
    return () => {
      document.body.style.overflow = prevOverflow
      if (prevFocus && prevFocus.focus) prevFocus.focus()
    }
  }, [])

  const next = () => {
    if (slide < total - 1) setSlide(slide + 1)
    else if (index < items.length - 1) onChange(index + 1)
  }
  const prev = () => {
    if (slide > 0) setSlide(slide - 1)
    else if (index > 0) onChange(index - 1)
  }

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') { e.preventDefault(); next() }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); prev() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!p) return null
  const src = p.imgs[Math.min(slide, total - 1)]
  const video = isVid(src)
  const name = p.names && p.names[slide] ? p.names[slide] : ''
  const kind = pickLang(p.k, lang)
  const desc = pickLang(p.d, lang)

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-[#050508]/95 p-4 backdrop-blur-sm md:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={pickLang(p.t, lang)}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label={t('close')}
        className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/5 text-[22px] text-white transition-colors hover:bg-accent"
      >
        ×
      </button>

      <button
        type="button"
        onClick={prev}
        aria-label={t('prev')}
        className="absolute left-3 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-white/5 text-[22px] text-white transition-colors hover:bg-accent md:left-6"
      >
        ‹
      </button>
      <button
        type="button"
        onClick={next}
        aria-label={t('next')}
        className="absolute right-3 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-white/5 text-[22px] text-white transition-colors hover:bg-accent md:right-6"
      >
        ›
      </button>

      <div className="w-full max-w-[min(94vw,960px)]">
        <figure
          className="m-0"
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX }}
          onTouchEnd={(e) => {
            if (touchX.current == null) return
            const d = e.changedTouches[0].clientX - touchX.current
            touchX.current = null
            if (Math.abs(d) > 46) (d < 0 ? next : prev)()
          }}
        >
          <div className="grid max-h-[68vh] place-items-center overflow-hidden rounded-xl">
            {video && !vidFailed ? (
              <video
                key={src}
                src={src}
                poster={p.poster}
                controls
                playsInline
                preload="none"
                onError={() => setVidFailed(true)}
                className="max-h-[68vh] max-w-full rounded-xl bg-black"
              />
            ) : (
              <img
                key={src}
                src={src}
                alt={name || pickLang(p.t, lang)}
                className="max-h-[68vh] w-auto max-w-full rounded-xl object-contain"
              />
            )}
          </div>

          <figcaption className="mt-4 flex flex-wrap items-start justify-between gap-4 text-[14px] text-mut">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-accent">
                <span>{kind}</span>
                {p.year && (
                  <span className="text-mut">
                    {t('year')} <span className="mono text-cream">{p.year}</span>
                  </span>
                )}
              </div>
              <b className="mt-1 block text-[17px] font-extrabold text-cream">{pickLang(p.t, lang)}</b>
              {desc && <p className="mt-1 max-w-[62ch] text-[14px] text-mut">{desc}</p>}
              {name && <p className="mt-1 text-[13px] text-mut">{name}</p>}
            </div>

            <div className="flex shrink-0 items-center gap-4">
              <span className="mono text-[12px] text-mut" dir="ltr">
                {slide + 1} / {total}
              </span>
              {p.link && (
                <a className="btn !py-2 !text-[12px]" href={p.link} target="_blank" rel="noopener">
                  {/behance\.net/i.test(p.link) ? t('view_behance') : t('view_project')} <b>↗</b>
                </a>
              )}
            </div>
          </figcaption>

          {total > 1 && (
            <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
              {p.imgs.map((s, i) => (
                <button
                  key={s + i}
                  type="button"
                  onClick={() => setSlide(i)}
                  aria-label={(i + 1) + ' / ' + total}
                  aria-current={i === slide}
                  className={
                    'h-14 w-14 shrink-0 overflow-hidden rounded-lg border transition-opacity ' +
                    (i === slide ? 'border-accent opacity-100' : 'border-line opacity-55 hover:opacity-90')
                  }
                >
                  <img
                    src={isVid(s) ? p.poster : s}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </figure>
      </div>
    </div>
  )
}

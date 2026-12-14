import { useEffect, useRef, useState } from 'react'

const LINKS = [
  ['work', 'nav_work'],
  ['about', 'nav_about'],
  ['experience', 'nav_exp'],
  ['education', 'nav_edu'],
  ['toolkit', 'nav_tools'],
  ['services', 'nav_sv'],
  ['contact', 'nav_contact'],
]

export default function Nav({ t, lang, theme, onLang, onTheme }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const raf = useRef(0)

  useEffect(() => {
    const update = () => {
      raf.current = 0
      setScrolled(window.scrollY > 12)
      const line = window.innerHeight * 0.34
      let cur = ''
      for (const [id] of LINKS) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) cur = id
      }
      setActive(cur)
    }
    const onScroll = () => { if (!raf.current) raf.current = requestAnimationFrame(update) }
    window.addEventListener('scroll', onScroll, { passive: true })
    update()
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf.current) cancelAnimationFrame(raf.current)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const close = () => setOpen(false)
    window.addEventListener('hashchange', close)
    return () => window.removeEventListener('hashchange', close)
  }, [open])

  return (
    <header
      className={
        'sticky top-0 z-30 backdrop-blur-xl border-b transition-colors ' +
        (scrolled ? 'border-line bg-[var(--navbg)]' : 'border-transparent bg-[var(--navbg)]')
      }
    >
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-5 py-3 md:px-14">
        <a href="#top" className="flex items-center gap-2.5 font-extrabold whitespace-nowrap" aria-label="Mohamed Ramadan">
          <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-accent text-[11px] font-extrabold text-white">MR</span>
          <span className="text-[15px]">Mohamed Ramadan</span>
        </a>

        <nav className="hidden items-center gap-7 text-[13px] text-mut xl:flex">
          {LINKS.map(([id, key]) => (
            <a
              key={id}
              href={'#' + id}
              className={'transition-colors hover:text-cream ' + (active === id ? 'text-accent' : '')}
            >
              {t(key)}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTheme}
            aria-label={t('theme_toggle')}
            className="grid h-10 w-10 place-items-center rounded-full border border-line text-cream transition-colors hover:border-accent"
          >
            <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
              <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
            </svg>
          </button>
          <button
            type="button"
            onClick={onLang}
            aria-label={t('lang_toggle')}
            className="rounded-full bg-accent px-4 py-2 text-[13px] font-extrabold text-white transition-transform hover:-translate-y-0.5"
          >
            {lang === 'ar' ? 'EN' : 'عربي'}
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={t('menu')}
            aria-expanded={open}
            className="grid h-10 w-10 place-items-center rounded-[10px] border border-line xl:hidden"
          >
            <span className="relative block h-3 w-4">
              <span
                className={'absolute left-0 h-[2px] w-4 bg-cream transition-transform ' + (open ? 'top-[5px] rotate-45' : 'top-0')}
              />
              <span
                className={'absolute left-0 h-[2px] w-4 bg-cream transition-transform ' + (open ? 'top-[5px] -rotate-45' : 'top-[10px]')}
              />
            </span>
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-line bg-ink px-5 pb-4 xl:hidden">
          {LINKS.map(([id, key]) => (
            <a
              key={id}
              href={'#' + id}
              onClick={() => setOpen(false)}
              className="block border-b border-line py-3.5 text-[15px] text-cream last:border-0"
            >
              {t(key)}
            </a>
          ))}
        </nav>
      )}
    </header>
  )
}

import { useEffect, useMemo, useRef, useState } from 'react'
import useSiteData from './data/useSiteData.js'
import SNAPSHOT from './data/snapshot.js'
import { makeT } from './i18n.js'
import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import Marquee from './components/Marquee.jsx'
import WorkRail from './components/WorkRail.jsx'
import About from './components/About.jsx'
import Experience from './components/Experience.jsx'
import Education from './components/Education.jsx'
import Toolkit from './components/Toolkit.jsx'
import Services from './components/Services.jsx'
import Certs from './components/Certs.jsx'
import Contact from './components/Contact.jsx'
import Footer from './components/Footer.jsx'
import Dock from './components/Dock.jsx'
import Lightbox from './components/Lightbox.jsx'
import SheetWarn from './components/SheetWarn.jsx'

function initialTheme() {
  if (typeof document === 'undefined') return 'dark'
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

function initialLang() {
  if (typeof document === 'undefined') return 'en'
  return document.documentElement.lang === 'ar' ? 'ar' : 'en'
}

export default function App() {
  const { projects, settings, certs, sheetOk } = useSiteData()
  const [lang, setLang] = useState(initialLang)
  const [theme, setTheme] = useState(initialTheme)
  const [view, setView] = useState(null) // { list, index }
  const barRef = useRef(null)

  /* نصوص الشيت (نبذة + عني) بتيجي من تاب "الإعدادات" */
  const site = useMemo(() => ({ ...SNAPSHOT.settings, ...(settings || {}) }), [settings])

  const overrides = useMemo(() => {
    const o = {}
    const lead = site['lead_' + lang]
    const a1 = site['about1_' + lang]
    const a2 = site['about2_' + lang]
    if (lead) o.lead = lead
    if (a1) o.about_1 = a1
    if (a2) o.about_2 = a2
    return o
  }, [site, lang])

  const t = useMemo(() => makeT(lang, overrides), [lang, overrides])

  useEffect(() => {
    const root = document.documentElement
    root.lang = lang
    root.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.body.classList.toggle('lang-ar', lang === 'ar')
    try { localStorage.setItem('lang', lang) } catch (e) { /* ignore */ }
  }, [lang])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('theme', theme) } catch (e) { /* ignore */ }
  }, [theme])

  /* شريط تقدم القراءة */
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const el = barRef.current
      if (!el) return
      const h = document.documentElement
      const max = h.scrollHeight - h.clientHeight
      el.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, h.scrollTop / max) : 0) + ')'
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    window.addEventListener('scroll', onScroll, { passive: true })
    update()
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <>
      <div className="readbar" ref={barRef} aria-hidden="true" />
      {sheetOk === false && <SheetWarn t={t} />}
      <Nav t={t} lang={lang} theme={theme} onLang={() => setLang(lang === 'ar' ? 'en' : 'ar')} onTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')} />

      <main>
        <Hero t={t} site={site} lang={lang} projects={projects.length} />
        <Marquee projects={projects} />
        <WorkRail
          projects={projects}
          t={t}
          lang={lang}
          onOpen={(list, index) => setView({ list, index })}
        />
        <About t={t} />
        <Experience t={t} />
        <Education t={t} />
        <Toolkit t={t} />
        <Services t={t} />
        <Certs certs={certs} t={t} />
        <Contact t={t} site={site} />
      </main>

      <Footer t={t} />
      <Dock t={t} site={site} />

      {view && (
        <Lightbox
          items={view.list}
          index={view.index}
          t={t}
          lang={lang}
          onClose={() => setView(null)}
          onChange={(i) => setView((v) => (v ? { ...v, index: i } : v))}
        />
      )}
    </>
  )
}

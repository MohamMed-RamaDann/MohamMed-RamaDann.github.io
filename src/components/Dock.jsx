import { useEffect, useRef, useState } from 'react'

const WA = 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.4.6-.3.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.7-.1l.9-1c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.4Z'
const FB = 'M13.5 22v-8.2h2.8l.4-3.3h-3.2V8.4c0-.9.3-1.6 1.6-1.6h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.3h2.8V22h3.4Z'
const LI = 'M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm6 0h3.8v1.65h.05c.53-.95 1.83-1.95 3.77-1.95C20.4 8.7 21 11.05 21 14.15V21h-4v-6.1c0-1.46-.03-3.34-2.04-3.34-2.04 0-2.35 1.59-2.35 3.23V21H9V9Z'

export default function Dock({ t, site }) {
  const [away, setAway] = useState(false)
  const lastY = useRef(0)

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      if (window.matchMedia('(max-width: 640px)').matches) setAway(y > lastY.current && y > 320)
      else setAway(false)
      lastY.current = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const wa = String(site.whatsapp || '201014421290').replace(/\D/g, '')

  const items = [
    { href: 'https://wa.me/' + wa, label: t('wa'), icon: WA, cls: 'bg-[linear-gradient(135deg,#25d366,#128c7e)]' },
    { href: site.facebook || 'https://www.facebook.com/profile.php?id=100016772196861', label: t('fb'), icon: FB, cls: 'bg-[linear-gradient(135deg,#1877f2,#0a4fb3)]' },
    { href: site.linkedin || 'https://www.linkedin.com/in/mohamedraamadan', label: t('lk'), icon: LI, cls: 'bg-[linear-gradient(135deg,#0a66c2,#004182)]' },
  ]

  return (
    <nav
      aria-label={t('nav_contact')}
      className={
        'fixed bottom-3 z-30 flex flex-row gap-2 transition-all duration-300 sm:bottom-5 sm:flex-col ' +
        (away ? 'pointer-events-none translate-y-24 opacity-0' : 'opacity-100')
      }
      style={{ insetInlineEnd: '12px' }}
    >
      {items.map((it) => (
        <a
          key={it.label}
          href={it.href}
          target="_blank"
          rel="noopener"
          aria-label={it.label}
          className={'grid h-11 w-11 place-items-center rounded-full text-white shadow-[0_10px_26px_-8px_rgba(0,0,0,0.6)] transition-transform hover:-translate-y-0.5 ' + it.cls}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path fill="currentColor" d={it.icon} />
          </svg>
        </a>
      ))}
    </nav>
  )
}

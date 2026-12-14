import { useRef, useState } from 'react'
import Reveal from '../lib/Reveal.jsx'

/* لو حبيت يتبعت من غير ما يفتح الإيميل، حط هنا endpoint زي
   https://formsubmit.co/ajax/EMAIL — غير كده الفورم بيفتح رسالة جاهزة. */
const ENDPOINT = ''

const WA = 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.4.6-.3.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.7-.1l.9-1c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.4Z'
const FB = 'M13.5 22v-8.2h2.8l.4-3.3h-3.2V8.4c0-.9.3-1.6 1.6-1.6h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.3h2.8V22h3.4Z'
const LI = 'M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm6 0h3.8v1.65h.05c.53-.95 1.83-1.95 3.77-1.95C20.4 8.7 21 11.05 21 14.15V21h-4v-6.1c0-1.46-.03-3.34-2.04-3.34-2.04 0-2.35 1.59-2.35 3.23V21H9V9Z'

function Reach({ href, cls, icon, title, sub, t }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className="group relative flex items-center gap-3.5 overflow-hidden rounded-[20px] border border-line bg-card px-5 py-4 transition-transform hover:-translate-y-1"
    >
      <span className={'grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white ' + cls}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path fill="currentColor" d={icon} />
        </svg>
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <b className="text-[15px] font-extrabold">{title}</b>
        <small className="truncate text-[13px] text-mut" dir="ltr">{sub}</small>
      </span>
      <em className="not-italic font-extrabold text-accent transition-transform group-hover:translate-x-0.5">↗</em>
    </a>
  )
}

export default function Contact({ t, site }) {
  const [status, setStatus] = useState('')
  const formRef = useRef(null)
  const mail = site.email || 'mohamed.raamadan012@gmail.com'
  const wa = String(site.whatsapp || '201014421290').replace(/\D/g, '')

  const onSubmit = (e) => {
    e.preventDefault()
    const form = formRef.current
    if (!form) return
    const data = new FormData(form)
    if (data.get('_honey')) return
    if (!form.checkValidity()) { setStatus(t('fill_fields')); return }
    if (!ENDPOINT) {
      const subject = encodeURIComponent('Project brief from ' + data.get('name'))
      const body = encodeURIComponent(data.get('message') + '\n\n' + data.get('name') + ' (' + data.get('email') + ')')
      window.location.href = 'mailto:' + mail + '?subject=' + subject + '&body=' + body
      setStatus(t('opening_mail'))
      return
    }
    setStatus(t('sending'))
    fetch(ENDPOINT, { method: 'POST', headers: { Accept: 'application/json' }, body: data })
      .then((r) => { if (!r.ok) throw new Error('bad'); setStatus(t('sent')); form.reset() })
      .catch(() => setStatus(t('failed')))
  }

  return (
    <section id="contact" className="px-5 py-16 md:px-14 md:py-24">
      <div className="mx-auto max-w-[1400px]">
        <p className="eyebrow">
          <b className="mono">07</b> {t('nav_contact')}
        </p>
        <Reveal as="h2" className="h2">
          {t('c_h')}
        </Reveal>
        <p className="lead mt-6">{t('c_p')}</p>

        <div className="mt-8 grid max-w-[920px] gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Reach href={'https://wa.me/' + wa} cls="bg-[linear-gradient(135deg,#25d366,#128c7e)]" icon={WA} title={t('wa')} sub={wa.replace(/^20/, '0')} t={t} />
          <Reach href={site.facebook || 'https://www.facebook.com/profile.php?id=100016772196861'} cls="bg-[linear-gradient(135deg,#1877f2,#0a4fb3)]" icon={FB} title={t('fb')} sub={t('fb_s')} t={t} />
          <Reach href={site.linkedin || 'https://www.linkedin.com/in/mohamedraamadan'} cls="bg-[linear-gradient(135deg,#0a66c2,#004182)]" icon={LI} title={t('lk')} sub={t('lk_s')} t={t} />
        </div>

        <form ref={formRef} className="mt-10 grid max-w-[760px] gap-4 sm:grid-cols-2" onSubmit={onSubmit} noValidate>
          <label className="block">
            <span className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.1em] text-mut">{t('fn')}</span>
            <input name="name" required autoComplete="name" className="w-full rounded-[14px] border border-line bg-card px-4 py-3.5 text-cream outline-none transition-colors focus:border-accent" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.1em] text-mut">{t('fe')}</span>
            <input name="email" type="email" required autoComplete="email" className="w-full rounded-[14px] border border-line bg-card px-4 py-3.5 text-cream outline-none transition-colors focus:border-accent" />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.1em] text-mut">{t('fm')}</span>
            <textarea name="message" rows="5" required className="w-full rounded-[14px] border border-line bg-card px-4 py-3.5 text-cream outline-none transition-colors focus:border-accent" />
          </label>
          <input type="text" name="_honey" tabIndex="-1" autoComplete="off" aria-hidden="true" className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0" />
          <div className="flex flex-wrap gap-2.5 sm:col-span-2">
            <button className="btn btn-solid" type="submit">
              {t('fs')} <b>→</b>
            </button>
            <a className="btn" href={'mailto:' + mail}>
              {mail} <b>↗</b>
            </a>
            <a className="btn" href={site.behance || 'https://www.behance.net/mohamed_max'} target="_blank" rel="noopener">
              Behance <b>↗</b>
            </a>
          </div>
          <p className="m-0 min-h-[1.4em] font-bold text-accent sm:col-span-2" role="status">{status}</p>
        </form>
      </div>
    </section>
  )
}

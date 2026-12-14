import Reveal from '../lib/Reveal.jsx'

export default function Education({ t }) {
  return (
    <section id="education" className="border-y border-line bg-ink2 px-5 py-16 md:px-14 md:py-24">
      <div className="mx-auto max-w-[1400px]">
        <p className="eyebrow">
          <b className="mono">04</b> {t('nav_edu')}
        </p>
        <Reveal as="h2" className="h2">
          {t('edu_h')}
        </Reveal>

        <ol className="m-0 mt-10 list-none border-t border-line p-0">
          <Reveal as="li" className="grid gap-2 border-b border-line py-7 md:grid-cols-[190px_1fr] md:gap-8">
            <time className="mono text-[13px] font-bold text-accent">{t('ed1t')}</time>
            <div>
              <h3 className="m-0 text-[clamp(1.1rem,1.8vw,1.4rem)] font-extrabold leading-snug">{t('ed1')}</h3>
              <p className="mb-0 mt-1 max-w-[70ch] text-mut">{t('ed1d')}</p>
            </div>
          </Reveal>
        </ol>
      </div>
    </section>
  )
}

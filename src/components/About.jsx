import Reveal from '../lib/Reveal.jsx'

export default function About({ t }) {
  return (
    <section id="about" className="border-y border-line bg-ink2 px-5 py-16 md:px-14 md:py-24">
      <div className="mx-auto max-w-[1400px]">
        <p className="eyebrow">
          <b className="mono">02</b> {t('nav_about')}
        </p>
        <div className="grid gap-10 md:grid-cols-[1fr_1.1fr] md:gap-16">
          <Reveal as="h2" className="h2">
            {t('about_h')}
          </Reveal>
          <Reveal delay={80} className="max-w-[62ch]">
            <p className="m-0 text-[clamp(1rem,1.5vw,1.12rem)] leading-relaxed text-mut">{t('about_1')}</p>
            <p className="mb-0 mt-4 text-[clamp(1rem,1.5vw,1.12rem)] leading-relaxed text-mut">{t('about_2')}</p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

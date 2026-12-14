import Reveal from '../lib/Reveal.jsx'

const SERVICES = ['sv1', 'sv2', 'sv3', 'sv4']
const STEPS = ['pr1', 'pr2', 'pr3', 'pr4']

export default function Services({ t }) {
  return (
    <section id="services" className="border-y border-line bg-ink2 px-5 py-16 md:px-14 md:py-24">
      <div className="mx-auto max-w-[1400px]">
        <p className="eyebrow">
          <b className="mono">06</b> {t('sv_e')}
        </p>
        <Reveal as="h2" className="h2">
          {t('sv_h')}
        </Reveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((key, i) => (
            <Reveal
              key={key}
              delay={i * 70}
              className="group relative overflow-hidden rounded-[22px] border border-line bg-card p-6 transition-colors hover:border-accent"
            >
              <span className="mono block text-[11px] font-extrabold tracking-[0.14em] text-accent">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="mb-2 mt-4 text-[19px] font-extrabold leading-snug">{t(key)}</h3>
              <p className="m-0 text-[14.5px] leading-relaxed text-mut">{t(key + 'd')}</p>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-accent opacity-0 blur-2xl transition-opacity group-hover:opacity-20"
              />
            </Reveal>
          ))}
        </div>

        <ol className="m-0 mt-12 grid list-none grid-cols-2 gap-x-4 gap-y-6 p-0 md:grid-cols-4">
          {STEPS.map((key, i) => (
            <Reveal as="li" key={key} delay={i * 70} className="flex items-center gap-3">
              <b className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent text-[13px] font-extrabold text-white">
                {i + 1}
              </b>
              <span className="text-[14px] font-bold">{t(key)}</span>
              {i < STEPS.length - 1 && (
                <span aria-hidden="true" className="hidden h-[2px] flex-1 bg-gradient-to-r from-accent/60 to-transparent md:block" />
              )}
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}

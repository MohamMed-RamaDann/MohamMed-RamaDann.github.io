import Reveal from '../lib/Reveal.jsx'

const ITEMS = [
  ['t1', 'e1t', 'e1d'],
  ['t2', 'e2t', 'e2d'],
  ['t3', 'e3t', 'e3d'],
  ['t4', 'e4t', 'e4d'],
  ['ongoing', 'e5t', 'e5d'],
]

export default function Experience({ t }) {
  return (
    <section id="experience" className="px-5 py-16 md:px-14 md:py-24">
      <div className="mx-auto max-w-[1400px]">
        <p className="eyebrow">
          <b className="mono">03</b> {t('nav_exp')}
        </p>
        <Reveal as="h2" className="h2">
          {t('exp_h')}
        </Reveal>

        <ol className="m-0 mt-10 list-none border-t border-line p-0">
          {ITEMS.map(([time, title, desc], i) => (
            <Reveal
              as="li"
              key={title}
              delay={i * 60}
              className="grid gap-2 border-b border-line py-7 md:grid-cols-[190px_1fr] md:gap-8"
            >
              <time className="mono text-[13px] font-bold text-accent">{t(time)}</time>
              <div>
                <h3 className="m-0 text-[clamp(1.1rem,1.8vw,1.4rem)] font-extrabold leading-snug">{t(title)}</h3>
                <p className="mb-0 mt-1 max-w-[70ch] text-mut">{t(desc)}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}

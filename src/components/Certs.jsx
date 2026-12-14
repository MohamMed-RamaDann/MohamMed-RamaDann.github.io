import Reveal from '../lib/Reveal.jsx'

export default function Certs({ certs, t }) {
  if (!certs || !certs.length) return null
  return (
    <section id="certs" className="px-5 py-16 md:px-14 md:py-24">
      <div className="mx-auto max-w-[1400px]">
        <p className="eyebrow">
          <b className="mono">+</b> {t('ce_e')}
        </p>
        <Reveal as="h2" className="h2">
          {t('ce_h')}
        </Reveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {certs.map((c) => {
            const Tag = c.link ? 'a' : 'div'
            const extra = c.link ? { href: c.link, target: '_blank', rel: 'noopener' } : {}
            return (
              <Reveal key={c.title} className="h-full">
                <Tag
                  {...extra}
                  className="block h-full overflow-hidden rounded-[22px] border border-line bg-card transition-colors hover:border-accent"
                >
                  {c.img && (
                    <img src={c.img} alt={c.title} loading="lazy" className="aspect-[1210/935] w-full object-cover" />
                  )}
                  <div className="p-5">
                    <h3 className="m-0 text-[16px] font-extrabold leading-snug">{c.title}</h3>
                    <p className="mb-0 mt-1 text-[13.5px] text-mut">
                      {c.by}
                      {c.year ? ' · ' + c.year : ''}
                    </p>
                  </div>
                </Tag>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

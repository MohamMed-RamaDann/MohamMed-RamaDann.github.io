import Reveal from '../lib/Reveal.jsx'

const GROUPS = [
  { title: 'sk1', items: ['Adobe Photoshop', 'Adobe Illustrator', 'sk_sm', 'sk_brand', 'sk_type', 'sk_story'] },
  { title: 'sk2', items: ['sk_ai', 'sk_gen', 'sk_n8n', 'sk_flow'] },
  { title: 'sk4', items: ['sk_lead', 'sk_comm', 'sk_en', 'sk_prob', 'sk_cre'] },
  {
    title: 'sk3',
    items: ['Canva Pro', 'Envato Elements', 'Nano Banana', 'Higgsfield Soul', 'Gemini', 'ChatGPT', 'Google Flow', 'TeePublic', 'Amazon KDP'],
  },
]

const isKey = (s) => /^sk_/.test(s)

export default function Toolkit({ t }) {
  return (
    <section id="toolkit" className="px-5 py-16 md:px-14 md:py-24">
      <div className="mx-auto max-w-[1400px]">
        <p className="eyebrow">
          <b className="mono">05</b> {t('nav_tools')}
        </p>
        <Reveal as="h2" className="h2">
          {t('tools_h')}
        </Reveal>

        <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-x-16 md:gap-y-12">
          {GROUPS.map((g, gi) => (
            <Reveal key={g.title} delay={gi * 70}>
              <h3 className="m-0 mb-4 text-[11px] font-extrabold uppercase tracking-[0.16em] text-accent">
                {t(g.title)}
              </h3>
              <ul className="m-0 flex list-none flex-wrap gap-2.5 p-0">
                {g.items.map((it) => (
                  <li
                    key={it}
                    className="rounded-full border border-line bg-card px-4 py-2 text-[13.5px] transition-colors hover:border-accent/70"
                  >
                    {isKey(it) ? t(it) : it}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

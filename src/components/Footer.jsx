export default function Footer({ t }) {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-line px-5 py-8 text-[13px] text-mut md:px-14">
      <span>© {new Date().getFullYear()} Mohamed Ramadan</span>
      <img
        src="https://hits.sh/mohammed-ramadann.github.io/hits.svg?style=flat-square&label=Views&color=f47a20&labelColor=0a0a0d"
        alt={t('views')}
        loading="lazy"
        className="h-5 w-auto rounded opacity-85"
        onError={(e) => { e.currentTarget.style.display = 'none' }}
      />
      <a href="#top" className="transition-colors hover:text-accent">{t('totop')}</a>
    </footer>
  )
}

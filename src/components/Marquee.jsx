export default function Marquee({ projects }) {
  const list = (projects || []).filter((p) => p.poster)
  if (!list.length) return null
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {[0, 1].map((dup) =>
          list.map((p, i) => (
            <img
              key={dup + '-' + i}
              src={p.poster}
              alt=""
              loading={dup === 0 && i < 4 ? 'eager' : 'lazy'}
              decoding="async"
            />
          ))
        )}
      </div>
    </div>
  )
}

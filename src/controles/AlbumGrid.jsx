import { useState } from 'react'
import { byPos } from '../fecha/orden/supabase'

export default function AlbumGrid({ groups, posts, alwaysExpand = false }) {
  const [expanded, setExpanded] = useState(false)
  if (!groups.length) return null

  const showAll = alwaysExpand || expanded || groups.length <= 4
  const visible = showAll ? groups : groups.slice(0, 4)

  return (
    <div className="mb-10">
      <div className="grid grid-cols-2 gap-4">
        {visible.map((g) => {
          const items = posts.filter((p) => p.group_id === g.id).sort(byPos)
          const count = items.length

          return (
            <a
              key={g.id}
              href={`#g=${g.id}`}
              className="card group block transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#DDE2E6]">
                {items[0] && (
                  <img
                    src={items[0].image_url}
                    alt=""
                    loading="lazy"
                    onError={(e) => (e.currentTarget.style.opacity = '0.25')}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                )}
              </div>
              <div className="p-3">
                <p className="serif text-lg leading-tight">{g.title}</p>
                <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                  {count} {count === 1 ? 'foto' : 'fotos'} ·{' '}
                  {g.layout === 'book' ? 'Libro' : 'Álbum'}
                </p>
              </div>
            </a>
          )
        })}
      </div>

      {!alwaysExpand && groups.length > 4 && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-3 w-full py-2 text-xs rounded-xl border border-[#D8DDE2] bg-white/75 hover:bg-white transition cursor-pointer"
          style={{ color: 'var(--muted)' }}
        >
          {expanded ? 'Mostrar menos ↑' : `Ver todos los álbumes (${groups.length}) ↓`}
        </button>
      )}
    </div>
  )
}

import { useState } from 'react'
import { byPos, fmtDate, getBookColor } from '../fecha/orden/supabase'

const ROTATIONS = [-3, 2, -1.5, 3]

export default function LibraryShelf({ groups, allPosts, loosePosts, onOpenGroup, onSelectPost }) {
  const [flying, setFlying] = useState(null) // { id, style }

  const handleOpenBook = (e, groupId) => {
    if (flying) return
    const btn = e.currentTarget
    const r = btn.getBoundingClientRect()
    const scale = Math.min((window.innerWidth * 0.8) / r.width, (window.innerHeight * 0.7) / r.height)
    const tx = window.innerWidth / 2 - (r.left + r.width / 2)
    const ty = window.innerHeight / 2 - (r.top + r.height / 2)

    setFlying({
      id: groupId,
      style: {
        transition: 'transform .55s cubic-bezier(.4,0,.2,1)',
        transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
        zIndex: 20,
      },
    })

    window.setTimeout(() => {
      setFlying(null)
      onOpenGroup(groupId)
    }, 520)
  }

  // Unir volúmenes (álbumes/libros) + publicaciones sueltas (fotos o notas)
  const shelfItems = [
    ...groups.map((g) => ({ kind: 'group', data: g })),
    ...loosePosts.map((p, i) => ({
      kind: p.image_url ? 'photo' : 'note',
      data: p,
      rot: ROTATIONS[i % ROTATIONS.length],
    })),
  ]

  // Agrupar en estantes de a 3 elementos
  const rows = []
  for (let i = 0; i < shelfItems.length; i += 3) {
    rows.push(shelfItems.slice(i, i + 3))
  }

  return (
    <div className="pt-2">
      {rows.map((row, rowIdx) => {
        const rowHasFlying = flying && row.some((it) => it.kind === 'group' && it.data.id === flying.id)

        return (
          <div key={rowIdx} className="shelf-row" style={rowHasFlying ? { zIndex: 10 } : undefined}>
            {row.map((item) => {
              if (item.kind === 'group') {
                const g = item.data
                const items = allPosts.filter((p) => p.group_id === g.id).sort(byPos)
                const isBook = g.layout === 'book'
                const isThisFlying = flying?.id === g.id
                const dimStyle = flying && !isThisFlying ? { opacity: 0.12 } : undefined

                return (
                  <button
                    key={`g-${g.id}`}
                    type="button"
                    onClick={(e) => handleOpenBook(e, g.id)}
                    className={`vol ${isBook ? '' : 'alb'}`}
                    style={{
                      background: getBookColor(g.id),
                      ...dimStyle,
                      ...(isThisFlying ? flying.style : {}),
                    }}
                    aria-label={`Abrir ${g.title}`}
                  >
                    {!isBook && items[0] && (
                      <img
                        src={items[0].image_url}
                        alt=""
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    )}
                    <span className="g">
                      <span className="t serif">{g.title}</span>
                      <span className="text-[10px] opacity-80 mt-1">
                        {items.length} {items.length === 1 ? 'foto' : 'fotos'}
                      </span>
                    </span>
                  </button>
                )
              }

              if (item.kind === 'photo') {
                const p = item.data
                return (
                  <button
                    key={`p-${p.id}`}
                    type="button"
                    onClick={() => onSelectPost(p)}
                    className="pic"
                    style={{
                      '--r': `${item.rot}deg`,
                      ...(flying ? { opacity: 0.12 } : {}),
                    }}
                    aria-label="Ver foto"
                  >
                    <img
                      src={p.image_url}
                      alt={(p.caption || '').slice(0, 100)}
                      loading="lazy"
                      onError={(e) => (e.currentTarget.style.opacity = '0.25')}
                    />
                  </button>
                )
              }

              // Nota sin foto -> ficha de papel crema en el estante
              const p = item.data
              return (
                <button
                  key={`n-${p.id}`}
                  type="button"
                  onClick={() => onSelectPost(p)}
                  className="shelf-note"
                  style={{
                    '--r': `${item.rot}deg`,
                    ...(flying ? { opacity: 0.12 } : {}),
                  }}
                  aria-label="Leer nota"
                >
                  <p className="serif italic text-[11px] leading-snug line-clamp-5 overflow-hidden">
                    {p.caption}
                  </p>
                  <span className="text-[9px] text-[#66727F] mt-1 block">
                    {fmtDate(p.created_at)}
                  </span>
                </button>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}

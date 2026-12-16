import { useEffect, useRef, useState } from 'react'
import { fmtDate, getBookColor } from '../fecha/orden/supabase'

export default function BookView({
  group,
  items,
  initialPage = 0,
  onSelectPhoto,
  onSharePage,
  onExit,
}) {
  const totalLeaves = items.length + 2
  const clamp = (v) => Math.max(0, Math.min(totalLeaves - 1, v))

  const [cur, setCur] = useState(() => clamp(initialPage))
  const curRef = useRef(clamp(initialPage))
  const bookRef = useRef(null)
  const leafRefs = useRef([])
  const dragRef = useRef(null)
  const onExitRef = useRef(onExit)
  onExitRef.current = onExit

  const bookColor = getBookColor(group.id)
  const coverBg = `linear-gradient(135deg, ${bookColor}, color-mix(in srgb, ${bookColor}, #000 35%))`

  const clearInline = () => {
    leafRefs.current.forEach((l) => {
      if (!l) return
      l.style.transition = ''
      l.style.transform = ''
      l.style.setProperty('--sh', 0)
    })
  }

  const syncUrl = (page) => {
    const nextHash = page > 0 ? `#g=${group.id}&p=${page}` : `#g=${group.id}`
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash)
    }
  }

  const goTo = (next) => {
    const target = clamp(next)
    clearInline()
    if (target !== curRef.current && navigator.vibrate) navigator.vibrate(8)
    curRef.current = target
    setCur(target)
    syncUrl(target)
  }

  useEffect(() => {
    const start = clamp(initialPage)
    curRef.current = start
    setCur(start)
  }, [group.id])

  useEffect(() => {
    const onKey = (e) => {
      if (document.querySelector('dialog[open]')) return
      if (e.key === 'ArrowRight') goTo(curRef.current + 1)
      if (e.key === 'ArrowLeft') goTo(curRef.current - 1)
      if (e.key === 'Escape') onExitRef.current?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [totalLeaves])

  const handlePointerDown = (e) => {
    const b = bookRef.current
    if (!b) return
    dragRef.current = {
      x: e.clientX,
      t: Date.now(),
      w: b.offsetWidth,
      dir: 0,
      p: 0,
      dead: false,
    }
    b.setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e) => {
    const d = dragRef.current
    if (!d || d.dead) return
    const dx = e.clientX - d.x
    if (!d.dir) {
      if (Math.abs(dx) < 8) return
      d.dir = dx < 0 ? 1 : -1
      if (clamp(curRef.current + d.dir) === curRef.current) {
        d.dead = true
        return
      }
    }
    d.p = Math.min(1, Math.max(0, (dx * -d.dir) / (d.w * 0.85)))
    const i = d.dir > 0 ? curRef.current : curRef.current - 1
    const open = d.dir > 0 ? d.p : 1 - d.p
    const leaf = leafRefs.current[i]
    if (leaf) {
      leaf.style.transition = 'none'
      leaf.style.transform = `rotateY(${-180 * open}deg)`
      leaf.style.setProperty('--sh', open * 0.45)
    }
    const nextLeaf = leafRefs.current[i + 1]
    if (nextLeaf) nextLeaf.style.setProperty('--sh', (1 - open) * 0.3)
  }

  const handlePointerUp = (e) => {
    const d = dragRef.current
    if (!d) return
    dragRef.current = null
    if (d.dead) return

    if (!d.dir) {
      const currentItem = items[curRef.current - 1]
      if (currentItem && e.target.closest('.photo')) {
        onSelectPhoto(currentItem)
        return
      }
      const rect = bookRef.current.getBoundingClientRect()
      goTo(curRef.current + (e.clientX - rect.left > rect.width * 0.4 ? 1 : -1))
      return
    }

    const velocity = Math.abs(e.clientX - d.x) / Math.max(1, Date.now() - d.t)
    const shouldTurn = d.p > 0.3 || (velocity > 0.5 && d.p > 0.05)
    goTo(shouldTurn ? curRef.current + d.dir : curRef.current)
  }

  const handlePointerCancel = () => {
    if (dragRef.current) {
      dragRef.current = null
      clearInline()
    }
  }

  const label =
    cur === 0 ? 'Portada' : cur === totalLeaves - 1 ? 'Fin' : `Hoja ${cur} de ${items.length}`

  return (
    <div>
      <div
        ref={bookRef}
        className="book"
        style={{ '--book-color': bookColor }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
      >
        {/* Portada */}
        <div
          ref={(el) => (leafRefs.current[0] = el)}
          className={`leaf cover ${0 < cur ? 'turned' : ''}`}
          style={{ zIndex: totalLeaves, background: coverBg }}
        >
          <div className="gold">
            <p className="text-xs tracking-[.3em] uppercase opacity-80">Álbum</p>
            <span className="my-3">✦</span>
            <h3 className="serif text-3xl leading-tight" style={{ textShadow: '0 1px 0 rgba(0,0,0,.4)' }}>
              {group.title}
            </h3>
            {group.description && (
              <p className="serif italic mt-3 opacity-90 text-sm">{group.description}</p>
            )}
            <p className="mt-auto text-sm opacity-80 nudge">Deslizá para abrir ›</p>
          </div>
        </div>

        {/* Hojas internas */}
        {items.map((p, i) => (
          <div
            key={p.id}
            ref={(el) => (leafRefs.current[i + 1] = el)}
            className={`leaf ${i + 1 < cur ? 'turned' : ''}`}
            style={{ zIndex: totalLeaves - (i + 1) }}
          >
            <div
              className="photo"
              style={{ '--r': `${i % 2 ? 0.6 : -0.6}deg` }}
              title="Tocá para ampliar"
            >
              <img
                src={p.image_url}
                alt={(p.caption || '').slice(0, 100)}
                loading={i < 2 ? 'eager' : 'lazy'}
                draggable="false"
                onError={(e) => (e.currentTarget.style.opacity = '0.25')}
              />
            </div>
            <time className="text-xs mt-3 text-[#66727F]">{fmtDate(p.created_at)}</time>
            <div className="serif leading-snug mt-1 whitespace-pre-line overflow-auto max-h-[26%]">
              {p.caption}
            </div>
            <span className="text-xs text-center mt-1 text-[#66727F]">{i + 1}</span>
          </div>
        ))}

        {/* Contratapa */}
        <div
          ref={(el) => (leafRefs.current[totalLeaves - 1] = el)}
          className={`leaf end ${totalLeaves - 1 < cur ? 'turned' : ''}`}
          style={{ zIndex: 1, background: coverBg }}
        >
          <div className="gold justify-center">
            <span>✦</span>
            <h3 className="serif text-4xl my-3">Fin</h3>
            <p className="text-sm opacity-80">
              {items.length} {items.length === 1 ? 'foto' : 'fotos'}
            </p>
            <p className="mt-6 text-sm opacity-80">‹ Deslizá hacia atrás para volver</p>
          </div>
        </div>
      </div>

      {/* Progreso y navegación */}
      <div className="bar" aria-hidden="true">
        <i style={{ width: `${(cur / (totalLeaves - 1)) * 100}%` }} />
      </div>
      <div className="flex items-center justify-center gap-4 mt-3 text-sm" style={{ color: 'var(--muted)' }}>
        <button
          type="button"
          onClick={() => goTo(cur - 1)}
          disabled={cur === 0}
          className="px-2.5 py-1 rounded hover:bg-white/10 disabled:opacity-30 cursor-pointer"
        >
          ‹ Anterior
        </button>
        <span>{label}</span>
        <button
          type="button"
          onClick={() => goTo(cur + 1)}
          disabled={cur === totalLeaves - 1}
          className="px-2.5 py-1 rounded hover:bg-white/10 disabled:opacity-30 cursor-pointer"
        >
          Siguiente ›
        </button>
      </div>

      <div className="text-center mt-2">
        <button
          type="button"
          onClick={() => onSharePage(cur)}
          className="text-xs underline underline-offset-4 opacity-75 hover:opacity-100 cursor-pointer"
          style={{ color: 'var(--muted)' }}
        >
          Copiar enlace de esta página
        </button>
      </div>
    </div>
  )
}

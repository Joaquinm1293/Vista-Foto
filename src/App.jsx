import { useEffect, useMemo, useState } from 'react'
import { SITE_DESC, SITE_TITLE, byPos, fmtMonthYear, parseHash, sb } from './fecha/orden/supabase'
import Header from './controles/Header'
import FilterBar from './controles/FilterBar'
import AlbumGrid from './controles/AlbumGrid'
import PostCard from './controles/PostCard'
import BookView from './controles/BookView'
import Lightbox from './controles/Lightbox'
import LibraryShelf from './controles/LibraryShelf'
import './App.css'


export default function App() {
  const [groups, setGroups] = useState([])
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [route, setRoute] = useState(parseHash)
  const [viewMode, setViewMode] = useState(
    () => window.localStorage.getItem('muro_view') || 'wall'
  )
  const [filter, setFilter] = useState('all')
  const [sortOrder, setSortOrder] = useState('desc')
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState('')
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    document.title = SITE_TITLE
    const onHash = () => setRoute(parseHash())
    const onScroll = () => setShowTop(window.scrollY > 500)
    window.addEventListener('hashchange', onHash)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  useEffect(() => {
    async function load() {
      const [g, p] = await Promise.all([
        sb.from('groups').select('*').order('created_at', { ascending: false }),
        sb.from('posts').select('*').order('created_at', { ascending: false }),
      ])
      setLoading(false)
      if (g.error || p.error) {
        setError('No se pudieron cargar las publicaciones. Revisá tu conexión y recargá la página.')
        return
      }
      setGroups(g.data || [])
      setPosts(p.data || [])
    }
    load()
  }, [])

  const activeGroup = useMemo(
    () => groups.find((g) => g.id === route.groupId) || null,
    [groups, route.groupId]
  )

  const activeLightboxPost = useMemo(
    () => posts.find((p) => p.id === route.postId) || null,
    [posts, route.postId]
  )

  const groupItems = useMemo(() => {
    if (!activeGroup) return []
    return posts.filter((p) => p.group_id === activeGroup.id).sort(byPos)
  }, [posts, activeGroup])

  const isReading = !!(activeGroup && activeGroup.layout === 'book' && groupItems.length > 0)
  const isLibrary = !activeGroup && viewMode === 'library'

  useEffect(() => {
    document.body.classList.toggle('reading', isReading)
    document.body.classList.toggle('library', isLibrary)
    return () => {
      document.body.classList.remove('reading')
      document.body.classList.remove('library')
    }
  }, [isReading, isLibrary])

  const toggleViewMode = () => {
    const next = viewMode === 'wall' ? 'library' : 'wall'
    setViewMode(next)
    window.localStorage.setItem('muro_view', next)
  }

  const q = query.trim().toLowerCase()

  const filteredGroups = useMemo(() => {
    if (filter === 'loose') return []
    let list = sortOrder === 'desc' ? groups : [...groups].reverse()
    if (filter === 'books') list = list.filter((g) => g.layout === 'book')
    if (filter === 'albums') list = list.filter((g) => g.layout !== 'book')
    if (!q) return list
    return list.filter(
      (g) =>
        (g.title || '').toLowerCase().includes(q) ||
        (g.description || '').toLowerCase().includes(q)
    )
}, [groups, filter, sortOrder, q])


  const loosePosts = useMemo(() => {
    if (filter === 'albums' || filter === 'books') return []
    const base = posts.filter((p) => !p.group_id)
    const ordered = sortOrder === 'desc' ? base : [...base].reverse()
    if (!q) return ordered
    return ordered.filter((p) => (p.caption || '').toLowerCase().includes(q))
  }, [posts, filter, sortOrder, q])


  const lightboxItems = useMemo(() => {
    if (!activeLightboxPost || !activeLightboxPost.image_url) return []
    if (activeLightboxPost.group_id) {
      return posts
        .filter((p) => p.group_id === activeLightboxPost.group_id && p.image_url)
        .sort(byPos)
    }
    return loosePosts.filter((p) => p.image_url)
  }, [activeLightboxPost, posts, loosePosts])

  const notify = (msg) => {
    setToast(msg)
    window.clearTimeout(window.__toastTimer)
    window.__toastTimer = window.setTimeout(() => setToast(''), 2200)
  }

  const copyHashLink = async (hash) => {
    const url = `${window.location.origin}${window.location.pathname}${hash}`
    try {
      await navigator.clipboard.writeText(url)
      notify('Enlace copiado')
    } catch {
      notify('No se pudo copiar el enlace')
    }
  }

  const openGroup = (id) => {
    window.location.hash = `#g=${id}`
    window.scrollTo(0, 0)
  }

  const openLightbox = (post) => {
    const nextHash = activeGroup ? `#g=${activeGroup.id}&post=${post.id}` : `#post=${post.id}`
    window.history.replaceState(null, '', nextHash)
    setRoute((prev) => ({ ...prev, postId: post.id }))
  }

  const closeLightbox = () => {
    const nextHash = activeGroup ? `#g=${activeGroup.id}` : ''
    window.history.replaceState(
      null,
      '',
      nextHash || window.location.pathname + window.location.search
    )
    setRoute((prev) => ({ ...prev, postId: null }))
  }

  const goHome = () => {
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
    setRoute({ groupId: null, postId: null, page: 0 })
    window.scrollTo(0, 0)
  }

  return (
    <>
      <Header
        title={SITE_TITLE}
        description={SITE_DESC}
        showToggle={!loading && !error && !activeGroup}
        viewMode={viewMode}
        onToggleView={toggleViewMode}
      />

      <main className="max-w-xl mx-auto px-5 pb-20">
        {loading && (
          <div className="space-y-6 animate-pulse">
            <div className="card h-64 bg-white/70" />
            <div className="card h-64 bg-white/70" />
          </div>
        )}

        {!loading && error && <p className="text-center py-16 text-red-700">{error}</p>}

        {/* Vista de álbum o libro abierto */}
        {!loading && !error && activeGroup && (
          <div>
            <div className="flex items-center justify-between gap-3">
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault()
                  goHome()
                }}
                className="text-sm underline underline-offset-4"
                style={{ color: 'var(--muted)' }}
              >
                ← Volver al inicio
              </a>

              {!isReading && (
                <button
                  type="button"
                  onClick={() => copyHashLink(`#g=${activeGroup.id}`)}
                  className="text-xs underline underline-offset-4 cursor-pointer"
                  style={{ color: 'var(--muted)' }}
                >
                  Compartir álbum
                </button>
              )}
            </div>

            {!isReading && (
              <>
                <h2 className="serif text-3xl mt-3">{activeGroup.title}</h2>
                {activeGroup.description && (
                  <p className="serif italic mt-1" style={{ color: 'var(--muted)' }}>
                    {activeGroup.description}
                  </p>
                )}
              </>
            )}

            {groupItems.length === 0 ? (
              <p className="text-center py-16" style={{ color: 'var(--muted)' }}>
                Este grupo todavía no tiene fotos.
              </p>
            ) : activeGroup.layout === 'book' ? (
              <BookView
                group={activeGroup}
                items={groupItems}
                initialPage={route.page}
                onSelectPhoto={openLightbox}
                onSharePage={(page) =>
                  copyHashLink(page > 0 ? `#g=${activeGroup.id}&p=${page}` : `#g=${activeGroup.id}`)
                }
                onExit={goHome}
              />
            ) : (
              <div className="space-y-8 mt-6">
                {groupItems.map((p) => (
                  <PostCard
                    key={p.id}
                    post={p}
                    onOpen={openLightbox}
                    onShare={(item) => copyHashLink(`#g=${activeGroup.id}&post=${item.id}`)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Vista principal (Muro o Estantería) */}
        {!loading && !error && !activeGroup && (
          <>
            {(groups.length > 0 || posts.length > 0) && (
              <FilterBar
                filter={filter}
                onFilterChange={setFilter}
                sortOrder={sortOrder}
                onSortChange={setSortOrder}
                query={query}
                onQueryChange={setQuery}
              />
            )}

            {!filteredGroups.length && !loosePosts.length ? (
              <p className="text-center py-16" style={{ color: 'var(--muted)' }}>
                {q ? 'No hay resultados para esa búsqueda.' : 'Todavía no hay publicaciones.'}
              </p>
            ) : isLibrary ? (
              <LibraryShelf
                groups={filteredGroups}
                allPosts={posts}
                loosePosts={loosePosts}
                onOpenGroup={openGroup}
                onSelectPost={openLightbox}
              />
            ) : (
              <>
                <AlbumGrid
                  groups={filteredGroups}
                  posts={posts}
                  alwaysExpand={filter === 'albums' || filter === 'books' || Boolean(q)}
                />


                <div className="space-y-8">
                  {loosePosts.map((p, idx) => {
                    const monthLabel = fmtMonthYear(p.created_at)
                    const prevMonth =
                      idx > 0 ? fmtMonthYear(loosePosts[idx - 1].created_at) : null
                    const showDivider = monthLabel !== prevMonth

                    return (
                      <div key={p.id}>
                        {showDivider && (
                          <p
                            className="text-xs uppercase tracking-widest mb-3"
                            style={{ color: 'var(--muted)' }}
                          >
                            {monthLabel}
                          </p>
                        )}
                        <PostCard
                          post={p}
                          onOpen={openLightbox}
                          onShare={(item) => copyHashLink(`#post=${item.id}`)}
                        />
                      </div>
                    )
                  })}
                </div>
              </>
            )}
          </>
        )}
      </main>

      {showTop && !isReading && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Volver arriba"
          className="fixed bottom-5 right-5 w-10 h-10 rounded-full bg-[#1F5F5B] text-white shadow-lg hover:opacity-90 transition cursor-pointer flex items-center justify-center"
        >
          ↑
        </button>
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-[#18222D] text-white text-xs shadow-lg border border-white/15 z-50"
        >
          {toast}
        </div>
      )}

      <Lightbox
        post={activeLightboxPost}
        items={lightboxItems}
        onSelect={openLightbox}
        onShare={(item) =>
          copyHashLink(
            item.group_id ? `#g=${item.group_id}&post=${item.id}` : `#post=${item.id}`
          )
        }
        onClose={closeLightbox}
      />
    </>
  )
}

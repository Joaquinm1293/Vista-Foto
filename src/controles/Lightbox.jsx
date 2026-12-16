import { useEffect, useRef } from 'react'
import { fmtDate } from '../fecha/orden/supabase'

export default function Lightbox({ post, items = [], onSelect, onShare, onClose }) {
  const dialogRef = useRef(null)

  const currentIndex = post ? items.findIndex((p) => p.id === post.id) : -1
  const hasPrev = currentIndex > 0
  const hasNext = currentIndex >= 0 && currentIndex < items.length - 1

  const goPrev = () => {
    if (hasPrev) onSelect(items[currentIndex - 1])
  }
  const goNext = () => {
    if (hasNext) onSelect(items[currentIndex + 1])
  }

  useEffect(() => {
    const dlg = dialogRef.current
    if (!dlg) return
    if (post && !dlg.open) dlg.showModal()
    if (!post && dlg.open) dlg.close()
  }, [post])

  useEffect(() => {
    if (!post) return
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') goPrev()
      if (e.key === 'ArrowRight') goNext()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [post, currentIndex, items])

  const hasImage = Boolean(post?.image_url)

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose()
      }}
      className={`m-auto ${hasImage ? 'max-w-3xl' : 'max-w-lg'} w-[94vw] bg-transparent p-0 text-white`}
    >
      {post && (
        <div className="bg-[#18222D] rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
          {hasImage && (
            <div className="relative bg-black/50 flex items-center justify-center min-h-[40vh]">
              <img
                src={post.image_url}
                alt={(post.caption || '').slice(0, 100)}
                className="max-h-[76vh] w-auto object-contain"
              />

              {hasPrev && (
                <button
                  type="button"
                  onClick={goPrev}
                  className="absolute left-3 w-10 h-10 rounded-full bg-black/60 text-white hover:bg-black flex items-center justify-center text-xl cursor-pointer"
                  aria-label="Foto anterior"
                >
                  ‹
                </button>
              )}

              {hasNext && (
                <button
                  type="button"
                  onClick={goNext}
                  className="absolute right-3 w-10 h-10 rounded-full bg-black/60 text-white hover:bg-black flex items-center justify-center text-xl cursor-pointer"
                  aria-label="Foto siguiente"
                >
                  ›
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/60 text-white hover:bg-black flex items-center justify-center cursor-pointer"
                aria-label="Cerrar visor"
              >
                ✕
              </button>
            </div>
          )}

          <div className={hasImage ? 'p-5' : 'p-6 sm:p-8'}>
            <div className="flex items-center justify-between gap-3">
              <time className="text-xs text-[#A3B3C0]">{fmtDate(post.created_at)}</time>
              <div className="flex items-center gap-4 text-xs text-[#A3B3C0]">
                {hasImage && currentIndex >= 0 && items.length > 1 && (
                  <span>
                    {currentIndex + 1} / {items.length}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onShare(post)}
                  className="underline underline-offset-4 hover:text-white cursor-pointer"
                >
                  Compartir
                </button>
                {!hasImage && (
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-7 h-7 rounded-full bg-white/10 text-white hover:bg-white/20 flex items-center justify-center cursor-pointer"
                    aria-label="Cerrar nota"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {post.caption && (
              <p
                className={`serif leading-relaxed whitespace-pre-line text-[#EEF2F5] ${
                  hasImage ? 'text-lg mt-2' : 'text-xl mt-4'
                }`}
              >
                {post.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </dialog>
  )
}

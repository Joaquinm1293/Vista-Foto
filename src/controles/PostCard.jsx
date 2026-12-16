import { fmtDate } from '../fecha/orden/supabase'

export default function PostCard({ post, onOpen, onShare }) {
  const hasImage = Boolean(post.image_url)

  return (
    <article className="card transition duration-200 hover:shadow-md">
      {hasImage && (
        <button
          type="button"
          onClick={() => onOpen(post)}
          className="w-full block bg-slate-100 cursor-zoom-in text-left"
          aria-label="Ampliar imagen"
        >
          <img
            src={post.image_url}
            alt={(post.caption || '').slice(0, 100)}
            loading="lazy"
            onError={(e) => (e.currentTarget.style.opacity = '0.25')}
            className="w-full max-h-[75vh] object-contain mx-auto block"
          />
        </button>
      )}

      <div className={hasImage ? 'p-5' : 'p-6 sm:p-7'}>
        <div className="flex items-center justify-between gap-2">
          <time className="text-sm" style={{ color: 'var(--muted)' }} dateTime={post.created_at}>
            {fmtDate(post.created_at)}
          </time>
          <button
            type="button"
            onClick={() => onShare(post)}
            className="text-xs hover:underline underline-offset-4 cursor-pointer"
            style={{ color: 'var(--muted)' }}
            title="Copiar enlace directo"
          >
            Compartir
          </button>
        </div>

        {post.caption && (
          <p
            className={`serif leading-relaxed whitespace-pre-line ${
              hasImage ? 'text-lg mt-2' : 'text-xl mt-3'
            }`}
          >
            {post.caption}
          </p>
        )}
      </div>
    </article>
  )
}

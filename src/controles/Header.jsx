export default function Header({ title, description, showToggle, viewMode, onToggleView }) {
  const isLibrary = viewMode === 'library'

  return (
    <header className="max-w-xl mx-auto px-5 pt-14 pb-8">
      <div className="flex items-start justify-between gap-4">
        <h1 className="serif text-4xl sm:text-5xl font-medium tracking-tight">{title}</h1>

        {showToggle && (
          <button
            type="button"
            onClick={onToggleView}
            className={`mt-1.5 shrink-0 px-3.5 py-1.5 rounded-full text-xs border transition cursor-pointer ${
              isLibrary
                ? 'bg-[#F2DFA4]/15 border-[#F2DFA4]/45 text-[#F2DFA4] hover:bg-[#F2DFA4]/25'
                : 'bg-white border-[#D8DDE2] text-[#18222D] hover:border-[#1F5F5B]'
            }`}
            title={isLibrary ? 'Cambiar a vista de lista' : 'Ver como estantería con libros'}
          >
            {isLibrary ? '☰ Vista muro' : '▤ Estantería'}
          </button>
        )}
      </div>

      <p className="serif mt-3 text-lg italic" style={{ color: 'var(--muted)' }}>
        {description}
      </p>
    </header>
  )
}

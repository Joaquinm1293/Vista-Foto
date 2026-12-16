const TABS = [
  ['all', 'Todo'],
  ['books', 'Libros'],
  ['albums', 'Álbumes'],
  ['loose', 'Sueltos'],
]

export default function FilterBar({
  filter,
  onFilterChange,
  sortOrder,
  onSortChange,
  query,
  onQueryChange,
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 mb-7">
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => onFilterChange(key)}
            className={`px-3 py-1.5 rounded-full border transition cursor-pointer ${
              filter === key
                ? 'bg-[#1F5F5B] text-white border-[#1F5F5B]'
                : 'bg-white border-[#D8DDE2] text-[#66727F] hover:text-[#18222D]'
            }`}
          >
            {label}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onSortChange(sortOrder === 'desc' ? 'asc' : 'desc')}
          title="Cambiar orden cronológico"
          className="px-2.5 py-1.5 rounded-full border border-[#D8DDE2] bg-white text-[#66727F] hover:text-[#18222D] transition cursor-pointer"
        >
          {sortOrder === 'desc' ? 'Recientes ↓' : 'Antiguas ↑'}
        </button>
      </div>

      <input
        type="search"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="Buscar…"
        aria-label="Buscar publicaciones"
        className="text-sm px-3 py-1.5 rounded-full bg-white text-[#18222D] placeholder:text-[#66727F] border border-[#D8DDE2] w-full sm:w-44"
      />
    </div>
  )
}

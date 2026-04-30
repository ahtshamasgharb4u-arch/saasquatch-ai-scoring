export default function FilterBar({ filters, onChange, total, filtered }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-wrap items-center gap-4 shadow-sm">
      {/* Min Score */}
      <div className="flex items-center gap-2">
        <label className="text-xs font-semibold text-gray-500 whitespace-nowrap">Min Score</label>
        <input
          type="range" min="0" max="100" step="5"
          value={filters.minScore}
          onChange={e => onChange({ ...filters, minScore: parseInt(e.target.value) })}
          className="w-28 accent-brand-500"
        />
        <span className="text-sm font-bold text-brand-700 w-8">{filters.minScore}</span>
      </div>

      {/* Tier filter */}
      <div className="flex items-center gap-2">
        <label className="text-xs font-semibold text-gray-500">Tier</label>
        <div className="flex gap-1">
          {["all", "hot", "warm", "cold"].map(t => (
            <button
              key={t}
              onClick={() => onChange({ ...filters, tier: t })}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                filters.tier === t
                  ? "bg-brand-700 text-white border-brand-700"
                  : "bg-white text-gray-600 border-gray-300 hover:border-brand-500"
              }`}
            >
              {t === "all" ? "All" : t === "hot" ? "🔥 Hot" : t === "warm" ? "🌤 Warm" : "❄️ Cold"}
            </button>
          ))}
        </div>
      </div>

      {/* Sort */}
      <div className="flex items-center gap-2">
        <label className="text-xs font-semibold text-gray-500">Sort</label>
        <select
          value={filters.sort}
          onChange={e => onChange({ ...filters, sort: e.target.value })}
          className="text-xs border border-gray-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-brand-500"
        >
          <option value="score-desc">Score ↓</option>
          <option value="score-asc">Score ↑</option>
          <option value="name-asc">Name A–Z</option>
        </select>
      </div>

      {/* Result count */}
      <div className="ml-auto text-xs text-gray-500">
        Showing <span className="font-semibold text-gray-700">{filtered}</span> of{" "}
        <span className="font-semibold text-gray-700">{total}</span> leads
      </div>
    </div>
  );
}

import { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { RefreshCw, Loader2 } from "lucide-react";
import FilterBar from "../components/FilterBar";
import LeadsTable from "../components/LeadsTable";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

export default function PipelineTab() {
  const [leads, setLeads]       = useState([]);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [filters, setFilters]   = useState({ minScore: 0, tier: "all", sort: "score-desc" });

  async function fetchLeads() {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.get(`${API_BASE}/api/leads?limit=200`);
      // Merge db fields into the lead shape the table expects
      const normalized = data.leads.map(l => ({
        ...l.business,
        domain: l.domain,
        score: l.score,
        tier: l.tier,
        rationale: l.rationale,
        id: l.id
      }));
      setLeads(normalized);
    } catch (err) {
      setError("Could not load pipeline. Make sure the API is running.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchLeads(); }, []);

  const filteredLeads = useMemo(() => {
    let r = [...leads];
    if (filters.tier !== "all") r = r.filter(l => l.tier === filters.tier);
    r = r.filter(l => l.score >= filters.minScore);
    if (filters.sort === "score-desc") r.sort((a,b) => b.score - a.score);
    if (filters.sort === "score-asc")  r.sort((a,b) => a.score - b.score);
    if (filters.sort === "name-asc")   r.sort((a,b) => (a.businessName||"").localeCompare(b.businessName||""));
    return r;
  }, [leads, filters]);

  function handleToggleSelect(domain) {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(domain) ? next.delete(domain) : next.add(domain);
      return next;
    });
  }

  function handleSelectAll() {
    const allSelected = filteredLeads.every(l => selectedIds.has(l.domain));
    setSelectedIds(allSelected ? new Set() : new Set(filteredLeads.map(l => l.domain)));
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-brand-700">My Pipeline</h1>
          <p className="text-sm text-gray-500 mt-0.5">All previously scored leads — persisted in your database</p>
        </div>
        <button
          onClick={fetchLeads}
          disabled={loading}
          className="flex items-center gap-2 border border-gray-300 text-gray-600 hover:border-brand-500 hover:text-brand-500 px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
        >
          {loading ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />}
          Refresh
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">{error}</div>
      )}

      {loading && (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
          <Loader2 size={32} className="animate-spin text-brand-500 mx-auto mb-3" />
          <p className="text-sm text-gray-400">Loading pipeline…</p>
        </div>
      )}

      {!loading && leads.length > 0 && (
        <>
          <FilterBar filters={filters} onChange={setFilters} total={leads.length} filtered={filteredLeads.length} />
          <LeadsTable
            leads={filteredLeads}
            selectedIds={selectedIds}
            onToggleSelect={handleToggleSelect}
            onSelectAll={handleSelectAll}
          />
        </>
      )}

      {!loading && leads.length === 0 && !error && (
        <div className="bg-white border border-dashed border-gray-300 rounded-xl p-12 text-center">
          <div className="text-4xl mb-3">📭</div>
          <h3 className="font-semibold text-gray-700 mb-1">Pipeline is empty</h3>
          <p className="text-sm text-gray-400">Score some leads on the Score Leads tab — they'll appear here once saved.</p>
        </div>
      )}
    </div>
  );
}

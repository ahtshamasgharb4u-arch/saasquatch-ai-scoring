import { useState } from "react";
import ScoreBadge from "./ScoreBadge";
import LeadDrawer from "./LeadDrawer";
import { ChevronDown, ChevronRight } from "lucide-react";

export default function LeadsTable({ leads, selectedIds, onToggleSelect, onSelectAll }) {
  const [expandedId, setExpandedId] = useState(null);
  const allSelected = leads.length > 0 && leads.every(l => selectedIds.has(l.domain));

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-brand-700 text-white text-xs uppercase tracking-wide">
            <th className="px-4 py-3 text-left w-8">
              <input type="checkbox" checked={allSelected} onChange={onSelectAll}
                className="rounded accent-white cursor-pointer" />
            </th>
            <th className="px-4 py-3 text-left">Business</th>
            <th className="px-4 py-3 text-left">Industry</th>
            <th className="px-4 py-3 text-left">Location</th>
            <th className="px-4 py-3 text-center">Score / Tier</th>
            <th className="px-4 py-3 text-center w-8"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {leads.map((lead, i) => (
            <>
              <tr
                key={lead.domain + i}
                className={`hover:bg-gray-50 transition-colors cursor-pointer ${
                  expandedId === lead.domain ? "bg-brand-50" : ""
                }`}
                onClick={() => setExpandedId(expandedId === lead.domain ? null : lead.domain)}
              >
                <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                  <input type="checkbox"
                    checked={selectedIds.has(lead.domain)}
                    onChange={() => onToggleSelect(lead.domain)}
                    className="rounded accent-brand-500 cursor-pointer" />
                </td>
                <td className="px-4 py-3">
                  <div className="font-semibold text-gray-800 truncate max-w-[180px]">{lead.businessName || lead.domain}</div>
                  <div className="text-gray-400 text-xs truncate max-w-[180px]">{lead.ownerName || "—"}</div>
                </td>
                <td className="px-4 py-3 text-gray-600 truncate max-w-[140px]">{lead.industry || "—"}</td>
                <td className="px-4 py-3 text-gray-600 truncate max-w-[120px]">{lead.location || "—"}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-center">
                    <ScoreBadge score={lead.score} tier={lead.tier} size="sm" />
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-400">
                  {expandedId === lead.domain
                    ? <ChevronDown size={16} />
                    : <ChevronRight size={16} />}
                </td>
              </tr>

              {expandedId === lead.domain && (
                <tr key={lead.domain + "-drawer"}>
                  <td colSpan={6} className="px-4 pb-3 pt-0">
                    <LeadDrawer lead={lead} onClose={() => setExpandedId(null)} />
                  </td>
                </tr>
              )}
            </>
          ))}
        </tbody>
      </table>

      {leads.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <div className="text-3xl mb-2">🔍</div>
          <div className="text-sm">No leads match the current filters.</div>
        </div>
      )}
    </div>
  );
}

import { useState } from "react";
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

export function useScoring() {
  const [results, setResults]   = useState([]);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);
  const [progress, setProgress] = useState(0);

  async function scoreLeads(leads) {
    setLoading(true);
    setError(null);
    setProgress(0);

    try {
      // Score in chunks of 20 to show progress
      const chunkSize = 20;
      const allResults = [];

      for (let i = 0; i < leads.length; i += chunkSize) {
        const chunk = leads.slice(i, i + chunkSize);
        const { data } = await axios.post(`${API_BASE}/api/score-leads`, { leads: chunk });
        allResults.push(...data.results);
        setProgress(Math.round(((i + chunk.length) / leads.length) * 100));
      }

      setResults(allResults);
      return allResults;
    } catch (err) {
      const msg = err.response?.data?.error || err.message || "Scoring failed";
      setError(msg);
      return [];
    } finally {
      setLoading(false);
      setProgress(100);
    }
  }

  async function exportLeads(selectedDomains, allResults) {
    try {
      const toExport = selectedDomains.size > 0
        ? allResults.filter(r => selectedDomains.has(r.domain))
        : allResults;

      // Build CSV manually on client side for instant export
      const headers = ["Business Name","Owner","Industry","Location","Years","Revenue","Website","Score","Tier","Rationale"];
      const rows = toExport.map(l => [
        l.businessName, l.ownerName, l.industry, l.location,
        l.yearsInBusiness, l.estimatedRevenue, l.website,
        l.score, l.tier, `"${(l.rationale || "").replace(/"/g, "'")}"`
      ]);

      const csv = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href = url;
      a.download = `scored-leads-${Date.now()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Export failed:", err);
    }
  }

  return { results, loading, error, progress, scoreLeads, exportLeads };
}

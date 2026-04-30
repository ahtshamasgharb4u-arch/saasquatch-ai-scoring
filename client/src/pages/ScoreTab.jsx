import { useState, useMemo } from "react";
import { Sparkles, Upload, Download, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { useScoring } from "../hooks/useScoring";
import FilterBar from "../components/FilterBar";
import LeadsTable from "../components/LeadsTable";

const SAMPLE_LEADS = [
  { businessName:"Apex HVAC Services",      ownerName:"Gary Thornton",    industry:"HVAC / Home Services",   yearsInBusiness:22, estimatedRevenue:"$1M–$5M",  location:"Phoenix, AZ",       website:"apexhvacaz.com",       hasActiveMarketing:false },
  { businessName:"Lakeside Landscaping",    ownerName:"Patricia Owens",   industry:"Landscaping",            yearsInBusiness:18, estimatedRevenue:"$500K–$1M", location:"Nashville, TN",      website:"lakesidelandscape.com",hasActiveMarketing:false },
  { businessName:"Metro Plumbing Co.",      ownerName:"Dave Kowalski",    industry:"Plumbing",               yearsInBusiness:30, estimatedRevenue:"$2M–$5M",  location:"Columbus, OH",       website:"metroplumbing.net",    hasActiveMarketing:false },
  { businessName:"Brighter Smiles Dental",  ownerName:"Dr. Linda Chu",    industry:"Dental / Healthcare",    yearsInBusiness:15, estimatedRevenue:"$1M–$3M",  location:"Austin, TX",         website:"brightersmilesaustin.com",hasActiveMarketing:true },
  { businessName:"Summit Roofing LLC",      ownerName:"Bill Masters",     industry:"Roofing",                yearsInBusiness:25, estimatedRevenue:"$2M–$8M",  location:"Denver, CO",         website:"summitroofingco.com",  hasActiveMarketing:false },
  { businessName:"TechFlow SaaS",           ownerName:"Kevin Park",       industry:"Software / SaaS",        yearsInBusiness:3,  estimatedRevenue:"$500K–$2M",location:"San Francisco, CA",  website:"techflowapp.io",       hasActiveMarketing:true  },
  { businessName:"Heritage Auto Repair",    ownerName:"Frank DiMaggio",   industry:"Auto Repair",            yearsInBusiness:35, estimatedRevenue:"$1M–$3M",  location:"Pittsburgh, PA",     website:"",                     hasActiveMarketing:false },
  { businessName:"Coastal Pest Control",    ownerName:"Sandra Williams",  industry:"Pest Control",           yearsInBusiness:20, estimatedRevenue:"$500K–$2M",location:"Tampa, FL",          website:"coastalpest.com",      hasActiveMarketing:false },
  { businessName:"Greenway Pool Service",   ownerName:"Tom Reyes",        industry:"Pool Service",           yearsInBusiness:12, estimatedRevenue:"$300K–$1M",location:"Scottsdale, AZ",     website:"greenwaypool.net",     hasActiveMarketing:false },
  { businessName:"NextGen Marketing",       ownerName:"Aisha Roberts",    industry:"Digital Marketing",      yearsInBusiness:4,  estimatedRevenue:"$1M–$3M",  location:"New York, NY",       website:"nextgenmarketing.co",  hasActiveMarketing:true  },
];

export default function ScoreTab() {
  const { results, loading, error, progress, scoreLeads, exportLeads } = useScoring();
  const [inputMode, setInputMode]   = useState("sample"); // 'sample' | 'paste'
  const [jsonInput, setJsonInput]   = useState("");
  const [jsonError, setJsonError]   = useState("");
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [filters, setFilters]       = useState({ minScore: 0, tier: "all", sort: "score-desc" });
  const [success, setSuccess]       = useState(false);

  // Apply filters
  const filteredResults = useMemo(() => {
    let r = [...results];
    if (filters.tier !== "all") r = r.filter(l => l.tier === filters.tier);
    r = r.filter(l => l.score >= filters.minScore);
    if (filters.sort === "score-desc") r.sort((a,b) => b.score - a.score);
    if (filters.sort === "score-asc")  r.sort((a,b) => a.score - b.score);
    if (filters.sort === "name-asc")   r.sort((a,b) => (a.businessName||"").localeCompare(b.businessName||""));
    return r;
  }, [results, filters]);

  function handleToggleSelect(domain) {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(domain) ? next.delete(domain) : next.add(domain);
      return next;
    });
  }

  function handleSelectAll() {
    const allSelected = filteredResults.every(l => selectedIds.has(l.domain));
    if (allSelected) setSelectedIds(new Set());
    else setSelectedIds(new Set(filteredResults.map(l => l.domain)));
  }

  async function handleScore() {
    let leads;
    if (inputMode === "sample") {
      leads = SAMPLE_LEADS;
    } else {
      try {
        const parsed = JSON.parse(jsonInput);
        leads = Array.isArray(parsed) ? parsed : [parsed];
        setJsonError("");
      } catch {
        setJsonError("Invalid JSON. Please check the format and try again.");
        return;
      }
    }

    await scoreLeads(leads);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  }

  const hotCount  = results.filter(r => r.tier === "hot").length;
  const warmCount = results.filter(r => r.tier === "warm").length;
  const coldCount = results.filter(r => r.tier === "cold").length;

  return (
    <div className="space-y-5">
      {/* Page title */}
      <div>
        <h1 className="text-xl font-bold text-brand-700">AI Lead Scoring</h1>
        <p className="text-sm text-gray-500 mt-0.5">Score and prioritize acquisition leads by readiness — powered by GPT-4o-mini</p>
      </div>

      {/* Input card */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5">
        <div className="flex gap-3 mb-4">
          <button onClick={() => setInputMode("sample")}
            className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
              inputMode === "sample" ? "bg-brand-700 text-white border-brand-700" : "border-gray-300 text-gray-600 hover:border-brand-500"
            }`}>
            Use Sample Data (10 leads)
          </button>
          <button onClick={() => setInputMode("paste")}
            className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
              inputMode === "paste" ? "bg-brand-700 text-white border-brand-700" : "border-gray-300 text-gray-600 hover:border-brand-500"
            }`}>
            Paste JSON
          </button>
        </div>

        {inputMode === "paste" && (
          <div className="mb-4">
            <textarea
              rows={8}
              value={jsonInput}
              onChange={e => setJsonInput(e.target.value)}
              placeholder={`Paste an array of lead objects, e.g:\n[\n  {\n    "businessName": "Apex HVAC",\n    "ownerName": "Gary Thornton",\n    "industry": "HVAC",\n    "yearsInBusiness": 22,\n    "estimatedRevenue": "$1M–$5M",\n    "location": "Phoenix, AZ",\n    "website": "apexhvac.com",\n    "hasActiveMarketing": false\n  }\n]`}
              className="w-full text-xs font-mono border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-y"
            />
            {jsonError && (
              <div className="mt-2 text-xs text-red-600 flex items-center gap-1">
                <AlertCircle size={12} /> {jsonError}
              </div>
            )}
          </div>
        )}

        {inputMode === "sample" && (
          <p className="text-xs text-gray-400 mb-4">
            10 sample leads across industries (HVAC, landscaping, plumbing, dental, roofing, SaaS, auto repair, pest control, pool service, marketing). Results use AI scoring if OpenAI key is set, or intelligent mock scoring otherwise.
          </p>
        )}

        <div className="flex items-center gap-3">
          <button
            onClick={handleScore}
            disabled={loading}
            className="flex items-center gap-2 bg-brand-700 hover:bg-brand-900 text-white px-5 py-2.5 rounded-lg font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            {loading ? `Scoring… ${progress}%` : "Score Leads"}
          </button>

          {results.length > 0 && (
            <button
              onClick={() => exportLeads(selectedIds, results)}
              className="flex items-center gap-2 border border-brand-500 text-brand-500 hover:bg-brand-50 px-4 py-2.5 rounded-lg font-semibold text-sm transition-colors"
            >
              <Download size={16} />
              Export {selectedIds.size > 0 ? `(${selectedIds.size} selected)` : "All"} CSV
            </button>
          )}

          {success && (
            <div className="flex items-center gap-1 text-green-600 text-sm font-medium">
              <CheckCircle2 size={16} /> Scoring complete!
            </div>
          )}
        </div>

        {loading && (
          <div className="mt-3">
            <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full bg-brand-500 transition-all duration-300 rounded-full" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        {error && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 flex items-center gap-2">
            <AlertCircle size={14} /> {error}
          </div>
        )}
      </div>

      {/* Stats bar */}
      {results.length > 0 && (
        <div className="grid grid-cols-4 gap-3">
          {[
            { label: "Total Scored", value: results.length, color: "text-brand-700", bg: "bg-brand-50 border-brand-100" },
            { label: "🔥 Hot",  value: hotCount,  color: "text-red-600",   bg: "bg-red-50 border-red-100" },
            { label: "🌤 Warm", value: warmCount, color: "text-amber-600", bg: "bg-amber-50 border-amber-100" },
            { label: "❄️ Cold", value: coldCount, color: "text-blue-500",  bg: "bg-blue-50 border-blue-100" }
          ].map(({ label, value, color, bg }) => (
            <div key={label} className={`${bg} border rounded-xl p-4 text-center`}>
              <div className={`text-2xl font-bold ${color}`}>{value}</div>
              <div className="text-xs text-gray-500 mt-0.5">{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Filter + Table */}
      {results.length > 0 && (
        <>
          <FilterBar
            filters={filters}
            onChange={setFilters}
            total={results.length}
            filtered={filteredResults.length}
          />
          <LeadsTable
            leads={filteredResults}
            selectedIds={selectedIds}
            onToggleSelect={handleToggleSelect}
            onSelectAll={handleSelectAll}
          />
        </>
      )}

      {/* Empty state before first run */}
      {results.length === 0 && !loading && (
        <div className="bg-white border border-dashed border-gray-300 rounded-xl p-12 text-center">
          <div className="text-4xl mb-3">🎯</div>
          <h3 className="font-semibold text-gray-700 mb-1">Ready to Score</h3>
          <p className="text-sm text-gray-400 max-w-sm mx-auto">
            Select a data source above and click "Score Leads" to run AI-powered acquisition-readiness scoring on your leads.
          </p>
        </div>
      )}
    </div>
  );
}

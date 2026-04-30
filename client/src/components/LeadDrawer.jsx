import { X, Globe, MapPin, Clock, DollarSign, Briefcase, User } from "lucide-react";
import ScoreBadge from "./ScoreBadge";

export default function LeadDrawer({ lead, onClose }) {
  if (!lead) return null;

  const fields = [
    { icon: User,       label: "Owner",       value: lead.ownerName },
    { icon: Briefcase,  label: "Industry",    value: lead.industry },
    { icon: MapPin,     label: "Location",    value: lead.location },
    { icon: Clock,      label: "In Business", value: lead.yearsInBusiness ? `${lead.yearsInBusiness} years` : null },
    { icon: DollarSign, label: "Revenue Est.",value: lead.estimatedRevenue },
    { icon: Globe,      label: "Website",     value: lead.website, link: true }
  ];

  return (
    <div className="drawer-enter border border-gray-200 rounded-xl bg-brand-50 mt-1 shadow-inner">
      <div className="p-5">
        {/* Top row */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="font-bold text-brand-700 text-base">{lead.businessName}</h3>
            <div className="mt-1">
              <ScoreBadge score={lead.score} tier={lead.tier} />
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* AI Rationale */}
        <div className="bg-white border border-brand-100 rounded-lg p-4 mb-4">
          <div className="text-xs font-semibold text-brand-500 mb-1 uppercase tracking-wide">🤖 AI Rationale</div>
          <p className="text-sm text-gray-700 leading-relaxed">{lead.rationale}</p>
        </div>

        {/* Fields grid */}
        <div className="grid grid-cols-2 gap-3">
          {fields.filter(f => f.value).map(({ icon: Icon, label, value, link }) => (
            <div key={label} className="flex items-start gap-2">
              <Icon size={14} className="text-brand-400 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-xs text-gray-400">{label}</div>
                {link ? (
                  <a href={value.startsWith("http") ? value : `https://${value}`}
                     target="_blank" rel="noreferrer"
                     className="text-sm text-brand-500 hover:underline truncate block max-w-[160px]">
                    {value}
                  </a>
                ) : (
                  <div className="text-sm font-medium text-gray-700">{value}</div>
                )}
              </div>
            </div>
          ))}
        </div>

        {lead.cached && (
          <div className="mt-3 text-xs text-gray-400 italic">⚡ Score loaded from cache</div>
        )}
      </div>
    </div>
  );
}

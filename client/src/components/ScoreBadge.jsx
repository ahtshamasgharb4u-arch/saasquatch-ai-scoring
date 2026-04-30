export default function ScoreBadge({ score, tier, size = "md" }) {
  const tierConfig = {
    hot:  { bg: "bg-red-100",    text: "text-red-700",    border: "border-red-200",    label: "🔥 Hot",  pulse: true },
    warm: { bg: "bg-amber-100",  text: "text-amber-700",  border: "border-amber-200",  label: "🌤 Warm", pulse: false },
    cold: { bg: "bg-blue-100",   text: "text-blue-700",   border: "border-blue-200",   label: "❄️ Cold", pulse: false }
  };

  const cfg = tierConfig[tier] || tierConfig.cold;
  const sizeClass = size === "sm" ? "text-xs px-2 py-0.5" : "text-sm px-3 py-1";

  return (
    <div className="flex items-center gap-2">
      {/* Numeric score */}
      <div className={`font-bold tabular-nums ${
        tier === "hot"  ? "text-red-600"   :
        tier === "warm" ? "text-amber-600" : "text-blue-500"
      } ${size === "sm" ? "text-sm" : "text-base"}`}>
        {score}
      </div>

      {/* Tier badge */}
      <span className={`inline-flex items-center rounded-full border font-medium ${cfg.bg} ${cfg.text} ${cfg.border} ${sizeClass} ${cfg.pulse ? "badge-hot" : ""}`}>
        {cfg.label}
      </span>
    </div>
  );
}

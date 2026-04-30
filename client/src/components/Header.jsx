import { Target, BarChart2 } from "lucide-react";

export default function Header({ activeTab, setActiveTab }) {
  const tabs = [
    { id: "score",    label: "Score Leads",   icon: Target },
    { id: "pipeline", label: "My Pipeline",   icon: BarChart2 }
  ];

  return (
    <header className="bg-brand-700 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center font-bold text-sm">SQ</div>
            <div>
              <div className="font-bold text-sm leading-tight">SaaSQuatch</div>
              <div className="text-brand-100 text-xs leading-tight">AI Lead Scoring</div>
            </div>
          </div>

          {/* Tabs */}
          <nav className="flex gap-1">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === id
                    ? "bg-white text-brand-700"
                    : "text-brand-100 hover:bg-brand-500"
                }`}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </nav>

          {/* Badge */}
          <div className="text-xs bg-brand-500 px-3 py-1 rounded-full text-brand-100">
            Powered by GPT-4o-mini
          </div>
        </div>
      </div>
    </header>
  );
}

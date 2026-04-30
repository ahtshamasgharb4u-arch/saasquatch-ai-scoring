import { useState } from "react";
import Header from "./components/Header";
import ScoreTab from "./pages/ScoreTab";
import PipelineTab from "./pages/PipelineTab";

export default function App() {
  const [activeTab, setActiveTab] = useState("score");

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        {activeTab === "score"    && <ScoreTab />}
        {activeTab === "pipeline" && <PipelineTab />}
      </main>
      <footer className="text-center text-xs text-gray-400 py-4 border-t border-gray-200">
        SaaSQuatch AI Scoring — Built for Caprae Capital Partners
      </footer>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import ExecutiveDashboard from "./components/ExecutiveDashboard.tsx";
import JourneyMaps from "./components/JourneyMaps.tsx";
import AiAgentAudit from "./components/AiAgentAudit.tsx";
import OperationsQueues from "./components/OperationsQueues.tsx";
import VoiceOfCustomer from "./components/VoiceOfCustomer.tsx";
import InsightsHub from "./components/InsightsHub.tsx";
import AiCopilotPanel from "./components/AiCopilotPanel.tsx";
import CaseDetailsDialog from "./components/CaseDetailsDialog.tsx";
import DataArchitecture from "./components/DataArchitecture.tsx";
import { 
  Briefcase, 
  Map, 
  Cpu, 
  Layers, 
  MessageSquare, 
  Lightbulb, 
  Terminal, 
  Search, 
  HelpCircle, 
  RefreshCw, 
  User, 
  AlertCircle,
  Database
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = React.useState("dashboard");
  const [analyticsData, setAnalyticsData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [activeCaseId, setActiveCaseId] = React.useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const fetchAnalytics = async (silent = false) => {
    if (!silent) setLoading(true);
    else setIsRefreshing(true);
    
    try {
      const res = await fetch("/api/analytics");
      if (!res.ok) throw new Error("Could not construct operations intelligence graphs.");
      const data = await res.json();
      setAnalyticsData(data);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  React.useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleAuditCase = (caseId: string) => {
    setActiveCaseId(caseId);
  };

  const renderActiveView = () => {
    if (!analyticsData) return null;

    switch (activeTab) {
      case "dashboard":
        return (
          <ExecutiveDashboard 
            kpis={analyticsData.kpis} 
            cases={analyticsData.cases} 
            onSelectCase={handleAuditCase}
            onNavigateToTab={setActiveTab}
          />
        );
      case "journeys":
        return (
          <JourneyMaps 
            summaries={analyticsData.journeySummaries} 
            onNavigateToTab={setActiveTab}
          />
        );
      case "ai-agent":
        return <AiAgentAudit data={analyticsData.aiIntelligence} />;
      case "operations":
        return <OperationsQueues data={analyticsData.operationsIntelligence} />;
      case "voc":
        return (
          <VoiceOfCustomer 
            data={analyticsData.voc} 
            cases={analyticsData.cases} 
            onSelectCase={handleAuditCase} 
          />
        );
      case "insights":
        return (
          <InsightsHub 
            insights={analyticsData.insights} 
            onSelectCase={handleAuditCase} 
          />
        );
      case "data-models":
        return <DataArchitecture cases={analyticsData.cases} />;
      case "copilot":
        return <AiCopilotPanel />;
      default:
        return (
          <div className="text-center py-20">
            <p className="text-slate-500">Feature Under Review.</p>
          </div>
        );
    }
  };

  const getSidebarItemClass = (tabId: string) => {
    const isSelected = activeTab === tabId;
    return `w-full flex items-center gap-3 px-4 py-3 text-xs font-semibold rounded-lg transition-all ${
      isSelected 
        ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10 border-l-4 border-indigo-200" 
        : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
    }`;
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50">
      {/* 1. Left Sidebar - Elegant Dark Terminal Aesthetic */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0 h-full text-slate-300">
        <div className="flex flex-col flex-1 min-h-0">
          {/* Logo Brand */}
          <div className="p-6 border-b border-slate-800 flex items-center gap-3">
            <div className="p-1.5 bg-indigo-600 text-white rounded-lg shadow-inner">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-sm font-black text-white tracking-tight uppercase">Aether OS</h1>
              <span className="text-[10px] text-slate-500 font-mono font-medium block uppercase tracking-wider">Ops Intelligence</span>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5">
            <button id="nav-dashboard" onClick={() => setActiveTab("dashboard")} className={getSidebarItemClass("dashboard")}>
              <Briefcase className="w-4 h-4 shrink-0" />
              <span>Executive Intelligence</span>
            </button>
            <button id="nav-journeys" onClick={() => setActiveTab("journeys")} className={getSidebarItemClass("journeys")}>
              <Map className="w-4 h-4 shrink-0" />
              <span>Journey Intelligence</span>
            </button>
            <button id="nav-ai-agent" onClick={() => setActiveTab("ai-agent")} className={getSidebarItemClass("ai-agent")}>
              <Cpu className="w-4 h-4 shrink-0" />
              <span>AI Experience (Aura)</span>
            </button>
            <button id="nav-operations" onClick={() => setActiveTab("operations")} className={getSidebarItemClass("operations")}>
              <Layers className="w-4 h-4 shrink-0" />
              <span>Operational Execution</span>
            </button>
            <button id="nav-voc" onClick={() => setActiveTab("voc")} className={getSidebarItemClass("voc")}>
              <MessageSquare className="w-4 h-4 shrink-0" />
              <span>Voice of Customer</span>
            </button>
            <button id="nav-insights" onClick={() => setActiveTab("insights")} className={getSidebarItemClass("insights")}>
              <Lightbulb className="w-4 h-4 shrink-0" />
              <span>Insights Center</span>
            </button>
            <button id="nav-data-models" onClick={() => setActiveTab("data-models")} className={getSidebarItemClass("data-models")}>
              <Database className="w-4 h-4 shrink-0 text-amber-450" />
              <span>Data Architecture</span>
            </button>
            <div className="pt-4 border-t border-slate-800 mt-4">
              <span className="px-4 text-[9px] font-bold text-slate-500 uppercase tracking-wider block mb-2 font-mono">Decision Support</span>
              <button id="nav-copilot" onClick={() => setActiveTab("copilot")} className={getSidebarItemClass("copilot")}>
                <Terminal className="w-4 h-4 shrink-0 text-indigo-400" />
                <span className="text-indigo-200">AI Copilot</span>
              </button>
            </div>
          </nav>
        </div>

        {/* User context & Status in rail margins */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40 text-xs">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-800 text-slate-200 rounded-lg shrink-0">
              <User className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-white text-xs truncate">Executive Admin</p>
              <p className="text-[10px] text-slate-500 font-medium font-mono truncate">COO Control Panel</p>
            </div>
          </div>
        </div>
      </aside>

      {/* 2. Main Content Canvas */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-50">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-8 shrink-0">
          <div>
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              {activeTab === "dashboard" && "Executive Intelligence Dashboard"}
              {activeTab === "journeys" && "Customer Journey Maps & Funnels"}
              {activeTab === "ai-agent" && "Aura AI experience Layer Analysis"}
              {activeTab === "operations" && "Zendesk Operational Execution"}
              {activeTab === "voc" && "Voice of Customer Sentiment & Clusters"}
              {activeTab === "insights" && "Corporate Strategic Action Insights"}
              {activeTab === "data-models" && "Operational Data Models & API Architecture"}
              {activeTab === "copilot" && "Executive Decision Support Copilot"}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            {/* Sync Refresh controls */}
            <button
              onClick={() => fetchAnalytics(true)}
              disabled={isRefreshing}
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-indigo-600" : ""}`} />
              <span className="hidden sm:inline">Refresh Data</span>
            </button>

            <span className="text-slate-300">|</span>

            <div className="flex items-center gap-2 text-[10px] bg-slate-100 px-2.5 py-1 rounded-full font-mono text-slate-500 font-medium">
              <span className="h-1.5 w-1.5 bg-indigo-500 rounded-full animate-pulse"></span>
              SYS: CLOUD CONTAINER ENCRYPTED
            </div>
          </div>
        </header>

        {/* Content Region */}
        <div className="flex-1 overflow-y-auto p-8 max-w-7xl w-full mx-auto">
          {loading && (
            <div className="py-32 flex flex-col items-center justify-center gap-3">
              <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-sm font-bold text-slate-600">Bootstrapping operations graphs...</p>
              <p className="text-xs text-slate-400">Compiling 40+ Customer Case structures & Zendesk tickets</p>
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-lg text-red-700 flex items-center gap-3 max-w-xl mx-auto my-12 shadow-md">
              <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
              <div>
                <h4 className="font-bold text-sm">Failed to connect to Semantic Analytics Engine</h4>
                <p className="text-xs mt-0.5">{error}</p>
                <button
                  onClick={() => fetchAnalytics()}
                  className="mt-2.5 text-xs bg-red-100 hover:bg-red-200 text-red-800 font-bold px-3 py-1.5 rounded transition-all"
                >
                  Retry Connection
                </button>
              </div>
            </div>
          )}

          {!loading && !error && renderActiveView()}
        </div>
      </main>

      {/* 3. Global Clicked Case Detail Panel Overlays */}
      {activeCaseId && (
        <CaseDetailsDialog caseId={activeCaseId} onClose={() => setActiveCaseId(null)} />
      )}
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { JourneyStageSummary } from "../types.js";
import { Map, Users, Percent, HelpCircle, Heart, DollarSign, Clock, ShieldAlert, ArrowRight, ArrowDown, ChevronRight } from "lucide-react";

interface JourneyMapsProps {
  summaries: JourneyStageSummary[];
  onNavigateToTab: (tabId: string) => void;
}

export default function JourneyMaps({ summaries, onNavigateToTab }: JourneyMapsProps) {
  const [selectedStage, setSelectedStage] = React.useState<string>(summaries[1]?.stage || ""); // Default to Onboarding

  const currentSummary = summaries.find(s => s.stage === selectedStage) || summaries[1];

  const getHealthColor = (score: number) => {
    if (score > 80) return "text-emerald-700 bg-emerald-50 border-emerald-200";
    if (score > 60) return "text-amber-700 bg-amber-50 border-amber-200";
    return "text-rose-700 bg-rose-50 border-rose-200";
  };

  const getSentimentText = (score: number) => {
    if (score > 40) return "Strongly Positive";
    if (score > 0) return "Positive / Neutral";
    if (score > -30) return "Frustrated Backlog";
    return "Critically Frustrated";
  };

  return (
    <div className="space-y-6">
      {/* Introduction */}
      <div className="bg-white p-6 rounded-xl border border-slate-200">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Map className="w-5 h-5 text-indigo-600" />
          Customer Journey Stage Intelligence
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Tracking the full case lifecycle. Highlighting drop-off points, escalation rates, and financial friction at each stage.
        </p>
      </div>

      {/* Interactive Horizontal Funnel Diagram */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200/60">
        {summaries.map((s) => {
          const isSelected = s.stage === selectedStage;
          return (
            <button
              key={s.stage}
              onClick={() => setSelectedStage(s.stage)}
              className={`text-left p-4 rounded-lg border transition-all flex flex-col justify-between h-36 ${
                isSelected
                  ? "bg-indigo-600 text-white border-indigo-700 shadow-md ring-2 ring-indigo-500/20 translate-y-[-2px]"
                  : "bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-slate-50"
              }`}
            >
              <div>
                <div className="flex justify-between items-start mb-2">
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${isSelected ? "text-indigo-200" : "text-slate-400"}`}>
                    Stage Funnel
                  </span>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    isSelected 
                      ? "bg-indigo-500 text-indigo-100" 
                      : s.journeyHealthScore > 85 ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                  }`}>
                    {s.journeyHealthScore}% Health
                  </span>
                </div>
                <h4 className="font-bold text-sm tracking-tight">{s.stage}</h4>
              </div>

              <div>
                <p className={`text-2xl font-black ${isSelected ? "text-white" : "text-slate-900"}`}>
                  {s.volume} <span className="text-xs font-normal opacity-70">cases</span>
                </p>
                <div className="flex items-center justify-between text-[10px] mt-1 opacity-80">
                  <span>Conv: {s.conversionRate}%</span>
                  <span>Esc: {s.escalationRate}%</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Stage Intelligence Detail Card */}
      {currentSummary && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
          {/* Section A: Comprehensive Core Analytics */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-slate-900 text-base">Stage Audit: {currentSummary.stage}</h3>
                <p className="text-xs text-slate-400">Granular diagnostics calculated over active case semantic graphs</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-xs text-slate-500 font-medium block">Conversion vs Drop-off</span>
                <div className="flex items-baseline gap-1.5 mt-2">
                  <span className="text-2xl font-black text-slate-900">{currentSummary.conversionRate}%</span>
                  <span className="text-xs text-emerald-600 font-bold">Conv.</span>
                </div>
                <div className="h-1.5 w-full bg-slate-200 rounded-full mt-3 overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${currentSummary.conversionRate}%` }}></div>
                </div>
                <span className="text-[10px] text-slate-400 block mt-1">Dropoff rate: {currentSummary.dropOffRate}%</span>
              </div>

              <div className="p-4 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-xs text-slate-500 font-medium block">Escalation Rate</span>
                <div className="flex items-baseline gap-1.5 mt-2">
                  <span className="text-2xl font-black text-slate-900">{currentSummary.escalationRate}%</span>
                  <span className="text-xs text-rose-500 font-bold">Escalated</span>
                </div>
                <div className="h-1.5 w-full bg-slate-200 rounded-full mt-3 overflow-hidden">
                  <div className="bg-rose-500 h-full rounded-full" style={{ width: `${currentSummary.escalationRate}%` }}></div>
                </div>
                <span className="text-[10px] text-slate-400 block mt-1">Resolved instantly: {currentSummary.resolutionRate}%</span>
              </div>

              <div className="p-4 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-xs text-slate-500 font-medium block">Average Journey Time</span>
                <div className="flex items-baseline gap-1.5 mt-2">
                  <span className="text-2xl font-black text-slate-900">{currentSummary.averageJourneyTimeHours}h</span>
                  <span className="text-xs text-indigo-500 font-bold">Cycle Speed</span>
                </div>
                <div className="h-1.5 w-full bg-slate-200 rounded-full mt-3 overflow-hidden">
                  <div className="bg-indigo-500 h-full rounded-full" style={{ width: "60%" }}></div>
                </div>
                <span className="text-[10px] text-slate-400 block mt-1">Bot handle time included</span>
              </div>
            </div>

            <div className="bg-slate-900 text-slate-100 p-5 rounded-lg border border-slate-800 space-y-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Top Detected Friction Points (Intents)</h4>
              <div className="space-y-2 text-xs">
                {currentSummary.topIssues.map((issue, idx) => (
                  <div key={idx} className="flex justify-between items-center p-2.5 bg-slate-800 rounded border border-slate-700/60">
                    <span className="font-semibold text-indigo-300">{issue}</span>
                    <span className="text-[10px] bg-slate-700 px-2 py-0.5 rounded text-slate-300">Escalates to specialist</span>
                  </div>
                ))}
                {currentSummary.topIssues.length === 0 && (
                  <p className="text-slate-400 italic">No recurring issues detected at this journey stage.</p>
                )}
              </div>
            </div>
          </div>

          {/* Section B: Executive Indicators & Exposure */}
          <div className="bg-slate-50 p-5 rounded-lg border border-slate-100 space-y-6">
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Health Score Indicators</h4>
              <div className={`p-4 rounded-lg border flex flex-col justify-between ${getHealthColor(currentSummary.journeyHealthScore)}`}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold">Journey Health</span>
                  <span className="text-2xl font-black">{currentSummary.journeyHealthScore}/100</span>
                </div>
                <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden mt-2">
                  <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${currentSummary.journeyHealthScore}%` }}></div>
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
                  <ShieldAlert className="w-4.5 h-4.5" />
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Total Revenue Exposure</span>
                  <span className="text-base font-black text-slate-900">${currentSummary.arrImpactUsd.toLocaleString()} ARR</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                  <Heart className="w-4.5 h-4.5" />
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Customer Sentiment index</span>
                  <span className="text-xs font-bold text-slate-800">{getSentimentText(currentSummary.averageSentimentScore)}</span>
                  <span className="block text-[10px] text-slate-400">Score: {currentSummary.averageSentimentScore} (-100 to +100)</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                  <Clock className="w-4.5 h-4.5" />
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Average Post-stage CSAT</span>
                  <span className="text-sm font-bold text-slate-800">{currentSummary.averageCsat} / 5.0</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { InsightsReport } from "../types.js";
import { Sparkles, ArrowRight, ShieldCheck, HelpCircle, DollarSign, Lightbulb } from "lucide-react";

interface InsightsHubProps {
  insights: InsightsReport[];
  onSelectCase: (caseId: string) => void;
}

export default function InsightsHub({ insights, onSelectCase }: InsightsHubProps) {
  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case "Revenue":
        return "text-rose-600 bg-rose-50 border-rose-100";
      case "Operations":
        return "text-amber-600 bg-amber-50 border-amber-100";
      case "CSAT":
        return "text-emerald-600 bg-emerald-50 border-emerald-100";
      default:
        return "text-indigo-600 bg-indigo-50 border-indigo-100";
    }
  };

  return (
    <div className="space-y-6">
      {/* Introduction */}
      <div className="bg-white p-6 rounded-xl border border-slate-200">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-indigo-600" />
          Executive Strategic Insights Hub
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Structured organizational reports, outlining root causes, actual evidence, direct revenue impacts, and calculated actions.
        </p>
      </div>

      {/* Reports List */}
      <div className="space-y-6">
        {insights.map((rep) => (
          <div key={rep.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            {/* Report Header */}
            <div className="bg-slate-50 border-b border-slate-100 px-6 py-4 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded">
                  {rep.id}
                </span>
                <h3 className="text-sm font-bold text-slate-900 tracking-tight">{rep.title}</h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold border ${getCategoryColor(rep.impactCategory)}`}>
                  {rep.impactCategory} Impact
                </span>
                <span className="text-[10px] bg-indigo-100 text-indigo-800 font-bold px-2 py-0.5 rounded-full">
                  Confidence: {rep.confidenceLevel}
                </span>
              </div>
            </div>

            {/* Report Body */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-700">
              {/* Left & Middle: Detailed Evidence and Root Cause */}
              <div className="md:col-span-2 space-y-4">
                <div className="space-y-1 bg-slate-50/50 p-4 rounded-lg border border-slate-100">
                  <h4 className="font-bold text-slate-900 flex items-center gap-1.5 uppercase text-[10px] tracking-wider">
                    <span className="h-1.5 w-1.5 bg-indigo-600 rounded-full"></span>
                    Operational Evidence
                  </h4>
                  <p className="leading-relaxed text-slate-600">{rep.evidence}</p>
                </div>

                <div className="space-y-1 bg-slate-50/50 p-4 rounded-lg border border-slate-100">
                  <h4 className="font-bold text-slate-900 flex items-center gap-1.5 uppercase text-[10px] tracking-wider">
                    <span className="h-1.5 w-1.5 bg-rose-600 rounded-full"></span>
                    Root Cause Analysis
                  </h4>
                  <p className="leading-relaxed text-slate-600">{rep.rootCause}</p>
                </div>

                <div className="space-y-1 bg-slate-50/50 p-4 rounded-lg border border-slate-100">
                  <h4 className="font-bold text-slate-900 flex items-center gap-1.5 uppercase text-[10px] tracking-wider">
                    <span className="h-1.5 w-1.5 bg-emerald-600 rounded-full"></span>
                    Recommended Action Plan
                  </h4>
                  <p className="leading-relaxed text-slate-600">{rep.recommendedAction}</p>
                </div>
              </div>

              {/* Right Column: Strategic Impact KPIs & clickable cases */}
              <div className="bg-slate-900 text-slate-100 p-5 rounded-lg border border-slate-800 space-y-4 flex flex-col justify-between">
                <div className="space-y-4">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Financial Impact</span>
                    <p className="text-xs text-rose-300 font-semibold leading-relaxed">{rep.businessImpact}</p>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Estimated ROI</span>
                    <p className="text-xs text-emerald-300 font-semibold leading-relaxed">{rep.estimatedRoi}</p>
                  </div>
                </div>

                <div className="border-t border-slate-800 pt-3">
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block mb-2">Impacted Case Audits</span>
                  <div className="flex flex-wrap gap-1.5">
                    {rep.caseIds.map((cid) => (
                      <button
                        key={cid}
                        id={`audit-insight-case-${cid}`}
                        onClick={() => onSelectCase(cid)}
                        className="font-mono text-[10px] bg-slate-800 text-indigo-300 px-2 py-1 rounded border border-slate-700 hover:bg-slate-700 hover:text-white transition-all font-bold"
                      >
                        {cid} →
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

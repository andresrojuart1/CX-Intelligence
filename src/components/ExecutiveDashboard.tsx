/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { ExecutiveKpis, CustomerCase, CaseStatus } from "../types.js";
import { TrendingUp, Users, Bot, User, ShieldAlert, Sparkles, AlertCircle, ArrowUpRight, ArrowDownRight, DollarSign, RefreshCw, BarChart2 } from "lucide-react";

interface ExecutiveDashboardProps {
  kpis: ExecutiveKpis;
  cases: CustomerCase[];
  onSelectCase: (caseId: string) => void;
  onNavigateToTab: (tabId: string) => void;
}

export default function ExecutiveDashboard({ kpis, cases, onSelectCase, onNavigateToTab }: ExecutiveDashboardProps) {
  // Find high ARR, high friction at-risk cases
  const atRiskCases = cases
    .filter(c => c.status === CaseStatus.ESCALATED || c.status === CaseStatus.REOPENED || c.computed.customerFrictionScore > 70)
    .sort((a, b) => b.arrImpactUsd - a.arrImpactUsd)
    .slice(0, 5);

  const getFrictionColor = (score: number) => {
    if (score < 30) return "text-emerald-600 bg-emerald-50 border-emerald-100";
    if (score < 60) return "text-amber-600 bg-amber-50 border-amber-100";
    return "text-rose-600 bg-rose-50 border-rose-100";
  };

  return (
    <div className="space-y-6">
      {/* Platform Vision Banner */}
      <div className="relative bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-xl p-6 text-white overflow-hidden border border-slate-800 shadow-xl">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-15 pointer-events-none">
          <svg className="w-full h-full text-indigo-500" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M0 100 C 20 40, 40 60, 60 20 C 80 0, 100 20, 100 0 L 100 100 Z" fill="currentColor" />
          </svg>
        </div>
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
            <Sparkles className="w-3.5 h-3.5" />
            Executive Operational Control
          </div>
          <h2 className="text-2xl font-black tracking-tight sm:text-3xl">The Customer Operations Operating System</h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            Unifying conversational AI experiences (Aura) and ticketing execution backlogs (Zendesk) into a single semantic layer. Answering what is happening, why, and where to optimize next.
          </p>
        </div>
      </div>

      {/* 1. Bento KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* CXI Card */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex flex-col justify-between hover:border-indigo-200 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">Customer Experience Index</span>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-900">{kpis.customerExperienceIndex}</span>
              <span className="text-xs text-slate-400">/ 100</span>
            </div>
            <div className="flex items-center gap-1 mt-2 text-xs text-slate-500">
              <span className="text-emerald-600 font-bold flex items-center gap-0.5">
                <ArrowUpRight className="w-3.5 h-3.5" />
                +2.4%
              </span>
              <span>vs previous month</span>
            </div>
          </div>
        </div>

        {/* ARR Card */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex flex-col justify-between hover:border-indigo-200 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">ARR Currently At Risk</span>
            <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black text-slate-900">${(kpis.arrAtRiskUsd / 1000).toFixed(0)}k</span>
              <span className="text-xs text-slate-400">USD</span>
            </div>
            <div className="flex items-center gap-1 mt-2 text-xs text-slate-500">
              <span className="text-rose-600 font-bold flex items-center gap-0.5">
                <ArrowUpRight className="w-3.5 h-3.5" />
                +11.2%
              </span>
              <span>active escalations</span>
            </div>
          </div>
        </div>

        {/* AI Containment Card */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex flex-col justify-between hover:border-indigo-200 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">AI Agent Containment</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <Bot className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black text-slate-900">{kpis.aiResolutionRate}%</span>
              <span className="text-xs text-slate-400">resolved directly</span>
            </div>
            <div className="flex items-center gap-1 mt-2 text-xs text-slate-500">
              <span className="text-emerald-600 font-bold flex items-center gap-0.5">
                <ArrowUpRight className="w-3.5 h-3.5" />
                +4.1%
              </span>
              <span>playbook automation success</span>
            </div>
          </div>
        </div>

        {/* Business Cost Card */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex flex-col justify-between hover:border-indigo-200 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">Operations ROI (Direct Savings)</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black text-slate-900">${kpis.aiSavingsTotalUsd.toLocaleString()}</span>
              <span className="text-xs text-slate-400">USD</span>
            </div>
            <div className="flex items-center gap-1 mt-2 text-xs text-slate-500">
              <span className="text-emerald-600 font-bold flex items-center gap-0.5">
                <ArrowDownRight className="w-3.5 h-3.5" />
                -34%
              </span>
              <span>direct support cost reduction</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Visualizations and Operational Flow */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Waterfall Chart Card */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 lg:col-span-2">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-slate-500" />
            Case Resolution Flow Waterfall
          </h3>
          <p className="text-xs text-slate-500 mb-6">
            Visualizing the journey funnel of our {kpis.totalCases} Customer Cases from initial Aura AI intake to final resolution state.
          </p>

          <div className="h-44 flex flex-col justify-between">
            {/* Stage 1: Aura Intake */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <span className="flex items-center gap-1.5 font-bold"><Bot className="w-3.5 h-3.5 text-indigo-500" /> Aura AI Intake</span>
                <span>{kpis.totalCases} cases (100%)</span>
              </div>
              <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="bg-indigo-600 h-full rounded-full" style={{ width: "100%" }}></div>
              </div>
            </div>

            {/* Stage 2: Resolved by AI */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <span className="flex items-center gap-1.5"><Bot className="w-3.5 h-3.5 text-emerald-500" /> Resolved by AI Agent</span>
                <span className="text-emerald-700 font-bold">{Math.round(kpis.totalCases * kpis.aiResolutionRate / 100)} cases ({kpis.aiResolutionRate}%)</span>
              </div>
              <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${kpis.aiResolutionRate}%` }}></div>
              </div>
            </div>

            {/* Stage 3: Escalated to Humans */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-amber-500" /> Escalated to Zendesk Backlog</span>
                <span className="text-amber-700 font-bold">{Math.round(kpis.totalCases * (100 - kpis.aiResolutionRate) / 100)} cases ({100 - kpis.aiResolutionRate}%)</span>
              </div>
              <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full rounded-full" style={{ width: `${100 - kpis.aiResolutionRate}%` }}></div>
              </div>
            </div>

            {/* Stage 4: Resolved by Humans */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-blue-500" /> Resolved by Human Specialists</span>
                <span className="text-blue-700 font-bold">{Math.round(kpis.totalCases * kpis.humanResolutionRate / 100)} cases ({kpis.humanResolutionRate}%)</span>
              </div>
              <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="bg-blue-500 h-full rounded-full" style={{ width: `${kpis.humanResolutionRate}%` }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Core Strategic Priorities Card */}
        <div className="bg-slate-900 text-slate-100 p-5 rounded-xl border border-slate-800 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              Executive AI Recommendation
            </h3>
            <div className="space-y-4">
              <div className="bg-slate-800/60 p-3 rounded border border-slate-700">
                <h4 className="text-xs font-bold text-indigo-400">Onboarding Document Blocks</h4>
                <p className="text-xs text-slate-300 mt-1">
                  KYC rejections trigger immediate high-value human tickets. Implement local OCR document diagnostics within Aura's portal.
                </p>
                <div className="flex justify-between items-center mt-2.5 pt-1.5 border-t border-slate-700 text-[10px] text-slate-400 font-mono">
                  <span>Est. ROI: $85k ARR protection</span>
                  <span className="text-emerald-400 font-bold">Priority High</span>
                </div>
              </div>

              <div className="bg-slate-800/60 p-3 rounded border border-slate-700">
                <h4 className="text-xs font-bold text-amber-400">Billing Custom VAT ID Gaps</h4>
                <p className="text-xs text-slate-300 mt-1">
                  German and French corporate accounts lack VAT profile entry boxes. Add metadata settings linked to Stripe Tax to avoid manual deal desk handoffs.
                </p>
                <div className="flex justify-between items-center mt-2.5 pt-1.5 border-t border-slate-700 text-[10px] text-slate-400 font-mono">
                  <span>Est. ROI: -18% support overhead</span>
                  <span className="text-amber-400 font-bold">Priority Medium</span>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigateToTab("insights")}
            className="w-full mt-4 text-center bg-indigo-600 hover:bg-indigo-500 py-2 rounded font-semibold text-xs text-white transition-all"
          >
            Go to Insights Center
          </button>
        </div>
      </div>

      {/* 3. At-Risk Enterprise Accounts */}
      <div className="bg-white p-5 rounded-xl border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <AlertCircle className="w-4.5 h-4.5 text-rose-500" />
              Active High-Risk Enterprise Case Registry
            </h3>
            <p className="text-xs text-slate-500">Cross-referencing high ARR impact with severe operational friction or delays.</p>
          </div>
          <span className="text-xs font-mono text-slate-500">Ordered by ARR Impact</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 bg-slate-50">
                <th className="py-3 px-4">Case ID</th>
                <th className="py-3 px-4">Account Name</th>
                <th className="py-3 px-4">ARR Impact</th>
                <th className="py-3 px-4">Journey Stage</th>
                <th className="py-3 px-4">Current Department</th>
                <th className="py-3 px-4 text-center">Friction</th>
                <th className="py-3 px-4 text-right">Audit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {atRiskCases.map((c) => (
                <tr key={c.caseId} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-indigo-600">{c.caseId}</td>
                  <td className="py-3 px-4">
                    <div>
                      <span className="font-bold text-slate-900">{c.companyName}</span>
                      <span className="block text-[10px] text-slate-400">Owner: {c.customerName}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-900">${c.arrImpactUsd.toLocaleString()}</td>
                  <td className="py-3 px-4">
                    <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px] font-semibold">{c.journeyStage}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-[10px] font-semibold border border-indigo-100">{c.currentOwnerDepartment}</span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className={`px-2.5 py-1 rounded-full font-bold border ${getFrictionColor(c.computed.customerFrictionScore)}`}>
                      {c.computed.customerFrictionScore}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      id={`audit-case-btn-${c.caseId}`}
                      onClick={() => onSelectCase(c.caseId)}
                      className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 justify-end ml-auto"
                    >
                      Audit Trail
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

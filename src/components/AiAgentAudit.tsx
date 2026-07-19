/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Bot, Sparkles, BookOpen, AlertTriangle, Cpu, TrendingUp, CheckCircle, ShieldX } from "lucide-react";

interface AiIntelligenceProps {
  data: {
    totalAuraSessions: number;
    averageBotHandleTimeSeconds: number;
    topArticles: Array<{ article: string; count: number }>;
    coachingFrequency: Array<{ coaching: string; count: number }>;
    playbookSuccessRate: number;
    knowledgeGaps: Array<{ topic: string; totalCount: number; escalationCount: number; escalationRate: number }>;
    containmentRate: number;
    escalationRate: number;
    savingsTotalUsd: number;
  };
}

export default function AiAgentAudit({ data }: AiIntelligenceProps) {
  return (
    <div className="space-y-6">
      {/* Introduction Card */}
      <div className="bg-white p-6 rounded-xl border border-slate-200">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Bot className="w-5 h-5 text-indigo-600" />
          Aura: AI Experience Layer Performance Audit
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Evaluating Aura (Ada-powered) AI Agent containment rates, automated playbook execution success, and identified learning/knowledge gaps.
        </p>
      </div>

      {/* Grid of AI performance stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Containment Rate */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">AI Containment Rate</span>
            <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-bold">Excellent</span>
          </div>
          <div>
            <span className="text-3xl font-black text-slate-900">{data.containmentRate}%</span>
            <p className="text-[11px] text-slate-500 mt-2">Cases resolved within AI session without Zendesk intake</p>
          </div>
        </div>

        {/* Playbook Success Rate */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">Automation Playbooks</span>
            <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-bold">API Verified</span>
          </div>
          <div>
            <span className="text-3xl font-black text-slate-900">{data.playbookSuccessRate}%</span>
            <p className="text-[11px] text-slate-500 mt-2">Automatic workflow executions completed successfully</p>
          </div>
        </div>

        {/* Average bot handle speed */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">Average Chat Speed</span>
            <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-mono">Triage</span>
          </div>
          <div>
            <span className="text-3xl font-black text-slate-900">{data.averageBotHandleTimeSeconds}s</span>
            <p className="text-[11px] text-slate-500 mt-2">Average AI processing and customer dialogue duration</p>
          </div>
        </div>

        {/* Cumulative Savings */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">Direct Labor Cost Saved</span>
            <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-bold">ROI Total</span>
          </div>
          <div>
            <span className="text-3xl font-black text-slate-900">${data.savingsTotalUsd.toLocaleString()}</span>
            <p className="text-[11px] text-slate-500 mt-2">Saved based on avoiding manual human ticket cost ($35/unit)</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Knowledge Base Performance */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <BookOpen className="w-4.5 h-4.5 text-indigo-600" />
            Top Performing Knowledge Articles
          </h3>
          <p className="text-xs text-slate-500">
            Most cited knowledge-base documents used by Aura to contain customer tickets.
          </p>

          <div className="space-y-2.5">
            {data.topArticles.map((art, idx) => {
              const widths = ["w-full", "w-4/5", "w-2/3", "w-1/2", "w-1/3"];
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-700">
                    <span className="truncate max-w-[280px]">{art.article}</span>
                    <span className="font-mono text-slate-500">{art.count} references</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className={`bg-indigo-600 h-full rounded-full ${widths[idx % widths.length]}`}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Knowledge & Automation Gaps */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <ShieldX className="w-4.5 h-4.5 text-rose-500" />
            Aura Knowledge & Automation Gaps (Escalation Triggers)
          </h3>
          <p className="text-xs text-slate-500">
            Topics showing maximum escalation rates where Aura fails to contain and is forced to hand off to human support queues.
          </p>

          <div className="space-y-3.5">
            {data.knowledgeGaps.map((gap, idx) => (
              <div key={idx} className="p-3.5 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-slate-900 block">{gap.topic}</span>
                  <span className="text-[10px] text-slate-400 block">
                    Total Inquiries: {gap.totalCount} | Escalated: {gap.escalationCount}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-black text-rose-600 block bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-full">
                    {gap.escalationRate}% escalation
                  </span>
                  <span className="text-[9px] text-slate-400 mt-0.5 block font-medium">Auto-handoff trigger</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

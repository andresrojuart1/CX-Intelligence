/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { CustomerCase } from "../types.js";
import { MessageSquare, Heart, Frown, Users, Sparkles, HelpCircle, ArrowUpRight } from "lucide-react";

interface VoiceOfCustomerProps {
  data: {
    painPointCounts: Array<{ painPoint: string; count: number }>;
    sentimentDistribution: Array<{ sentiment: string; count: number }>;
    topThemes: Array<{ theme: string; count: number }>;
  };
  cases: CustomerCase[];
  onSelectCase: (caseId: string) => void;
}

export default function VoiceOfCustomer({ data, cases, onSelectCase }: VoiceOfCustomerProps) {
  const [selectedSentiment, setSelectedSentiment] = React.useState<string | null>(null);

  // Filter verbatim comments
  const feedbackList = cases
    .filter(c => !selectedSentiment || c.voc.customerSentiment === selectedSentiment)
    .slice(0, 10);

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case "Positive":
        return <Heart className="w-4 h-4 text-emerald-500" />;
      case "Frustrated":
      case "Negative":
        return <Frown className="w-4 h-4 text-rose-500" />;
      default:
        return <HelpCircle className="w-4 h-4 text-slate-400" />;
    }
  };

  const getSentimentBg = (sentiment: string) => {
    switch (sentiment) {
      case "Positive":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Frustrated":
        return "bg-amber-50 text-amber-700 border-amber-200 animate-pulse";
      case "Negative":
        return "bg-rose-50 text-rose-700 border-rose-200";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="space-y-6">
      {/* Intro */}
      <div className="bg-white p-6 rounded-xl border border-slate-200">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-indigo-600" />
          Voice of the Customer (VoC) Semantic Analysis
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Automatically clustering unstructured customer feedback, verbatim reviews, sentiments, and tags directly from chat and ticket audits.
        </p>
      </div>

      {/* Grid of sentiment and pain points */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sentiment Distribution */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sentiment Index</h3>
          <p className="text-xs text-slate-500">Filter verbatim reviews by clicking any sentiment cluster.</p>
          <div className="space-y-2">
            {data.sentimentDistribution.map((sd) => {
              const isSelected = selectedSentiment === sd.sentiment;
              return (
                <button
                  key={sd.sentiment}
                  onClick={() => setSelectedSentiment(isSelected ? null : sd.sentiment)}
                  className={`w-full text-left p-3 rounded-lg border transition-all flex justify-between items-center ${
                    isSelected 
                      ? "bg-indigo-50 border-indigo-300 ring-2 ring-indigo-500/10 font-bold" 
                      : "bg-slate-50 border-slate-150 hover:bg-slate-100"
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    {getSentimentIcon(sd.sentiment)}
                    <span>{sd.sentiment}</span>
                  </div>
                  <span className="text-xs bg-white border px-2 py-0.5 rounded-full font-mono text-slate-600 font-bold">
                    {sd.count} cases
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary Pain Points */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Top Pain Point Categories</h3>
          <p className="text-xs text-slate-500">Root friction causes compiled across all customer journey paths.</p>
          <div className="space-y-3 pt-1">
            {data.painPointCounts.map((pp, idx) => {
              const percentages = ["w-full", "w-4/5", "w-2/3", "w-1/2", "w-1/3", "w-1/4"];
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-700">
                    <span>{pp.painPoint}</span>
                    <span className="font-mono text-slate-500">{pp.count} cases</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className={`bg-indigo-600 h-full rounded-full ${percentages[idx % percentages.length]}`}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Semantic Themes Cluster */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Semantic Tag Cloud</h3>
          <p className="text-xs text-slate-500">High-frequency keywords mapped programmatically inside comments.</p>
          <div className="flex flex-wrap gap-2 pt-1">
            {data.topThemes.map((theme, idx) => {
              const sizes = ["text-[10px] px-2 py-1 bg-slate-50 text-slate-600", "text-xs px-2.5 py-1 bg-indigo-50 text-indigo-700 font-bold border border-indigo-100"];
              const style = theme.count > 3 ? sizes[1] : sizes[0];
              return (
                <span key={idx} className={`rounded-full ${style}`}>
                  #{theme.theme} ({theme.count})
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {/* Verbatim Feedback Feed */}
      <div className="bg-white p-5 rounded-xl border border-slate-200">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-indigo-500" />
          Live Verbatim Customer Feedback Ticker
        </h3>
        <div className="divide-y divide-slate-150 max-h-96 overflow-y-auto space-y-4 pr-2">
          {feedbackList.map((f) => (
            <div key={f.caseId} className="pt-4 first:pt-0 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xs text-indigo-600">{f.caseId}</span>
                  <span className="text-xs font-bold text-slate-900">{f.companyName} ({f.customerTier})</span>
                </div>
                <div className="flex gap-2 items-center">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border ${getSentimentBg(f.voc.customerSentiment)}`}>
                    {f.voc.customerSentiment}
                  </span>
                  <span className="text-[10px] bg-slate-100 text-slate-500 font-semibold px-2 py-0.5 rounded">
                    {f.voc.painPointCategory}
                  </span>
                </div>
              </div>
              <blockquote className="text-xs text-slate-700 italic bg-slate-50 p-3 rounded border-l-2 border-indigo-400">
                "{f.voc.verbatimFeedback}"
              </blockquote>
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-slate-400">Escalated intent: {f.auraSession.intent}</span>
                <button
                  onClick={() => onSelectCase(f.caseId)}
                  className="text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-0.5"
                >
                  Audit Complete Trail
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
          {feedbackList.length === 0 && (
            <p className="text-xs text-slate-400 italic py-10 text-center">No feedback found matching the current sentiment filter.</p>
          )}
        </div>
      </div>
    </div>
  );
}

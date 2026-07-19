/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { CustomerCase, CaseStatus, DepartmentName } from "../types.js";
import { X, Bot, User, Clock, AlertTriangle, CheckCircle, ArrowRight, ShieldCheck, HelpCircle, AlertCircle } from "lucide-react";

interface CaseDetailsDialogProps {
  caseId: string;
  onClose: () => void;
}

export default function CaseDetailsDialog({ caseId, onClose }: CaseDetailsDialogProps) {
  const [caseData, setCaseData] = React.useState<CustomerCase | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    setLoading(true);
    fetch(`/api/cases/${caseId}`)
      .then(res => {
        if (!res.ok) throw new Error("Failed to load case data.");
        return res.json();
      })
      .then(data => {
        setCaseData(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [caseId]);

  const getStatusBadge = (status: CaseStatus) => {
    switch (status) {
      case CaseStatus.RESOLVED_BY_AI:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
            Resolved by AI
          </span>
        );
      case CaseStatus.RESOLVED_BY_HUMAN:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <CheckCircle className="w-3.5 h-3.5 text-blue-500" />
            Resolved by Human
          </span>
        );
      case CaseStatus.ESCALATED:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 animate-pulse">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
            Escalated
          </span>
        );
      case CaseStatus.REOPENED:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
            <AlertCircle className="w-3.5 h-3.5 text-red-500" />
            Reopened
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
            {status}
          </span>
        );
    }
  };

  const getTierBadge = (tier: string) => {
    const colors = {
      Enterprise: "bg-purple-50 text-purple-700 border-purple-200",
      "Mid-Market": "bg-indigo-50 text-indigo-700 border-indigo-200",
      Growth: "bg-cyan-50 text-cyan-700 border-cyan-200",
      "Self-Serve": "bg-slate-50 text-slate-600 border-slate-200"
    };
    const cls = colors[tier as keyof typeof colors] || "bg-slate-50 text-slate-600 border-slate-200";
    return <span className={`px-2 py-0.5 rounded text-xs font-medium border ${cls}`}>{tier}</span>;
  };

  return (
    <div id="case-details-modal" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-100">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                Customer Case Details: <span className="font-mono text-indigo-600">{caseId}</span>
              </h3>
              <p className="text-xs text-slate-500">Semantic view linking AI logs and Human workflows</p>
            </div>
          </div>
          <button
            id="close-modal-btn"
            onClick={onClose}
            className="p-1.5 hover:bg-slate-200 text-slate-400 hover:text-slate-700 rounded-full transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading && (
            <div className="py-20 flex flex-col items-center justify-center gap-3">
              <div className="w-10 h-10 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-sm text-slate-500">Assembling Case Lifecycle Semantic Model...</p>
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-50 text-red-700 rounded-lg border border-red-100 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          {caseData && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Left Column: Metadata & Semantic KPIs */}
              <div className="md:col-span-1 space-y-6 border-r border-slate-100 pr-0 md:pr-6">
                <div>
                  <h4 className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-3">Customer Profile</h4>
                  <div className="bg-slate-50 p-4 rounded-lg space-y-3 border border-slate-100">
                    <div>
                      <p className="text-xs text-slate-500">Company Name</p>
                      <p className="text-sm font-semibold text-slate-900">{caseData.companyName}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Primary Contact</p>
                      <p className="text-sm font-medium text-slate-800">{caseData.customerName}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-slate-500">Account Tier</p>
                      {getTierBadge(caseData.customerTier)}
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-slate-200/50">
                      <p className="text-xs text-slate-500">ARR Impact</p>
                      <p className="text-sm font-bold text-slate-900">${caseData.arrImpactUsd.toLocaleString()}/yr</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-3">Operational Status</h4>
                  <div className="bg-slate-50 p-4 rounded-lg space-y-3 border border-slate-100">
                    <div className="flex justify-between items-center">
                      <p className="text-xs text-slate-500">Status</p>
                      {getStatusBadge(caseData.status)}
                    </div>
                    <div className="flex justify-between items-center">
                      <p className="text-xs text-slate-500">Current Queue</p>
                      <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded">
                        {caseData.currentOwnerDepartment}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <p className="text-xs text-slate-500">Journey Stage</p>
                      <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                        {caseData.journeyStage}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-3">Computed Indicators</h4>
                  <div className="space-y-2.5">
                    <div className="bg-indigo-50/40 p-3 rounded-lg border border-indigo-100/50 flex justify-between items-center">
                      <div>
                        <p className="text-xs font-medium text-indigo-900">Experience Index (CXI)</p>
                        <p className="text-2xl font-black text-indigo-700">{caseData.computed.customerExperienceIndex}<span className="text-xs font-normal text-indigo-500">/100</span></p>
                      </div>
                      <div className="h-2 w-16 bg-slate-200 rounded-full overflow-hidden">
                        <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${caseData.computed.customerExperienceIndex}%` }}></div>
                      </div>
                    </div>

                    <div className="bg-amber-50/40 p-3 rounded-lg border border-amber-100/50 flex justify-between items-center">
                      <div>
                        <p className="text-xs font-medium text-amber-900">Friction Score</p>
                        <p className="text-2xl font-black text-amber-700">{caseData.computed.customerFrictionScore}<span className="text-xs font-normal text-amber-500">/100</span></p>
                      </div>
                      <div className="h-2 w-16 bg-slate-200 rounded-full overflow-hidden">
                        <div className="bg-amber-500 h-full rounded-full" style={{ width: `${caseData.computed.customerFrictionScore}%` }}></div>
                      </div>
                    </div>

                    <div className="bg-rose-50/40 p-3 rounded-lg border border-rose-100/50 flex justify-between items-center">
                      <div>
                        <p className="text-xs font-medium text-rose-900">Operational Cost</p>
                        <p className="text-xl font-bold text-rose-700">${caseData.computed.estimatedCostUsd.toFixed(2)}</p>
                      </div>
                      <span className="text-xs text-rose-500 font-mono">Cost model</span>
                    </div>

                    <div className="bg-emerald-50/40 p-3 rounded-lg border border-emerald-100/50 flex justify-between items-center">
                      <div>
                        <p className="text-xs font-medium text-emerald-900">AI Savings Generated</p>
                        <p className="text-xl font-bold text-emerald-700">${caseData.computed.aiSavingsUsd.toFixed(2)}</p>
                      </div>
                      <span className="text-xs text-emerald-500 font-mono">Triage ROI</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Case Timeline & VoC feedback */}
              <div className="md:col-span-2 space-y-6">
                {/* Voice of Customer card */}
                <div className="bg-slate-900 text-slate-100 p-5 rounded-xl border border-slate-800">
                  <h4 className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-3 flex items-center gap-2">
                    <User className="w-4 h-4 text-slate-400" />
                    Voice of the Customer (VoC) Audit
                  </h4>
                  <blockquote className="text-sm italic text-slate-100 mb-4 bg-slate-800/50 p-3 rounded border-l-4 border-indigo-500">
                    "{caseData.voc.verbatimFeedback}"
                  </blockquote>
                  <div className="grid grid-cols-2 gap-4 text-xs pt-1 border-t border-slate-800">
                    <div>
                      <p className="text-slate-400 font-medium">Customer Sentiment</p>
                      <span className={`inline-block mt-1 font-bold ${
                        caseData.voc.customerSentiment === "Positive" ? "text-emerald-400" :
                        caseData.voc.customerSentiment === "Frustrated" ? "text-amber-400" : "text-rose-400"
                      }`}>
                        {caseData.voc.customerSentiment}
                      </span>
                    </div>
                    <div>
                      <p className="text-slate-400 font-medium">Core Pain Point Category</p>
                      <span className="inline-block mt-1 bg-slate-800 px-2 py-0.5 rounded text-indigo-300 font-semibold">
                        {caseData.voc.painPointCategory}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {caseData.voc.themes.map((t, idx) => (
                      <span key={idx} className="bg-slate-800 text-slate-300 text-[10px] px-2 py-0.5 rounded-full">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Case Lifecycle Flow Timeline */}
                <div>
                  <h4 className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-4">Journey Flow Timeline</h4>
                  <div className="space-y-6 relative before:absolute before:bottom-2 before:top-2 before:left-5 before:w-0.5 before:bg-slate-200">
                    
                    {/* STAGE 1: AI Agent Layer */}
                    <div className="relative pl-12">
                      <div className="absolute left-1.5 top-1 w-7 h-7 bg-indigo-600 rounded-full text-white flex items-center justify-center shadow-md">
                        <Bot className="w-4 h-4" />
                      </div>
                      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h5 className="font-semibold text-slate-900 text-sm">Stage 1: AI Agent Experience Layer (Aura)</h5>
                            <p className="text-[11px] text-slate-500">Timestamp: {new Date(caseData.auraSession.timestamp).toLocaleString()}</p>
                          </div>
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-mono">
                            {caseData.auraSession.botHandleTimeSeconds}s chat
                          </span>
                        </div>
                        <div className="space-y-2 text-xs text-slate-600">
                          <p className="bg-slate-50 p-2.5 rounded border border-slate-100 italic">
                            "{caseData.auraSession.conversationSummary}"
                          </p>
                          <div className="grid grid-cols-2 gap-3 pt-1">
                            <div>
                              <span className="font-semibold text-slate-800">Topic:</span> {caseData.auraSession.topic}
                            </div>
                            <div>
                              <span className="font-semibold text-slate-800">Intent Detected:</span> {caseData.auraSession.intent}
                            </div>
                            <div>
                              <span className="font-semibold text-slate-800">Language:</span> {caseData.auraSession.language.toUpperCase()} ({caseData.auraSession.country})
                            </div>
                            <div>
                              <span className="font-semibold text-slate-800">Device/Browser:</span> {caseData.auraSession.browser} on {caseData.auraSession.device}
                            </div>
                          </div>
                          {caseData.auraSession.usedArticles.length > 0 && (
                            <div className="pt-1.5">
                              <span className="font-semibold text-slate-800 block mb-1">Knowledge Articles Referenced:</span>
                              <div className="flex flex-wrap gap-1">
                                {caseData.auraSession.usedArticles.map((art, idx) => (
                                  <span key={idx} className="bg-indigo-50 text-indigo-700 text-[10px] px-2 py-0.5 rounded border border-indigo-100">
                                    {art}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                          {caseData.auraSession.playbookName && (
                            <div className="pt-1.5 flex items-center justify-between border-t border-slate-100/80 mt-1">
                              <div>
                                <span className="font-semibold text-slate-800">Automation Playbook:</span>{" "}
                                <span className="font-mono text-slate-700">{caseData.auraSession.playbookName}</span>
                              </div>
                              <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                                caseData.auraSession.playbookSuccess ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                              }`}>
                                {caseData.auraSession.playbookSuccess ? "Execution Successful" : "Execution Failed"}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* STAGE 2: Automated Handoff / Transfers */}
                    {caseData.handoffs.map((h, idx) => (
                      <div key={idx} className="relative pl-12">
                        <div className="absolute left-2 top-1.5 w-6 h-6 bg-slate-200 rounded-full flex items-center justify-center border border-slate-300">
                          <ArrowRight className="w-3.5 h-3.5 text-slate-600" />
                        </div>
                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                          <div>
                            <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                              Handoff: <span className="text-slate-500 font-normal">{h.fromDepartment}</span> 
                              <ArrowRight className="w-3 h-3 text-slate-400" /> 
                              <span className="text-indigo-700 font-semibold">{h.toDepartment}</span>
                            </p>
                            <p className="text-[10px] text-slate-400 mt-0.5">Reason: {h.reason}</p>
                          </div>
                          <span className="text-xs font-mono bg-slate-200 text-slate-700 px-2 py-0.5 rounded flex items-center gap-1 shrink-0">
                            <Clock className="w-3 h-3 text-slate-500" />
                            {h.durationMinutes > 60 ? `${Math.round(h.durationMinutes / 60)}h waiting` : `${h.durationMinutes}m waiting`}
                          </span>
                        </div>
                      </div>
                    ))}

                    {/* STAGE 3: Zendesk Operational Execution Layer */}
                    {caseData.zendeskTicket ? (
                      <div className="relative pl-12">
                        <div className="absolute left-1.5 top-1 w-7 h-7 bg-amber-600 rounded-full text-white flex items-center justify-center shadow-md">
                          <User className="w-4 h-4" />
                        </div>
                        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h5 className="font-semibold text-slate-900 text-sm">Stage 3: Zendesk Execution Layer (Human Support)</h5>
                              <p className="text-[11px] text-slate-500">Ticket Reference: <span className="font-mono text-amber-700">{caseData.zendeskTicket.ticketId}</span></p>
                            </div>
                            <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                              caseData.zendeskTicket.status === "closed" || caseData.zendeskTicket.status === "solved" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-amber-50 text-amber-700 border border-amber-200 animate-pulse"
                            }`}>
                              Ticket Status: {caseData.zendeskTicket.status.toUpperCase()}
                            </span>
                          </div>

                          <div className="space-y-3 text-xs text-slate-600">
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 bg-slate-50 p-3 rounded border border-slate-100">
                              <div>
                                <span className="font-semibold text-slate-800 block">Assigned Specialist:</span>
                                {caseData.zendeskTicket.agentName}
                              </div>
                              <div>
                                <span className="font-semibold text-slate-800 block">SLA Compliance:</span>
                                {caseData.zendeskTicket.slaBreached ? (
                                  <span className="text-rose-600 font-bold flex items-center gap-1 mt-0.5">
                                    <AlertTriangle className="w-3.5 h-3.5" />
                                    SLA BREACHED
                                  </span>
                                ) : (
                                  <span className="text-emerald-600 font-bold flex items-center gap-1 mt-0.5">
                                    <CheckCircle className="w-3.5 h-3.5" />
                                    SLA MET
                                  </span>
                                )}
                              </div>
                              <div>
                                <span className="font-semibold text-slate-800 block">SLA Policy Applied:</span>
                                <span className="font-mono text-[10px] text-slate-500 block truncate" title={caseData.zendeskTicket.slaPolicyName}>
                                  {caseData.zendeskTicket.slaPolicyName}
                                </span>
                              </div>
                              <div className="border-t border-slate-200/60 pt-2">
                                <span className="font-semibold text-slate-800 block">First Response (FRT):</span>
                                {caseData.zendeskTicket.firstResponseTimeMinutes} minutes
                              </div>
                              <div className="border-t border-slate-200/60 pt-2">
                                <span className="font-semibold text-slate-800 block">Resolution Speed:</span>
                                {caseData.zendeskTicket.resolutionTimeMinutes > 0 ? `${(caseData.zendeskTicket.resolutionTimeMinutes / 60).toFixed(1)} hours` : "Awaiting Resolution"}
                              </div>
                              <div className="border-t border-slate-200/60 pt-2">
                                <span className="font-semibold text-slate-800 block">Transfers Count:</span>
                                {caseData.zendeskTicket.transfersCount} handoffs
                              </div>
                            </div>

                            {caseData.zendeskTicket.reopenedCount > 0 && (
                              <div className="bg-red-50 text-red-700 p-2.5 rounded border border-red-100 flex items-center gap-2">
                                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                                <span className="font-bold text-xs">Customer Reopened Ticket:</span> This ticket was marked solved but reopened {caseData.zendeskTicket.reopenedCount} time(s) due to recurring issues.
                              </div>
                            )}

                            {caseData.zendeskTicket.csat && (
                              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                                <span className="font-semibold text-slate-800">Post-Resolution CSAT:</span>
                                <div className="flex gap-1">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <span key={star} className={`text-sm ${star <= (caseData.zendeskTicket?.csat || 0) ? "text-amber-400" : "text-slate-200"}`}>★</span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="relative pl-12">
                        <div className="absolute left-1.5 top-1 w-7 h-7 bg-emerald-600 text-white rounded-full flex items-center justify-center shadow-md">
                          <CheckCircle className="w-4 h-4" />
                        </div>
                        <div className="bg-emerald-50/50 p-4 rounded-lg border border-emerald-200">
                          <h5 className="font-semibold text-emerald-900 text-sm">Case Containment Successful</h5>
                          <p className="text-xs text-emerald-700 mt-1">
                            Aura fully resolved this customer query inside the AI Agent layer. No Zendesk ticket was created, generating **$35.00** in operational cost avoidance.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3 shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 rounded-lg text-sm font-semibold transition-all"
          >
            Close Detail Panel
          </button>
        </div>
      </div>
    </div>
  );
}

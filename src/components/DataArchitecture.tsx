/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { CustomerCase, CaseStatus, DepartmentName } from "../types.js";
import { 
  Database, 
  ArrowRight, 
  Clock, 
  Layers, 
  Code, 
  Terminal, 
  Zap, 
  CheckCircle, 
  AlertTriangle, 
  ShieldCheck, 
  Eye, 
  Info,
  Server,
  UserCheck
} from "lucide-react";

interface DataArchitectureProps {
  cases: CustomerCase[];
}

export default function DataArchitecture({ cases }: DataArchitectureProps) {
  const [activeSubTab, setActiveSubTab] = React.useState<"case" | "handoff" | "apis" | "explorer">("case");
  const [selectedCaseId, setSelectedCaseId] = React.useState<string>(cases[0]?.caseId || "");

  const selectedCase = cases.find(c => c.caseId === selectedCaseId) || cases[0];

  return (
    <div className="space-y-6">
      {/* Introduction */}
      <div className="bg-white p-6 rounded-xl border border-slate-200">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Database className="w-5 h-5 text-indigo-600" />
              Operational Architecture & Core Data Models
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Deep-dive into Aether OS schemas, cross-functional handoff tracking specifications, Zendesk REST API bindings, and Aura telemetry payload structures.
            </p>
          </div>
          <div className="flex gap-1 bg-slate-100 p-1 rounded-lg self-start md:self-auto shrink-0">
            <button
              id="subtab-case"
              onClick={() => setActiveSubTab("case")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                activeSubTab === "case" ? "bg-white text-slate-900 shadow-xs border border-slate-200/50" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Customer Case
            </button>
            <button
              id="subtab-handoff"
              onClick={() => setActiveSubTab("handoff")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                activeSubTab === "handoff" ? "bg-white text-slate-900 shadow-xs border border-slate-200/50" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Handoff Tracking
            </button>
            <button
              id="subtab-apis"
              onClick={() => setActiveSubTab("apis")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                activeSubTab === "apis" ? "bg-white text-slate-900 shadow-xs border border-slate-200/50" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              API Mappings
            </button>
            <button
              id="subtab-explorer"
              onClick={() => setActiveSubTab("explorer")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all flex items-center gap-1 ${
                activeSubTab === "explorer" ? "bg-indigo-600 text-white shadow-xs" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Payload Sandbox
            </button>
          </div>
        </div>
      </div>

      {/* SUB-TAB 1: Customer Case */}
      {activeSubTab === "case" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
          {/* Theory / Description */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4.5 h-4.5 text-emerald-500" />
                Entity Definition: Customer Case
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                The <strong className="text-slate-900">Customer Case</strong> is the atomic, stateful container of all customer support activities in Aether OS. Rather than tracking isolated tickets, a Case represents the entire <strong>unified lifecycle</strong> of a customer inquiry—spanning the initial self-serve AI chatbot interaction, automatic bot playbook execution, cross-functional specialized team handoffs, and final human verification in Zendesk.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-lg bg-emerald-50/50 border border-emerald-100 space-y-2">
                  <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    Initiation Criteria
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    A Case is programmatically initialized upon the very first customer event trigger:
                  </p>
                  <ul className="text-[11px] space-y-1 list-disc pl-4 text-slate-500">
                    <li>Customer initiates a message via the <strong className="text-slate-700">Aura Chat Widget</strong> (<code className="bg-emerald-100 px-1 rounded">aura.session.initiated</code>).</li>
                    <li>Incoming specialized query over the corporate <strong className="text-slate-700">API Gateway</strong> or webhook route.</li>
                    <li>Automatic backfill when an anomalous ticket is registered.</li>
                  </ul>
                </div>

                <div className="p-4 rounded-lg bg-blue-50/50 border border-blue-100 space-y-2">
                  <h4 className="text-xs font-bold text-blue-800 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-blue-500" />
                    Closure / Resolution Conditions
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    A Case is transitioned to a terminal resolved/closed state under specific, verified outcomes:
                  </p>
                  <ul className="text-[11px] space-y-1 list-disc pl-4 text-slate-500">
                    <li><strong className="text-slate-700">AI Autoresolution</strong>: Aura completes a programmatic automation loop and customer clicks "Resolve Case".</li>
                    <li><strong className="text-slate-700">Zendesk Agent Solve</strong>: Specialist documents a definitive solution and marks the ticket as solved or closed.</li>
                    <li><strong className="text-slate-700">CSAT Final Validation</strong>: Post-solve customer feedback (1-5 star) is compiled, locking the record.</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Core Data Points table */}
            <div className="bg-white p-5 rounded-xl border border-slate-200">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Core Case Schema & Interactions</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-150 bg-slate-50 text-slate-500 font-semibold">
                      <th className="py-2.5 px-3">Field Name</th>
                      <th className="py-2.5 px-3">Data Type</th>
                      <th className="py-2.5 px-3">Description / Included Interactions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-600">
                    <tr>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">caseId</td>
                      <td className="py-2.5 px-3 font-mono text-purple-600">string (UUID)</td>
                      <td className="py-2.5 px-3">Primary key. Globally unique system identifier.</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">customerName</td>
                      <td className="py-2.5 px-3 font-mono text-purple-600">string</td>
                      <td className="py-2.5 px-3">Full name of the reporting customer contact.</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">customerTier</td>
                      <td className="py-2.5 px-3 font-mono text-indigo-600">Enum [Enterprise, Mid-Market...]</td>
                      <td className="py-2.5 px-3">Drives routing queue prioritizations and SLA limits.</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">arrImpactUsd</td>
                      <td className="py-2.5 px-3 font-mono text-emerald-600">number</td>
                      <td className="py-2.5 px-3">Annual Recurring Revenue at stake. Drives executive at-risk flags.</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">auraSession</td>
                      <td className="py-2.5 px-3 font-mono text-purple-600">Object (AuraSession)</td>
                      <td className="py-2.5 px-3">AI Phase details: transcripts, classified intent, playbook outcomes, LLM coaching logs.</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">zendeskTicket</td>
                      <td className="py-2.5 px-3 font-mono text-purple-600">Object | null</td>
                      <td className="py-2.5 px-3">Zendesk human phase parameters: Agent name, department, reply-times, SLA statuses.</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">handoffs</td>
                      <td className="py-2.5 px-3 font-mono text-purple-600">Array [HandoffEvent]</td>
                      <td className="py-2.5 px-3">Timeline of all transition hops, queue durations, trigger events, and breached SLA flags.</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">lifecycle</td>
                      <td className="py-2.5 px-3 font-mono text-purple-600">Object</td>
                      <td className="py-2.5 px-3">Audit points: initiation triggers, channels, resolution events, and solve codes.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Sidebar Info: Metrics relationship */}
          <div className="space-y-6">
            <div className="bg-slate-900 text-slate-100 p-5 rounded-xl border border-slate-800 space-y-4">
              <h4 className="text-xs font-bold text-slate-400 tracking-wider uppercase flex items-center gap-1.5">
                <Terminal className="w-4.5 h-4.5 text-indigo-400" />
                Data Model Design Goals
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                By capturing the full lineage from bot conversation to ticket solve, our model breaks down traditional support silos:
              </p>
              <div className="space-y-3 pt-1 text-xs">
                <div className="flex gap-2.5">
                  <span className="text-indigo-400 font-mono font-bold">01.</span>
                  <div>
                    <strong className="text-white block">Accurate Friction Modeling</strong>
                    <span className="text-slate-400 text-[11px]">We calculate CFS by evaluating chat length, transfers, SLA breaches, and verbatim sentiment.</span>
                  </div>
                </div>
                <div className="flex gap-2.5">
                  <span className="text-indigo-400 font-mono font-bold">02.</span>
                  <div>
                    <strong className="text-white block">True AI ROI Auditing</strong>
                    <span className="text-slate-400 text-[11px]">We map bot deflection against specialized agent salaries to show exact executive dollar savings.</span>
                  </div>
                </div>
                <div className="flex gap-2.5">
                  <span className="text-indigo-400 font-mono font-bold">03.</span>
                  <div>
                    <strong className="text-white block">Closed-Loop VoC Analysis</strong>
                    <span className="text-slate-400 text-[11px]">We tie customer verbatim complaints directly back to the software package versions or regional server clusters that caused the issue.</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-indigo-50/50 p-5 rounded-xl border border-indigo-100 space-y-3">
              <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
                <Info className="w-4.5 h-4.5 text-indigo-600" />
                Durable Cloud Persistence
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Aether OS uses Firestore as its durable system of record. Every state change in Zendesk or Aura is replicated to our central schema, ensuring historical reports remain preserved even when tickets are archived in source systems.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: Handoff Tracking */}
      {activeSubTab === "handoff" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
          {/* Main Handoff explanation */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-4.5 h-4.5 text-indigo-600" />
                Cross-Functional Handoff Model
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                A common black hole in customer support is the "Handoff Gap"—the duration where a customer waits while an L1 representative manually triages a ticket, or escalates it to specialized departments like Payments, Engineering, or Compliance. The <strong className="text-slate-900">HandoffEvent</strong> data model tracks these transfers with millisecond-precision, attributing ownership and monitoring target SLAs.
              </p>

              {/* Graphical Schema of a Handoff Hop */}
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 font-mono text-[11px] text-slate-700 space-y-3.5">
                <span className="text-[10px] font-bold text-indigo-600 uppercase">Handoff Lifecycle Hop Diagram</span>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-2">
                  <div className="bg-indigo-50 border border-indigo-200 px-3 py-2 rounded text-center w-full sm:w-1/3">
                    <p className="font-bold text-indigo-900">Source Queue</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">E.g. AI Agent / L1 Support</p>
                  </div>
                  <div className="flex flex-col items-center shrink-0">
                    <ArrowRight className="w-5 h-5 text-indigo-500 animate-pulse" />
                    <span className="text-[9px] bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded mt-1">Handoff Initiated</span>
                  </div>
                  <div className="bg-slate-100 border border-slate-300 px-3 py-2 rounded text-center w-full sm:w-1/3">
                    <p className="font-bold text-slate-800">Queue Wait Time</p>
                    <p className="text-[10px] text-rose-600 font-bold mt-0.5">SLA clock is running</p>
                  </div>
                  <div className="flex flex-col items-center shrink-0">
                    <ArrowRight className="w-5 h-5 text-indigo-500" />
                    <span className="text-[9px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded mt-1">Accepted/Solved</span>
                  </div>
                  <div className="bg-emerald-50 border border-emerald-200 px-3 py-2 rounded text-center w-full sm:w-1/3">
                    <p className="font-bold text-emerald-900">Destination Queue</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">E.g. Compliance Specialists</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Handoff Fields */}
            <div className="bg-white p-5 rounded-xl border border-slate-200">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Handoff Event Attributes</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-150 bg-slate-50 text-slate-500 font-semibold">
                      <th className="py-2.5 px-3">Field</th>
                      <th className="py-2.5 px-3">Type</th>
                      <th className="py-2.5 px-3">Validation Rule / Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-600">
                    <tr>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">handoffId</td>
                      <td className="py-2.5 px-3 font-mono text-purple-600">string (UUID)</td>
                      <td className="py-2.5 px-3">Unique ID formatted as <code className="bg-slate-100 px-1 rounded">HND-XXXX-Y</code>.</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">fromDepartment</td>
                      <td className="py-2.5 px-3 font-mono text-indigo-600">Enum (DepartmentName)</td>
                      <td className="py-2.5 px-3">Origin queue releasing ownership of the ticket.</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">toDepartment</td>
                      <td className="py-2.5 px-3 font-mono text-indigo-600">Enum (DepartmentName)</td>
                      <td className="py-2.5 px-3">Receiving queue inheriting responsibility.</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">timestamp</td>
                      <td className="py-2.5 px-3 font-mono text-purple-600">string (ISO 8601)</td>
                      <td className="py-2.5 px-3">Exact millisecond timestamp of transition triggering.</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">durationMinutes</td>
                      <td className="py-2.5 px-3 font-mono text-emerald-600">number</td>
                      <td className="py-2.5 px-3">Duration customer remains unattended in queue before destination accepts or solves it.</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">slaLimitMinutes</td>
                      <td className="py-2.5 px-3 font-mono text-emerald-600">number | null</td>
                      <td className="py-2.5 px-3">SLA target. E.g. <code className="bg-slate-100 px-1 rounded">15</code> mins for AI, <code className="bg-slate-100 px-1 rounded">240</code> mins for Engineering.</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">slaStatus</td>
                      <td className="py-2.5 px-3 font-mono text-indigo-600">Enum [met, breached, active]</td>
                      <td className="py-2.5 px-3">Calculated status: compared against the SLA limit.</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">transferTriggerEvent</td>
                      <td className="py-2.5 px-3 font-mono text-purple-600">string</td>
                      <td className="py-2.5 px-3">Underlying technical event string triggering this hop.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Sidebar: Dynamic SLA Rules */}
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-4.5 h-4.5 text-indigo-600" />
                Inter-Department SLA Targets
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                The platform dynamically maps SLA targets onto handoffs based on the destination department queue capabilities:
              </p>

              <div className="space-y-3.5">
                <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-lg flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-indigo-900 block">AI Agent Handover</span>
                    <span className="text-[10px] text-slate-500">Aura to L1 Frontline Triage</span>
                  </div>
                  <span className="text-xs font-bold text-indigo-700 bg-indigo-100/60 px-2 py-0.5 rounded">15 Mins Target</span>
                </div>

                <div className="p-3 bg-amber-50/50 border border-amber-100 rounded-lg flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-amber-900 block">Engineering Escalation</span>
                    <span className="text-[10px] text-slate-500">L1/L2 to Platform Developers</span>
                  </div>
                  <span className="text-xs font-bold text-amber-700 bg-amber-100/60 px-2 py-0.5 rounded">4 Hours Target</span>
                </div>

                <div className="p-3 bg-rose-50/50 border border-rose-100 rounded-lg flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-rose-900 block">Compliance & Legal</span>
                    <span className="text-[10px] text-slate-500">Deal desk, KYC passport overrides</span>
                  </div>
                  <span className="text-xs font-bold text-rose-700 bg-rose-100/60 px-2 py-0.5 rounded">24 Hours Target</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 text-slate-100 p-5 rounded-xl border border-slate-800 space-y-3">
              <h4 className="text-xs font-bold text-slate-400 tracking-wider uppercase flex items-center gap-1.5">
                <Zap className="w-4.5 h-4.5 text-indigo-400" />
                Wait Time Calculations
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                The system excludes out-of-office weekend gaps to avoid skewing developer response statistics. Queue duration starts only when the ticket hits the target department queue, and pauses if the ticket status is placed on 'hold' or pending customer inputs.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: API Bindings */}
      {activeSubTab === "apis" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
          {/* Main API Technical Spec */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Code className="w-4.5 h-4.5 text-indigo-600" />
                Telemetry Events & Zendesk REST APIs
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                To capture these models in production, Aether OS maps incoming webhooks from our proprietary AI engine (Aura) and standard Zendesk support endpoints. Here are the core specifications of the APIs utilized to construct our data lineage.
              </p>

              {/* Research Sections */}
              <div className="space-y-4 pt-2">
                <div className="border border-slate-100 rounded-lg overflow-hidden">
                  <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-150 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">1. Zendesk API: Ticket Group Transfers</span>
                    <span className="text-[10px] bg-indigo-100 text-indigo-700 font-mono font-bold px-2 py-0.5 rounded">PUT /tickets/{`{id}`}.json</span>
                  </div>
                  <div className="p-4 bg-slate-900 font-mono text-[10.5px] text-slate-300 space-y-2">
                    <p className="text-slate-500">// Fired when a customer ticket is transferred between internal departments</p>
                    <pre className="overflow-x-auto">{`{
  "ticket": {
    "group_id": 901124500,        // Maps to "Payments & Billing"
    "comment": {
      "body": "Escalated to specialized division: Payments & Billing. Context: custom invoice billing TAX ID needs override.",
      "public": false             // Internal audit comment only
    },
    "custom_fields": [
      { "id": 1260844, "value": "ui_friction_billing" }
    ]
  }
}`}</pre>
                  </div>
                </div>

                <div className="border border-slate-100 rounded-lg overflow-hidden">
                  <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-150 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">2. Zendesk API: Historic Audit Trails</span>
                    <span className="text-[10px] bg-indigo-100 text-indigo-700 font-mono font-bold px-2 py-0.5 rounded">GET /tickets/{`{id}`}/audits.json</span>
                  </div>
                  <div className="p-4 bg-slate-900 font-mono text-[10.5px] text-slate-300 space-y-2">
                    <p className="text-slate-500">// Returns the chronological timeline of updates to construct HandoffEvents</p>
                    <pre className="overflow-x-auto">{`{
  "audits": [
    {
      "id": 190455823,
      "created_at": "2026-07-18T08:15:00Z",
      "events": [
        {
          "type": "Change",
          "field_name": "group_id",
          "value": 901124500,     // Destination: Payments (40.00 USD cost multiplier)
          "previous_value": 3612  // Source: L1 Frontline support (15.00 USD cost)
        }
      ]
    }
  ]
}`}</pre>
                  </div>
                </div>

                <div className="border border-slate-100 rounded-lg overflow-hidden">
                  <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-150 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">3. Aura AI Engine: Telemetry Event Stream</span>
                    <span className="text-[10px] bg-indigo-100 text-indigo-700 font-mono font-bold px-2 py-0.5 rounded">Webhook: POST /api/webhooks/aura</span>
                  </div>
                  <div className="p-4 bg-slate-900 font-mono text-[10.5px] text-slate-300 space-y-2">
                    <p className="text-slate-500">// Fired when the Aura bot requests human intervention, creating the case handoff link</p>
                    <pre className="overflow-x-auto">{`{
  "event_type": "aura.handoff.initiated",
  "timestamp": "2026-07-18T08:03:00Z",
  "payload": {
    "conversation_id": "CONV-9014",
    "customer_id": "Nesta Ltd",
    "detected_sentiment": "Frustrated",
    "classified_intent": "Invoice Custom Tax ID Setup",
    "chat_summary_excerpt": "Customer wants corporate VAT and regional German tax ID added. Custom billing contracts are locked manually.",
    "used_playbook": "Enterprise Billing Cycle Check"
  }
}`}</pre>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar: Zendesk Sync Details */}
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3.5">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Server className="w-4.5 h-4.5 text-indigo-600" />
                Integration Architecture
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Aether OS synchronizes these streams dynamically through our Node/Express server:
              </p>
              <ul className="text-xs text-slate-600 space-y-2.5 pl-4 list-decimal font-medium">
                <li><strong className="text-slate-800">Sync Agent</strong>: Subscribes to Zendesk's Real-time Events API.</li>
                <li><strong className="text-slate-800">Telemetry Proxy</strong>: Listens for Aura bot state changes in real-time.</li>
                <li><strong className="text-slate-800">Normalizer</strong>: Maps heterogeneous IDs (Zendesk Group IDs, Bot Thread IDs) to unique Department Enums.</li>
              </ul>
            </div>

            <div className="bg-indigo-50/50 p-5 rounded-xl border border-indigo-100 space-y-3">
              <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
                <UserCheck className="w-4.5 h-4.5 text-indigo-600" />
                Audit Trail Completeness
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Even if an agent resolves an escalated issue entirely in Slack or Jira, Aether OS matches the Zendesk Audit trail to identify the true solving engineering team, capturing 100% of the operational complexity metrics.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: Live Payload Explorer Sandbox */}
      {activeSubTab === "explorer" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
          {/* Left Case selector */}
          <div className="space-y-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
              <div>
                <span className="text-xs font-bold text-slate-400 tracking-wider uppercase block mb-1">Sandbox Case Selector</span>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Select any active customer case to view its live data structure. You can verify how the data models representing initiation criteria, resolution criteria, and Handoffs are populated.
                </p>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">Select Customer Case</label>
                <select
                  id="sandbox-case-select"
                  value={selectedCaseId}
                  onChange={(e) => setSelectedCaseId(e.target.value)}
                  className="w-full text-xs font-semibold bg-slate-50 text-slate-800 p-2 border border-slate-200 rounded-lg outline-none focus:border-indigo-500 focus:bg-white"
                >
                  {cases.map((c) => (
                    <option key={c.caseId} value={c.caseId}>
                      {c.caseId} ({c.companyName} - {c.customerTier})
                    </option>
                  ))}
                </select>
              </div>

              {/* Summary Stats */}
              <div className="bg-slate-50 p-3.5 rounded-lg space-y-2 border border-slate-100 text-xs text-slate-700">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Status:</span>
                  <span className="font-bold text-slate-900">{selectedCase.status}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Handoffs Hops:</span>
                  <span className="font-mono font-bold text-indigo-600">{selectedCase.handoffs.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">CXI Score:</span>
                  <span className="font-bold text-slate-900">{selectedCase.computed.customerExperienceIndex}/100</span>
                </div>
              </div>
            </div>

            <div className="bg-indigo-50/50 p-5 rounded-xl border border-indigo-100 space-y-2">
              <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
                <Zap className="w-4.5 h-4.5 text-indigo-600" />
                Live API Webhook Simulator
              </h4>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                When you refresh Aether OS data, the server generates mock telemetry simulating active webhook streams. Use the top 'Refresh Data' controller to see variables shift.
              </p>
            </div>
          </div>

          {/* Right JSON Viewer */}
          <div className="lg:col-span-2 flex flex-col h-[520px] bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
            <div className="px-5 py-3 border-b border-slate-800 bg-slate-950 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-indigo-500 animate-pulse"></span>
                <span className="text-xs font-mono font-bold text-slate-300">Live JSON Payload: {selectedCase.caseId}</span>
              </div>
              <span className="text-[10px] font-mono font-semibold bg-slate-800 text-slate-400 px-2 py-0.5 rounded uppercase">
                Normalized Schema View
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-5 font-mono text-xs text-slate-300 bg-slate-900">
              <pre className="whitespace-pre-wrap">{JSON.stringify(selectedCase, null, 2)}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

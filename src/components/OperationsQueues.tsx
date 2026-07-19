/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Users, AlertTriangle, ShieldCheck, Clock, Layers, ArrowUpRight } from "lucide-react";

interface OperationsQueuesProps {
  data: {
    totalTickets: number;
    slaComplianceRate: number;
    averageResolutionTimeHours: number;
    totalTransfersCount: number;
    departmentMetrics: Array<{
      department: string;
      totalCases: number;
      activeBacklog: number;
      slaBreaches: number;
      averageResolutionHours: number;
      departmentFrictionScore: number;
    }>;
    agentMetrics: Array<{
      agentName: string;
      casesHandled: number;
      averageCsat: number;
      slaBreaches: number;
      slaCompliance: number;
    }>;
  };
}

export default function OperationsQueues({ data }: OperationsQueuesProps) {
  const getFrictionBadge = (score: number) => {
    if (score < 40) return "bg-emerald-50 text-emerald-700 border border-emerald-150 font-bold";
    if (score < 70) return "bg-amber-50 text-amber-700 border border-amber-150 font-bold";
    return "bg-rose-50 text-rose-700 border border-rose-150 font-bold animate-pulse";
  };

  return (
    <div className="space-y-6">
      {/* Introduction */}
      <div className="bg-white p-6 rounded-xl border border-slate-200">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Layers className="w-5 h-5 text-indigo-600" />
          Zendesk Operational Execution & Queue Health
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Tracking escalated customer cases, department backlog distribution, SLA met/breached policies, and specialized support workload performance.
        </p>
      </div>

      {/* SLA Core KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Escalated Tickets */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <span className="text-xs font-bold text-slate-500 tracking-wider uppercase mb-3 block">Escalated Ticket Volume</span>
          <div>
            <span className="text-3xl font-black text-slate-900">{data.totalTickets}</span>
            <p className="text-[11px] text-slate-500 mt-2">Active handoffs from AI agent into human support queues</p>
          </div>
        </div>

        {/* SLA Compliance */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <span className="text-xs font-bold text-slate-500 tracking-wider uppercase mb-3 block">SLA Compliance Rate</span>
          <div>
            <span className="text-3xl font-black text-slate-900">{data.slaComplianceRate}%</span>
            <p className="text-[11px] text-slate-500 mt-2">Closed/Open tickets conforming to priority response limits</p>
          </div>
        </div>

        {/* Average Resolution Time */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <span className="text-xs font-bold text-slate-500 tracking-wider uppercase mb-3 block">Average Resolution Speed</span>
          <div>
            <span className="text-3xl font-black text-slate-900">{data.averageResolutionTimeHours}h</span>
            <p className="text-[11px] text-slate-500 mt-2">Average time to move an escalated ticket to solved state</p>
          </div>
        </div>

        {/* Transfers */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <span className="text-xs font-bold text-slate-500 tracking-wider uppercase mb-3 block">Inter-department Handoffs</span>
          <div>
            <span className="text-3xl font-black text-slate-900">{data.totalTransfersCount}</span>
            <p className="text-[11px] text-slate-500 mt-2">Total times escalated cases moved across team queues</p>
          </div>
        </div>
      </div>

      {/* Department Queues performance */}
      <div className="bg-white p-5 rounded-xl border border-slate-200">
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Department Queue Metrics</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 bg-slate-50">
                <th className="py-3 px-4">Department Queue</th>
                <th className="py-3 px-4 text-center">Active Backlog</th>
                <th className="py-3 px-4 text-center">SLA Breaches</th>
                <th className="py-3 px-4 text-center">Average Solve Speed</th>
                <th className="py-3 px-4 text-center">Total Audited Cases</th>
                <th className="py-3 px-4 text-right">Department Friction</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {data.departmentMetrics.map((dm) => (
                <tr key={dm.department} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-950">{dm.department}</td>
                  <td className="py-3 px-4 text-center">
                    <span className="bg-slate-100 text-slate-800 px-2.5 py-0.5 rounded-full font-bold">{dm.activeBacklog}</span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className={dm.slaBreaches > 0 ? "text-rose-600 font-bold" : "text-slate-400"}>{dm.slaBreaches}</span>
                  </td>
                  <td className="py-3 px-4 text-center font-mono">{dm.averageResolutionHours > 0 ? `${dm.averageResolutionHours}h` : "N/A"}</td>
                  <td className="py-3 px-4 text-center text-slate-500 font-mono">{dm.totalCases}</td>
                  <td className="py-3 px-4 text-right">
                    <span className={`px-2 py-0.5 rounded text-[10px] ${getFrictionBadge(dm.departmentFrictionScore)}`}>
                      {dm.departmentFrictionScore} Friction
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Specialist / Agent Performance Grid */}
      <div className="bg-white p-5 rounded-xl border border-slate-200">
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Human Specialist Leaderboard</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 bg-slate-50">
                <th className="py-3 px-4">Specialist Name</th>
                <th className="py-3 px-4 text-center">Cases Handled</th>
                <th className="py-3 px-4 text-center">Average CSAT Rating</th>
                <th className="py-3 px-4 text-center">SLA Breaches</th>
                <th className="py-3 px-4 text-right">SLA Compliance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {data.agentMetrics.map((agent) => (
                <tr key={agent.agentName} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4 font-semibold text-slate-900">{agent.agentName}</td>
                  <td className="py-3 px-4 text-center font-bold">{agent.casesHandled}</td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex justify-center gap-0.5 text-xs">
                      <span className="font-bold text-slate-900 mr-1">{agent.averageCsat}</span>
                      <span className="text-amber-400">★</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className={agent.slaBreaches > 0 ? "text-rose-600 font-semibold" : "text-slate-400"}>{agent.slaBreaches}</span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span className={`font-bold ${agent.slaCompliance > 85 ? "text-emerald-600" : "text-amber-600"}`}>{agent.slaCompliance}%</span>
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

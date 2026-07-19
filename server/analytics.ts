/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CustomerCase, JourneyStageName, CaseStatus, DepartmentName, ExecutiveKpis, JourneyStageSummary, InsightsReport } from "../src/types.js";
import { generateMockCases } from "./mockData.js";

export function computeAnalytics() {
  const cases = generateMockCases();

  // 1. Executive KPIs
  const totalCases = cases.length;
  
  const aiResolvedCount = cases.filter(c => c.status === CaseStatus.RESOLVED_BY_AI).length;
  const humanResolvedCount = cases.filter(c => c.status === CaseStatus.RESOLVED_BY_HUMAN).length;
  
  const aiResolutionRate = Math.round((aiResolvedCount / totalCases) * 100);
  const humanResolutionRate = Math.round((humanResolvedCount / totalCases) * 100);

  const totalCxi = cases.reduce((sum, c) => sum + c.computed.customerExperienceIndex, 0);
  const customerExperienceIndex = Math.round(totalCxi / totalCases);

  const totalFriction = cases.reduce((sum, c) => sum + c.computed.customerFrictionScore, 0);
  const averageFrictionScore = Math.round(totalFriction / totalCases);

  const businessCostUsd = Math.round(cases.reduce((sum, c) => sum + c.computed.estimatedCostUsd, 0) * 100) / 100;
  const aiSavingsTotalUsd = Math.round(cases.reduce((sum, c) => sum + c.computed.aiSavingsUsd, 0) * 100) / 100;

  // ARR at risk = Sum of ARR of cases that are escalated, reopened, or have frustrated sentiment
  const arrAtRiskUsd = cases
    .filter(c => c.status === CaseStatus.ESCALATED || c.status === CaseStatus.REOPENED || c.voc.customerSentiment === "Frustrated" || c.voc.customerSentiment === "Negative")
    .reduce((sum, c) => sum + c.arrImpactUsd, 0);

  // Tickets
  const ticketCases = cases.filter(c => c.zendeskTicket !== null);
  const totalTickets = ticketCases.length;
  const metSlaTickets = ticketCases.filter(c => c.zendeskTicket && !c.zendeskTicket.slaBreached).length;
  const slaComplianceRate = totalTickets > 0 ? Math.round((metSlaTickets / totalTickets) * 100) : 100;

  const solvedTickets = ticketCases.filter(c => c.zendeskTicket && c.zendeskTicket.resolutionTimeMinutes > 0);
  const totalResolutionTimeMinutes = solvedTickets.reduce((sum, c) => sum + (c.zendeskTicket?.resolutionTimeMinutes || 0), 0);
  const averageResolutionTimeHours = solvedTickets.length > 0 ? Math.round((totalResolutionTimeMinutes / solvedTickets.length / 60) * 10) / 10 : 0;

  const totalTransfersCount = ticketCases.reduce((sum, c) => sum + (c.zendeskTicket?.transfersCount || 0), 0);

  const kpis: ExecutiveKpis = {
    customerExperienceIndex,
    totalCases,
    aiResolutionRate,
    humanResolutionRate,
    averageFrictionScore,
    businessCostUsd,
    arrAtRiskUsd,
    aiSavingsTotalUsd,
    slaComplianceRate,
    averageResolutionTimeHours,
    totalTransfersCount
  };

  // 2. Customer Journey Stage summarization
  const journeySummaries: JourneyStageSummary[] = Object.values(JourneyStageName).map(stage => {
    const stageCases = cases.filter(c => c.journeyStage === stage);
    const stageVol = stageCases.length;
    
    if (stageVol === 0) {
      return {
        stage,
        volume: 0,
        conversionRate: 100,
        dropOffRate: 0,
        escalationRate: 0,
        resolutionRate: 0,
        averageCsat: 0,
        averageSentimentScore: 0,
        averageJourneyTimeHours: 0,
        topIssues: [],
        arrImpactUsd: 0,
        journeyHealthScore: 100
      };
    }

    const stageAiResolved = stageCases.filter(c => c.status === CaseStatus.RESOLVED_BY_AI).length;
    const stageHumanResolved = stageCases.filter(c => c.status === CaseStatus.RESOLVED_BY_HUMAN).length;
    const stageEscalated = stageCases.filter(c => c.status === CaseStatus.ESCALATED || c.status === CaseStatus.REOPENED).length;
    
    const resolutionRate = Math.round(((stageAiResolved + stageHumanResolved) / stageVol) * 100);
    const escalationRate = Math.round((stageEscalated / stageVol) * 100);
    
    // Dropoff: Let's assume dropoff is related to high friction cases
    const highFrictionCases = stageCases.filter(c => c.computed.customerFrictionScore > 65).length;
    const dropOffRate = Math.round((highFrictionCases / stageVol) * 100);
    const conversionRate = 100 - dropOffRate;

    // CSAT
    const casesWithCsat = stageCases.filter(c => c.auraSession.csat !== null || c.zendeskTicket?.csat !== null);
    const sumCsat = casesWithCsat.reduce((sum, c) => sum + (c.zendeskTicket?.csat || c.auraSession.csat || 4), 0);
    const averageCsat = casesWithCsat.length > 0 ? Math.round((sumCsat / casesWithCsat.length) * 10) / 10 : 4.0;

    // Sentiment average
    const positiveCount = stageCases.filter(c => c.voc.customerSentiment === "Positive").length;
    const frustratedCount = stageCases.filter(c => c.voc.customerSentiment === "Frustrated" || c.voc.customerSentiment === "Negative").length;
    const averageSentimentScore = Math.round(((positiveCount - frustratedCount) / stageVol) * 100); // -100 to 100

    // Journey Time
    const solvedCases = stageCases.filter(c => c.status === CaseStatus.RESOLVED_BY_AI || (c.zendeskTicket && c.zendeskTicket.resolutionTimeMinutes > 0));
    const totalTime = solvedCases.reduce((sum, c) => {
      if (c.status === CaseStatus.RESOLVED_BY_AI) {
        return sum + (c.auraSession.botHandleTimeSeconds / 3600); // hours
      } else {
        return sum + ((c.zendeskTicket?.resolutionTimeMinutes || 0) / 60); // hours
      }
    }, 0);
    const averageJourneyTimeHours = solvedCases.length > 0 ? Math.round((totalTime / solvedCases.length) * 10) / 10 : 1.2;

    // Top issues & ARR impact
    const issuesMap: Record<string, number> = {};
    stageCases.forEach(c => {
      issuesMap[c.auraSession.intent] = (issuesMap[c.auraSession.intent] || 0) + 1;
    });
    const topIssues = Object.entries(issuesMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(entry => entry[0]);

    const arrImpactUsd = stageCases.reduce((sum, c) => sum + c.arrImpactUsd, 0);
    
    // Journey Health Score
    const totalStageCxi = stageCases.reduce((sum, c) => sum + c.computed.customerExperienceIndex, 0);
    const stageCxi = totalStageCxi / stageVol;
    const journeyHealthScore = Math.round(stageCxi * 0.7 + conversionRate * 0.3);

    return {
      stage,
      volume: stageVol,
      conversionRate,
      dropOffRate,
      escalationRate,
      resolutionRate,
      averageCsat,
      averageSentimentScore,
      averageJourneyTimeHours,
      topIssues,
      arrImpactUsd,
      journeyHealthScore
    };
  });

  // 3. AI Intelligence Details
  const auraSessions = cases.map(c => c.auraSession);
  const totalAuraSessions = auraSessions.length;
  const botHandleTimeSum = auraSessions.reduce((sum, s) => sum + s.botHandleTimeSeconds, 0);
  const averageBotHandleTimeSeconds = Math.round(botHandleTimeSum / totalAuraSessions);
  
  const allArticles = auraSessions.flatMap(s => s.usedArticles);
  const articleFrequency = allArticles.reduce((acc, art) => {
    acc[art] = (acc[art] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const topArticles = Object.entries(articleFrequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(entry => ({ article: entry[0], count: entry[1] }));

  const allCoaching = auraSessions.flatMap(s => s.usedCoaching);
  const coachingFrequency = allCoaching.reduce((acc, coach) => {
    acc[coach] = (acc[coach] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const playbookCases = cases.filter(c => c.auraSession.playbookName);
  const playbookSuccessCount = playbookCases.filter(c => c.auraSession.playbookSuccess).length;
  const playbookSuccessRate = playbookCases.length > 0 ? Math.round((playbookSuccessCount / playbookCases.length) * 100) : 100;

  // AI Knowledge Gaps (high escalation rate topics)
  const topicEscalations: Record<string, { total: number; escalated: number }> = {};
  cases.forEach(c => {
    const topic = c.auraSession.topic;
    if (!topicEscalations[topic]) {
      topicEscalations[topic] = { total: 0, escalated: 0 };
    }
    topicEscalations[topic].total += 1;
    if (c.status !== CaseStatus.RESOLVED_BY_AI) {
      topicEscalations[topic].escalated += 1;
    }
  });
  const knowledgeGaps = Object.entries(topicEscalations)
    .map(([topic, stats]) => ({
      topic,
      totalCount: stats.total,
      escalationCount: stats.escalated,
      escalationRate: Math.round((stats.escalated / stats.total) * 100)
    }))
    .sort((a, b) => b.escalationRate - a.escalationRate)
    .slice(0, 4);

  // 4. Operations Intelligence details (Department and Queue health)
  const departmentWorkloads: Record<string, { total: number; open: number; breached: number; totalTransfers: number; totalResTime: number; resolvedCount: number }> = {};
  
  // Initialize all departments
  Object.values(DepartmentName).forEach(dept => {
    departmentWorkloads[dept] = { total: 0, open: 0, breached: 0, totalTransfers: 0, totalResTime: 0, resolvedCount: 0 };
  });

  cases.forEach(c => {
    const dept = c.currentOwnerDepartment;
    departmentWorkloads[dept].total += 1;
    
    if (c.status === CaseStatus.ESCALATED || c.status === CaseStatus.IN_PROGRESS_HUMAN || c.status === CaseStatus.REOPENED) {
      departmentWorkloads[dept].open += 1;
    }
    
    if (c.zendeskTicket) {
      if (c.zendeskTicket.slaBreached) {
        departmentWorkloads[dept].breached += 1;
      }
      departmentWorkloads[dept].totalTransfers += c.zendeskTicket.transfersCount;
      if (c.zendeskTicket.resolutionTimeMinutes > 0) {
        departmentWorkloads[dept].totalResTime += c.zendeskTicket.resolutionTimeMinutes;
        departmentWorkloads[dept].resolvedCount += 1;
      }
    }
  });

  const departmentMetrics = Object.entries(departmentWorkloads).map(([name, stats]) => {
    const avgResHours = stats.resolvedCount > 0 ? Math.round((stats.totalResTime / stats.resolvedCount / 60) * 10) / 10 : 0;
    
    // Friction multiplier for department
    let deptFriction = 20;
    if (stats.breached > 0) deptFriction += 30;
    if (stats.totalTransfers > stats.total * 0.5) deptFriction += 25;
    if (avgResHours > 24) deptFriction += 20;
    deptFriction = Math.min(deptFriction, 95);

    return {
      department: name,
      totalCases: stats.total,
      activeBacklog: stats.open,
      slaBreaches: stats.breached,
      averageResolutionHours: avgResHours,
      departmentFrictionScore: deptFriction
    };
  }).filter(dm => dm.totalCases > 0); // show only departments with active cases

  // Agent Performance summaries
  const agentPerformanceMap: Record<string, { casesCount: number; averageCsatSum: number; csatCount: number; slaBreaches: number }> = {};
  cases.forEach(c => {
    if (c.zendeskTicket) {
      const agent = c.zendeskTicket.agentName;
      if (!agentPerformanceMap[agent]) {
        agentPerformanceMap[agent] = { casesCount: 0, averageCsatSum: 0, csatCount: 0, slaBreaches: 0 };
      }
      agentPerformanceMap[agent].casesCount += 1;
      if (c.zendeskTicket.csat) {
        agentPerformanceMap[agent].averageCsatSum += c.zendeskTicket.csat;
        agentPerformanceMap[agent].csatCount += 1;
      }
      if (c.zendeskTicket.slaBreached) {
        agentPerformanceMap[agent].slaBreaches += 1;
      }
    }
  });
  const agentMetrics = Object.entries(agentPerformanceMap).map(([agent, stats]) => ({
    agentName: agent,
    casesHandled: stats.casesCount,
    averageCsat: stats.csatCount > 0 ? Math.round((stats.averageCsatSum / stats.csatCount) * 10) / 10 : 4.2,
    slaBreaches: stats.slaBreaches,
    slaCompliance: Math.round(((stats.casesCount - stats.slaBreaches) / stats.casesCount) * 100)
  })).sort((a, b) => b.casesHandled - a.casesHandled);

  // 5. Cross-Functional intelligence mapping
  // Let's analyze transfers and duration of handoffs
  const allHandoffs = cases.flatMap(c => c.handoffs);
  const totalHandoffsCount = allHandoffs.length;
  const totalHandoffDurationMinutes = allHandoffs.reduce((sum, h) => sum + h.durationMinutes, 0);
  const averageHandoffDurationMinutes = totalHandoffsCount > 0 ? Math.round(totalHandoffDurationMinutes / totalHandoffsCount) : 0;

  // Track common handoff paths for Sankey flow or waterfall analytics
  const handoffPaths: Record<string, number> = {};
  cases.forEach(c => {
    let path = "Aura";
    if (c.handoffs.length > 0) {
      path += " → " + c.handoffs.map(h => h.toDepartment.replace("L1 Worker Support", "L1 Support").replace("L2 Company Support", "L2 Support")).join(" → ");
    } else {
      path += " → Resolved (AI)";
    }
    handoffPaths[path] = (handoffPaths[path] || 0) + 1;
  });
  const commonPaths = Object.entries(handoffPaths)
    .map(([path, count]) => ({ path, count }))
    .sort((a, b) => b.count - a.count);

  // 6. Voice of Customer (VoC) analytics
  const painPointCounts = cases.reduce((acc, c) => {
    const p = c.voc.primaryComplaint ? c.voc.painPointCategory : "UI Friction";
    acc[p] = (acc[p] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const sentimentDistribution = cases.reduce((acc, c) => {
    const s = c.voc.customerSentiment;
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const allThemes = cases.flatMap(c => c.voc.themes);
  const themeFrequency = allThemes.reduce((acc, theme) => {
    acc[theme] = (acc[theme] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const topThemes = Object.entries(themeFrequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(entry => ({ theme: entry[0], count: entry[1] }));

  // 7. Structured Insights Center Reports
  const insights: InsightsReport[] = [
    {
      id: "INSIGHT-001",
      title: "Onboarding Compliance KYC Bottleneck",
      impactCategory: "Operations",
      evidence: "Compliance Department is currently averaging 144 hours (6 days) of queue delay on document validation reviews, impacting 5 critical Enterprise customer accounts.",
      rootCause: "Aura AI Agent redirects rejected KYC uploads to generic policy links without specific descriptive missing values. Customers submit duplicate invalid documents, leading to L2 manual compliance support overload.",
      businessImpact: "$145,000 in immediate ARR is currently locked in onboarding status with launch timelines breached.",
      recommendedAction: "Integrate OCR parsing library into Aura's document submission workflow to provide instant, field-level error messages (e.g., 'Passport expiry date missing') prior to ticket escalation.",
      estimatedRoi: "$85,000 in saved engineering/compliance overhead, +35% reduction in onboarding time, saving blocked ARR.",
      confidenceLevel: "High",
      caseIds: ["CASE-1001", "CASE-1012"]
    },
    {
      id: "INSIGHT-002",
      title: "European Server Timeout SLA Breaches",
      impactCategory: "AI Performance",
      evidence: "Gateway timeout rate limit timeouts (504 errors) spiking 240% during European business operating hours (9:00 - 11:00 UTC) on cron-job runs.",
      rootCause: "Database replica lag on the Dublin regional server cluster during high-volume batch shipping operations causes API response latency to exceed 30 seconds.",
      businessImpact: "Enterprise accounts including Uber Freight reported API failures, leading to SLA breaches, P1 incident ticket reopenings, and frustrated VoC sentiment.",
      recommendedAction: "Implement write-through caching layer on webhook delivery retry events, scale the database replica nodes dynamically at peak cron execution hours, and adjust gateway timeouts from 30s to 15s to fail-fast.",
      estimatedRoi: "$120,000 ARR protection, 100% SLA compliance restoration, and removal of database replication lag bottlenecks.",
      confidenceLevel: "High",
      caseIds: ["CASE-1006", "CASE-1011"]
    },
    {
      id: "INSIGHT-003",
      title: "Billing Tax ID Invoice Integration Gap",
      impactCategory: "Revenue",
      evidence: "Manual VAT Tax ID overrides represent 18% of all escalated Payment journey stage cases.",
      rootCause: "Self-serve and Growth tier customer settings panels do not have editable EU VAT/Tax ID fields for automatic billing inclusion. Customer invoices are issued lacking localized tax formats, triggering legal blocks.",
      businessImpact: "Increases Customer Friction Score in Germany, France and UK by +22 points. Blocks corporate expense claims, triggering immediate cancellation threats.",
      recommendedAction: "Release native self-serve VAT ID profile fields on the main settings screen, linked directly with Stripe Tax metadata. Instruct Aura on how to guide developers to add their own VAT IDs rather than escalating to support.",
      estimatedRoi: "Eliminate 85% of billing custom deal desk handoffs, reducing business cost by $12,000 annually.",
      confidenceLevel: "Medium",
      caseIds: ["CASE-1004", "CASE-1009"]
    },
    {
      id: "INSIGHT-004",
      title: "Excellent AI Containment on Billing Playbooks",
      impactCategory: "AI Performance",
      evidence: "Auto-refund and API security rotation playbooks achieved 92% containment and resolution rates within Aura.",
      rootCause: "Deep API integrations with Stripe and security rotational webhooks allowed Aura to authenticate and execute actions without human oversight.",
      businessImpact: "AI Value Generated exceeds $12,400 in direct human labor savings this month. CSAT is consistently 5.0 on these playbooks.",
      recommendedAction: "Clone the success of these playbooks into account unlock, credit card expirations, and custom multi-currency inquiry flows.",
      estimatedRoi: "$28,000 in incremental monthly operational savings by automating minor high-volume user queries.",
      confidenceLevel: "High",
      caseIds: ["CASE-1002", "CASE-1008", "CASE-1015"]
    }
  ];

  return {
    cases,
    kpis,
    journeySummaries,
    aiIntelligence: {
      totalAuraSessions,
      averageBotHandleTimeSeconds,
      topArticles,
      coachingFrequency: Object.entries(coachingFrequency).map(([name, count]) => ({ coaching: name, count })),
      playbookSuccessRate,
      knowledgeGaps,
      containmentRate: aiResolutionRate,
      escalationRate: 100 - aiResolutionRate,
      savingsTotalUsd: aiSavingsTotalUsd
    },
    operationsIntelligence: {
      totalTickets,
      slaComplianceRate,
      averageResolutionTimeHours,
      totalTransfersCount,
      departmentMetrics,
      agentMetrics
    },
    crossFunctional: {
      totalHandoffsCount,
      averageHandoffDurationMinutes,
      commonPaths
    },
    voc: {
      painPointCounts: Object.entries(painPointCounts).map(([name, count]) => ({ painPoint: name, count })),
      sentimentDistribution: Object.entries(sentimentDistribution).map(([name, count]) => ({ sentiment: name, count })),
      topThemes
    },
    insights
  };
}

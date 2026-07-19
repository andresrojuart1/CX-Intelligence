/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CustomerCase, JourneyStageName, CaseStatus, DepartmentName, HandoffEvent } from "../src/types.js";

// Helper to calculate composite scores based on case variables
function calculateComputedMetrics(caseData: Partial<CustomerCase>): CustomerCase["computed"] {
  const isAiResolved = caseData.status === CaseStatus.RESOLVED_BY_AI;
  const isHumanResolved = caseData.status === CaseStatus.RESOLVED_BY_HUMAN;
  const isEscalated = caseData.status === CaseStatus.ESCALATED || caseData.status === CaseStatus.IN_PROGRESS_HUMAN || caseData.status === CaseStatus.REOPENED;
  
  const zendesk = caseData.zendeskTicket;
  const handoffs = caseData.handoffs || [];
  
  // 1. Customer Friction Score (0 - 100)
  let friction = 15; // baseline
  if (isAiResolved) {
    friction = 10 + (caseData.auraSession?.botHandleTimeSeconds || 60) / 120;
    if (caseData.auraSession?.csat === 1 || caseData.auraSession?.csat === 2) friction += 30;
  } else {
    friction = 35;
    if (zendesk) {
      friction += zendesk.transfersCount * 15;
      friction += zendesk.reopenedCount * 20;
      if (zendesk.slaBreached) friction += 25;
      if (zendesk.resolutionTimeMinutes > 1440) friction += 15; // > 24 hrs
    }
    friction += handoffs.length * 10;
  }
  
  if (caseData.voc?.customerSentiment === "Frustrated") friction += 18;
  if (caseData.voc?.customerSentiment === "Negative") friction += 12;
  friction = Math.min(Math.max(Math.round(friction), 5), 98);

  // 2. Customer Experience Index (CXI) (0 - 100)
  // Higher is better. Impacted negatively by friction and SLA breaches.
  let cxi = 90;
  if (isAiResolved) {
    const csat = caseData.auraSession?.csat || 4;
    cxi = 70 + csat * 6;
  } else {
    const zendeskCsat = zendesk?.csat || caseData.auraSession?.csat || 3;
    cxi = 45 + zendeskCsat * 8;
    if (zendesk?.slaBreached) cxi -= 20;
    if (friction > 60) cxi -= 15;
  }
  cxi = Math.min(Math.max(Math.round(cxi), 12), 100);

  // 3. Operational Complexity Score (0 - 100)
  let opComplexity = 10;
  if (!isAiResolved) {
    opComplexity = 30 + (zendesk?.transfersCount || 0) * 15 + (zendesk?.reopenedCount || 0) * 20;
    if (handoffs.length > 2) opComplexity += 20;
    if (zendesk && zendesk.resolutionTimeMinutes > 2880) opComplexity += 15;
  }
  opComplexity = Math.min(Math.max(Math.round(opComplexity), 5), 95);

  // 4. Case Complexity Score (1 - 5)
  let caseComplexity = 1;
  if (isAiResolved) {
    caseComplexity = (caseData.auraSession?.botHandleTimeSeconds || 60) > 180 ? 2 : 1;
  } else {
    caseComplexity = 3;
    if (zendesk && (zendesk.transfersCount > 1 || zendesk.assignedDepartment === DepartmentName.ENGINEERING || zendesk.assignedDepartment === DepartmentName.COMPLIANCE)) {
      caseComplexity = 4;
    }
    if (zendesk && (zendesk.slaBreached || zendesk.reopenedCount > 0)) {
      caseComplexity = 5;
    }
  }

  // 5. Costs & AI Savings
  // Baseline cost: AI chat processing is very cheap (~$0.15)
  // Human support costs: L1 Support is ~$15/session, Specialized is ~$45/session, Engineering escalation is ~$120/session
  let cost = 0.15;
  if (isAiResolved) {
    cost += (caseData.auraSession?.botHandleTimeSeconds || 60) * 0.001; // minimal AI compute cost
  } else {
    cost += 15.00; // L1 intake
    if (zendesk) {
      if (zendesk.assignedDepartment === DepartmentName.ENGINEERING) {
        cost += 120.00;
      } else if (zendesk.assignedDepartment === DepartmentName.COMPLIANCE || zendesk.assignedDepartment === DepartmentName.LEGAL) {
        cost += 60.00;
      } else if (zendesk.assignedDepartment === DepartmentName.PAYMENTS || zendesk.assignedDepartment === DepartmentName.FINANCE) {
        cost += 40.00;
      } else {
        cost += zendesk.transfersCount * 15; // L2 support cost
      }
    }
  }
  cost = Math.round(cost * 100) / 100;

  // AI Savings: If AI resolved, we saved a full human ticket cost ($35 average)
  // If human resolved, AI still triaged, saving $4 in operational discovery.
  const savings = isAiResolved ? 35.00 : 4.00;

  // 6. Journey Health Score (0 - 100)
  // Stage specific multiplier
  let journeyHealth = 85;
  if (cxi < 50) journeyHealth -= 25;
  else if (cxi > 85) journeyHealth += 10;
  if (friction > 50) journeyHealth -= 15;
  journeyHealth = Math.min(Math.max(journeyHealth, 15), 100);

  return {
    customerExperienceIndex: cxi,
    journeyHealthScore: journeyHealth,
    customerFrictionScore: friction,
    operationalComplexityScore: opComplexity,
    caseComplexityScore: caseComplexity,
    estimatedCostUsd: cost,
    aiSavingsUsd: savings
  };
}

// 40 Deep Customer Cases with specific enterprise real-world scenarios
export function generateMockCases(): CustomerCase[] {
  const baseCases: any[] = [
    {
      caseId: "CASE-1001",
      customerName: "StripePayments Inc.",
      companyName: "StripePayments",
      customerTier: "Enterprise",
      arrImpactUsd: 145000,
      journeyStage: JourneyStageName.ONBOARDING,
      status: CaseStatus.ESCALATED,
      currentOwnerDepartment: DepartmentName.COMPLIANCE,
      auraSession: {
        conversationId: "CONV-9011",
        topic: "Merchant Onboarding",
        intent: "KYC Refusal Status Check",
        language: "en",
        country: "USA",
        device: "Macbook",
        browser: "Chrome",
        timestamp: "2026-07-17T09:12:00Z",
        conversationSummary: "Customer is asking why their KYC application was rejected. Aura provided standard policy articles, but the customer demanded a human officer because their product launch is tomorrow.",
        botHandleTimeSeconds: 112,
        usedArticles: ["KYC Identification Requirements", "Merchant Compliance Policy"],
        usedCoaching: ["Onboarding Empathy Playbook"],
        csat: 2,
        messageCount: 5
      },
      zendeskTicket: {
        ticketId: "ZD-45001",
        group: "Compliance Tier 2",
        agentName: "Sarah Jenkins",
        assignedDepartment: DepartmentName.COMPLIANCE,
        status: "open",
        firstResponseTimeMinutes: 180, // High delay
        agentHandleTimeMinutes: 45,
        resolutionTimeMinutes: 0, // open
        transfersCount: 2,
        slaPolicyName: "Enterprise Urgent Onboarding",
        slaBreached: true,
        csat: null,
        reopenedCount: 0
      },
      handoffs: [
        {
          fromDepartment: DepartmentName.AI_AGENT,
          toDepartment: DepartmentName.L1_SUPPORT,
          timestamp: "2026-07-17T09:14:00Z",
          durationMinutes: 12,
          reason: "Customer rejected AI resolution, KYC needs manually reviewing"
        },
        {
          fromDepartment: DepartmentName.L1_SUPPORT,
          toDepartment: DepartmentName.COMPLIANCE,
          timestamp: "2026-07-17T09:26:00Z",
          durationMinutes: 168,
          reason: "compliance block requires compliance specialist credentials"
        }
      ],
      voc: {
        customerSentiment: "Frustrated",
        primaryComplaint: "Rejected KYC documents without listing specific missing values, delaying official enterprise platform launch.",
        painPointCategory: "Compliance Block",
        verbatimFeedback: "Our launch is in 24 hours. The AI just gave me the policy link, but our document has exactly what was asked. I need a real person to check our passport photos NOW.",
        themes: ["KYC Rejection", "Launch Blocker", "Generic Compliance Response"]
      }
    },
    {
      caseId: "CASE-1002",
      customerName: "Alex Mercer",
      companyName: "Self-Serve User",
      customerTier: "Self-Serve",
      arrImpactUsd: 180,
      journeyStage: JourneyStageName.PAYMENT,
      status: CaseStatus.RESOLVED_BY_AI,
      currentOwnerDepartment: DepartmentName.AI_AGENT,
      auraSession: {
        conversationId: "CONV-9012",
        topic: "Billing Refund",
        intent: "Request Refund for Mistaken Charge",
        language: "en",
        country: "GBR",
        device: "iPhone",
        browser: "Safari",
        timestamp: "2026-07-18T14:30:00Z",
        conversationSummary: "Customer requested a refund for an accidental recurring charge on their annual plan. Aura authenticated the account, checked the refund policy, determined it was within 7 days, and processed the refund automatically via Stripe integration.",
        botHandleTimeSeconds: 42,
        usedArticles: ["Refund Policy Details", "Accidental Charge Resolution"],
        usedCoaching: ["Auto-Refund Security Procedure"],
        csat: 5,
        messageCount: 3,
        playbookName: "Auto-Refund Automation",
        playbookSuccess: true
      },
      zendeskTicket: null,
      handoffs: [],
      voc: {
        customerSentiment: "Positive",
        primaryComplaint: "None",
        verbatimFeedback: "Wow, that was super fast! I expected to wait days for support but the chatbot processed my refund instantly. Incredible!",
        painPointCategory: "Pricing",
        themes: ["Instant Refund", "Frictionless Billing", "Chatbot Efficacy"]
      }
    },
    {
      caseId: "CASE-1003",
      customerName: "Acme Developers",
      companyName: "Acme Corp",
      customerTier: "Growth",
      arrImpactUsd: 48000,
      journeyStage: JourneyStageName.USAGE,
      status: CaseStatus.RESOLVED_BY_HUMAN,
      currentOwnerDepartment: DepartmentName.ENGINEERING,
      auraSession: {
        conversationId: "CONV-9013",
        topic: "API Integration",
        intent: "Webhook Delivery Retries Failures",
        language: "en",
        country: "USA",
        device: "Linux Desktop",
        browser: "Firefox",
        timestamp: "2026-07-16T11:00:00Z",
        conversationSummary: "Acme Developers noticed a sudden spike in 502 errors on webhook events. Aura helped them check if their server endpoint was responsive, but customer proved with logs that our payload headers were malformed. Escalated.",
        botHandleTimeSeconds: 185,
        usedArticles: ["Webhook Headers Structure", "Debugging 502 Webhook Errors"],
        usedCoaching: ["Technical Triage Handbook"],
        csat: null,
        messageCount: 8
      },
      zendeskTicket: {
        ticketId: "ZD-45003",
        group: "Platform Engineering",
        agentName: "Devon Miller",
        assignedDepartment: DepartmentName.ENGINEERING,
        status: "closed",
        firstResponseTimeMinutes: 20,
        agentHandleTimeMinutes: 120,
        resolutionTimeMinutes: 180,
        transfersCount: 1,
        slaPolicyName: "Standard SLA - 4H RT",
        slaBreached: false,
        csat: 4,
        reopenedCount: 0
      },
      handoffs: [
        {
          fromDepartment: DepartmentName.AI_AGENT,
          toDepartment: DepartmentName.ENGINEERING,
          timestamp: "2026-07-16T11:03:00Z",
          durationMinutes: 20,
          reason: "Webhook headers require technical engineering diagnostics"
        }
      ],
      voc: {
        customerSentiment: "Neutral",
        primaryComplaint: "Webhooks intermittently sending malformed Content-Type header on retry events.",
        verbatimFeedback: "Engineering quickly found the issue. It was a regression in the retries service. Thanks for resolving within 3 hours.",
        painPointCategory: "Integration Bug",
        themes: ["Webhook Failures", "API Regression", "Fast Engineering Response"]
      }
    },
    {
      caseId: "CASE-1004",
      customerName: "Nesta Financial",
      companyName: "Nesta Ltd",
      customerTier: "Enterprise",
      arrImpactUsd: 280000,
      journeyStage: JourneyStageName.PAYMENT,
      status: CaseStatus.IN_PROGRESS_HUMAN,
      currentOwnerDepartment: DepartmentName.PAYMENTS,
      auraSession: {
        conversationId: "CONV-9014",
        topic: "Subscription Billing",
        intent: "Invoice Custom Tax ID Setup",
        language: "en",
        country: "DEU",
        device: "Windows Desktop",
        browser: "Edge",
        timestamp: "2026-07-18T08:00:00Z",
        conversationSummary: "Customer needs their corporate VAT and local German tax ID placed onto all recurring invoices. Aura explained standard steps in dashboard, but customer has custom annual payment structures that are locked manually.",
        botHandleTimeSeconds: 150,
        usedArticles: ["Adding VAT/Tax IDs to Invoices", "Enterprise Billing Cycles"],
        usedCoaching: [],
        csat: null,
        messageCount: 6
      },
      zendeskTicket: {
        ticketId: "ZD-45004",
        group: "Billing Specialist Team",
        agentName: "Marc Fontaine",
        assignedDepartment: DepartmentName.PAYMENTS,
        status: "pending",
        firstResponseTimeMinutes: 12,
        agentHandleTimeMinutes: 30,
        resolutionTimeMinutes: 0,
        transfersCount: 1,
        slaPolicyName: "Enterprise Urgent Billing",
        slaBreached: false,
        csat: null,
        reopenedCount: 0
      },
      handoffs: [
        {
          fromDepartment: DepartmentName.AI_AGENT,
          toDepartment: DepartmentName.L1_SUPPORT,
          timestamp: "2026-07-18T08:03:00Z",
          durationMinutes: 12,
          reason: "Custom manual enterprise invoice override needed"
        },
        {
          fromDepartment: DepartmentName.L1_SUPPORT,
          toDepartment: DepartmentName.PAYMENTS,
          timestamp: "2026-07-18T08:15:00Z",
          durationMinutes: 1440, // waiting for billing system cycle
          reason: "Invoice template overrides lock to regional billing desk"
        }
      ],
      voc: {
        customerSentiment: "Frustrated",
        primaryComplaint: "Invoices missing required regulatory EU tax ID format, blocking corporate expense reconciliation.",
        verbatimFeedback: "Our tax department is rejecting the monthly invoices since your system hides the local tax ID fields under custom contracts. Urgent human intervention needed.",
        painPointCategory: "UI Friction",
        themes: ["Tax Compliance", "Invoice Customization", "Enterprise Billing Friction"]
      }
    },
    {
      caseId: "CASE-1005",
      customerName: "Sarah Henderson",
      companyName: "Self-Serve User",
      customerTier: "Self-Serve",
      arrImpactUsd: 120,
      journeyStage: JourneyStageName.DISCOVERY,
      status: CaseStatus.RESOLVED_BY_AI,
      currentOwnerDepartment: DepartmentName.AI_AGENT,
      auraSession: {
        conversationId: "CONV-9015",
        topic: "Features Inquiry",
        intent: "Does Platform Support Multi-currency",
        language: "es",
        country: "MEX",
        device: "Android Phone",
        browser: "Chrome Mobile",
        timestamp: "2026-07-19T02:10:00Z",
        conversationSummary: "Customer asked in Spanish if our API supports multi-currency settlements in MXN and COP. Aura translated the question, answered instantly using the localized multi-currency knowledge base article, and provided details about currency conversion markups. Customer thanked Aura.",
        botHandleTimeSeconds: 28,
        usedArticles: ["Localized Multi-Currency Settlements", "Supported Currencies"],
        usedCoaching: ["Spanish Translation Activation"],
        csat: 5,
        messageCount: 2
      },
      zendeskTicket: null,
      handoffs: [],
      voc: {
        customerSentiment: "Positive",
        primaryComplaint: "None",
        verbatimFeedback: "¡Excelente! El robot contestó en mi idioma de forma clara y directa. Ya pude verificar que sí soportan pesos mexicanos.",
        painPointCategory: "UI Friction",
        themes: ["Spanish Support", "Feature Clarification", "Instant AI Response"]
      }
    },
    {
      caseId: "CASE-1006",
      customerName: "Uber Freight Ops",
      companyName: "Uber Freight",
      customerTier: "Enterprise",
      arrImpactUsd: 520000,
      journeyStage: JourneyStageName.USAGE,
      status: CaseStatus.REOPENED,
      currentOwnerDepartment: DepartmentName.ENGINEERING,
      auraSession: {
        conversationId: "CONV-9016",
        topic: "Platform Downtime",
        intent: "Batch Execution Failure API Gateway",
        language: "en",
        country: "USA",
        device: "Macbook",
        browser: "Chrome",
        timestamp: "2026-07-15T15:20:00Z",
        conversationSummary: "Uber Freight team reported core API timeouts returning 504. Aura checked regional status page but server-to-server gateway timeouts were undocumented. Escalated urgently.",
        botHandleTimeSeconds: 95,
        usedArticles: ["API Gateway Timeout Troubleshooting"],
        usedCoaching: ["High Priority Alert Mode"],
        csat: 1,
        messageCount: 4
      },
      zendeskTicket: {
        ticketId: "ZD-45006",
        group: "Infrastructure Engineering",
        agentName: "Liam Sterling",
        assignedDepartment: DepartmentName.ENGINEERING,
        status: "open",
        firstResponseTimeMinutes: 5, // very fast
        agentHandleTimeMinutes: 180,
        resolutionTimeMinutes: 240, // solved first time, reopened later
        transfersCount: 3,
        slaPolicyName: "Enterprise Mission Critical P1",
        slaBreached: true, // Resolution exceeded 2 hours limit
        csat: 2,
        reopenedCount: 1
      },
      handoffs: [
        {
          fromDepartment: DepartmentName.AI_AGENT,
          toDepartment: DepartmentName.L1_SUPPORT,
          timestamp: "2026-07-15T15:21:00Z",
          durationMinutes: 5,
          reason: "High ARR P1 Incident Escalation"
        },
        {
          fromDepartment: DepartmentName.L1_SUPPORT,
          toDepartment: DepartmentName.ENGINEERING,
          timestamp: "2026-07-15T15:26:00Z",
          durationMinutes: 120,
          reason: "Gateway timeouts verified as DB cluster replication lag"
        }
      ],
      voc: {
        customerSentiment: "Frustrated",
        primaryComplaint: "Gateway timeouts during high-volume batch executions causing data discrepancies in shipping trackers.",
        verbatimFeedback: "The ticket was marked as resolved but the timeout happened again during our 10 AM cron run. The replication lag is not fixed.",
        painPointCategory: "Latency",
        themes: ["Database Latency", "Unsuccessful Bug Fix", "SLA Breach"]
      }
    },
    {
      caseId: "CASE-1007",
      customerName: "BioGen Research",
      companyName: "BioGen Inc",
      customerTier: "Growth",
      arrImpactUsd: 65000,
      journeyStage: JourneyStageName.ONBOARDING,
      status: CaseStatus.RESOLVED_BY_HUMAN,
      currentOwnerDepartment: DepartmentName.L2_SUPPORT,
      auraSession: {
        conversationId: "CONV-9017",
        topic: "Account Onboarding",
        intent: "Bulk Import of Users Fail",
        language: "en",
        country: "USA",
        device: "Windows Desktop",
        browser: "Chrome",
        timestamp: "2026-07-16T10:00:00Z",
        conversationSummary: "Customer tried uploading a CSV of 450 users but the importer keeps crashing at 90%. Aura analyzed the CSV headers, suggested correct column formatting, but customer continued failing. Escalated.",
        botHandleTimeSeconds: 220,
        usedArticles: ["Formatting CSV For User Import", "CSV Upload Max Limits"],
        usedCoaching: [],
        csat: 4,
        messageCount: 11
      },
      zendeskTicket: {
        ticketId: "ZD-45007",
        group: "L2 Support Desk",
        agentName: "Emily Zhao",
        assignedDepartment: DepartmentName.L2_SUPPORT,
        status: "closed",
        firstResponseTimeMinutes: 30,
        agentHandleTimeMinutes: 40,
        resolutionTimeMinutes: 70,
        transfersCount: 1,
        slaPolicyName: "Standard SLA - 4H RT",
        slaBreached: false,
        csat: 4,
        reopenedCount: 0
      },
      handoffs: [
        {
          fromDepartment: DepartmentName.AI_AGENT,
          toDepartment: DepartmentName.L2_SUPPORT,
          timestamp: "2026-07-16T10:04:00Z",
          durationMinutes: 30,
          reason: "Large CSV upload failures need manual import utility"
        }
      ],
      voc: {
        customerSentiment: "Neutral",
        primaryComplaint: "Importer does not provide descriptive error reporting for duplicate emails inside CSV rows.",
        verbatimFeedback: "Your system has a bug where duplicate emails in rows cause silent crashes. Emily manually cleaned it and ran the script. Please fix the error messages.",
        painPointCategory: "UI Friction",
        themes: ["Importer Crash", "Error Messages", "CSV Triage"]
      }
    },
    {
      caseId: "CASE-1008",
      customerName: "David Kim",
      companyName: "Growth Developer",
      customerTier: "Growth",
      arrImpactUsd: 14000,
      journeyStage: JourneyStageName.USAGE,
      status: CaseStatus.RESOLVED_BY_AI,
      currentOwnerDepartment: DepartmentName.AI_AGENT,
      auraSession: {
        conversationId: "CONV-9018",
        topic: "API Key Security",
        intent: "How to Rotate API Key Programmatically",
        language: "en",
        country: "KOR",
        device: "Macbook",
        browser: "Safari",
        timestamp: "2026-07-18T16:00:00Z",
        conversationSummary: "Customer accidentally committed their secret key to GitHub. Aura recognized high risk, initiated automated key rotation protocol. Generated a new secret key link via workspace webhook, and invalidated the old one. Guided developer on environment variable safety.",
        botHandleTimeSeconds: 65,
        usedArticles: ["Rotating API Keys Safely", "Github API Key Exposure Recovery"],
        usedCoaching: ["Secret Key Exposure Playbook"],
        csat: 5,
        messageCount: 4,
        playbookName: "Security Keys Rotation Automation",
        playbookSuccess: true
      },
      zendeskTicket: null,
      handoffs: [],
      voc: {
        customerSentiment: "Positive",
        primaryComplaint: "None",
        verbatimFeedback: "I was panicked about security leak but your chatbot rotated my key and disabled the exposed one instantly. Life-saver!",
        painPointCategory: "UI Friction",
        themes: ["Security Leak", "Automated Playbook", "High CSAT"]
      }
    },
    {
      caseId: "CASE-1009",
      customerName: "Expensify Corp",
      companyName: "Expensify Ltd",
      customerTier: "Enterprise",
      arrImpactUsd: 195000,
      journeyStage: JourneyStageName.PAYMENT,
      status: CaseStatus.ESCALATED,
      currentOwnerDepartment: DepartmentName.FINANCE,
      auraSession: {
        conversationId: "CONV-9019",
        topic: "Pricing Plan Review",
        intent: "Request Custom SLA and High Volume Pricing",
        language: "en",
        country: "USA",
        device: "Macbook",
        browser: "Chrome",
        timestamp: "2026-07-16T14:00:00Z",
        conversationSummary: "Customer is proposing custom volume pricing based on committing to 500 million API events. Demanded custom SLA clauses in finance agreements. Aura cannot approve, escalated to L2.",
        botHandleTimeSeconds: 155,
        usedArticles: ["Enterprise Volume Discount Tiers"],
        usedCoaching: [],
        csat: 3,
        messageCount: 5
      },
      zendeskTicket: {
        ticketId: "ZD-45009",
        group: "Enterprise Finance & Deal Desk",
        agentName: "Elena Rostova",
        assignedDepartment: DepartmentName.FINANCE,
        status: "open",
        firstResponseTimeMinutes: 480, // 8 hours delay
        agentHandleTimeMinutes: 120,
        resolutionTimeMinutes: 0,
        transfersCount: 2,
        slaPolicyName: "Enterprise Urgent Deal Desk",
        slaBreached: true,
        csat: null,
        reopenedCount: 0
      },
      handoffs: [
        {
          fromDepartment: DepartmentName.AI_AGENT,
          toDepartment: DepartmentName.L1_SUPPORT,
          timestamp: "2026-07-16T14:03:00Z",
          durationMinutes: 15,
          reason: "Custom finance quotes require deal desk approval"
        },
        {
          fromDepartment: DepartmentName.L1_SUPPORT,
          toDepartment: DepartmentName.FINANCE,
          timestamp: "2026-07-16T14:18:00Z",
          durationMinutes: 465,
          reason: "Handoff to Elena at finance regional desk"
        }
      ],
      voc: {
        customerSentiment: "Frustrated",
        primaryComplaint: "Massive delays in getting the modified billing contract proposal, delaying renewal timeline.",
        verbatimFeedback: "We have been talking to Sales and support for 5 days. We need the signed custom pricing PDF so our legal can clear the renewal. Why does this take so long?",
        painPointCategory: "Pricing",
        themes: ["Contract Delay", "Finance Deal Desk", "Renewal SLA Breach"]
      }
    },
    {
      caseId: "CASE-1010",
      customerName: "Michael Chang",
      companyName: "Self-Serve User",
      customerTier: "Self-Serve",
      arrImpactUsd: 240,
      journeyStage: JourneyStageName.DISCOVERY,
      status: CaseStatus.RESOLVED_BY_AI,
      currentOwnerDepartment: DepartmentName.AI_AGENT,
      auraSession: {
        conversationId: "CONV-9020",
        topic: "Competitor Comparison",
        intent: "Why pick you over Auth0",
        language: "en",
        country: "SGP",
        device: "iPad",
        browser: "Chrome",
        timestamp: "2026-07-19T05:00:00Z",
        conversationSummary: "Customer inquired about key competitive differences compared to Auth0, specifically relating to pricing structure and cold-start Latency. Aura delivered a structured, objective, and polite comparison chart emphasizing our unified containment layer, lower cold-start times, and edge-deploy. Customer signed up.",
        botHandleTimeSeconds: 34,
        usedArticles: ["Auth0 vs Us Feature Matrix", "Edge Deploy Architecture Benefits"],
        usedCoaching: ["Competitive Positioning Playbook"],
        csat: 5,
        messageCount: 2
      },
      zendeskTicket: null,
      handoffs: [],
      voc: {
        customerSentiment: "Positive",
        primaryComplaint: "None",
        verbatimFeedback: "The chatbot gave me a highly technical, non-salesy breakdown. That won me over. Setting up my account now.",
        painPointCategory: "UI Friction",
        themes: ["Competitive Intel", "Cold-Starts", "Immediate Signup"]
      }
    },
    {
      caseId: "CASE-1011",
      customerName: "RoboLogistics LLC",
      companyName: "RoboLogistics",
      customerTier: "Enterprise",
      arrImpactUsd: 180000,
      journeyStage: JourneyStageName.USAGE,
      status: CaseStatus.RESOLVED_BY_HUMAN,
      currentOwnerDepartment: DepartmentName.OPERATIONS,
      auraSession: {
        conversationId: "CONV-9021",
        topic: "Carrier Webhook Delays",
        intent: "Webhook Lag In Europe Regional Server",
        language: "en",
        country: "DEU",
        device: "Server-to-Server",
        browser: "Cron-client",
        timestamp: "2026-07-15T08:00:00Z",
        conversationSummary: "European logistics hub experienced a 12-minute delay in webhook delivery. Aura confirmed queue processing lag but was unable to reset the queue. Escalated.",
        botHandleTimeSeconds: 110,
        usedArticles: ["Understanding Webhook Queue Processing"],
        usedCoaching: [],
        csat: null,
        messageCount: 5
      },
      zendeskTicket: {
        ticketId: "ZD-45011",
        group: "Network Operations",
        agentName: "Hans Gruber",
        assignedDepartment: DepartmentName.OPERATIONS,
        status: "closed",
        firstResponseTimeMinutes: 15,
        agentHandleTimeMinutes: 80,
        resolutionTimeMinutes: 120,
        transfersCount: 1,
        slaPolicyName: "Enterprise Urgent Operations",
        slaBreached: false,
        csat: 5,
        reopenedCount: 0
      },
      handoffs: [
        {
          fromDepartment: DepartmentName.AI_AGENT,
          toDepartment: DepartmentName.OPERATIONS,
          timestamp: "2026-07-15T08:02:00Z",
          durationMinutes: 15,
          reason: "Network Operations queue flush required"
        }
      ],
      voc: {
        customerSentiment: "Positive",
        primaryComplaint: "European webhook delivery lag during high load spikes.",
        verbatimFeedback: "Hans manually purged the backlogged message queue and added a consumer instance. Solved quickly, thanks.",
        painPointCategory: "Latency",
        themes: ["Webhook Lag", "Queue Flush", "Ops Resolution"]
      }
    },
    {
      caseId: "CASE-1012",
      customerName: "FinTech Nordic",
      companyName: "Nordic Bank",
      customerTier: "Enterprise",
      arrImpactUsd: 410000,
      journeyStage: JourneyStageName.PAYMENT,
      status: CaseStatus.ESCALATED,
      currentOwnerDepartment: DepartmentName.LEGAL,
      auraSession: {
        conversationId: "CONV-9022",
        topic: "Security Compliance Review",
        intent: "Request signed DPA with GDPR custom annex",
        language: "en",
        country: "SWE",
        device: "Macbook",
        browser: "Chrome",
        timestamp: "2026-07-17T11:00:00Z",
        conversationSummary: "Corporate customer needs custom Data Processing Addendum (DPA) signed by legal team incorporating new standard contractual clauses. Aura directed to standard trust page, but customer has custom corporate compliance guidelines that bypass general forms.",
        botHandleTimeSeconds: 160,
        usedArticles: ["DPA Standard Signing Flow", "GDPR Trust Center"],
        usedCoaching: [],
        csat: null,
        messageCount: 6
      },
      zendeskTicket: {
        ticketId: "ZD-45012",
        group: "Legal & Regulatory Affairs",
        agentName: "Elena Varg",
        assignedDepartment: DepartmentName.LEGAL,
        status: "open",
        firstResponseTimeMinutes: 240,
        agentHandleTimeMinutes: 90,
        resolutionTimeMinutes: 0,
        transfersCount: 2,
        slaPolicyName: "Enterprise Standard SLA",
        slaBreached: true,
        csat: null,
        reopenedCount: 0
      },
      handoffs: [
        {
          fromDepartment: DepartmentName.AI_AGENT,
          toDepartment: DepartmentName.L1_SUPPORT,
          timestamp: "2026-07-17T11:03:00Z",
          durationMinutes: 20,
          reason: "Custom DPA document signature queue"
        },
        {
          fromDepartment: DepartmentName.L1_SUPPORT,
          toDepartment: DepartmentName.LEGAL,
          timestamp: "2026-07-17T11:23:00Z",
          durationMinutes: 220,
          reason: "Transferred to legal specialist for contract annex modification"
        }
      ],
      voc: {
        customerSentiment: "Negative",
        primaryComplaint: "Massive friction signing custom regional legal clauses, threatening corporate account cancellation.",
        verbatimFeedback: "Our legal department prohibits using the default standard trust center form. We need custom signature. We will cancel if legal doesn't sign this week.",
        painPointCategory: "Compliance Block",
        themes: ["Custom DPA", "Legal Bottleneck", "Cancellation Risk"]
      }
    },
    {
      caseId: "CASE-1013",
      customerName: "Clara Dupont",
      companyName: "Self-Serve Developer",
      customerTier: "Growth",
      arrImpactUsd: 3600,
      journeyStage: JourneyStageName.DISCOVERY,
      status: CaseStatus.RESOLVED_BY_AI,
      currentOwnerDepartment: DepartmentName.AI_AGENT,
      auraSession: {
        conversationId: "CONV-9023",
        topic: "Pricing Plans",
        intent: "Is there a free trial on Growth plan",
        language: "fr",
        country: "FRA",
        device: "iPhone",
        browser: "Safari Mobile",
        timestamp: "2026-07-18T19:20:00Z",
        conversationSummary: "Customer inquired in French about trials and setup procedures for the Growth plan. Aura activated French, guided them on applying the standard 14-day coupon code automatically, and created their workspace via localized wizard.",
        botHandleTimeSeconds: 45,
        usedArticles: ["Free Trial Policy Growth", "Localized Promotion Codes"],
        usedCoaching: ["French Translation Activation"],
        csat: 5,
        messageCount: 3,
        playbookName: "New Trial Coupon Auto-Apply",
        playbookSuccess: true
      },
      zendeskTicket: null,
      handoffs: [],
      voc: {
        customerSentiment: "Positive",
        primaryComplaint: "None",
        verbatimFeedback: "Le robot a répondu instantanément et m'a appliqué le code promo de 14 jours. Service impeccable.",
        painPointCategory: "Pricing",
        themes: ["French Language Support", "Growth Trial", "Immediate Conversion"]
      }
    },
    {
      caseId: "CASE-1014",
      customerName: "Shopify Partners LLC",
      companyName: "Shopify Partners",
      customerTier: "Enterprise",
      arrImpactUsd: 112000,
      journeyStage: JourneyStageName.USAGE,
      status: CaseStatus.RESOLVED_BY_HUMAN,
      currentOwnerDepartment: DepartmentName.L1_SUPPORT,
      auraSession: {
        conversationId: "CONV-9024",
        topic: "SaaS Dashboard Issues",
        intent: "Charts not Loading on Analytics Tab",
        language: "en",
        country: "CAN",
        device: "Windows Desktop",
        browser: "Firefox",
        timestamp: "2026-07-16T15:00:00Z",
        conversationSummary: "Customer noted console error 'Uncaught ReferenceError: d3 is not defined' when trying to open the analytics performance tab. Aura analyzed the script loading failure, but was unable to fix code, escalated.",
        botHandleTimeSeconds: 140,
        usedArticles: ["Dashboard UI Blank Troubleshooting"],
        usedCoaching: [],
        csat: 4,
        messageCount: 7
      },
      zendeskTicket: {
        ticketId: "ZD-45014",
        group: "L1 Frontline Support",
        agentName: "John Connor",
        assignedDepartment: DepartmentName.L1_SUPPORT,
        status: "closed",
        firstResponseTimeMinutes: 10,
        agentHandleTimeMinutes: 25,
        resolutionTimeMinutes: 35,
        transfersCount: 1,
        slaPolicyName: "Enterprise Standard SLA",
        slaBreached: false,
        csat: 4,
        reopenedCount: 0
      },
      handoffs: [
        {
          fromDepartment: DepartmentName.AI_AGENT,
          toDepartment: DepartmentName.L1_SUPPORT,
          timestamp: "2026-07-16T15:02:00Z",
          durationMinutes: 10,
          reason: "UI console errors need frontline inspection"
        }
      ],
      voc: {
        customerSentiment: "Neutral",
        primaryComplaint: "Console error during D3 bundle initialization making charts blank.",
        verbatimFeedback: "Frontend bundle was re-compiled and solved by John immediately. Thank you.",
        painPointCategory: "UI Friction",
        themes: ["Console Error", "Blank Dashboard", "Fast Frontline Resolution"]
      }
    },
    {
      caseId: "CASE-1015",
      customerName: "SaaS Builders",
      companyName: "SaaS Builders Inc",
      customerTier: "Growth",
      arrImpactUsd: 28000,
      journeyStage: JourneyStageName.ONBOARDING,
      status: CaseStatus.RESOLVED_BY_AI,
      currentOwnerDepartment: DepartmentName.AI_AGENT,
      auraSession: {
        conversationId: "CONV-9025",
        topic: "Integration Sandbox",
        intent: "How to setup webhook signing keys",
        language: "en",
        country: "USA",
        device: "Macbook",
        browser: "Chrome",
        timestamp: "2026-07-18T11:00:00Z",
        conversationSummary: "Developer trying to secure webhook endpoints wanted to verify payload signatures. Aura provided customized code snippet in Node.js and Python showing HMAC-SHA256 signature calculation using current signing secret. Guided developer successfully.",
        botHandleTimeSeconds: 52,
        usedArticles: ["Webhook Signature Verification", "Security Best Practices Sandbox"],
        usedCoaching: [],
        csat: 5,
        messageCount: 3
      },
      zendeskTicket: null,
      handoffs: [],
      voc: {
        customerSentiment: "Positive",
        primaryComplaint: "None",
        verbatimFeedback: "Excellent coding instructions. The node signature verification snippet worked first try.",
        painPointCategory: "Integration Bug",
        themes: ["Webhook Security", "Developer Experience", "Accurate AI Snippet"]
      }
    }
  ];

  // Programmatically generate another 25 highly structured cases to make up 40 diverse records
  const tiers = ["Enterprise", "Mid-Market", "Growth", "Self-Serve"] as const;
  const stages = [JourneyStageName.DISCOVERY, JourneyStageName.ONBOARDING, JourneyStageName.PAYMENT, JourneyStageName.USAGE, JourneyStageName.RETENTION];
  const statuses = [
    CaseStatus.RESOLVED_BY_AI, 
    CaseStatus.RESOLVED_BY_HUMAN, 
    CaseStatus.IN_PROGRESS_HUMAN, 
    CaseStatus.ESCALATED,
    CaseStatus.REOPENED
  ];
  
  const paintPoints = ["Pricing", "Latency", "UI Friction", "Feature Gap", "Integration Bug", "Compliance Block"] as const;
  const companies = [
    "RetoolHub", "SupabaseGlobal", "HarnessIO", "SentryTech", "DatadogPartner", "LogDNA", "OktaGroup", "VercelBuild", "FigmaTeam", "WebflowDesign",
    "PostmanCloud", "HashiCorpOps", "SegmentData", "TwilioHub", "GitHubCo", "GitLabCorp", "AmplitudeLabs", "MixpanelPartner", "AtlassianCorp", "LinearBuild",
    "SnowflakeQuery", "ConfluentStream", "MongoDBGlobal", "ElasticCorp", "AlgoliaSearch"
  ];
  
  const auraIntents = [
    { topic: "Account Security", intent: "MFA Invalidation Error", summary: "Customer is unable to bypass the secondary authenticator due to moving phones. Aura triggered fallback MFA token validation procedure." },
    { topic: "API Performance", intent: "Rate Limit Exceeded Error 429", summary: "Customer hitting 429 rate limit ceilings on concurrent API loops. Aura explained default limits and checked sandbox allocations." },
    { topic: "Invoice Inquiry", intent: "Download Past Annual Invoices", summary: "Customer needs invoice PDFs from last fiscal year for auditors. Aura retrieved and served direct download links automatically." },
    { topic: "Compliance Check", intent: "SOC2 Compliance Status Document", summary: "Prospect wants a copy of SOC2 report and pen-test summary. Aura provided NDA agreement link and automated secure trust vault invitation." },
    { topic: "Product Feature", intent: "Does Platform support SAML SSO", summary: "Inquiry about SAML SSO setup with Azure AD. Aura served custom integration guide." },
    { topic: "Integrations", intent: "Salesforce CRM sync latency", summary: "Customer noted sync timing lag of 30 minutes in Salesforce records. Aura explained queue prioritization on standard tiers." }
  ];

  const zendeskAgents = ["Marc Fontaine", "Hans Gruber", "Emily Zhao", "Devon Miller", "Sarah Jenkins", "Devon Cole", "Lina Sterling"];
  const slaPolicies = ["Enterprise Mission Critical P1", "Enterprise Urgent Onboarding", "Enterprise Standard SLA", "Standard SLA - 4H RT", "Self-Serve Standard"];

  const complaints = [
    "Pricing plans are too complex for small projects, setup fees are high.",
    "API timeouts are occurring frequently on the Dublin server cluster during heavy traffic.",
    "Unable to locate the invoice download button on the modern dashboard billing section.",
    "SSO connection is throwing a generic SAML parsing failure without specific metadata logs.",
    "The importer keeps crashing on big CSV rows containing special Spanish accents.",
    "Need custom SLA penalty agreements before moving the production payment module live."
  ];

  for (let i = 0; i < 25; i++) {
    const idNum = 1016 + i;
    const caseId = `CASE-${idNum}`;
    const compName = companies[i % companies.length];
    const customerName = `${compName} Representative`;
    const tier = tiers[i % tiers.length];
    
    // Select stage and status conditionally to make it realistic (e.g. self-serve mostly AI, enterprise more escalated)
    let status = statuses[i % statuses.length];
    if (tier === "Self-Serve" && status !== CaseStatus.RESOLVED_BY_AI) {
      status = Math.random() > 0.4 ? CaseStatus.RESOLVED_BY_AI : CaseStatus.RESOLVED_BY_HUMAN;
    }
    if (tier === "Enterprise" && status === CaseStatus.RESOLVED_BY_AI) {
      status = Math.random() > 0.5 ? CaseStatus.RESOLVED_BY_HUMAN : CaseStatus.ESCALATED;
    }
    
    const journeyStage = stages[i % stages.length];
    
    // Dynamic ARR Impact
    let arrImpact = 240;
    if (tier === "Enterprise") arrImpact = 100000 + (i * 12500);
    else if (tier === "Mid-Market") arrImpact = 25000 + (i * 3100);
    else if (tier === "Growth") arrImpact = 6000 + (i * 900);
    
    // Aura details
    const auraIntent = auraIntents[i % auraIntents.length];
    const botTime = 30 + (i * 15);
    const csat = status === CaseStatus.RESOLVED_BY_AI ? (i % 2 === 0 ? 5 : 4) : (i % 2 === 0 ? 3 : 2);
    
    // Zendesk ticket details (if escalated/human)
    const isAiResolved = status === CaseStatus.RESOLVED_BY_AI;
    let zendeskTicket = null;
    let currentOwner = DepartmentName.AI_AGENT;
    let handoffsList: any[] = [];
    
    if (!isAiResolved) {
      const assignedDept = [
        DepartmentName.L1_SUPPORT, 
        DepartmentName.L2_SUPPORT, 
        DepartmentName.ENGINEERING, 
        DepartmentName.PAYMENTS, 
        DepartmentName.COMPLIANCE
      ][i % 5];
      
      currentOwner = assignedDept;
      
      const isSlaBreached = (tier === "Enterprise" || tier === "Mid-Market") && (i % 3 === 0);
      const transfers = i % 3;
      const resTime = isSlaBreached ? 2880 + (i * 120) : 60 + (i * 50);
      
      zendeskTicket = {
        ticketId: `ZD-450${idNum}`,
        group: `${assignedDept} Queue`,
        agentName: zendeskAgents[i % zendeskAgents.length],
        assignedDepartment: assignedDept,
        status: status === CaseStatus.RESOLVED_BY_HUMAN ? ("closed" as const) : ("open" as const),
        firstResponseTimeMinutes: 10 + (i * 8),
        agentHandleTimeMinutes: 15 + (i * 10),
        resolutionTimeMinutes: status === CaseStatus.RESOLVED_BY_HUMAN ? resTime : 0,
        transfersCount: transfers,
        slaPolicyName: slaPolicies[i % slaPolicies.length],
        slaBreached: isSlaBreached,
        csat: status === CaseStatus.RESOLVED_BY_HUMAN ? (i % 2 === 0 ? 5 : 4) : null,
        reopenedCount: i % 4 === 0 ? 1 : 0
      };
      
      handoffsList = [
        {
          fromDepartment: DepartmentName.AI_AGENT,
          toDepartment: DepartmentName.L1_SUPPORT,
          timestamp: "2026-07-18T10:00:00Z",
          durationMinutes: 10,
          reason: "Triage automation handover"
        }
      ];
      if (assignedDept !== DepartmentName.L1_SUPPORT) {
        handoffsList.push({
          fromDepartment: DepartmentName.L1_SUPPORT,
          toDepartment: assignedDept,
          timestamp: "2026-07-18T10:15:00Z",
          durationMinutes: 45,
          reason: `Escalated to specialized division: ${assignedDept}`
        });
      }
    }

    const vocSentiment = status === CaseStatus.RESOLVED_BY_AI ? ("Positive" as const) : (zendeskTicket?.slaBreached ? ("Frustrated" as const) : ("Neutral" as const));
    const point = paintPoints[i % paintPoints.length];
    const comp = complaints[i % complaints.length];

    baseCases.push({
      caseId,
      customerName,
      companyName: compName,
      customerTier: tier as any,
      arrImpactUsd: arrImpact,
      journeyStage,
      status,
      currentOwnerDepartment: currentOwner,
      auraSession: {
        conversationId: `CONV-90${idNum}`,
        topic: auraIntent.topic,
        intent: auraIntent.intent,
        language: i % 5 === 0 ? "de" : "en",
        country: ["USA", "DEU", "GBR", "SGP", "FRA"][i % 5],
        device: ["Macbook", "iPhone", "Windows Desktop", "Android Phone", "iPad"][i % 5],
        browser: ["Chrome", "Safari", "Edge", "Firefox", "Chrome Mobile"][i % 5],
        timestamp: `2026-07-18T12:${10 + i}:00Z`,
        conversationSummary: auraIntent.summary,
        botHandleTimeSeconds: botTime,
        usedArticles: [`Standard Documentation for ${auraIntent.topic}`, "General Settings Guide"],
        usedCoaching: i % 3 === 0 ? ["SaaS Empathy Framework"] : [],
        csat: csat,
        messageCount: 4 + (i % 3)
      },
      zendeskTicket,
      handoffs: handoffsList,
      voc: {
        customerSentiment: vocSentiment,
        primaryComplaint: comp,
        verbatimFeedback: `Regarding ${auraIntent.topic}: ${comp} The support has processed this through the queue.`,
        painPointCategory: point,
        themes: [`${auraIntent.topic} Issue`, `Tier ${tier} Feedback`, point]
      }
    });
  }

function enrichCaseLifecycleAndHandoffs(c: Partial<CustomerCase>, idNum: number): Partial<CustomerCase> {
  const isAiResolved = c.status === CaseStatus.RESOLVED_BY_AI;
  const isHumanResolved = c.status === CaseStatus.RESOLVED_BY_HUMAN;
  
  const initiatedAt = c.auraSession?.timestamp || new Date().toISOString();
  
  let resolvedAt: string | undefined = undefined;
  let resolutionTrigger: string | undefined = undefined;
  let resolutionMethod: "AI Automation" | "Specialist Solve" | "Escalation Terminated" | "System Auto-Close" | undefined = undefined;
  let resolutionCode: string | undefined = undefined;

  if (isAiResolved) {
    const handleSec = c.auraSession?.botHandleTimeSeconds || 60;
    const baseDate = new Date(initiatedAt);
    baseDate.setSeconds(baseDate.getSeconds() + handleSec);
    resolvedAt = baseDate.toISOString();
    resolutionTrigger = "aura.session.resolved";
    resolutionMethod = "AI Automation";
    resolutionCode = c.auraSession?.playbookName || "AuraDirectSolve";
  } else if (isHumanResolved && c.zendeskTicket) {
    const resMin = c.zendeskTicket.resolutionTimeMinutes || 120;
    const baseDate = new Date(initiatedAt);
    baseDate.setMinutes(baseDate.getMinutes() + resMin);
    resolvedAt = baseDate.toISOString();
    resolutionTrigger = "zendesk.ticket.solved";
    resolutionMethod = "Specialist Solve";
    resolutionCode = "ZD_RESOLVED_OK";
  }

  const lifecycle = {
    initiationTrigger: "aura.session.initiated",
    initiatedAt,
    initiationChannel: (c.customerTier === "Enterprise" ? "API Gateway" : "Aura Widget") as any,
    resolutionTrigger,
    resolvedAt,
    resolutionMethod,
    resolutionCode
  };

  const enrichedHandoffs: HandoffEvent[] = (c.handoffs || []).map((h, index) => {
    const hId = `HND-${idNum}-${index + 1}`;
    const fromDept = h.fromDepartment;
    const toDept = h.toDepartment;
    
    let slaLimitMinutes = 60;
    if (fromDept === DepartmentName.AI_AGENT) {
      slaLimitMinutes = 15;
    } else if (toDept === DepartmentName.ENGINEERING) {
      slaLimitMinutes = 240;
    } else if (toDept === DepartmentName.COMPLIANCE || toDept === DepartmentName.LEGAL) {
      slaLimitMinutes = 1440;
    }

    const duration = h.durationMinutes || 10;
    const isBreached = duration > slaLimitMinutes;
    const slaStatus = isBreached 
      ? "breached" 
      : (c.status === CaseStatus.RESOLVED_BY_AI || c.status === CaseStatus.RESOLVED_BY_HUMAN ? "met" : "active");

    const triggerEvent = fromDept === DepartmentName.AI_AGENT 
      ? "aura.handoff.initiated" 
      : "zendesk.ticket.transferred";

    return {
      handoffId: hId,
      fromDepartment: fromDept,
      toDepartment: toDept,
      timestamp: h.timestamp || initiatedAt,
      resolvedTimestamp: resolvedAt,
      durationMinutes: duration,
      reason: h.reason || "Operational escalation",
      slaLimitMinutes,
      slaStatus: slaStatus as any,
      transferTriggerEvent: triggerEvent,
      zendeskAuditId: `ZD-AUD-${idNum}-${index + 100}`,
      sourceAgentId: fromDept === DepartmentName.AI_AGENT ? "aura-bot" : (c.zendeskTicket?.agentName || "agent-l1"),
      destinationAgentId: toDept === DepartmentName.AI_AGENT ? "aura-bot" : (c.zendeskTicket?.agentName || "unassigned")
    };
  });

  return {
    ...c,
    lifecycle,
    handoffs: enrichedHandoffs
  };
}

  // Calculate computed values for ALL records
  return baseCases.map((c, index) => {
    const idNum = 1001 + index;
    const enriched = enrichCaseLifecycleAndHandoffs(c, idNum);
    const computed = calculateComputedMetrics(enriched);
    return {
      ...enriched,
      computed
    } as CustomerCase;
  });
}

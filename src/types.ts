/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum JourneyStageName {
  DISCOVERY = "Discovery",
  ONBOARDING = "Onboarding",
  PAYMENT = "Payment",
  USAGE = "Usage",
  RETENTION = "Retention"
}

export enum CaseStatus {
  RESOLVED_BY_AI = "Resolved by AI",
  RESOLVED_BY_HUMAN = "Resolved by Human",
  IN_PROGRESS_AI = "In Progress (AI)",
  IN_PROGRESS_HUMAN = "In Progress (Human)",
  ESCALATED = "Escalated",
  REOPENED = "Reopened"
}

export enum DepartmentName {
  AI_AGENT = "AI Agent (Aura)",
  L1_SUPPORT = "L1 Worker Support",
  L2_SUPPORT = "L2 Company Support",
  ENGINEERING = "Engineering",
  PRODUCT = "Product",
  PAYMENTS = "Payments & Billing",
  FINANCE = "Finance",
  COMPLIANCE = "Compliance & Risk",
  LEGAL = "Legal",
  OPERATIONS = "Operations"
}

export interface AuraSession {
  conversationId: string;
  topic: string;
  intent: string;
  language: string;
  country: string;
  device: string;
  browser: string;
  timestamp: string; // ISO String
  conversationSummary: string;
  botHandleTimeSeconds: number;
  usedArticles: string[];
  usedCoaching: string[];
  csat: number | null; // 1 to 5
  messageCount: number;
  playbookName?: string;
  playbookSuccess?: boolean;
}

export interface ZendeskTicket {
  ticketId: string;
  group: string;
  agentName: string;
  assignedDepartment: DepartmentName;
  status: "open" | "pending" | "hold" | "solved" | "closed";
  firstResponseTimeMinutes: number;
  agentHandleTimeMinutes: number;
  resolutionTimeMinutes: number;
  transfersCount: number;
  slaPolicyName: string;
  slaBreached: boolean;
  csat: number | null; // 1 to 5
  reopenedCount: number;
}

export interface HandoffEvent {
  handoffId: string;
  fromDepartment: DepartmentName;
  toDepartment: DepartmentName;
  timestamp: string; // ISO String
  resolvedTimestamp?: string; // ISO String
  durationMinutes: number;
  reason: string;
  slaLimitMinutes?: number;
  slaStatus: "met" | "breached" | "active" | "no_sla";
  transferTriggerEvent: string; // e.g. "aura.handoff.initiated" or "zendesk.ticket.transferred"
  zendeskAuditId?: string;
  sourceAgentId?: string;
  destinationAgentId?: string;
}

export interface CustomerCase {
  caseId: string;
  customerName: string;
  companyName: string;
  customerTier: "Enterprise" | "Mid-Market" | "Growth" | "Self-Serve";
  arrImpactUsd: number;
  journeyStage: JourneyStageName;
  status: CaseStatus;
  currentOwnerDepartment: DepartmentName;
  
  // Aura phase
  auraSession: AuraSession;
  
  // Zendesk phase (null if resolved by AI instantly)
  zendeskTicket: ZendeskTicket | null;
  
  // Internal Handoffs and Lifecycle Details
  handoffs: HandoffEvent[];
  
  // Initiation & Resolution Lifecycle details
  lifecycle: {
    initiationTrigger: string; // e.g. aura.session.initiated
    initiatedAt: string; // ISO String
    initiationChannel: "Aura Widget" | "API Gateway" | "Email Route" | "Zendesk Backfill";
    resolutionTrigger?: string; // e.g. zendesk.ticket.solved or aura.playbook.completed
    resolvedAt?: string; // ISO String
    resolutionMethod?: "AI Automation" | "Specialist Solve" | "Escalation Terminated" | "System Auto-Close";
    resolutionCode?: string;
  };
  
  // Voice of the Customer (VoC) details
  voc: {
    customerSentiment: "Positive" | "Neutral" | "Negative" | "Frustrated";
    primaryComplaint: string;
    painPointCategory: "Pricing" | "Latency" | "UI Friction" | "Feature Gap" | "Integration Bug" | "Compliance Block";
    verbatimFeedback: string;
    themes: string[];
  };

  // Composite Computed indicators
  computed: {
    customerExperienceIndex: number; // 0 to 100
    journeyHealthScore: number;      // 0 to 100
    customerFrictionScore: number;   // 0 to 100
    operationalComplexityScore: number; // 0 to 100
    caseComplexityScore: number;     // 1 to 5
    estimatedCostUsd: number;
    aiSavingsUsd: number;
  };
}

export interface ExecutiveKpis {
  customerExperienceIndex: number;
  totalCases: number;
  aiResolutionRate: number; // Percentage
  humanResolutionRate: number; // Percentage
  averageFrictionScore: number;
  businessCostUsd: number;
  arrAtRiskUsd: number;
  aiSavingsTotalUsd: number;
  slaComplianceRate: number; // Percentage
  averageResolutionTimeHours: number;
  totalTransfersCount: number;
}

export interface JourneyStageSummary {
  stage: JourneyStageName;
  volume: number;
  conversionRate: number; // Percentage
  dropOffRate: number; // Percentage
  escalationRate: number; // Percentage
  resolutionRate: number; // Percentage
  averageCsat: number;
  averageSentimentScore: number; // -1 to 1 or 0 to 100
  averageJourneyTimeHours: number;
  topIssues: string[];
  arrImpactUsd: number;
  journeyHealthScore: number;
}

export interface InsightsReport {
  id: string;
  title: string;
  evidence: string;
  rootCause: string;
  businessImpact: string;
  recommendedAction: string;
  estimatedRoi: string;
  confidenceLevel: "High" | "Medium" | "Low";
  impactCategory: "Revenue" | "Operations" | "CSAT" | "AI Performance";
  caseIds: string[];
}

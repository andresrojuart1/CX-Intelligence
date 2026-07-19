/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { computeAnalytics } from "./server/analytics.js";
import { GoogleGenAI } from "@google/genai";

// Lazy-initialize Gemini client to prevent server crashes on startup if key is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not defined in user secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON request body parser
  app.use(express.json());

  // 1. Backend REST API Endpoints

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Fetch full calculated operational analytics dashboards
  app.get("/api/analytics", (req, res) => {
    try {
      const data = computeAnalytics();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: "Failed to calculate analytics", details: err.message });
    }
  });

  // Fetch individual customer case details with audit history & VoC feedback
  app.get("/api/cases/:id", (req, res) => {
    try {
      const data = computeAnalytics();
      const targetCase = data.cases.find(c => c.caseId === req.params.id);
      if (targetCase) {
        res.json(targetCase);
      } else {
        res.status(404).json({ error: `Customer Case ${req.params.id} not found.` });
      }
    } catch (err: any) {
      res.status(500).json({ error: "Failed to retrieve case details", details: err.message });
    }
  });

  // Copilot reasoning endpoint powered by gemini-3.5-flash
  app.post("/api/copilot", async (req, res) => {
    const { prompt, chatHistory = [] } = req.body;

    if (!prompt) {
      res.status(400).json({ error: "Prompt is required." });
      return;
    }

    try {
      const data = computeAnalytics();
      const kpis = data.kpis;
      
      // Select 5 illustrative case summaries to supply as context
      const caseSummaries = data.cases.slice(0, 8).map(c => ({
        id: c.caseId,
        company: c.companyName,
        arr: c.arrImpactUsd,
        stage: c.journeyStage,
        status: c.status,
        friction: c.computed.customerFrictionScore,
        complaint: c.voc.primaryComplaint,
        sentiment: c.voc.customerSentiment
      }));

      const systemInstruction = `
You are the Executive Chief Operations Intelligence Officer & AI Copilot of our platform.
Your purpose is to answer complex natural language queries about customer case metrics, friction bottlenecks, journey dropoffs, and support team operations.

Here is the current real-time Semantic Analytics Layer of the company:
- Total Cases Logged: ${kpis.totalCases}
- Customer Experience Index (CXI): ${kpis.customerExperienceIndex}/100 (Goal: >85)
- AI Agent Containment Rate: ${kpis.aiResolutionRate}% (Directly resolved by Aura bot)
- Human Resolution Rate: ${kpis.humanResolutionRate}% (Resolved by Zendesk human teams)
- Average Customer Friction Score (CFS): ${kpis.averageFrictionScore}/100 (Lower is better)
- Total Support Costs: $${kpis.businessCostUsd} USD
- ARR Currently At-Risk: $${kpis.arrAtRiskUsd} USD (Due to escalation bottlenecks or severe frustration)
- Total AI Savings: $${kpis.aiSavingsTotalUsd} USD
- Zendesk SLA Compliance: ${kpis.slaComplianceRate}%
- Average Resolution Speed: ${kpis.averageResolutionTimeHours} hours
- Cross-Functional Team Transfers: ${kpis.totalTransfersCount} times

Here are 8 representative Customer Cases from the active backlog:
${JSON.stringify(caseSummaries, null, 2)}

Here are 4 critical insights from our Analytics Engine:
${JSON.stringify(data.insights, null, 2)}

Provide executive-grade, rigorous responses. Adhere strictly to these parameters:
1. Speak with professional authority, using human-centric labels and modern SaaS analytics principles.
2. Structure your response beautifully with markdown headings, bold terms, list items, or tables.
3. Be highly actionable: don't just state WHAT is happening, explain WHY it is happening and WHAT we should do next (priorities, estimated ROI).
4. If asked about a specific case or trend, map it to our journey structure (Aura -> Human Support -> Engineering -> Compliance -> Resolved).
      `;

      // Check if Gemini API key exists
      if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
        // Fallback rule-based mock reasoning if API key is not connected yet
        let fallbackResponse = `### [AI Copilot System Status: Connected (Local Analytics Mode)]\n\n`;
        fallbackResponse += `*To activate full Gemini-powered deep neural reasoning and custom Q&A, please connect your **GEMINI_API_KEY** under **Settings > Secrets**. Meanwhile, here is a localized, rule-based analysis of your query:*\n\n`;
        
        if (prompt.toLowerCase().includes("risk") || prompt.toLowerCase().includes("arr")) {
          fallbackResponse += `#### 🚨 Current ARR At Risk: **$${kpis.arrAtRiskUsd.toLocaleString()} USD**\n`;
          fallbackResponse += `This risk is clustered heavily inside the **Onboarding** and **Usage** journey stages:\n`;
          fallbackResponse += `1. **Merchant Onboarding KYC Blockers**: $145,000 ARR for *StripePayments Inc.* is locked in onboarding queue. **Compliance** backlog takes up to 48 hours to clear.\n`;
          fallbackResponse += `2. **API Timeout Latency**: European database latency is causing timeouts, threatening high-tier integrations like *Uber Freight*.\n\n`;
          fallbackResponse += `**Immediate Recommendation**: Approve the integration of OCR automated parsing in Aura to reduce compliance handoffs by 35%.`;
        } else if (prompt.toLowerCase().includes("containment") || prompt.toLowerCase().includes("ai") || prompt.toLowerCase().includes("savings")) {
          fallbackResponse += `#### 🤖 AI Experience Layer Performance (Aura)\n`;
          fallbackResponse += `- **Containment Rate**: **${kpis.aiResolutionRate}%**\n`;
          fallbackResponse += `- **AI Savings Total**: **$${kpis.aiSavingsTotalUsd.toLocaleString()} USD**\n`;
          fallbackResponse += `- **Playbook Success**: **${data.aiIntelligence.playbookSuccessRate}%**\n\n`;
          fallbackResponse += `**Analysis**: Containment is stellar for **Billing Auto-Refund** and **API Key Security Rotation** playbooks (achieving 92%+ automatic resolution). However, **SAML SSO Configuration** and **Custom EU VAT Invoice Customizations** are causing a massive 100% escalation rate.\n\n`;
          fallbackResponse += `**Recommendation**: Author self-serve VAT ID profile inputs to stop manual deal desk transfers.`;
        } else {
          fallbackResponse += `#### 📊 Operational Intelligence Overview\n`;
          fallbackResponse += `- **Customer Experience Index (CXI)**: **${kpis.customerExperienceIndex}/100**\n`;
          fallbackResponse += `- **Average Friction Score**: **${kpis.averageFrictionScore}/100**\n`;
          fallbackResponse += `- **Zendesk SLA Compliance**: **${kpis.slaComplianceRate}%**\n\n`;
          fallbackResponse += `We are seeing a high department friction score in **Compliance** and **Engineering** queues due to complex manual overrides and DB replica lag. Frontline L1 support is executing quickly (SLA compliance at ${kpis.slaComplianceRate}%), but cross-functional transfers (${kpis.totalTransfersCount}) are stalling cases.\n\n`;
          fallbackResponse += `How can I help you unpack these bottlenecks further? Ask me about 'ARR at risk' or 'Aura savings' to see detail.`;
        }

        res.json({ response: fallbackResponse });
        return;
      }

      // Query Gemini API
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          ...chatHistory.map((msg: any) => ({
            role: msg.role === "user" ? "user" : "model",
            parts: [{ text: msg.content }]
          })),
          { role: "user", parts: [{ text: prompt }] }
        ],
        config: {
          systemInstruction,
          temperature: 0.7,
        }
      });

      res.json({ response: response.text });
    } catch (err: any) {
      console.error("Gemini Copilot Error:", err);
      res.status(500).json({ error: "AI Copilot failed to process the request", details: err.message });
    }
  });


  // 2. Client Asset Serving and Vite Integration middleware

  if (process.env.NODE_ENV !== "production") {
    // Development server
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production server - serve built static assets from dist
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Bind to port 3000 on all interfaces
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Operating system running at http://localhost:${PORT}`);
  });
}

startServer();

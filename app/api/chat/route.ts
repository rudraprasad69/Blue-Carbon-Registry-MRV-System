import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const KNOWLEDGE_BASE = {
  general:
    "The Blue Carbon Registry is a decentralized platform running on blockchain to track, verify, and trade carbon credits specifically sourced from coastal/marine ecosystems (mangroves, seagrass, salt marshes, and kelp).",
  mrv:
    "Our Monitoring, Reporting, and Verification (MRV) system ingests data from Satellite Imagery (NDVI/EVI/SAR), Drone LiDAR, and real-time IoT sensors to calculate carbon biomass, VM0033 sediment carbon, and non-CO2 fluxes continuously instead of relying on slow annual audits.",
  blockchain:
    "We utilize Smart Contracts (CarbonCredit, CarbonCreditIssuer, and CarbonMarketplace). Once a >=70% confidence & >=80% readiness threshold is met, ERC-20 BCC tokens are issued representing 1 ton of CO2e with verifiable on-chain retirement.",
  token:
    "Credits are tokenized as BCC assets with project provenance, ICVCM Core Carbon Principle (CCP) tags, and Paris Agreement Article 6 tracking—traceable from generation to permanent retirement.",
  ai:
    "The system's AI/ML engine combines ensemble biomass estimation, OLS trend forecasting, ARIMA/PROPHET/LSTM projections, and Z-score / isolation-distance anomaly detection to prevent fraud and spot ecosystem degradation early.",
  roles:
    "We support Buyers, Project Developers, Local Coastal Communities (25% vested benefit split), Regulators, and System Admins. Switch roles using the Account Selector in the sidebar.",
  design:
    "The platform pairs a 'Regal & Deep' light stakeholder portal (Deep Navy, Cream, Burnt Gold) with Dark Slate & Emerald analytical suites for trading and telemetry.",
};

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { messages } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Invalid message format: non-empty messages array required." },
        { status: 400 }
      );
    }

    const lastEntry = messages[messages.length - 1];
    const rawText = typeof lastEntry?.text === "string" ? lastEntry.text.trim() : "";
    if (!rawText) {
      return NextResponse.json(
        { error: "Message text cannot be empty." },
        { status: 400 }
      );
    }

    // Live Gemini inference when GEMINI_API_KEY is configured, with seamless local fallback
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
        const contextPrompt = [
          "You are the Blue Carbon Registry & MRV System Assistant.",
          "Answer concisely using accurate blue carbon (Verra VM0033, ICVCM CCP, Article 6) and platform details.",
          `Context summary: ${Object.values(KNOWLEDGE_BASE).join(" ")}`,
          `User question: ${rawText}`,
        ].join("\n\n");
        const result = await model.generateContent(contextPrompt);
        const liveText = result.response.text();
        if (liveText) {
          return NextResponse.json({ reply: liveText, mode: "gemini-live" });
        }
      } catch (geminiError) {
        console.warn("Gemini fallback to local inference:", geminiError);
      }
    }

    const latestMessage = rawText.toLowerCase();
    await delay(250);

    let reply =
      "As the Registry Assistant, I can help with Blue Carbon MRV monitoring, Verra VM0033 / ICVCM CCP compliance, Smart Contracts, Token Trading, or Stakeholder Roles. What would you like to explore?";

    if (
      latestMessage.includes("blockchain") ||
      latestMessage.includes("smart contract") ||
      latestMessage.includes("erc")
    ) {
      reply = `**Blockchain Integration:**\n\n${KNOWLEDGE_BASE.blockchain}\n\n${KNOWLEDGE_BASE.token}`;
    } else if (
      latestMessage.includes("mrv") ||
      latestMessage.includes("satellite") ||
      latestMessage.includes("drone") ||
      latestMessage.includes("monitor") ||
      latestMessage.includes("vm0033")
    ) {
      reply = `**Advanced MRV Monitoring:**\n\n${KNOWLEDGE_BASE.mrv}\n\n${KNOWLEDGE_BASE.ai}`;
    } else if (
      latestMessage.includes("role") ||
      latestMessage.includes("developer") ||
      latestMessage.includes("community")
    ) {
      reply = `**Stakeholder Roles:**\n\n${KNOWLEDGE_BASE.roles}`;
    } else if (
      latestMessage.includes("design") ||
      latestMessage.includes("color") ||
      latestMessage.includes("theme")
    ) {
      reply = `**System Interface:**\n\n${KNOWLEDGE_BASE.design}`;
    } else if (
      latestMessage.includes("blue carbon") ||
      latestMessage.includes("what is") ||
      latestMessage.includes("icvcm") ||
      latestMessage.includes("article 6")
    ) {
      reply = `**Executive Overview:**\n\n${KNOWLEDGE_BASE.general}\n\n${KNOWLEDGE_BASE.token}`;
    } else if (latestMessage.includes("hello") || latestMessage.includes("hi")) {
      reply =
        "Hello! I am the Registry Assistant. How can I help you navigate the Blue Carbon project infrastructure today? You can ask me about MRV systems, Smart Contracts, VM0033 compliance, or Token Trading.";
    }

    return NextResponse.json({ reply, mode: "local-simulation" });
  } catch (error) {
    console.error("Chat route error:", error);
    return NextResponse.json(
      { error: "Failed to process chat message." },
      { status: 500 }
    );
  }
}

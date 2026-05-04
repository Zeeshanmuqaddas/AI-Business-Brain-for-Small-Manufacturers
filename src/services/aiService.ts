import { GoogleGenAI, Type } from "@google/genai";
import { LeadAnalysis } from "../types";

export async function analyzeCustomerMessage(message: string): Promise<LeadAnalysis> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY environment variable");
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
You are an expert AI business assistant for a small manufacturing business (e.g., garments, textiles, uniforms).
Analyze the following customer message and assess if it is a lead, what their intent is, the urgency, and extract key entities.
Estimate the potential order value in USD based on context (e.g., uniforms might be $15-$30 each). Give a logical range and briefly state reasoning in the same string if possible, or just the range if not.
Generate a polite, sales-focused professional reply (with a call-to-action).

Message to analyze:
"""
${message}
"""
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      temperature: 0.2, // Low temperature for more deterministic analysis
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          is_lead: { type: Type.BOOLEAN, description: "Is this a real business lead?" },
          confidence: { type: Type.INTEGER, description: "Confidence score 0-100%" },
          intent: { type: Type.STRING, description: "Short intent description (e.g., Bulk Order, Inquiry, Spam, Job Request)" },
          urgency: { type: Type.STRING, description: "Urgency: High, Medium, or Low" },
          estimated_value: { type: Type.STRING, description: "Estimate potential deal size in USD, e.g. '$5,000 - $10,000'" },
          lead_score: { type: Type.INTEGER, description: "Lead score from 0-100" },
          priority: { 
            type: Type.STRING, 
            description: "Detailed label",
            enum: ["High Value Lead", "Medium Lead", "Low Priority"] 
          },
          entities: {
            type: Type.OBJECT,
            properties: {
              company: { type: Type.STRING, description: "Company Name if mentioned, or 'Unknown'" },
              product: { type: Type.STRING, description: "Product Type (e.g., uniforms, shirts), or 'Unknown'" },
              quantity: { type: Type.STRING, description: "Quantity if mentioned, or 'Unknown'" },
              location: { type: Type.STRING, description: "Location if mentioned, or 'Unknown'" }
            }
          },
          reply: { type: Type.STRING, description: "Generated professional sales-focused reply with CTA" }
        },
        required: ["is_lead", "confidence", "intent", "urgency", "estimated_value", "lead_score", "priority", "entities", "reply"]
      }
    }
  });

  if (!response.text) {
    throw new Error("Failed to generate analysis.");
  }

  return JSON.parse(response.text) as LeadAnalysis;
}

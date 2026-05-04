export interface ExtractedEntities {
  company?: string;
  product?: string;
  quantity?: string;
  location?: string;
}

export interface LeadAnalysis {
  is_lead: boolean;
  confidence: number;
  intent: string;
  urgency: string;
  estimated_value: string;
  lead_score: number;
  priority: "High Value Lead" | "Medium Lead" | "Low Priority";
  entities: ExtractedEntities;
  reply: string;
}

export interface HistoricalLead extends LeadAnalysis {
  id: string;
  originalMessage: string;
  timestamp: string;
}

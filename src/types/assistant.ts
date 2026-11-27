export type AssistantTopic =
  | 'winter-smog'
  | 'family-protection'
  | 'indoor-pollution'
  | 'ventilation'
  | 'exercise'
  | 'commuting'
  | 'household-emissions'
  | 'general';

export interface AssistantContext {
  location: string;
  aqi: number;
  pm25: number;
  childrenCount: number;
  elderlyCount: number;
  transportMode: string;
  cookingMethod: string;
  hasAirPurifier: boolean;
}

export interface AssistantInsight {
  action: string;
  reasoning: string;
  benefit: string;
  limitation: string;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: number;
  insight?: AssistantInsight;
  topic?: AssistantTopic;
  /** Always true: every answer is produced by the local mock engine. */
  isSimulated?: boolean;
}

export interface AssistantEngineResult {
  text: string;
  insight: AssistantInsight;
  topic: AssistantTopic;
  followUps: string[];
  /** 0-1 confidence of the keyword match performed by the local engine. */
  confidence: number;
}

export interface AssistantEngineError {
  message: string;
  code: 'EMPTY_QUERY' | 'QUERY_TOO_LONG' | 'ENGINE_FAILURE';
}

// types/index.ts
export interface Activate {
  isActive: boolean;
}
export type QueryType = 
  | 'SELECT' 
  | 'INSERT' 
  | 'UPDATE' 
  | 'DELETE' 
  | 'TRUNCATE' 
  | 'DROP' 
  | 'ALTER' 
  | 'UNKNOWN';

export type RiskLevel = 
  | 'SAFE' 
  | 'LOW' 
  | 'MEDIUM' 
  | 'HIGH' 
  | 'CRITICAL';

export interface QueryAnalysis {
  type: QueryType;
  isDestructive: boolean;
  riskLevel: RiskLevel;
  affectedTables: string[];
  hasWhereClause: boolean;
  hasJoins: boolean;
  estimatedImpact: string;
  warnings: string[];
  originalQuery: string;
}

export interface AIAnalysisResult {
  explanation: string;
  pros: string[];
  cons: string[];
  suggestions: string[];
  loading: boolean;
  error?: string;
}

export interface DialogState {
  isOpen: boolean;
  analysis: QueryAnalysis | null;
  aiAnalysis: AIAnalysisResult | null;
}

export interface GuardianConfig {
  enableAI: boolean;
  apiKey?: string;
  autoBlockCritical: boolean;
}

export type DialogCallback = () => void;
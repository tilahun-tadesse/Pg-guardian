// utils/aiAnalyzer.ts
import type { QueryAnalysis, AIAnalysisResult } from '@/types';
import { GEMINI_CONFIG, ERROR_MESSAGES, TIMING } from './constants';
import { AIPromptBuilder } from './aiPromptBuilder';
import { AIResponseParser } from './aiResponseParser';
import { GoogleGenerativeAI } from "@google/generative-ai";
export class AIAnalyzer {
  private apiKey: string;
  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  /**
   * Analyze SQL query using Gemini AI
   */
  async analyzeQuery(
    query: string,
    basicAnalysis: QueryAnalysis
  ): Promise<AIAnalysisResult> {
    if (!this.apiKey) {
      return this.createErrorResult(ERROR_MESSAGES.NO_API_KEY);
    }

    try {
      const prompt = AIPromptBuilder.build(query, basicAnalysis);
      const response = await this.callGeminiAPI(prompt);
      return AIResponseParser.parse(response);
    } catch (error) {
      console.error('AI Analysis failed:', error);
      return this.createErrorResult(
        error instanceof Error ? error.message : ERROR_MESSAGES.AI_UNAVAILABLE
      );
    }
  }

  /**
   * Call Gemini API with timeout
   */
  private async callGeminiAPI(prompt: string): Promise<string> {
      const  genAI = new GoogleGenerativeAI(this.apiKey);
     
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMING.AI_REQUEST_TIMEOUT);

    try {
      const model = genAI.getGenerativeModel({ 
        model: "gemini-2.5-flash",
        generationConfig: {
          temperature: 0.3,
        }

      });
      
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      clearTimeout(timeoutId);
      return text;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Request timeout - please try again');
      }
      throw error;
    }
  }
  /**
   * Create error result
   */
  private createErrorResult(errorMessage: string): AIAnalysisResult {
    return {
      explanation: ERROR_MESSAGES.AI_UNAVAILABLE,
      pros: [],
      cons: [],
      suggestions: [],
      loading: false,
      error: errorMessage,
    };
  }

  /**
   * Check if API key is configured
   */
  static hasApiKey(): boolean {
    return !!import.meta.env.VITE_GEMINI_API_KEY;
  }

  /**
   * Get API key from environment
   */
  static getApiKey(): string {
    return import.meta.env.VITE_GEMINI_API_KEY || '';
  }
}

/**
 * Export singleton instance if API key exists
 */
export const aiAnalyzer = AIAnalyzer.hasApiKey() 
  ? new AIAnalyzer(AIAnalyzer.getApiKey())
  : null;
// utils/aiResponseParser.ts
import type { AIAnalysisResult } from '@/types';

export class AIResponseParser {
  /**
   * Parse AI response into structured format
   */
  static parse(response: string): AIAnalysisResult {
    const result: AIAnalysisResult = {
      explanation: '',
      pros: [],
      cons: [],
      suggestions: [],
      loading: false,
    };

    result.explanation = this.extractSection(response, 'EXPLANATION', ['PROS']);
    result.pros = this.extractList(response, 'PROS', ['CONS']);
    result.cons = this.extractList(response, 'CONS', ['SUGGESTIONS']);
    result.suggestions = this.extractList(response, 'SUGGESTIONS', []);

    return result;
  }

  /**
   * Extract a text section from response
   */
  private static extractSection(
    text: string,
    sectionName: string,
    nextSections: string[]
  ): string {
    const pattern = this.buildSectionPattern(sectionName, nextSections);
    const match = text.match(pattern);
    return match ? match[1].trim() : '';
  }

  /**
   * Extract a list section from response
   */
  private static extractList(
    text: string,
    sectionName: string,
    nextSections: string[]
  ): string[] {
    const pattern = this.buildSectionPattern(sectionName, nextSections);
    const match = text.match(pattern);
    
    if (!match) return [];

    return this.parseListItems(match[1]);
  }

  /**
   * Build regex pattern to extract section
   */
  private static buildSectionPattern(
    sectionName: string,
    nextSections: string[]
  ): RegExp {
    const nextPattern = nextSections.length > 0 
      ? `(?=${nextSections.join(':|')}:|$)`
      : '$';
    
    return new RegExp(`${sectionName}:\\s*(.+?)${nextPattern}`, 's');
  }

  /**
   * Parse list items from markdown-style list
   */
  private static parseListItems(text: string): string[] {
    return text
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.startsWith('-') || line.match(/^\d+\./))
      .map(line => line.replace(/^[-\d.]+\s*/, '').trim())
      .filter(line => line.length > 0);
  }
}
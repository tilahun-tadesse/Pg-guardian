// utils/queryAnalyzer.ts
import type { QueryAnalysis } from '@/types';
import { QueryParser } from './queryParser';
import { RiskCalculator } from './riskCalculator';

export class QueryAnalyzer {
  private parser: QueryParser;

  constructor(query: string) {
    this.parser = new QueryParser(query);
  }

  /**
   * Analyze the SQL query and return comprehensive analysis
   */
  analyze(): QueryAnalysis {
    const type = this.parser.detectType();
    const affectedTables = this.parser.extractTables();
    const hasWhereClause = this.parser.hasWhereClause();
    const hasJoins = this.parser.hasJoinClause();
    
    const isDestructive = RiskCalculator.isDestructive(type);
    const riskLevel = RiskCalculator.calculate(type, hasWhereClause, hasJoins);
    const warnings = RiskCalculator.generateWarnings(type, hasWhereClause, hasJoins);
    const estimatedImpact = RiskCalculator.estimateImpact(type, hasWhereClause, affectedTables);

    return {
      type,
      isDestructive,
      riskLevel,
      affectedTables,
      hasWhereClause,
      hasJoins,
      estimatedImpact,
      warnings,
      originalQuery: this.parser.getOriginalQuery(),
    };
  }
}
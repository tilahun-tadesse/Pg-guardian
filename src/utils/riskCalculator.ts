// utils/riskCalculator.ts
import type { QueryType, RiskLevel } from '@/types';
import { QUERY_PATTERNS } from './constants';

export class RiskCalculator {
  /**
   * Check if query type is destructive
   */
  static isDestructive(type: QueryType): boolean {
    return QUERY_PATTERNS.DESTRUCTIVE_TYPES.includes(type);
  }

  /**
   * Calculate risk level based on query characteristics
   */
  static calculate(
    type: QueryType,
    hasWhere: boolean,
    hasJoins: boolean
  ): RiskLevel {
    // Critical risks
    if (type === 'DROP') return 'CRITICAL';
    if (type === 'TRUNCATE') return 'CRITICAL';
    if (type === 'DELETE' && !hasWhere) return 'CRITICAL';

    // High risks
    if (type === 'UPDATE' && !hasWhere) return 'HIGH';
    if (type === 'DELETE' && hasJoins) return 'HIGH';

    // Medium risks
    if (type === 'UPDATE' && hasJoins) return 'MEDIUM';
    if (type === 'DELETE' && hasWhere) return 'MEDIUM';
    if (type === 'ALTER') return 'MEDIUM';

    // Low risks
    if (type === 'UPDATE' && hasWhere) return 'LOW';

    // Safe
    return 'SAFE';
  }

  /**
   * Generate warnings based on query analysis
   */
  static generateWarnings(
    type: QueryType,
    hasWhere: boolean,
    hasJoins: boolean
  ): string[] {
    const warnings: string[] = [];

    if ((type === 'DELETE' || type === 'UPDATE') && !hasWhere) {
      warnings.push('⚠️ No WHERE clause detected - ALL ROWS will be affected!');
    }

    if (type === 'TRUNCATE') {
      warnings.push('⚠️ TRUNCATE will delete ALL data and cannot be rolled back easily!');
    }

    if (type === 'DROP') {
      warnings.push('🚨 DROP will permanently delete the table/database!');
    }

    if (hasJoins && (type === 'DELETE' || type === 'UPDATE')) {
      warnings.push('⚠️ Query involves JOINs - multiple tables may be affected!');
    }

    return warnings;
  }

  /**
   * Estimate the impact of the query
   */
  static estimateImpact(
    type: QueryType,
    hasWhere: boolean,
    tables: string[]
  ): string {
    const tableList = tables.length > 0 ? tables.join(', ') : 'Unknown tables';

    if (type === 'DROP') {
      return `Will permanently delete: ${tableList}`;
    }

    if (type === 'TRUNCATE') {
      return `Will delete ALL rows from: ${tableList}`;
    }

    if (!hasWhere) {
      return `Will affect ALL rows in: ${tableList}`;
    }

    return `Will affect rows in: ${tableList} (with conditions)`;
  }
}
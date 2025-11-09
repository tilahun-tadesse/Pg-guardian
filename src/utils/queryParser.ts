// utils/queryParser.ts
import type { QueryType } from '@/types';
import { QUERY_PATTERNS } from './constants';

export class QueryParser {
  private query: string;

  constructor(query: string) {
    this.query = query.trim().toUpperCase();
  }

  /**
   * Detect the type of SQL query
   */
  detectType(): QueryType {
    const typeMap: Record<string, QueryType> = {
      SELECT: 'SELECT',
      INSERT: 'INSERT',
      UPDATE: 'UPDATE',
      DELETE: 'DELETE',
      TRUNCATE: 'TRUNCATE',
      DROP: 'DROP',
      ALTER: 'ALTER',
    };

    for (const [keyword, type] of Object.entries(typeMap)) {
      if (this.query.startsWith(keyword)) {
        return type;
      }
    }

    return 'UNKNOWN';
  }

  /**
   * Extract table names from query
   */
  extractTables(): string[] {
    const tables: string[] = [];

    for (const pattern of QUERY_PATTERNS.TABLE_EXTRACTION) {
      let match;
      // Reset lastIndex for global regex
      pattern.lastIndex = 0;
      
      while ((match = pattern.exec(this.query)) !== null) {
        tables.push(match[1].toLowerCase());
      }
    }

    // Remove duplicates
    return [...new Set(tables)];
  }

  /**
   * Check if query has WHERE clause
   */
  hasWhereClause(): boolean {
    return QUERY_PATTERNS.WHERE_CLAUSE.test(this.query);
  }

  /**
   * Check if query has JOIN clause
   */
  hasJoinClause(): boolean {
    return QUERY_PATTERNS.JOIN_CLAUSE.test(this.query);
  }

  /**
   * Get the original query (not uppercase)
   */
  getOriginalQuery(): string {
    return this.query;
  }
}
// utils/aiPromptBuilder.ts
import type { QueryAnalysis } from '@/types';

export class AIPromptBuilder {
  /**
   * Build comprehensive prompt for AI analysis
   */
  static build(query: string, analysis: QueryAnalysis): string {
    return `You are a PostgreSQL expert. Analyze this SQL query and provide detailed insights.

**Query:**
\`\`\`sql
${query}
\`\`\`

**Basic Analysis:**
- Type: ${analysis.type}
- Risk Level: ${analysis.riskLevel}
- Affected Tables: ${analysis.affectedTables.join(', ') || 'None'}
- Has WHERE clause: ${analysis.hasWhereClause ? 'Yes' : 'No'}
- Has JOINs: ${analysis.hasJoins ? 'Yes' : 'No'}
- Warnings: ${analysis.warnings.join('; ') || 'None'}

Please provide:
1. **EXPLANATION**: A clear explanation of what this query does and why it's ${analysis.riskLevel} risk ()
2. **PROS**:  advantages or valid use cases for this query
3. **CONS**:  risks or disadvantages
4. **SUGGESTIONS**:  actionable recommendations to make it safer

Format your response EXACTLY like this:
EXPLANATION: [your explanation]
PROS:
- [pro 1]
- [pro 2]
CONS:
- [con 1]
- [con 2]
SUGGESTIONS:
- [suggestion 1]
- [suggestion 2]`;
  }
}
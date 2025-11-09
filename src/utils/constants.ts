// utils/constants.ts

export const PGADMIN_PATTERNS = {
  URL_PATTERNS: ['pgadmin', '/browser/'],
  TITLE_PATTERNS: ['pgadmin'],
  EXECUTE_LABELS: ['Execute script', 'Execute query'],
  PLAY_ICON_PATH: 'M8 6.82v10.36c0 .79.87 1.27 1.54.84l8.14-5.18c.62-.39.62-1.29 0-1.69L9.54 5.98C8.87 5.55 8 6.03 8 6.82',
} as const;

export const QUERY_PATTERNS = {
  DESTRUCTIVE_TYPES: ['DELETE', 'UPDATE', 'TRUNCATE', 'DROP', 'ALTER'],
  TABLE_EXTRACTION: [
    /(?:FROM|UPDATE|DELETE\s+FROM|TRUNCATE\s+TABLE?|DROP\s+TABLE)\s+([a-zA-Z_][a-zA-Z0-9_]*(?:\.[a-zA-Z_][a-zA-Z0-9_]*)?)/gi,
    /(?:JOIN)\s+([a-zA-Z_][a-zA-Z0-9_]*(?:\.[a-zA-Z_][a-zA-Z0-9_]*)?)/gi,
  ],
  WHERE_CLAUSE: /\bWHERE\b/i,
  JOIN_CLAUSE: /\b(INNER|LEFT|RIGHT|FULL|CROSS)?\s*JOIN\b/i,
} as const;

export const TIMING = {
  BUTTON_SEARCH_TIMEOUT: 60000, // 60 seconds
  BUTTON_SEARCH_INTERVAL: 500, // Check every 500ms
  EXECUTION_FLAG_RESET: 100, // Reset allowExecution after 100ms
  AI_REQUEST_TIMEOUT: 10000, // 10 seconds for AI
} as const;

export const GEMINI_CONFIG = {
  BASE_URL: 'https://generativelanguage.googleapis.com/v1beta/models',
  MODEL: 'gemini-1.5-flash',
  TEMPERATURE: 0.3,
  MAX_OUTPUT_TOKENS: 500,
} as const;

export const STORAGE = {
   STORAGE_KEY : 'pgGuardianActive'
}
export const ERROR_MESSAGES = {
  NOT_PGADMIN: '❌ Not PgAdmin',
  BUTTON_NOT_FOUND: '⚠️ Could not find execute button',
  EMPTY_QUERY: '⚠️ Empty query',
  AI_UNAVAILABLE: 'AI analysis unavailable',
  NO_API_KEY: 'Gemini API key not configured',
} as const;

export const LOG_MESSAGES = {
  ACTIVATED: '🛡️ PgAdmin Query Guardian activated',
  DETECTED: '✅ PgAdmin detected!',
  SEARCHING: '⏳ Searching for execute button...',
  FOUND: '🎯 Execute button found!',
  INTERCEPTED: '🚨 Click intercepted!',
  ALLOWING: '🔓 Allowing execution',
  BLOCKING: '🛑 BLOCKING - needs confirmation',
  SAFE_QUERY: '✅ Safe query - allowing',
  ACTIVE: '✅ Guardian active and protecting!',
} as const;
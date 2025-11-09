import { PgAdminDetector } from '@/utils/pgadminDetector';
import { QueryAnalyzer } from '@/utils/queryAnalyzer';
import { aiAnalyzer } from '@/utils/aiAnalyzer';
import type { QueryAnalysis, AIAnalysisResult, DialogCallback } from '@/types';
import { LOG_MESSAGES, ERROR_MESSAGES } from '@/utils/constants';

export interface InterceptorCallbacks {
  onSafeQuery: (callback: DialogCallback) => void;
  onDangerousQuery: (
    analysis: QueryAnalysis,
    aiAnalysis: AIAnalysisResult | null,
    callback: DialogCallback
  ) => void;
  isExecutionAllowed: () => boolean;
  allowExecution: () => void;
  denyExecution: () => void;
}

export function useQueryInterceptor(callbacks: InterceptorCallbacks) {
  let currentButton: HTMLButtonElement | null = null;
  let isActive = true;

  /**
   * Handle click event
   */
  const handleClick = async (e: MouseEvent): Promise<void> => {
    // Check if interceptor is active
    if (!isActive) {
      console.log('🔕 Interceptor disabled, allowing query through');
      return; // Let the event propagate normally
    }

    console.log('🖱️ Click detected');
    const button = e.currentTarget as HTMLButtonElement;
    
    if (!button) {
      console.warn('⚠️ No button found in event');
      return;
    }

    console.log('🖱️ Click detected on:', button);

    // Check if already allowed
    if (callbacks.isExecutionAllowed()) {
      console.log(LOG_MESSAGES.ALLOWING);
      callbacks.denyExecution();
      return;
    }

    console.log(LOG_MESSAGES.INTERCEPTED);

    // Stop the event from reaching pgAdmin
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    // Get query text
    const query = getQueryText();
    if (!query) {
      console.log(ERROR_MESSAGES.EMPTY_QUERY);
      return;
    }
    
    console.log('📝 Query:', query.substring(0, 50) + '...');

    // Analyze query
    const analysis = analyzeQuery(query);

    // Determine action
    if (shouldBlock(analysis)) {
      handleDangerousQuery(analysis, null, button);
     
      // Load AI analysis in background
      getAIAnalysis(query, analysis).then(aiAnalysis => {
        if (aiAnalysis && !aiAnalysis.error) {
          callbacks.onDangerousQuery(analysis, aiAnalysis, () => {
            callbacks.allowExecution();
            button.click();
          });
        }
      }).catch(error => {
        console.error('AI analysis failed:', error);
      });
    } else {
      console.log('✅ Safe query', LOG_MESSAGES.ALLOWING);
      handleSafeQuery(button);
    }
  };

  /**
   * Setup click interception on execute button
   */
  const setup = (executeBtn: HTMLButtonElement): void => {
    console.log('🎯 Setting up interceptor on button:',);
    
    // Remove previous listener if exists
    if (currentButton) {
      currentButton.removeEventListener('click', handleClick, true);
    }
    
    currentButton = executeBtn;
    executeBtn.addEventListener('click', handleClick, true); // Use capture phase
    console.log('✅ Query interceptor attached');
  };

  /**
   * Remove click interception
   */
  const teardown = (): void => {
    if (currentButton) {
      console.log('🔧 Removing interceptor from button');
      currentButton.removeEventListener('click', handleClick, true);
      currentButton = null;
    }
  };

  /**
   * Enable the interceptor
   */
  const enable = (): void => {
    isActive = true;
    console.log('🟢 Interceptor enabled');
  };

  /**
   * Disable the interceptor (let queries through)
   */
  const disable = (): void => {
    isActive = false;
    console.log('🔴 Interceptor disabled');
  };

  /**
   * Get query text from editor
   */
  const getQueryText = (): string => {
    const editor = PgAdminDetector.findQueryEditor();
    return editor ? PgAdminDetector.getQueryText(editor) : '';
  };

  /**
   * Analyze query
   */
  const analyzeQuery = (query: string): QueryAnalysis => {
    const analyzer = new QueryAnalyzer(query);
    return analyzer.analyze();
  };

  /**
   * Get AI analysis if available
   */
  const getAIAnalysis = async (
    query: string,
    analysis: QueryAnalysis
  ): Promise<AIAnalysisResult | null> => {
    if (!aiAnalyzer) return null;

    try {
      return await aiAnalyzer.analyzeQuery(query, analysis);
    } catch (error) {
      console.error('AI analysis failed:', error);
      return null;
    }
  };

  /**
   * Determine if query should be blocked
   */
  const shouldBlock = (analysis: QueryAnalysis): boolean => {
    return analysis.isDestructive && analysis.riskLevel !== 'SAFE';
  };

  /**
   * Handle dangerous query
   */
  const handleDangerousQuery = (
    analysis: QueryAnalysis,
    aiAnalysis: AIAnalysisResult | null,
    button: HTMLButtonElement
  ): void => {
    console.log(LOG_MESSAGES.BLOCKING);

    callbacks.onDangerousQuery(analysis, aiAnalysis, () => {
      console.log('🔓 Executing after confirmation');
      callbacks.allowExecution();
      button.click();
    });
  };

  /**
   * Handle safe query
   */
  const handleSafeQuery = (button: HTMLButtonElement): void => {
    console.log(LOG_MESSAGES.SAFE_QUERY);

    callbacks.onSafeQuery(() => {
      callbacks.allowExecution();
      button.click();
    });
  };

  return {
    setup,
    teardown,
    enable,
    disable,
  };
}
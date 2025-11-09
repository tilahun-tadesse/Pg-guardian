// composables/useExecutionGuard.ts
import { ref } from 'vue';
import { TIMING } from '@/utils/constants';

export function useExecutionGuard() {
  const allowExecution = ref(false);
  let resetTimeoutId: number | null = null;

  /**
   * Grant permission for one execution
   */
  const allow = (): void => {
    allowExecution.value = true;
    console.log('🔓 Execution allowed');

    // Auto-reset after timeout as safety measure
    if (resetTimeoutId) {
      clearTimeout(resetTimeoutId);
    }
    resetTimeoutId = window.setTimeout(() => {
      allowExecution.value = false;
      console.log('🔒 Auto-reset execution permission');
    }, TIMING.EXECUTION_FLAG_RESET);
  };

  /**
   * Revoke permission
   */
  const deny = (): void => {
    allowExecution.value = false;
    if (resetTimeoutId) {
      clearTimeout(resetTimeoutId);
      resetTimeoutId = null;
    }
  };

  /**
   * Check if execution is allowed
   */
  const isAllowed = (): boolean => {
    return allowExecution.value;
  };

  /**
   * Cleanup
   */
  const cleanup = (): void => {
    if (resetTimeoutId) {
      clearTimeout(resetTimeoutId);
    }
  };

  return {
    allow,
    deny,
    isAllowed,
    cleanup,
  };
}
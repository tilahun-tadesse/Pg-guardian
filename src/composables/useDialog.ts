// composables/useDialog.ts
import { createApp } from 'vue';
import type { App } from 'vue';
import QueryConfirmDialog from '@/components/queryConfirmDialog.vue';
import type { QueryAnalysis, AIAnalysisResult, DialogCallback } from '@/types';

export function useDialog() {
  let dialogApp: App | null = null;
  let dialogContainer: HTMLDivElement | null = null;
  let pendingExecution: DialogCallback | null = null;

  /**
   * Initialize dialog (lazy loading)
   */
  const init = (onConfirm: DialogCallback, onCancel: DialogCallback): void => {
    if (dialogContainer) return;

    dialogContainer = document.createElement('div');
    dialogContainer.id = 'pgadmin-guardian-dialog';
    document.body.appendChild(dialogContainer);

    dialogApp = createApp(QueryConfirmDialog, {
      isOpen: false,
      analysis: null,
      aiAnalysis: null,
      onConfirm: () => {
        console.log('✅ User confirmed');
        if (pendingExecution) {
          pendingExecution();
          pendingExecution = null;
        }
        hide();
        onConfirm();
      },
      onCancel: () => {
        console.log('❌ User cancelled');
        pendingExecution = null;
        hide();
        onCancel();
      },
    });

    dialogApp.mount(dialogContainer);
  };

  /**
   * Show dialog with analysis
   */
  const show = (
    analysis: QueryAnalysis,
    aiAnalysis: AIAnalysisResult | null,
    callback: DialogCallback
  ): void => {
    if (!dialogApp) {
      throw new Error('Dialog not initialized');
    }

    pendingExecution = callback;
    const instance = (dialogApp as any)._instance;
    instance.props.isOpen = true;
    instance.props.analysis = analysis;
    instance.props.aiAnalysis = aiAnalysis;
  };

  /**
   * Hide dialog
   */
  const hide = (): void => {
    if (dialogApp) {
      const instance = (dialogApp as any)._instance;
      instance.props.isOpen = false;
    }
  };

  /**
   * Cleanup dialog
   */
  const destroy = (): void => {
    if (dialogApp) {
      dialogApp.unmount();
      dialogApp = null;
    }
    if (dialogContainer) {
      dialogContainer.remove();
      dialogContainer = null;
    }
  };

  return {
    init,
    show,
    hide,
    destroy,
  };
}
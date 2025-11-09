// composables/useButtonWatcher.ts
import { PgAdminDetector } from '@/utils/pgadminDetector';

export function useButtonWatcher() {
  let observer: MutationObserver | null = null;

  /**
   * Start watching for button changes
   */
  const start = (
    currentButton: HTMLButtonElement,
    onButtonRemoved: (newButton: HTMLButtonElement | null) => void
  ): void => {
    observer = new MutationObserver(() => {
      // Check if button still exists in DOM
      if (!document.contains(currentButton)) {
        console.log('🔄 Button removed, searching again...');
        
        // Try to find new button
        PgAdminDetector.findExecuteButton().then(newBtn => {
          if (newBtn) {
            console.log('🎯 New button found');
            onButtonRemoved(newBtn);
          } else {
            console.log('⚠️ New button not found');
            onButtonRemoved(null);
          }
        });
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    console.log('👀 Button watcher started');
  };

  /**
   * Stop watching
   */
  const stop = (): void => {
    if (observer) {
      observer.disconnect();
      observer = null;
      console.log('👀 Button watcher stopped');
    }
  };

  return {
    start,
    stop,
  };
}
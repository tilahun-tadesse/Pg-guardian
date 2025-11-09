import { PgAdminDetector } from '@/utils/pgadminDetector';
import { useDialog } from '@/composables/useDialog';
import { useExecutionGuard } from '@/composables/useExecutionGuard';
import { useQueryInterceptor } from '@/composables/useQueryInterceptor';
import { useButtonWatcher } from '@/composables/useButtonWatcher';
import { LOG_MESSAGES, ERROR_MESSAGES, STORAGE } from '@/utils/constants';

export default defineContentScript({
  matches: ['*://localhost/*', '*://127.0.0.1/*', 'http://*/*', 'https://*/*'],
  async main() {
    console.log(LOG_MESSAGES.ACTIVATED);
    
    // Step 1: Verify we're on PgAdmin first
    if (!PgAdminDetector.isPgAdmin()) {
      console.log(ERROR_MESSAGES.NOT_PGADMIN);
      return;
    }
    console.log(LOG_MESSAGES.DETECTED);
    
    // Get initial activation state
    let isActive = await storage.getItem<boolean>(`local:${STORAGE.STORAGE_KEY}`) ?? false;
    console.log('🔑 Initial state - Active:', isActive);
    
    // State tracking
    let isProtectionRunning = false;
    
    // Initialize composables (once)
    const dialog = useDialog();
    const guard = useExecutionGuard();
    const watcher = useButtonWatcher();
    let interceptor: any = null;
    let executeBtn: HTMLButtonElement | null = null;
    
    // Setup dialog handlers
    dialog.init(
      () => guard.deny(),
      () => guard.deny()
    );
    
    /**
     * Start protection
     */
    async function startProtection() {
      if (isProtectionRunning) {
        console.log('⚠️ Protection already running');
        return;
      }
      
      console.log('🟢 Starting PG-Guardian protection...');
      
      // Find execute button if not found yet
      if (!executeBtn) {
        executeBtn = await PgAdminDetector.findExecuteButton();
        if (!executeBtn) {
          console.log(ERROR_MESSAGES.BUTTON_NOT_FOUND);
          console.log('💡 It might appear when you open Query Tool');
          return;
        }
      }
      
      // Create interceptor if not exists
      if (!interceptor) {
        interceptor = useQueryInterceptor({
          isExecutionAllowed: () => guard.isAllowed(),
          allowExecution: () => guard.allow(),
          denyExecution: () => guard.deny(),
          onSafeQuery: (callback) => {
            callback();
          },
          onDangerousQuery: (analysis, aiAnalysis, callback) => {
            dialog.show(analysis, aiAnalysis, callback);
          },
        });
      }
      
      // Setup interceptor
      interceptor.setup(executeBtn);
      interceptor.enable();
      
      // Start watching for button changes
      watcher.start(executeBtn, (newButton) => {
        if (newButton) {
          executeBtn = newButton;
          interceptor.setup(newButton);
        }
      });
      
      isProtectionRunning = true;
      console.log(LOG_MESSAGES.ACTIVE);
    }
    
    /**
     * Stop protection
     */
    function stopProtection() {
      if (!isProtectionRunning) {
        console.log('⚠️ Protection already stopped');
        return;
      }
      
      console.log('🔴 Stopping PG-Guardian protection...');
      
      // Disable interceptor
      if (interceptor) {
        interceptor.disable();
      }
      
      // Stop watching for button changes
      watcher.stop();
      
      // Reset guard
      guard.cleanup();
      
      isProtectionRunning = false;
      console.log('❌ PG-Guardian protection stopped');
    }
    
    // Start protection if active
    if (isActive) {
      await startProtection();
    } else {
      console.log('❌ PG-Guardian is OFF — extension inactive');
    }
    
    // Watch for storage changes
    storage.watch<boolean>(`local:${STORAGE.STORAGE_KEY}`, async (newValue) => {
      isActive = newValue ?? false;
      console.log('🔄 Storage changed - Active:', isActive);
      
      if (isActive) {
        console.log('✅ PG-Guardian turned ON');
        await startProtection();
      } else {
        console.log('❌ PG-Guardian turned OFF');
        stopProtection();
      }
    });
    
    // Cleanup on page unload
    window.addEventListener('beforeunload', () => {
      if (isProtectionRunning) {
        stopProtection();
      }
      if (interceptor) {
        interceptor.teardown();
      }
      dialog.destroy();
    });
  },
});
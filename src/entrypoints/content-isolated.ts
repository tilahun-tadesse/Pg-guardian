import { storage } from 'wxt/utils/storage';
import { STORAGE } from '@/utils/constants';

export default defineContentScript({
  matches: ['*://localhost/*', '*://127.0.0.1/*', 'http://*/*', 'https://*/*'],
  world: 'ISOLATED', // Default world with access to extension APIs
  async main() {
    // Get initial state
    const isActive = await storage.getItem(`local:${STORAGE.STORAGE_KEY}`) ?? false;
    console.log('🔑 Activated:', isActive);
    // Send initial state to MAIN world
    window.dispatchEvent(new CustomEvent('pg-guardian-state', {
      detail: { isActive }
    }));
    
    // Listen for state requests
    window.addEventListener('pg-guardian-request-state', async () => {
      const currentState = await storage.getItem(`local:${STORAGE.STORAGE_KEY}`) ?? false;
      window.dispatchEvent(new CustomEvent('pg-guardian-state', {
        detail: { isActive: currentState }
      }));
    });
    
    // Watch for storage changes and notify MAIN world
    storage.watch(`local:${STORAGE.STORAGE_KEY}`, (newValue) => {
      window.dispatchEvent(new CustomEvent('pg-guardian-toggle', {
        detail: { isActive: newValue ?? false }
      }));
    });
  },
});
import { ref, watch } from 'vue';
import { storage } from 'wxt/utils/storage';
import { STORAGE } from '../utils/constants';

const STORAGE_KEY = STORAGE.STORAGE_KEY;

export function useActivation() {
  const isActive = ref(false);
  
  // Load stored value
  const load = async () => {
    const value = await storage.getItem(`local:${STORAGE_KEY}`);
    isActive.value = value ?? false;
    console.log('🔑 Activated:', isActive.value);
  };
  
  // Persist state whenever it changes
  watch(isActive, (val) => {
    storage.setItem(`local:${STORAGE_KEY}`, val);
  });
  
  const toggle = () => {
    isActive.value = !isActive.value;
  };
  
  return { isActive, toggle, load };
}
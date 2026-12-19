import { createEmptyData, ensureDataShape } from './dataModel';

const STORAGE_KEY = 'lichamelijke-opvoeding-v5';

const safeParse = (value) => {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch (error) {
    return null;
  }
};

export const storage = {
  async load() {
    if (typeof window === 'undefined') return createEmptyData();
    try {
      const parsed = safeParse(window.localStorage.getItem(STORAGE_KEY));
      return ensureDataShape(parsed);
    } catch (error) {
      return createEmptyData();
    }
  },
  async save(data) {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      // Let the caller show a persistent save error; swallowing this would make
      // the UI claim that changes were stored when localStorage rejected them.
      console.error('Local storage save failed:', error);
      throw error;
    }
  },
  async clear() {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(STORAGE_KEY);
  }
};

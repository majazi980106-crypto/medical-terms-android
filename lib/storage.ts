// Minimal key-value storage that works offline on web and native.
// Uses MMKV-style in-memory + localStorage fallback via react-native's AsyncStorage if available.

let memoryStore: Record<string, string> = {};

function getStorage(): {
  getItem: (k: string) => Promise<string | null>;
  setItem: (k: string, v: string) => Promise<void>;
} {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const RNAsyncStorage = require('@react-native-async-storage/async-storage').default;
    if (RNAsyncStorage && typeof RNAsyncStorage.getItem === 'function') {
      return RNAsyncStorage;
    }
  } catch {
    // fall through to localStorage/memory
  }
  if (typeof globalThis.localStorage !== 'undefined') {
    return {
      getItem: async (k) => globalThis.localStorage.getItem(k),
      setItem: async (k, v) => globalThis.localStorage.setItem(k, v),
    };
  }
  return {
    getItem: async (k) => memoryStore[k] ?? null,
    setItem: async (k, v) => {
      memoryStore[k] = v;
    },
  };
}

export const AsyncStorage = {
  getItem: (key: string): Promise<string | null> => getStorage().getItem(key),
  setItem: (key: string, value: string): Promise<void> => getStorage().setItem(key, value),
};

/**
 * Shared API key resolution for OpenAI.
 * The key is user-provided via the Settings page and stored in chrome.storage.local.
 */

const STORAGE_KEY = 'openaiApiKey';

export async function getApiKey() {
  try {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      const data = await chrome.storage.local.get(STORAGE_KEY);
      if (data?.[STORAGE_KEY] && data[STORAGE_KEY].trim()) {
        return data[STORAGE_KEY].trim();
      }
    }
  } catch {
    // not running in extension context - ignore
  }

  throw new Error('No OpenAI API key found. Open Settings and add your key.');
}

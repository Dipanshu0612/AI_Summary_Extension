import { CRMConfig } from '../types';

const STORAGE_KEY = 'crm_config';

export const saveConfig = async (config: CRMConfig): Promise<void> => {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [STORAGE_KEY]: config }, () => {
      resolve();
    });
  });
};

export const loadConfig = async (): Promise<CRMConfig | null> => {
  return new Promise((resolve) => {
    chrome.storage.local.get([STORAGE_KEY], (result) => {
      resolve(result[STORAGE_KEY] || null);
    });
  });
};

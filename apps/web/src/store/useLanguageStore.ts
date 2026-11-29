import { create } from 'zustand';

export type AppLanguage = 'en' | 'hi' | 'hinglish';

export interface LanguageState {
  currentLanguage: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
}

const STORAGE_KEY = 'aica_language_preference';

function getInitialLanguage(): AppLanguage {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'hi' || saved === 'hinglish' || saved === 'en') {
      return saved;
    }
  } catch {}
  return 'en';
}

export const useLanguageStore = create<LanguageState>((set) => ({
  currentLanguage: getInitialLanguage(),
  setLanguage: (lang: AppLanguage) => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {}
    set({ currentLanguage: lang });
  }
}));

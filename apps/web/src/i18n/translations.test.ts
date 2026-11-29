import { describe, it, expect } from 'vitest';
import { TRANSLATIONS } from './translations';
import { useLanguageStore } from '../store/useLanguageStore';

describe('i18n Multilingual Support (English, Hindi, Hinglish)', () => {
  const REQUIRED_KEYS = [
    'runCode',
    'submit',
    'reset',
    'formatCode',
    'testCases',
    'customInput',
    'executionConsole',
    'problemStatement',
    'constraints',
    'examples',
    'langEn',
    'langHi',
    'langHinglish',
    'adminTitle',
    'enterpriseOps',
    'authorBenchmarkProblem',
    'totalRegisteredStudents',
    'pageTitleAdmin'
  ];

  it('contains complete dictionary keys for English', () => {
    for (const key of REQUIRED_KEYS) {
      expect(TRANSLATIONS.en[key]).toBeDefined();
      expect(typeof TRANSLATIONS.en[key]).toBe('string');
      expect(TRANSLATIONS.en[key].length).toBeGreaterThan(0);
    }
  });

  it('contains complete dictionary keys for Hindi (हिन्दी)', () => {
    for (const key of REQUIRED_KEYS) {
      expect(TRANSLATIONS.hi[key]).toBeDefined();
      expect(typeof TRANSLATIONS.hi[key]).toBe('string');
      expect(TRANSLATIONS.hi[key].length).toBeGreaterThan(0);
    }
    // Verify Hindi specific phrasing
    expect(TRANSLATIONS.hi.runCode).toBe('कोड रन करें');
    expect(TRANSLATIONS.hi.submit).toBe('सॉल्यूशन सबमिट करें');
  });

  it('contains complete dictionary keys for Hinglish', () => {
    for (const key of REQUIRED_KEYS) {
      expect(TRANSLATIONS.hinglish[key]).toBeDefined();
      expect(typeof TRANSLATIONS.hinglish[key]).toBe('string');
      expect(TRANSLATIONS.hinglish[key].length).toBeGreaterThan(0);
    }
    // Verify Hinglish conversational phrasing
    expect(TRANSLATIONS.hinglish.runCode).toBe('Code Run Karo');
    expect(TRANSLATIONS.hinglish.submit).toBe('Solution Submit Karo');
  });

  it('allows language switching in useLanguageStore', () => {
    const { setLanguage } = useLanguageStore.getState();

    setLanguage('hi');
    expect(useLanguageStore.getState().currentLanguage).toBe('hi');

    setLanguage('hinglish');
    expect(useLanguageStore.getState().currentLanguage).toBe('hinglish');

    setLanguage('en');
    expect(useLanguageStore.getState().currentLanguage).toBe('en');
  });
});

import { describe, it, expect } from 'vitest';
import { ProblemListItem, ProblemDifficulty } from '@aica/shared';
import { TRANSLATIONS } from '../apps/web/src/i18n/translations';

describe('Multilingual Problem Wiring & Schema Integrity', () => {
  it('TRANSLATIONS object contains all required problem catalog keys across all languages', () => {
    const requiredKeys = [
      'easy',
      'medium',
      'hard',
      'solved',
      'inProgress',
      'newProblem',
      'solveAgain',
      'resume',
      'start',
      'pass',
      'runs',
      'lastError',
      'best',
      'searchProblemsPlaceholder',
      'allDifficulties',
      'filterByTopic',
      'allTopics',
      'tabUnsolved',
      'tabSolved',
      'tabPending',
      'tabFullCatalog'
    ];

    const languages = ['en', 'hi', 'hinglish'] as const;

    for (const lang of languages) {
      for (const key of requiredKeys) {
        expect(TRANSLATIONS[lang][key], `Missing translation key "${key}" in language "${lang}"`).toBeDefined();
        expect(typeof TRANSLATIONS[lang][key]).toBe('string');
        expect(TRANSLATIONS[lang][key].length).toBeGreaterThan(0);
      }
    }
  });

  it('ProblemListItem supports translations field with optional hi and hinglish title overrides', () => {
    const mockProblemItem: ProblemListItem = {
      id: 'mock-123',
      title: 'Two Sum Optimal',
      slug: 'two-sum-optimal',
      difficulty: 'EASY' as ProblemDifficulty,
      tags: ['Arrays', 'Hash-Table'],
      acceptanceRate: 75,
      totalSubmissions: 48,
      translations: {
        hi: {
          title: 'दो संख्याओं का योग (Two Sum Optimal)'
        },
        hinglish: {
          title: 'Two Sum (Optimal Approach)'
        }
      }
    };

    // Verify localized title resolution logic
    const getLocalizedTitle = (prob: ProblemListItem, lang: 'en' | 'hi' | 'hinglish') => {
      return (lang !== 'en' && prob.translations?.[lang]?.title)
        ? prob.translations[lang]!.title!
        : prob.title;
    };

    expect(getLocalizedTitle(mockProblemItem, 'en')).toBe('Two Sum Optimal');
    expect(getLocalizedTitle(mockProblemItem, 'hi')).toBe('दो संख्याओं का योग (Two Sum Optimal)');
    expect(getLocalizedTitle(mockProblemItem, 'hinglish')).toBe('Two Sum (Optimal Approach)');
  });

  it('Falls back safely to English title when translation is missing for the selected language', () => {
    const mockProblemItem: ProblemListItem = {
      id: 'mock-456',
      title: 'Container With Most Water',
      slug: 'container-with-most-water',
      difficulty: 'MEDIUM' as ProblemDifficulty,
      tags: ['Arrays'],
      acceptanceRate: 50,
      totalSubmissions: 10,
      translations: {
        hi: {
          title: 'सबसे अधिक पानी वाला कंटेनर'
        }
        // hinglish is omitted
      }
    };

    const getLocalizedTitle = (prob: ProblemListItem, lang: 'en' | 'hi' | 'hinglish') => {
      return (lang !== 'en' && prob.translations?.[lang]?.title)
        ? prob.translations[lang]!.title!
        : prob.title;
    };

    expect(getLocalizedTitle(mockProblemItem, 'hi')).toBe('सबसे अधिक पानी वाला कंटेनर');
    // Hinglish should gracefully fall back to English title
    expect(getLocalizedTitle(mockProblemItem, 'hinglish')).toBe('Container With Most Water');
  });
});

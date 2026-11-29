import { describe, it, expect } from 'vitest';
import { calculateUserBadges } from '../apps/web/src/utils/badgeCalculator';

describe('Achievement Showcase & Badge Enrichment Engine', () => {
  const dummyStats = {
    solved: 16,
    total: 26,
    streak: 4,
    longestStreak: 4
  };

  const dummySubmissions = [
    {
      id: 'sub-1',
      problemId: 'two-sum',
      verdict: 'ACCEPTED',
      difficulty: 'EASY',
      language: 'python',
      runtimeMs: 12,
      createdAt: '2026-11-20T10:00:00Z'
    },
    {
      id: 'sub-2',
      problemId: 'lru-cache',
      verdict: 'ACCEPTED',
      difficulty: 'MEDIUM',
      language: 'javascript',
      runtimeMs: 8,
      createdAt: '2026-11-25T14:30:00Z'
    },
    ...Array.from({ length: 24 }).map((_, i) => ({
      id: `sub-pad-${i}`,
      problemId: `prob-${i}`,
      verdict: 'ACCEPTED',
      difficulty: 'EASY',
      language: 'cpp',
      runtimeMs: 15,
      createdAt: `2026-11-26T12:00:${String(i).padStart(2, '0')}Z`
    }))
  ];

  it('should enrich all badges with rarity tiers, percentiles, XP, titles, and verification criteria', () => {
    const badges = calculateUserBadges(dummySubmissions as any, dummyStats);

    expect(badges.length).toBe(6);

    for (const badge of badges) {
      expect(badge.rarity).toBeDefined();
      expect(['Common', 'Rare', 'Epic', 'Legendary']).toContain(badge.rarity);
      expect(badge.rarityPercentile).toMatch(/Top \d+% (Developers|Elite)/);
      expect(badge.xpReward).toBeGreaterThan(0);
      expect(badge.titleReward.length).toBeGreaterThan(2);
      expect(badge.proofCriteria.length).toBeGreaterThan(10);
      expect(badge.nextTier).toBeDefined();
      expect(badge.nextTier?.tierName).toBeTruthy();
      expect(badge.nextTier?.progressPercent).toBeGreaterThanOrEqual(0);
    }
  });

  it('should format earnedAt timestamp for unlocked badges', () => {
    const badges = calculateUserBadges(dummySubmissions as any, dummyStats);

    const firstBlood = badges.find((b) => b.id === 'badge-1');
    expect(firstBlood?.unlocked).toBe(true);
    expect(firstBlood?.earnedAt).toBe('Nov 20, 2026');

    const sub10ms = badges.find((b) => b.id === 'badge-2');
    expect(sub10ms?.unlocked).toBe(true);
    expect(sub10ms?.earnedAt).toBe('Nov 25, 2026');
    expect(sub10ms?.rarity).toBe('Epic');
    expect(sub10ms?.xpReward).toBe(200);

    const kernelMaster = badges.find((b) => b.id === 'badge-6');
    expect(kernelMaster?.unlocked).toBe(true);
    expect(kernelMaster?.earnedAt).toMatch(/Nov \d+, 2026/);
    expect(kernelMaster?.rarity).toBe('Rare');
  });

  it('should handle undefined or null submission dates gracefully', () => {
    const noDateSubs = [
      {
        id: 'sub-no-date',
        problemId: 'two-sum',
        verdict: 'ACCEPTED',
        difficulty: 'EASY',
        language: 'python'
      }
    ];

    const badges = calculateUserBadges(noDateSubs as any, { solved: 1, total: 1, streak: 1, longestStreak: 1 });
    const firstBlood = badges.find((b) => b.id === 'badge-1');
    expect(firstBlood?.unlocked).toBe(true);
    expect(firstBlood?.earnedAt).toBe('Unlocked');
  });
});

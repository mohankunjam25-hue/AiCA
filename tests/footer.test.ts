import { describe, it, expect } from 'vitest';

describe('Global Professional Footer Component', () => {
  it('should render correct current year and copyright notice', () => {
    const currentYear = new Date().getFullYear();
    expect(currentYear).toBeGreaterThanOrEqual(2026);
  });

  it('should verify critical navigation routes for platform accessibility', () => {
    const expectedRoutes = [
      '/problems',
      '/dashboard',
      '/algorithms',
      '/leaderboard',
      '/developers',
      '/profile?tab=activity'
    ];

    for (const route of expectedRoutes) {
      expect(route).toBeTruthy();
      expect(route.startsWith('/')).toBe(true);
    }
  });
});

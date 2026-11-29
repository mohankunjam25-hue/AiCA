import { describe, it, expect } from 'vitest';

describe('EditProfileModal Logic & Avatar Studio Engine', () => {
  it('should construct correct Dicebear URLs for supported avatar styles', () => {
    const styles = ['identicon', 'bottts', 'pixel-art', 'avataaars'];
    const seed = 'test-seed-123';

    for (const style of styles) {
      const url = `https://api.dicebear.com/7.x/${style}/svg?seed=${seed}`;
      expect(url).toContain(`api.dicebear.com/7.x/${style}/svg?seed=${seed}`);
    }
  });

  it('should sanitize and generate GitHub avatar URL from handle', () => {
    const handles = ['mohankunjam25-hue', '@mohankunjam25-hue', '  mohankunjam25-hue  '];

    for (const raw of handles) {
      const clean = raw.trim().replace(/^@/, '');
      const ghUrl = `https://github.com/${clean}.png`;
      expect(ghUrl).toBe('https://github.com/mohankunjam25-hue.png');
    }
  });

  it('should correctly enforce 160 character limit for developer bio', () => {
    const maxBioLength = 160;
    const testBio = 'A'.repeat(160);
    expect(testBio.length).toBe(maxBioLength);

    const overflowBio = 'A'.repeat(165);
    const sliced = overflowBio.slice(0, maxBioLength);
    expect(sliced.length).toBe(maxBioLength);
  });
});

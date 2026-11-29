import { describe, it, expect } from 'vitest';
import { renderFormattedInline } from '../apps/web/src/components/ProblemDescriptionRenderer';

describe('ProblemDescriptionRenderer Tokenizer & Formatter', () => {
  it('should parse bold, italic, and inline code tokens without leaving raw markdown symbols', () => {
    const rawText = 'You are given an rooted **N-ary tree** with *compact bracket serialization* and node `v`.';
    const nodes = renderFormattedInline(rawText);

    expect(nodes.length).toBeGreaterThan(1);

    // Verify inline code is extracted cleanly
    const hasCode = nodes.some(
      (n: any) => n?.type === 'code' && n?.props?.children === 'v'
    );
    expect(hasCode).toBe(true);

    // Verify bold is extracted cleanly
    const hasBold = nodes.some(
      (n: any) => n?.type === 'strong' && n?.props?.children === 'N-ary tree'
    );
    expect(hasBold).toBe(true);

    // Verify italic is extracted cleanly
    const hasItalic = nodes.some(
      (n: any) => n?.type === 'em' && n?.props?.children === 'compact bracket serialization'
    );
    expect(hasItalic).toBe(true);
  });

  it('should handle complex comma-separated variables in inline backticks', () => {
    const rawText = 'A node with value `v` and children `c1, c2, ..., ck` is represented as `v[serial(c1)]`.';
    const nodes = renderFormattedInline(rawText);

    const codeTokens = nodes
      .filter((n: any) => n?.type === 'code')
      .map((n: any) => n.props.children);

    expect(codeTokens).toContain('v');
    expect(codeTokens).toContain('c1, c2, ..., ck');
    expect(codeTokens).toContain('v[serial(c1)]');
  });

  it('should handle plain strings without markdown tokens gracefully', () => {
    const plain = 'Simple algorithmic problem without markdown.';
    const nodes = renderFormattedInline(plain);
    expect(nodes.length).toBe(1);
  });
});

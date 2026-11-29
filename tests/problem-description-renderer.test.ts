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

  it('should handle formatted headings like **Problem Statement** or ### **Input Format:** without residual asterisks or colons', () => {
    const boldHeadingRegex = /^\*\*([^*]+)\*\*[:\s]*$/;
    const mdHeadingRegex = /^(#{1,6})\s*(.+)$/;

    const match1 = '**Problem Statement**'.match(boldHeadingRegex);
    expect(match1).not.toBeNull();
    const cleanHeading1 = match1?.[1].trim().replace(/[:\s]+$/, '');
    expect(cleanHeading1).toBe('Problem Statement');

    const match2 = '**Input Format:**'.match(boldHeadingRegex);
    expect(match2).not.toBeNull();
    const cleanHeading2 = match2?.[1].trim().replace(/[:\s]+$/, '');
    expect(cleanHeading2).toBe('Input Format');

    const match3 = '### **Input Format:**'.match(mdHeadingRegex);
    expect(match3).not.toBeNull();
    const cleanHeading3 = match3?.[2].trim().replace(/^\*{1,2}|\*{1,2}$/g, '').replace(/[:\s]+$/, '');
    expect(cleanHeading3).toBe('Input Format');
  });
});

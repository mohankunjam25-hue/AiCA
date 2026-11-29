import { describe, it, expect } from 'vitest';
import { normalizeSourceCode, formatSourceCode } from './codeFormatter';

describe('codeFormatter - normalizeSourceCode', () => {
  it('handles empty or undefined input gracefully', () => {
    expect(normalizeSourceCode('')).toBe('');
    expect(normalizeSourceCode(undefined)).toBe('');
  });

  it('unescapes literal \\n and \\t from JSON strings', () => {
    const flattenedCode = 'import sys\\ndef heapify(arr, n, i):\\n\\tlargest = i';
    const normalized = normalizeSourceCode(flattenedCode);
    expect(normalized).toBe('import sys\ndef heapify(arr, n, i):\n    largest = i');
  });

  it('strips markdown code fences cleanly', () => {
    const fencedCode = '```python\ndef solve():\n    pass\n```';
    const normalized = normalizeSourceCode(fencedCode);
    expect(normalized).toBe('def solve():\n    pass');
  });

  it('preserves clean multi-line source code unchanged', () => {
    const cleanCode = 'def solve():\n    return 42\n';
    expect(normalizeSourceCode(cleanCode)).toBe(cleanCode);
  });
});

describe('codeFormatter - formatSourceCode', () => {
  it('formats flattened escaped Python code into proper multi-line code', () => {
    const flattenedPython = 'def solve():\\n\\tprint("hello")';
    const formatted = formatSourceCode(flattenedPython, 'python', 4);
    expect(formatted).toContain('def solve():\n');
    expect(formatted).toContain('print("hello")');
  });

  it('formats C-style languages with indentation', () => {
    const rawCpp = 'int main(){\nint x = 1;\nreturn 0;\n}';
    const formatted = formatSourceCode(rawCpp, 'cpp', 4);
    expect(formatted).toContain('    int x = 1;');
  });
});

import { SupportedLanguage } from '@aica/shared';

/**
 * Normalizes source code loaded from JSON, APIs, drafts, or markdown snippets.
 * Unescapes literal '\n' and '\t', strips accidental markdown backticks,
 * and standardizes line endings.
 */
export function normalizeSourceCode(rawCode: string | undefined): string {
  if (!rawCode) return '';
  let code = rawCode;

  // 1. Strip markdown fences if present (e.g. ```python ... ```)
  const trimmed = code.trim();
  if (trimmed.startsWith('```')) {
    code = trimmed.replace(/^```[a-zA-Z0-9_-]*\r?\n?/, '').replace(/\r?\n?```$/, '').trim();
  }

  // 2. Unescape escaped characters if the string contains literal '\n'
  if (code.includes('\\n')) {
    code = code
      .replace(/\\r\\n/g, '\n')
      .replace(/\\n/g, '\n')
      .replace(/\\t/g, '    ');
  }

  return code;
}

/**
 * Formats C-style source code (C++, Java, JavaScript) with intelligent brace-level
 * indentation, comment/string protection, and whitespace normalization.
 */
function formatCStyle(code: string, tabSize: number = 4): string {
  const lines = code.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  let indentLevel = 0;
  const indentStr = ' '.repeat(tabSize);
  const formattedLines: string[] = [];
  let inBlockComment = false;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      formattedLines.push('');
      continue;
    }

    if (inBlockComment) {
      formattedLines.push(indentStr.repeat(Math.max(0, indentLevel)) + trimmed);
      if (trimmed.includes('*/')) inBlockComment = false;
      continue;
    }
    if (trimmed.startsWith('/*')) {
      inBlockComment = !trimmed.includes('*/');
      formattedLines.push(indentStr.repeat(Math.max(0, indentLevel)) + trimmed);
      continue;
    }

    // Strip strings and line comments to accurately count braces
    const stripped = trimmed
      .replace(/"(?:[^"\\]|\\.)*"/g, '')
      .replace(/'(?:[^'\\]|\\.)*'/g, '')
      .replace(/`(?:\\[\s\S]|[^`\\])*`/g, '')
      .replace(/\/\/.*$/, '');

    const openCount = (stripped.match(/\{/g) || []).length;
    const closeCount = (stripped.match(/\}/g) || []).length;

    // Check if line starts with closing brace(s)
    let leadingCloses = 0;
    const matchLeading = stripped.match(/^(\}+)/);
    if (matchLeading) {
      leadingCloses = matchLeading[1].length;
    }

    // Pre-decrement for leading closing braces on this line
    let lineIndent = Math.max(0, indentLevel - leadingCloses);

    // C++ access specifier or case/default labels
    if (
      /^(public|private|protected)\s*:/.test(trimmed) ||
      /^(case\s+[^:]+|default)\s*:/.test(trimmed)
    ) {
      lineIndent = Math.max(0, lineIndent - 1);
    }

    formattedLines.push(indentStr.repeat(lineIndent) + trimmed);

    // Update indent level for subsequent lines
    indentLevel = Math.max(0, indentLevel + openCount - closeCount);
  }

  return (
    formattedLines
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim() + '\n'
  );
}

/**
 * Formats Python source code preserving semantic indentation hierarchy,
 * normalizing tabs to spaces, cleaning trailing whitespace, docstrings, and blank lines.
 */
function formatPython(code: string, tabSize: number = 4): string {
  const lines = code.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const indentStr = ' '.repeat(tabSize);
  const formatted: string[] = [];
  let inDocstring = false;
  let docstringDelimiter = '';

  for (const rawLine of lines) {
    // If inside a multiline docstring/string (""" or ''')
    if (inDocstring) {
      formatted.push(rawLine.trimEnd());
      if (rawLine.includes(docstringDelimiter)) {
        inDocstring = false;
      }
      continue;
    }

    // Check for triple quotes starting
    const tripleQuoteMatch = rawLine.match(/("""|''')/);
    if (tripleQuoteMatch) {
      const delim = tripleQuoteMatch[1];
      const count = (rawLine.match(new RegExp(delim, 'g')) || []).length;
      if (count % 2 === 1) {
        inDocstring = true;
        docstringDelimiter = delim;
      }
    }

    // Convert leading tabs to tabSize spaces
    let line = rawLine.replace(/^\t+/, (match) => indentStr.repeat(match.length));
    line = line.trimEnd();

    // Preserve blank line
    if (!line) {
      formatted.push('');
      continue;
    }

    formatted.push(line);
  }

  return (
    formatted
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim() + '\n'
  );
}

/**
 * Universal source code formatter supporting Python, C++, Java, and JavaScript.
 */
export function formatSourceCode(
  rawCode: string,
  language: SupportedLanguage,
  tabSize: number = 4
): string {
  if (!rawCode || !rawCode.trim()) return rawCode;

  const code = normalizeSourceCode(rawCode);

  switch (language) {
    case 'cpp':
    case 'java':
    case 'javascript':
      return formatCStyle(code, tabSize);
    case 'python':
    default:
      return formatPython(code, tabSize);
  }
}

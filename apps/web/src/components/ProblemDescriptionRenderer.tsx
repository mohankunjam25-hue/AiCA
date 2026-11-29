import React, { useState } from 'react';
import { Copy, Check, Terminal } from 'lucide-react';

interface ProblemDescriptionRendererProps {
  content: string;
  className?: string;
}

type ContentBlock =
  | { type: 'heading'; level: number; text: string }
  | { type: 'code'; code: string; language?: string }
  | { type: 'list'; items: string[]; ordered?: boolean }
  | { type: 'paragraph'; text: string };

/**
 * Parses inline formatting:
 * - `code` -> <code>
 * - **bold** -> <strong>
 * - *italic* -> <em>
 */
export function renderFormattedInline(text: string): React.ReactNode[] {
  if (!text) return [];

  // Match inline backtick code (`...`), bold (**...**), or italic (*...*)
  const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;

    // Inline Code: `code`
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      const code = part.slice(1, -1);
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-[#f6f8fa] dark:bg-[#161b22] border border-[#d0d7de]/80 dark:border-[#30363d] text-[#0969da] dark:text-[#58a6ff] font-mono text-[11.5px] font-medium"
        >
          {code}
        </code>
      );
    }

    // Bold: **text**
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      const boldText = part.slice(2, -2);
      return (
        <strong key={idx} className="font-bold text-[#1f2328] dark:text-[#f0f6fc]">
          {boldText}
        </strong>
      );
    }

    // Italic: *text*
    if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
      const italicText = part.slice(1, -1);
      return (
        <em key={idx} className="italic text-[#57606a] dark:text-[#8b949e]">
          {italicText}
        </em>
      );
    }

    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function CodeBlockRenderer({ code, language }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);

  const normalizedLang = (language || '').toLowerCase().trim();
  const isRealCode = Boolean(
    normalizedLang &&
    !['text', 'txt', 'plaintext', 'format', 'io', 'input', 'output', 'sample'].includes(normalizedLang)
  );

  const handleCopy = () => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // If this is an abstract format schema or plain text example, render a clean, understated format box
  if (!isRealCode) {
    return (
      <div className="my-2 rounded-md border border-[#d0d7de]/70 dark:border-[#30363d]/70 bg-[#f6f8fa]/80 dark:bg-[#161b22]/40 px-3 py-2 font-mono text-xs text-[#1f2328] dark:text-[#f0f6fc] overflow-x-auto leading-relaxed">
        <code>{code}</code>
      </div>
    );
  }

  return (
    <div className="relative group my-3 rounded-lg border border-[#d0d7de] dark:border-[#30363d] bg-[#f6f8fa] dark:bg-[#0d1117] overflow-hidden">
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-[#d0d7de]/60 dark:border-[#30363d]/60 bg-white/70 dark:bg-[#161b22]/70 text-[10px] text-[#57606a] dark:text-[#8b949e]">
        <div className="flex items-center gap-1.5 font-mono uppercase font-semibold">
          <Terminal className="w-3 h-3 text-[#57606a] dark:text-[#8b949e]" />
          <span>{language}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 px-2 py-0.5 rounded hover:bg-slate-200/60 dark:hover:bg-[#21262d] text-[#57606a] dark:text-[#8b949e] hover:text-[#1f2328] dark:hover:text-[#f0f6fc] transition cursor-pointer"
          title="Copy code"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3 text-xs font-mono overflow-x-auto text-[#1f2328] dark:text-[#f0f6fc] leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export const ProblemDescriptionRenderer: React.FC<ProblemDescriptionRendererProps> = ({
  content,
  className = ''
}) => {
  if (!content) return null;

  const rawLines = content.split('\n');
  const blocks: ContentBlock[] = [];

  let inCodeBlock = false;
  let codeBlockFence = '';
  let codeBlockLang = '';
  let codeBlockBuffer: string[] = [];
  let currentListBuffer: string[] = [];

  const flushList = () => {
    if (currentListBuffer.length > 0) {
      blocks.push({
        type: 'list',
        items: [...currentListBuffer]
      });
      currentListBuffer = [];
    }
  };

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];
    const trimmed = line.trim();

    // Check code fence (e.g. ``` or ''')
    if (trimmed.startsWith('```') || trimmed.startsWith("'''")) {
      flushList();
      if (!inCodeBlock) {
        inCodeBlock = true;
        codeBlockFence = trimmed.slice(0, 3);
        codeBlockLang = trimmed.slice(3).trim();
        codeBlockBuffer = [];
      } else {
        // Closing fence
        inCodeBlock = false;
        blocks.push({
          type: 'code',
          code: codeBlockBuffer.join('\n'),
          language: codeBlockLang
        });
        codeBlockBuffer = [];
        codeBlockLang = '';
        codeBlockFence = '';
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockBuffer.push(line);
      continue;
    }

    // Check if line is empty
    if (!trimmed) {
      flushList();
      continue;
    }

    // Check for Section Headings
    // 1. Markdown standard: ### Heading (also strips surrounding ** if present e.g. ### **Heading**)
    const mdHeadingMatch = trimmed.match(/^(#{1,6})\s*(.+)$/);
    if (mdHeadingMatch) {
      flushList();
      const cleanHeading = mdHeadingMatch[2]
        .trim()
        .replace(/^\*{1,2}|\*{1,2}$/g, '')
        .replace(/[:\s]+$/, '');
      blocks.push({
        type: 'heading',
        level: mdHeadingMatch[1].length,
        text: cleanHeading
      });
      continue;
    }

    // 2. Standalone bold line: **Problem Statement**, **Input Format:**, etc.
    const boldHeadingMatch = trimmed.match(/^\*\*([^*]+)\*\*[:\s]*$/);
    if (boldHeadingMatch) {
      flushList();
      const cleanHeading = boldHeadingMatch[1].trim().replace(/[:\s]+$/, '');
      blocks.push({
        type: 'heading',
        level: 3,
        text: cleanHeading
      });
      continue;
    }

    // Check for List item (- item or * item)
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      currentListBuffer.push(trimmed.slice(2).trim());
      continue;
    }

    // Regular paragraph text
    flushList();
    blocks.push({
      type: 'paragraph',
      text: trimmed
    });
  }

  // Flush remaining buffers
  flushList();
  if (inCodeBlock && codeBlockBuffer.length > 0) {
    blocks.push({
      type: 'code',
      code: codeBlockBuffer.join('\n'),
      language: codeBlockLang
    });
  }

  return (
    <div className={`space-y-2.5 text-xs text-[#24292f] dark:text-[#c9d1d9] leading-relaxed ${className}`}>
      {blocks.map((block, idx) => {
        if (block.type === 'heading') {
          return (
            <h4
              key={idx}
              className="text-sm font-bold text-[#1f2328] dark:text-[#f0f6fc] pt-3 pb-1 border-b border-[#d0d7de]/40 dark:border-[#30363d]/40 flex items-center gap-1.5 first:pt-0"
            >
              <span>{block.text}</span>
            </h4>
          );
        }

        if (block.type === 'code') {
          return <CodeBlockRenderer key={idx} code={block.code} language={block.language} />;
        }

        if (block.type === 'list') {
          return (
            <ul key={idx} className="space-y-1.5 my-2 pl-2">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="flex items-start gap-2 text-xs leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#57606a] dark:bg-[#8b949e] mt-1.5 shrink-0" />
                  <span className="flex-1">{renderFormattedInline(item)}</span>
                </li>
              ))}
            </ul>
          );
        }

        // Paragraph
        return (
          <p key={idx} className="leading-relaxed">
            {renderFormattedInline(block.text)}
          </p>
        );
      })}
    </div>
  );
};

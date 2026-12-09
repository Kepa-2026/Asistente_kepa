import React, { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';

interface MarkdownContentProps {
  content: string;
  copyLabel?: string;
  copiedLabel?: string;
}

function renderInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={keyIdx++}
          className="px-1.5 py-0.5 rounded-md text-[0.86em] font-mono bg-slate-100 dark:bg-slate-800/90 text-sky-700 dark:text-sky-300 border border-slate-200/80 dark:border-slate-700/80"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={keyIdx++} className="font-semibold text-slate-950 dark:text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={keyIdx++} className="italic text-slate-800 dark:text-slate-200">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/.exec(token);
      if (linkMatch) {
        nodes.push(
          <a
            key={keyIdx++}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="accent-text font-medium underline underline-offset-3 decoration-2 hover:opacity-80"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        nodes.push(token);
      }
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function CodeBlock({
  lang,
  code,
  copyLabel,
  copiedLabel,
}: {
  lang: string;
  code: string;
  copyLabel: string;
  copiedLabel: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="my-4 rounded-xl border border-slate-800/90 overflow-hidden bg-[#0b1120] text-slate-100 shadow-sm">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 bg-slate-900/95 text-xs text-slate-400">
        <span className="inline-flex items-center gap-2 font-mono text-sky-300">
          <Terminal className="w-3.5 h-3.5 text-slate-400" />
          <span>{lang || 'code'}</span>
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-slate-300 hover:text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? copiedLabel : copyLabel}</span>
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-[13px] leading-[1.65] font-mono text-slate-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  const cells = parseTableRow(line);
  return cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/.test(c));
}

export const MarkdownContent: React.FC<MarkdownContentProps> = ({
  content,
  copyLabel = 'Copy',
  copiedLabel = 'Copied',
}) => {
  const segments = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="prose-reading min-w-0 max-w-full space-y-3 break-words text-slate-800 dark:text-slate-200">
      {segments.map((segment, segIdx) => {
        if (segment.startsWith('```') && segment.endsWith('```')) {
          const inner = segment.slice(3, -3);
          const firstNewline = inner.indexOf('\n');
          const lang = firstNewline !== -1 ? inner.slice(0, firstNewline).trim() : '';
          const code = firstNewline !== -1 ? inner.slice(firstNewline + 1) : inner;
          return (
            <CodeBlock
              key={segIdx}
              lang={lang}
              code={code.replace(/\n$/, '')}
              copyLabel={copyLabel}
              copiedLabel={copiedLabel}
            />
          );
        }

        const lines = segment.split('\n');
        const elements: React.ReactNode[] = [];
        let listBuffer: { type: 'ul' | 'ol'; items: string[] } | null = null;
        let tableBuffer: string[] | null = null;

        const flushList = (keySuffix: string) => {
          if (!listBuffer) return;
          if (listBuffer.type === 'ul') {
            elements.push(
              <ul key={`ul-${keySuffix}`} className="list-disc pl-5 space-y-1.5 my-2 marker:text-slate-400">
                {listBuffer.items.map((item, idx) => {
                  const taskDone = /^\[x\]\s+(.+)$/i.exec(item);
                  const taskTodo = /^\[\s\]\s+(.+)$/.exec(item);
                  if (taskDone || taskTodo) {
                    return (
                      <li key={idx} className="list-none -ml-5 flex items-start gap-2.5">
                        <span
                          className={`mt-1 w-4 h-4 rounded border inline-flex items-center justify-center shrink-0 ${
                            taskDone
                              ? 'accent-bg border-transparent'
                              : 'border-slate-300 dark:border-slate-700'
                          }`}
                        >
                          {taskDone && <Check className="w-3 h-3" />}
                        </span>
                        <span className={taskDone ? 'line-through text-slate-500' : ''}>
                          {renderInline((taskDone || taskTodo)![1])}
                        </span>
                      </li>
                    );
                  }
                  return <li key={idx}>{renderInline(item)}</li>;
                })}
              </ul>
            );
          } else {
            elements.push(
              <ol key={`ol-${keySuffix}`} className="list-decimal pl-5 space-y-1.5 my-2 marker:font-mono marker:text-slate-500">
                {listBuffer.items.map((item, idx) => (
                  <li key={idx}>{renderInline(item)}</li>
                ))}
              </ol>
            );
          }
          listBuffer = null;
        };

        const flushTable = (keySuffix: string) => {
          if (!tableBuffer || tableBuffer.length < 2) {
            if (tableBuffer) {
              tableBuffer.forEach((l, i) =>
                elements.push(<p key={`tp-${keySuffix}-${i}`}>{renderInline(l)}</p>)
              );
            }
            tableBuffer = null;
            return;
          }

          const headers = parseTableRow(tableBuffer[0]);
          const hasSep = isTableSeparator(tableBuffer[1]);
          const bodyRows = (hasSep ? tableBuffer.slice(2) : tableBuffer.slice(1)).map(
            parseTableRow
          );

          elements.push(
            <div
              key={`tbl-${keySuffix}`}
              className="my-3 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800"
            >
              <table className="w-full text-left text-sm border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    {headers.map((h, i) => (
                      <th
                        key={i}
                        className="px-3.5 py-2.5 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap"
                      >
                        {renderInline(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {bodyRows.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors"
                    >
                      {headers.map((_, cIdx) => (
                        <td
                          key={cIdx}
                          className="px-3.5 py-2.5 text-slate-700 dark:text-slate-300 tabular-nums"
                        >
                          {renderInline(row[cIdx] || '')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
          tableBuffer = null;
        };

        lines.forEach((line, lineIdx) => {
          const trimmed = line.trim();

          if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
            flushList(`${segIdx}-${lineIdx}`);
            if (!tableBuffer) tableBuffer = [];
            tableBuffer.push(trimmed);
            return;
          } else {
            flushTable(`${segIdx}-${lineIdx}`);
          }

          if (!trimmed) {
            flushList(`${segIdx}-${lineIdx}`);
            return;
          }

          if (trimmed.startsWith('### ')) {
            flushList(`${segIdx}-${lineIdx}`);
            elements.push(
              <h3
                key={`h3-${segIdx}-${lineIdx}`}
                className="text-base font-semibold pt-3 text-slate-950 dark:text-white"
              >
                {renderInline(trimmed.slice(4))}
              </h3>
            );
            return;
          }
          if (trimmed.startsWith('## ')) {
            flushList(`${segIdx}-${lineIdx}`);
            elements.push(
              <h2
                key={`h2-${segIdx}-${lineIdx}`}
                className="text-lg font-semibold pt-3 text-slate-950 dark:text-white"
              >
                {renderInline(trimmed.slice(3))}
              </h2>
            );
            return;
          }
          if (trimmed.startsWith('# ')) {
            flushList(`${segIdx}-${lineIdx}`);
            elements.push(
              <h1
                key={`h1-${segIdx}-${lineIdx}`}
                className="text-xl font-bold pt-3 text-slate-950 dark:text-white"
              >
                {renderInline(trimmed.slice(2))}
              </h1>
            );
            return;
          }

          if (trimmed === '---' || trimmed === '***') {
            flushList(`${segIdx}-${lineIdx}`);
            elements.push(
              <hr
                key={`hr-${segIdx}-${lineIdx}`}
                className="border-slate-200 dark:border-slate-800 my-4"
              />
            );
            return;
          }

          if (trimmed.startsWith('> ')) {
            flushList(`${segIdx}-${lineIdx}`);
            elements.push(
              <blockquote
                key={`bq-${segIdx}-${lineIdx}`}
                className="px-4 py-3 rounded-xl border accent-border accent-wash text-slate-800 dark:text-slate-200"
              >
                {renderInline(trimmed.slice(2))}
              </blockquote>
            );
            return;
          }

          const ulMatch = /^[-*]\s+(.+)$/.exec(trimmed);
          if (ulMatch) {
            if (listBuffer && listBuffer.type !== 'ul') flushList(`${segIdx}-${lineIdx}`);
            if (!listBuffer) listBuffer = { type: 'ul', items: [] };
            listBuffer.items.push(ulMatch[1]);
            return;
          }

          const olMatch = /^\d+\.\s+(.+)$/.exec(trimmed);
          if (olMatch) {
            if (listBuffer && listBuffer.type !== 'ol') flushList(`${segIdx}-${lineIdx}`);
            if (!listBuffer) listBuffer = { type: 'ol', items: [] };
            listBuffer.items.push(olMatch[1]);
            return;
          }

          flushList(`${segIdx}-${lineIdx}`);
          elements.push(<p key={`p-${segIdx}-${lineIdx}`}>{renderInline(line)}</p>);
        });

        flushList(`${segIdx}-end`);
        flushTable(`${segIdx}-end`);

        return <React.Fragment key={segIdx}>{elements}</React.Fragment>;
      })}
    </div>
  );
};

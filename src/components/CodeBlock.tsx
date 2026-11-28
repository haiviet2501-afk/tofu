import { useState } from 'react';
import { Check, Copy, FileCode2 } from 'lucide-react';
import { CodeToken, tokenizeCodeLine } from '../utils/syntaxHighlight';

interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  maxHeightClass?: string;
}

const TOKEN_CLASSES: Record<CodeToken['kind'], string> = {
  plain: 'text-slate-100',
  comment: 'text-slate-400 italic',
  directive: 'text-amber-300',
  keyword: 'text-cyan-300 font-medium',
  type: 'text-emerald-300',
  string: 'text-orange-300',
  number: 'text-sky-300',
  function: 'text-blue-300',
  key: 'text-cyan-300',
};

export function CodeBlock({
  code,
  language = 'cpp',
  filename,
  maxHeightClass = 'max-h-[380px]',
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const lines = code.split('\n');

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback copy via temporary textarea
      const ta = document.createElement('textarea');
      ta.value = code;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <div className="rounded-lg border border-slate-300 dark:border-slate-700/80 bg-[#0B1324] overflow-hidden shadow-xs">
      <div className="px-3.5 py-2 bg-[#111C33] border-b border-slate-700/80 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <FileCode2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" aria-hidden="true" />
          <span className="text-[11px] font-mono text-slate-200 truncate">
            {filename ?? `snippet.${language.toLowerCase()}`}
          </span>
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider shrink-0">
            · {language} · {lines.length}L
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy ${filename ?? 'code'} to clipboard`}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono font-medium rounded border transition-colors shrink-0 ${
            copied
              ? 'bg-emerald-950/90 border-emerald-500/60 text-emerald-300'
              : 'bg-slate-800/80 border-slate-600/80 text-slate-200 hover:bg-slate-700 hover:text-white'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3 text-cyan-400" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <div className={`overflow-auto ${maxHeightClass} p-3 font-mono text-xs leading-relaxed`}>
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => {
              const tokens = tokenizeCodeLine(line, language);
              return (
                <tr key={idx} className="hover:bg-slate-800/35">
                  <td
                    aria-hidden="true"
                    className="select-none pr-3.5 text-right text-[11px] text-slate-500 tabular-nums align-top w-8"
                  >
                    {idx + 1}
                  </td>
                  <td className="whitespace-pre text-slate-100">
                    {tokens.map((tok, ti) => (
                      <span key={ti} className={TOKEN_CLASSES[tok.kind]}>
                        {tok.text}
                      </span>
                    ))}
                    {line.length === 0 ? '\u200B' : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

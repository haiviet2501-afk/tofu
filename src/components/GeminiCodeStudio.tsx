import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRightLeft,
  Bug,
  Check,
  Code2,
  Copy,
  Cpu,
  Eye,
  Loader2,
  Pencil,
} from 'lucide-react';
import { MICROCONTROLLERS } from '../data/mcus';
import { getComponentSpec } from '../engine/circuitSimulator';
import { MicrocontrollerSpec, PlacedComponent, WireConnection } from '../types/iot';
import { CodeBlock } from './CodeBlock';

interface GeminiCodeStudioProps {
  mcu: MicrocontrollerSpec;
  placedComponents: PlacedComponent[];
  wires: WireConnection[];
  code: string;
  onChangeCode: (nextCode: string) => void;
}

interface AiResponsePayload {
  explanation: string;
  diagnostics: string[];
  language: string;
  code: string;
}

export function GeminiCodeStudio({
  mcu,
  placedComponents,
  wires,
  code,
  onChangeCode,
}: GeminiCodeStudioProps) {
  const [mode, setMode] = useState<'generate' | 'debug' | 'port'>('generate');
  const [editorView, setEditorView] = useState<'edit' | 'highlighted'>('edit');
  const [copiedCode, setCopiedCode] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [targetMcuId, setTargetMcuId] = useState(
    MICROCONTROLLERS.find((m) => m.id !== mcu.id)?.id ?? mcu.id
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiResponsePayload | null>(null);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    if (targetMcuId === mcu.id) {
      const next = MICROCONTROLLERS.find((m) => m.id !== mcu.id)?.id;
      if (next) setTargetMcuId(next);
    }
  }, [mcu.id, targetMcuId]);

  async function handleCopyEditorCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  }

  function buildWiredSummary(): string {
    if (placedComponents.length === 0) return 'Only bare microcontroller selected.';
    return placedComponents
      .map((p) => {
        const spec = getComponentSpec(p.componentId);
        const modWires = wires
          .filter((w) => w.fromNode === p.instanceId || w.toNode === p.instanceId)
          .map((w) => {
            if (w.fromNode === p.instanceId) {
              return `${w.fromPin} -> ${w.toNode === 'mcu' ? mcu.shortName : w.toNode}:${w.toPin}`;
            }
            return `${w.toPin} <- ${w.fromNode === 'mcu' ? mcu.shortName : w.fromNode}:${w.fromPin}`;
          });
        return `- ${spec?.name ?? p.componentId} (${spec?.operatingVoltage ?? ''}): ${
          modWires.length ? modWires.join(', ') : 'Not wired yet'
        }`;
      })
      .join('\n');
  }

  async function handleAskGemini() {
    setErrorMsg(null);
    setApplied(false);
    setLoading(true);
    try {
      const targetMcu = MICROCONTROLLERS.find((m) => m.id === targetMcuId);
      const res = await fetch('/api/ai/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          mcuName: mcu.name,
          mcuArchitecture: mcu.architecture,
          mcuVoltage: mcu.operatingVoltage,
          mcuLanguage: mcu.language,
          targetMcuName: mode === 'port' ? targetMcu?.name : undefined,
          wiredSummary: buildWiredSummary(),
          currentCode: code,
          prompt:
            prompt.trim() ||
            (mode === 'generate'
              ? `Write clean, non-blocking ${mcu.language} firmware for all wired components.`
              : mode === 'debug'
              ? 'Audit this firmware for pin conflicts, timing bugs, and electrical safety.'
              : `Port this firmware cleanly to ${targetMcu?.name ?? mcu.name}.`),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Gemini firmware assistant request failed.');
      } else {
        setAiResult(data as AiResponsePayload);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Network error reaching AI backend.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0D1829] overflow-hidden shadow-xs">
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111F36] flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
            SEC.03 · FIRMWARE WORKSPACE
          </div>
          <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
            Firmware Editor &amp; MCU Code Studio
          </h3>
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Target: {mcu.shortName} · {mcu.language} · {mcu.operatingVoltage.toFixed(1)}V GPIO
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/75 dark:bg-[#081020] border border-slate-300/60 dark:border-slate-800 rounded-lg">
          <button
            type="button"
            onClick={() => setMode('generate')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
              mode === 'generate'
                ? 'bg-white dark:bg-[#162642] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Generate Code</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('debug')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
              mode === 'debug'
                ? 'bg-white dark:bg-[#162642] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Bug className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Debug &amp; Fix</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('port')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
              mode === 'port'
                ? 'bg-white dark:bg-[#162642] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <ArrowRightLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Port MCU</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
        {/* Left: Code Editor / Syntax Preview */}
        <div className="lg:col-span-7 flex flex-col bg-[#0B1324]">
          <div className="px-4 py-2 bg-[#111C33] border-b border-slate-700/80 text-slate-300 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span>firmware_main ({mcu.language})</span>
            <div className="flex items-center gap-2">
              <span className="tabular-nums text-slate-400">{code.split('\n').length}L</span>
              <button
                type="button"
                onClick={() => setEditorView((v) => (v === 'edit' ? 'highlighted' : 'edit'))}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600/80 rounded"
              >
                {editorView === 'edit' ? (
                  <>
                    <Eye className="w-3 h-3 text-cyan-400" aria-hidden="true" />
                    <span>Syntax View</span>
                  </>
                ) : (
                  <>
                    <Pencil className="w-3 h-3 text-cyan-400" aria-hidden="true" />
                    <span>Edit Code</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleCopyEditorCode}
                aria-label="Copy firmware code"
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600/80 rounded"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                    <span className="text-emerald-300">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 text-cyan-400" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {editorView === 'edit' ? (
            <>
              <label htmlFor="firmware-code-editor" className="sr-only">
                Firmware Source Code Editor
              </label>
              <textarea
                id="firmware-code-editor"
                value={code}
                onChange={(e) => onChangeCode(e.target.value)}
                spellCheck={false}
                rows={14}
                className="w-full flex-1 p-4 bg-[#0B1324] text-slate-100 font-mono text-xs leading-relaxed focus:outline-none resize-y"
              />
            </>
          ) : (
            <div className="p-2 bg-[#0B1324]">
              <CodeBlock
                code={code}
                language={mcu.language.toLowerCase().includes('python') ? 'python' : 'cpp'}
                filename={`firmware_${mcu.id}.${mcu.language.toLowerCase().includes('python') ? 'py' : 'ino'}`}
                maxHeightClass="max-h-[340px]"
              />
            </div>
          )}
        </div>

        {/* Right: Gemini MCU Assistant */}
        <div className="lg:col-span-5 p-4 flex flex-col gap-3 bg-white dark:bg-[#0D1829]">
          {mode === 'port' && (
            <div>
              <label
                htmlFor="port-target-mcu"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Target Destination Microcontroller
              </label>
              <select
                id="port-target-mcu"
                value={targetMcuId}
                onChange={(e) => setTargetMcuId(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white dark:bg-[#081020] text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-600"
              >
                {MICROCONTROLLERS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.language})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label
              htmlFor="gemini-mcu-prompt"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              {mode === 'generate'
                ? `Describe firmware behavior for ${mcu.shortName}`
                : mode === 'debug'
                ? 'Paste compiler error, serial log, or hardware symptom'
                : 'Porting constraints or library preferences'}
            </label>
            <textarea
              id="gemini-mcu-prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={3}
              placeholder={
                mode === 'generate'
                  ? 'e.g. Read BME280 every 2s, update OLED display, and blink LED if temp > 30C using millis()'
                  : mode === 'debug'
                  ? 'e.g. ESP32 reboots with Guru Meditation Error / Brownout detector triggered when servo moves'
                  : 'e.g. Convert Arduino Servo + Wire pins cleanly to ESP32-WROOM-32'
              }
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#081020] text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-600"
            />
          </div>

          <button
            type="button"
            onClick={handleAskGemini}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-white bg-cyan-700 hover:bg-cyan-800 dark:bg-cyan-600 dark:hover:bg-cyan-500 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                <span>Analyzing {mcu.shortName} Circuit...</span>
              </>
            ) : (
              <>
                <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {mode === 'generate'
                    ? 'Generate MCU Firmware'
                    : mode === 'debug'
                    ? 'Diagnose & Fix Code'
                    : 'Port Firmware'}
                </span>
              </>
            )}
          </button>

          {errorMsg && (
            <div
              role="alert"
              className="p-3 rounded-lg border border-rose-200 dark:border-rose-900/70 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-800 dark:text-rose-200 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {aiResult && (
            <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#081020] space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  Gemini Analysis ({aiResult.language})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onChangeCode(aiResult.code);
                    setApplied(true);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 font-medium text-white bg-slate-900 dark:bg-cyan-600 hover:bg-slate-800 dark:hover:bg-cyan-500 rounded transition-colors"
                >
                  {applied ? <Check className="w-3 h-3" aria-hidden="true" /> : null}
                  <span>{applied ? 'Applied to Editor' : 'Apply to Editor'}</span>
                </button>
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{aiResult.explanation}</p>
              {aiResult.diagnostics.length > 0 && (
                <ul className="space-y-1 text-slate-600 dark:text-slate-400 list-disc pl-4">
                  {aiResult.diagnostics.map((d, idx) => (
                    <li key={idx}>{d}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

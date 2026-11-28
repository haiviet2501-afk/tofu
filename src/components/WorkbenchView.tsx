import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Award,
  Box,
  CheckCircle2,
  CloudUpload,
  Cpu,
  Layers,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  SkipForward,
  Store,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import { HARDWARE_COMPONENTS } from '../data/components';
import { MICROCONTROLLERS } from '../data/mcus';
import { getVietnamListing } from '../data/vietnamMarket';
import {
  buildCircuitBom,
  getComponentSpec,
  stepSimulation,
} from '../engine/circuitSimulator';
import { evaluateLabChallenge } from '../engine/labGrader';
import { getUiText } from '../i18n/translations';
import {
  CartItem,
  ComponentCategory,
  EnvironmentInputs,
  GraphicsQualityMode,
  LanguageCode,
  MicrocontrollerSpec,
  PlacedComponent,
  SimulatorLabChallenge,
  WireConnection,
} from '../types/iot';
import { filterHardwareComponents, VoltageFilter } from '../utils/projectHelpers';
import { BomCompareModal } from './BomCompareModal';
import { CircuitCanvas } from './CircuitCanvas';
import { GeminiCodeStudio } from './GeminiCodeStudio';

const LazyCircuit3DViewport = lazy(() =>
  import('./Circuit3DViewport').then((m) => ({ default: m.Circuit3DViewport }))
);

interface WorkbenchViewProps {
  selectedMcuId: string;
  placedComponents: PlacedComponent[];
  wires: WireConnection[];
  code: string;
  projectTitle: string;
  darkMode: boolean;
  language: LanguageCode;
  graphicsMode: GraphicsQualityMode;
  onChangeGraphicsMode: (mode: GraphicsQualityMode) => void;
  activeLabChallenge: SimulatorLabChallenge | null;
  onExitLabChallenge: () => void;
  onCompleteLabChallenge: (labId: string, badgeId: string) => void;
  completedLabIds: string[];
  onSwapComponentInCircuit?: (fromComponentId: string, toComponentId: string) => void;
  onSelectMcu: (mcuId: string) => void;
  onAddComponent: (componentId: string) => void;
  onMoveComponent: (instanceId: string, x: number, y: number) => void;
  onRemoveComponent: (instanceId: string) => void;
  onAddWire: (wire: WireConnection) => void;
  onRemoveWire: (wireId: string) => void;
  onResetCircuit: () => void;
  onChangeCode: (code: string) => void;
  onAddBomToCart: (items: CartItem[]) => void;
  onSaveToCloud: (name: string, description: string) => Promise<void>;
}

const CATEGORIES: ('All' | ComponentCategory)[] = [
  'All',
  'Sensors',
  'Actuators & Displays',
  'Communication',
  'Power & Passives',
];

const VOLTAGE_RAILS: VoltageFilter[] = ['All', '3.3V', '5V'];

export function WorkbenchView({
  selectedMcuId,
  placedComponents,
  wires,
  code,
  projectTitle,
  darkMode,
  language,
  graphicsMode,
  onChangeGraphicsMode,
  activeLabChallenge,
  onExitLabChallenge,
  onCompleteLabChallenge,
  completedLabIds,
  onSwapComponentInCircuit,
  onSelectMcu,
  onAddComponent,
  onMoveComponent,
  onRemoveComponent,
  onAddWire,
  onRemoveWire,
  onResetCircuit,
  onChangeCode,
  onAddBomToCart,
  onSaveToCloud,
}: WorkbenchViewProps) {
  const t = getUiText(language);
  const L = (en: string, vi: string) => (language === 'vi' ? vi : en);
  const mcu: MicrocontrollerSpec = useMemo(
    () => MICROCONTROLLERS.find((m) => m.id === selectedMcuId) ?? MICROCONTROLLERS[0],
    [selectedMcuId]
  );

  const [bomCompareOpen, setBomCompareOpen] = useState(false);
  const [paletteCategory, setPaletteCategory] = useState<'All' | ComponentCategory>('All');
  const [paletteVoltage, setPaletteVoltage] = useState<VoltageFilter>('All');
  const [paletteQuery, setPaletteQuery] = useState('');
  const [running, setRunning] = useState(false);
  const [stepActive, setStepActive] = useState(false);
  const [tick, setTick] = useState(0);
  const [serialLogHistory, setSerialLogHistory] = useState<string[]>([
    'CircuitForge Simulation Kernel Ready. Select Run Simulation to energize rails.',
  ]);
  const lastLoggedTickRef = useRef(-1);

  const [env, setEnv] = useState<EnvironmentInputs>({
    temperatureC: 24,
    humidityPct: 52,
    distanceCm: 48,
    lightLux: 420,
    potentiometerPct: 50,
    gasPpm: 210,
    motionDetected: false,
    buttonPressed: false,
  });

  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [saveName, setSaveName] = useState(projectTitle);
  const [saveDesc, setSaveDesc] = useState('');
  const [savingCloud, setSavingCloud] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  useEffect(() => {
    setSaveName(projectTitle);
  }, [projectTitle]);

  useEffect(() => {
    if (!saveModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !savingCloud) {
        setSaveModalOpen(false);
        setSaveError(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [saveModalOpen, savingCloud]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setTick((t) => t + 1);
    }, 650);
    return () => window.clearInterval(timer);
  }, [running]);

  const simEnergized = running || stepActive;

  const snapshot = useMemo(
    () => stepSimulation(mcu, placedComponents, wires, env, tick, simEnergized),
    [mcu, placedComponents, wires, env, tick, simEnergized]
  );

  useEffect(() => {
    if (
      simEnergized &&
      tick > 0 &&
      tick !== lastLoggedTickRef.current &&
      snapshot.serialLines.length > 0
    ) {
      lastLoggedTickRef.current = tick;
      setSerialLogHistory((prev) => [...prev.slice(-14), ...snapshot.serialLines]);
    }
  }, [tick, simEnergized, snapshot.serialLines]);

  const bomItems = useMemo(
    () => buildCircuitBom(mcu, placedComponents),
    [mcu, placedComponents]
  );

  const totalBomCost = useMemo(
    () => Math.round(bomItems.reduce((s, b) => s + b.totalPriceUsd, 0) * 100) / 100,
    [bomItems]
  );

  const filteredComponents = useMemo(
    () =>
      filterHardwareComponents(HARDWARE_COMPONENTS, {
        query: paletteQuery,
        category: paletteCategory,
        voltageFilter: paletteVoltage,
      }),
    [paletteCategory, paletteQuery, paletteVoltage]
  );

  const labResult = useMemo(() => {
    if (!activeLabChallenge) return null;
    return evaluateLabChallenge(
      activeLabChallenge,
      mcu,
      placedComponents,
      wires,
      snapshot,
      code
    );
  }, [activeLabChallenge, mcu, placedComponents, wires, snapshot, code]);

  const errorCount = snapshot.diagnostics.filter((d) => d.severity === 'error').length;
  const warningCount = snapshot.diagnostics.filter((d) => d.severity === 'warning').length;

  function handleBuyBom() {
    const items: CartItem[] = bomItems.map((b) => ({
      id: b.id,
      name: b.name,
      sku: b.sku,
      category: b.kind === 'mcu' ? 'Microcontrollers' : 'Prototype BOM',
      unitPriceUsd: b.unitPriceUsd,
      unitPriceVnd: getVietnamListing(b.id, b.name, b.unitPriceUsd).vndPrice,
      quantity: b.quantity,
    }));
    onAddBomToCart(items);
  }

  async function handleConfirmCloudSave(e: React.FormEvent) {
    e.preventDefault();
    if (!saveName.trim()) return;
    setSavingCloud(true);
    setSaveError(null);
    try {
      await onSaveToCloud(saveName.trim(), saveDesc.trim());
      setSaveModalOpen(false);
      setSaveNotice(L(`Saved “${saveName.trim()}”`, `Đã lưu “${saveName.trim()}”`));
      window.setTimeout(() => setSaveNotice(null), 4000);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save project to cloud storage.');
    } finally {
      setSavingCloud(false);
    }
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-6 animate-cf-enter">
      {/* Compact Blueprint Control Deck */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121940] p-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-50 dark:bg-cyan-950/60 px-2 py-0.5 text-cyan-800 dark:text-cyan-300 font-medium">
                <Cpu className="w-3 h-3" aria-hidden="true" />
                {mcu.shortName}
              </span>
              <span>{mcu.architecture}</span>
              <span className="tabular-nums">
                {mcu.clockMHz} MHz, {L('logic', 'mức logic')} {mcu.operatingVoltage.toFixed(1)} V
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
              {projectTitle}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              {mcu.summary}
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex-1">
                <label
                  htmlFor="mcu-board-select"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  {L('Board', 'Bo mạch')}
                </label>
                <select
                  id="mcu-board-select"
                  value={mcu.id}
                  onChange={(e) => onSelectMcu(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-medium bg-slate-50 dark:bg-[#0a0e26] text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-600"
                >
                  {MICROCONTROLLERS.map((board) => (
                    <option key={board.id} value={board.id}>
                      {board.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSaveError(null);
                    setSaveModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-900 dark:text-slate-100 bg-white dark:bg-[#182050] border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-[#1f2856] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <CloudUpload className="w-3.5 h-3.5 text-cyan-700 dark:text-cyan-400" aria-hidden="true" />
                  <span>{t.saveToCloud}</span>
                </button>
              </div>
            </div>

            {saveNotice && (
              <div className="text-xs font-mono font-medium text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-lg px-3 py-1.5">
                {saveNotice}
              </div>
            )}

            {/* Simulation Transport Controls */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setStepActive(false);
                  setRunning((r) => !r);
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  running
                    ? 'bg-orange-600 hover:bg-orange-700 text-white'
                    : 'bg-cyan-700 hover:bg-cyan-800 dark:bg-cyan-600 dark:hover:bg-cyan-500 text-white'
                }`}
              >
                {running ? (
                  <>
                    <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.pauseSim}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.runSim}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setStepActive(true);
                  setTick((t) => t + 1);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#19214a] hover:bg-slate-200 dark:hover:bg-[#232d60] border border-slate-200 dark:border-slate-700 rounded-lg whitespace-nowrap shrink-0"
              >
                <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.stepSim}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setStepActive(false);
                  setTick(0);
                  lastLoggedTickRef.current = -1;
                  setSerialLogHistory(['Simulation reset. Ready.']);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#19214a] hover:bg-slate-200 dark:hover:bg-[#232d60] border border-slate-200 dark:border-slate-700 rounded-lg whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.resetSim}</span>
              </button>

              <button
                type="button"
                onClick={onResetCircuit}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 border border-rose-200 dark:border-rose-900/60 rounded-lg whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.clearBench}</span>
              </button>

              {simEnergized && (
                <button
                  type="button"
                  onClick={() => setBomCompareOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-orange-800 dark:text-orange-200 bg-orange-50 dark:bg-orange-950/50 hover:bg-orange-100 dark:hover:bg-orange-900/50 border border-orange-300 dark:border-orange-800 rounded-lg whitespace-nowrap shrink-0"
                >
                  <Store className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.compareBomVn}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Active Academy Simulator Lab Auto-Grader Banner */}
      {activeLabChallenge && labResult && (
        <section
          data-testid="academy-lab-grader-panel"
          className={`rounded-xl border p-5 space-y-4 ${
            labResult.passed
              ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30'
              : 'border-cyan-400 dark:border-cyan-800 bg-cyan-50/60 dark:bg-cyan-950/25'
          }`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-medium text-cyan-800 dark:text-cyan-300 font-semibold">
                ACADEMY SIMULATOR AUTO-GRADER · STAGE {activeLabChallenge.stageOrder}/8 · {labResult.scorePct}%
              </div>
              <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white">
                {language === 'vi' ? activeLabChallenge.titleVi : activeLabChallenge.title}
              </h2>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                {language === 'vi' ? activeLabChallenge.summaryVi : activeLabChallenge.summary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {completedLabIds.includes(activeLabChallenge.id) ? (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono font-semibold text-emerald-800 dark:text-emerald-200 bg-emerald-100 dark:bg-emerald-900/60 border border-emerald-300 dark:border-emerald-700 rounded-lg">
                  <Award className="w-4 h-4" aria-hidden="true" />
                  <span>{language === 'vi' ? 'Đã Nhận Huy Hiệu Bài Lab' : 'Lab & Badge Claimed'}</span>
                </span>
              ) : (
                <button
                  type="button"
                  disabled={!labResult.passed}
                  onClick={() => onCompleteLabChallenge(activeLabChallenge.id, activeLabChallenge.badgeId)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors"
                >
                  <Award className="w-4 h-4" aria-hidden="true" />
                  <span>{t.submitLabBadge}</span>
                </button>
              )}

              <button
                type="button"
                onClick={onExitLabChallenge}
                className="px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#121940] border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {language === 'vi' ? 'Đóng Lab' : 'Dismiss Lab'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            {labResult.checks.map((chk) => (
              <div
                key={chk.id}
                className={`rounded-lg border px-3 py-2 flex items-start gap-2 ${
                  chk.passed
                    ? 'border-emerald-300 dark:border-emerald-800 bg-white/85 dark:bg-[#0e1431] text-emerald-900 dark:text-emerald-200'
                    : 'border-slate-300 dark:border-slate-700 bg-white/85 dark:bg-[#0e1431] text-slate-700 dark:text-slate-300'
                }`}
              >
                <CheckCircle2
                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                    chk.passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span>{language === 'vi' ? chk.labelVi : chk.label}</span>
              </div>
            ))}
          </div>

          <div
            data-testid="lab-grader-status"
            className={`text-xs font-mono font-semibold ${
              labResult.passed
                ? 'text-emerald-700 dark:text-emerald-300'
                : 'text-cyan-800 dark:text-cyan-300'
            }`}
          >
            {labResult.passed ? t.labCheckPass : t.labCheckPending}
          </div>
        </section>
      )}

      {/* Live Electrical Telemetry Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900 dark:bg-[#070a1e] text-slate-100 overflow-hidden divide-x divide-y lg:divide-y-0 divide-slate-700/70" aria-label={L('Electrical readout', 'Thông số điện')}>
        <div className="px-4 py-3">
          <div className="text-xs font-medium text-slate-400">
            {L('Simulation', 'Mô phỏng')}
          </div>
          <div
            data-testid="sim-state-label"
            className={`mt-1 text-base font-display font-semibold ${
              running
                ? 'text-emerald-400'
                : stepActive
                ? 'text-cyan-300'
                : 'text-white'
            }`}
          >
            {running ? L('Running', 'Đang chạy') : stepActive ? L(`Stepped, tick ${tick}`, `Từng bước, nhịp ${tick}`) : L('Stopped', 'Đang dừng')}
          </div>
        </div>
        <div className="px-4 py-3">
          <div className="text-xs font-medium text-slate-400">
            {L('Rail current', 'Dòng tổng')}
          </div>
          <div className="mt-1 text-base font-mono font-semibold tabular-nums text-white">
            {snapshot.totalCurrentMa.toFixed(1)} mA
          </div>
        </div>
        <div className="px-4 py-3">
          <div className="text-xs font-medium text-slate-400">
            {L('Power draw', 'Công suất')}
          </div>
          <div className="mt-1 text-base font-mono font-semibold tabular-nums text-white">
            {snapshot.totalPowerMw} mW
          </div>
        </div>
        <div className="px-4 py-3">
          <div className="text-xs font-medium text-slate-400">
            {L('Rule check', 'Kiểm tra mạch')}
          </div>
          <div className="mt-1 text-base font-display font-semibold flex items-center gap-1.5">
            {errorCount > 0 ? (
              <span className="text-rose-400 inline-flex items-center gap-1">
                <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                {L(`${errorCount} fault${errorCount > 1 ? 's' : ''}`, `${errorCount} lỗi nghiêm trọng`)}
              </span>
            ) : warningCount > 0 ? (
              <span className="text-amber-300 inline-flex items-center gap-1">
                <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                {L(`${warningCount} warning${warningCount > 1 ? 's' : ''}`, `${warningCount} cảnh báo`)}
              </span>
            ) : (
              <span className="text-emerald-400 inline-flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                {L('All clear', 'Ổn định')}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Main Engineering Grid: Component Library Drawer + 3D/2D Testing Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Component Library Drawer with Enhanced Search & Rail Filter */}
        <aside className="lg:col-span-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121940] overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3 bg-slate-50/70 dark:bg-[#182050]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
                {L('Parts', 'Linh kiện')}
              </h2>
              <span
                data-testid="palette-match-count"
                className="text-[11px] font-mono text-slate-500 dark:text-cyan-400 tabular-nums"
              >
                {filteredComponents.length} / {HARDWARE_COMPONENTS.length}
              </span>
            </div>

            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="palette-search" className="sr-only">
                Search sensors, actuators, and communication modules
              </label>
              <input
                id="palette-search"
                type="search"
                value={paletteQuery}
                onChange={(e) => setPaletteQuery(e.target.value)}
                placeholder={L('Search name, SKU, I2C, LoRa…', 'Tìm tên, mã SKU, I2C, LoRa…')}
                className="w-full pl-8 pr-8 py-2 text-xs bg-white dark:bg-[#0a0e26] text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-600"
              />
              {paletteQuery && (
                <button
                  type="button"
                  aria-label="Clear component search"
                  onClick={() => setPaletteQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Category Filter Buttons */}
            <div className="flex flex-wrap gap-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setPaletteCategory(cat)}
                  className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                    paletteCategory === cat
                      ? 'bg-[#0e1431] dark:bg-cyan-600 text-white'
                      : 'bg-white dark:bg-[#0a0e26] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-[#19214a]'
                  }`}
                >
                  {cat === 'Actuators & Displays'
                    ? 'Actuators'
                    : cat === 'Communication'
                    ? 'Comms'
                    : cat === 'Power & Passives'
                    ? 'Power'
                    : cat}
                </button>
              ))}
            </div>

            {/* Logic Voltage Rail Filter */}
            <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px] font-mono">
              <span className="text-slate-500 dark:text-slate-400">{L('Supply', 'Nguồn')}</span>
              <div className="flex items-center gap-1">
                {VOLTAGE_RAILS.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setPaletteVoltage(v)}
                    className={`px-2 py-0.5 rounded border transition-colors ${
                      paletteVoltage === v
                        ? 'bg-cyan-50 dark:bg-cyan-950/70 border-cyan-500 text-cyan-800 dark:text-cyan-300 font-semibold'
                        : 'bg-transparent border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-400'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="max-h-[430px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {filteredComponents.length === 0 ? (
              <div className="p-6 text-center space-y-2">
                <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  No modules matched "{paletteQuery}"
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setPaletteQuery('');
                    setPaletteCategory('All');
                    setPaletteVoltage('All');
                  }}
                  className="px-3 py-1.5 text-xs font-mono text-cyan-700 dark:text-cyan-300 bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-800 rounded-md hover:bg-cyan-100"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              filteredComponents.map((comp) => (
                <div
                  key={comp.id}
                  className="p-3 hover:bg-slate-50 dark:hover:bg-[#19214a]/70 flex items-center justify-between gap-2 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-display font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {comp.partNumber}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                      {comp.name}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-cyan-400/80">
                      {comp.operatingVoltage} · {comp.interfaceType}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Add ${comp.partNumber} to circuit`}
                    onClick={() => onAddComponent(comp.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-cyan-800 dark:text-cyan-300 bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-800/70 hover:bg-cyan-100 dark:hover:bg-cyan-900/60 rounded-md shrink-0 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add</span>
                  </button>
                </div>
              ))
            )}
          </div>
        </aside>

        {/* Right: 3D Hardware Testing Field / 2D Schematic Stage + Telemetry */}
        <div className="lg:col-span-9 space-y-6">
          {/* Stage Mode Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
              {L('Test bench', 'Khu chạy thử')}
            </h2>

            <div className="inline-flex items-center p-1 rounded-lg bg-slate-200/80 dark:bg-[#121940] border border-slate-300 dark:border-slate-800">
              <button
                type="button"
                onClick={() => onChangeGraphicsMode('high')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  graphicsMode === 'high'
                    ? 'bg-white dark:bg-cyan-600 text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Box className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.graphicsHigh}</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeGraphicsMode('lightweight')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  graphicsMode === 'lightweight'
                    ? 'bg-white dark:bg-cyan-600 text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Box className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.graphicsLite}</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeGraphicsMode('2d')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  graphicsMode === '2d'
                    ? 'bg-white dark:bg-cyan-600 text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.graphics2D}</span>
              </button>
            </div>
          </div>

          {graphicsMode !== '2d' ? (
            <Suspense
              fallback={
                <div className="h-[440px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121940] flex items-center justify-center text-xs font-mono text-slate-500">
                  Loading 3D Hardware Testing Field...
                </div>
              }
            >
              <LazyCircuit3DViewport
                mcu={mcu}
                placedComponents={placedComponents}
                wires={wires}
                outputs={snapshot.outputs}
                running={simEnergized}
                darkMode={darkMode}
                graphicsMode={graphicsMode}
                onSwitchTo2D={() => onChangeGraphicsMode('2d')}
              />
            </Suspense>
          ) : (
            <CircuitCanvas
              mcu={mcu}
              placedComponents={placedComponents}
              wires={wires}
              outputs={snapshot.outputs}
              running={simEnergized}
              darkMode={darkMode}
              onMoveComponent={onMoveComponent}
              onRemoveComponent={onRemoveComponent}
              onAddWire={onAddWire}
              onRemoveWire={onRemoveWire}
              onSwitchTo3D={() => onChangeGraphicsMode('high')}
            />
          )}

          {/* Environment Stimulus + Oscilloscope + Serial Monitor */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Stimulus Sliders */}
            <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121940] p-4 space-y-3">
              <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
                Simulated Environment &amp; Physical Inputs
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="flex justify-between mb-1">
                    <label htmlFor="env-temp" className="text-slate-600 dark:text-slate-300">
                      Temperature
                    </label>
                    <span className="font-mono tabular-nums font-medium">{env.temperatureC} °C</span>
                  </div>
                  <input
                    id="env-temp"
                    type="range"
                    min={-10}
                    max={60}
                    value={env.temperatureC}
                    onChange={(e) => setEnv((p) => ({ ...p, temperatureC: Number(e.target.value) }))}
                    className="w-full accent-cyan-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <label htmlFor="env-dist" className="text-slate-600 dark:text-slate-300">
                      Sonar Distance
                    </label>
                    <span className="font-mono tabular-nums font-medium">{env.distanceCm} cm</span>
                  </div>
                  <input
                    id="env-dist"
                    type="range"
                    min={3}
                    max={250}
                    value={env.distanceCm}
                    onChange={(e) => setEnv((p) => ({ ...p, distanceCm: Number(e.target.value) }))}
                    className="w-full accent-cyan-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <label htmlFor="env-pot" className="text-slate-600 dark:text-slate-300">
                      Potentiometer / Moisture
                    </label>
                    <span className="font-mono tabular-nums font-medium">{env.potentiometerPct}%</span>
                  </div>
                  <input
                    id="env-pot"
                    type="range"
                    min={0}
                    max={100}
                    value={env.potentiometerPct}
                    onChange={(e) => setEnv((p) => ({ ...p, potentiometerPct: Number(e.target.value) }))}
                    className="w-full accent-cyan-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <label htmlFor="env-gas" className="text-slate-600 dark:text-slate-300">
                      VOC / Air Quality
                    </label>
                    <span className="font-mono tabular-nums font-medium">{env.gasPpm} ppm</span>
                  </div>
                  <input
                    id="env-gas"
                    type="range"
                    min={100}
                    max={900}
                    value={env.gasPpm}
                    onChange={(e) => setEnv((p) => ({ ...p, gasPpm: Number(e.target.value) }))}
                    className="w-full accent-cyan-600"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEnv((p) => ({ ...p, buttonPressed: !p.buttonPressed }))}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                    env.buttonPressed
                      ? 'bg-cyan-700 text-white border-cyan-700'
                      : 'bg-slate-50 dark:bg-[#0a0e26] text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-[#19214a]'
                  }`}
                >
                  Push Button: {env.buttonPressed ? 'Pressed' : 'Released'}
                </button>
                <button
                  type="button"
                  onClick={() => setEnv((p) => ({ ...p, motionDetected: !p.motionDetected }))}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                    env.motionDetected
                      ? 'bg-orange-600 text-white border-orange-600'
                      : 'bg-slate-50 dark:bg-[#0a0e26] text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-[#19214a]'
                  }`}
                >
                  PIR Motion: {env.motionDetected ? 'Triggered' : 'Clear'}
                </button>
              </div>
            </div>

            {/* Oscilloscope & Serial UART Monitor */}
            <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121940] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100 inline-flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                  <span>Logic Probe &amp; UART Serial Monitor</span>
                </h3>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  115200 baud
                </span>
              </div>

              <div className="rounded-lg bg-[#070a1e] p-2 border border-slate-800">
                <svg viewBox="0 0 360 56" className="w-full h-14" aria-label="Digital signal waveform">
                  <line x1="0" y1="48" x2="360" y2="48" stroke="#1e293b" strokeWidth="1" />
                  <line x1="0" y1="12" x2="360" y2="12" stroke="#1e293b" strokeWidth="1" strokeDasharray="4 4" />
                  <polyline
                    fill="none"
                    stroke="#6f8bff"
                    strokeWidth="2"
                    points={snapshot.waveformSamples
                      .map((v, i) => {
                        const x = i * 15;
                        const y = 48 - (v / 5) * 36;
                        return `${x},${y}`;
                      })
                      .join(' ')}
                  />
                </svg>
              </div>

              <div className="rounded-lg bg-[#0a0e26] border border-slate-800 text-slate-200 font-mono text-[11px] p-2.5 h-24 overflow-y-auto space-y-1">
                {serialLogHistory.map((line, i) => (
                  <div key={i} className="flex items-start gap-1.5">
                    <Terminal className="w-3 h-3 mt-0.5 text-cyan-500 shrink-0" aria-hidden="true" />
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Electrical Diagnostics Panel */}
          {snapshot.diagnostics.length > 0 && (
            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121940] p-4 space-y-2">
              <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
                Electrical Diagnostics &amp; Pin Integrity Checks
              </h3>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {snapshot.diagnostics.map((issue) => (
                  <div key={issue.id} className="py-2 flex items-start justify-between gap-4 text-xs">
                    <div>
                      <span
                        className={`font-semibold ${
                          issue.severity === 'error'
                            ? 'text-rose-700 dark:text-rose-400'
                            : issue.severity === 'warning'
                            ? 'text-orange-700 dark:text-orange-400'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {issue.severity.toUpperCase()}: {issue.title}
                      </span>
                      <p className="text-slate-600 dark:text-slate-400 mt-0.5">{issue.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Gemini Firmware & Debugging Studio */}
      <GeminiCodeStudio
        mcu={mcu}
        placedComponents={placedComponents}
        wires={wires}
        code={code}
        onChangeCode={onChangeCode}
      />

      {/* Live Bill of Materials (BOM) Table */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121940] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#182050] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
              {L('Bill of materials', 'Danh sách linh kiện (BOM)')}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {L('Updates as you wire. Estimated cost:', 'Tự cập nhật theo mạch bạn lắp. Chi phí ước tính:')}{' '}
              <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                ${totalBomCost.toFixed(2)}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setBomCompareOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-100 bg-white dark:bg-[#121940] border border-slate-300 dark:border-slate-700 hover:border-cyan-500 rounded-lg transition-colors whitespace-nowrap"
            >
              <Store className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" aria-hidden="true" />
              <span>{t.compareBomVn}</span>
            </button>
            <button
              type="button"
              onClick={handleBuyBom}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#0e1431] dark:bg-cyan-600 hover:bg-slate-800 dark:hover:bg-cyan-500 rounded-lg transition-colors whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.addBomCart}</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-[#0a0e26] border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-mono">
              <tr>
                <th className="py-2.5 px-4 font-medium">SKU</th>
                <th className="py-2.5 px-4 font-medium">Component</th>
                <th className="py-2.5 px-4 font-medium">Type</th>
                <th className="py-2.5 px-4 font-medium text-right">Qty</th>
                <th className="py-2.5 px-4 font-medium text-right">Unit Price</th>
                <th className="py-2.5 px-4 font-medium text-right">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {bomItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-[#19214a]/60">
                  <td className="py-2.5 px-4 font-mono text-slate-500 dark:text-slate-400">{item.sku}</td>
                  <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-100">{item.name}</td>
                  <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400">
                    {item.kind === 'mcu' ? 'Microcontroller' : getComponentSpec(item.id)?.category ?? 'Part'}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums">{item.quantity}</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                    ${item.unitPriceUsd.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono font-semibold tabular-nums">
                    ${item.totalPriceUsd.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Save to Cloud Modal */}
      {saveModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="save-cloud-title"
          onClick={() => {
            if (!savingCloud) {
              setSaveModalOpen(false);
              setSaveError(null);
            }
          }}
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleConfirmCloudSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl bg-white dark:bg-[#121940] border border-slate-300 dark:border-slate-700 p-6 space-y-4 shadow-xl"
          >
            <h2 id="save-cloud-title" className="text-lg font-display font-bold text-slate-900 dark:text-white">
              Save Project to Cloud Storage
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Stores schematic wiring, selected MCU, firmware source, and BOM to your Cloud Workspace.
            </p>
            {saveError && (
              <div className="text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 rounded-lg p-3">
                {saveError}
              </div>
            )}
            <div>
              <label
                htmlFor="cloud-project-name"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Project Name
              </label>
              <input
                id="cloud-project-name"
                type="text"
                required
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-[#0a0e26] text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-600"
              />
            </div>
            <div>
              <label
                htmlFor="cloud-project-desc"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Engineering Notes
              </label>
              <textarea
                id="cloud-project-desc"
                rows={3}
                value={saveDesc}
                onChange={(e) => setSaveDesc(e.target.value)}
                placeholder="Revision notes, pin assignments, or test observations..."
                className="w-full px-3 py-2 text-sm bg-white dark:bg-[#0a0e26] text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-600"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setSaveModalOpen(false);
                  setSaveError(null);
                }}
                className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingCloud}
                className="px-4 py-2 text-xs font-medium text-white bg-cyan-700 hover:bg-cyan-800 dark:bg-cyan-600 dark:hover:bg-cyan-500 disabled:opacity-60 rounded-lg"
              >
                {savingCloud ? 'Saving...' : 'Save Project'}
              </button>
            </div>
          </form>
        </div>
      )}
      <BomCompareModal
        open={bomCompareOpen}
        bomItems={bomItems}
        language={language}
        onClose={() => setBomCompareOpen(false)}
        onAddShopBomToCart={onAddBomToCart}
        onSwapComponentInCircuit={onSwapComponentInCircuit}
      />
    </div>
  );
}

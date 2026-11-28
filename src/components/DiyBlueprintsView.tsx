import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Cpu, ExternalLink, Play, ShoppingBag, Youtube } from 'lucide-react';
import { HARDWARE_COMPONENTS } from '../data/components';
import { DIY_BLUEPRINTS } from '../data/diyProjects';
import { MICROCONTROLLERS } from '../data/mcus';
import { getVietnamListing } from '../data/vietnamMarket';
import { CartItem, DiyBlueprint, DiyDifficulty } from '../types/iot';
import { formatVnd, usdToVnd } from '../utils/projectHelpers';
import { CodeBlock } from './CodeBlock';

interface DiyBlueprintsViewProps {
  onLoadBlueprintInWorkbench: (blueprint: DiyBlueprint) => void;
  onBuyProjectParts: (items: CartItem[]) => void;
}

const DIFFICULTIES: ('All' | DiyDifficulty)[] = ['All', 'Essential', 'Easy', 'Intermediate', 'Hard'];

export function DiyBlueprintsView({
  onLoadBlueprintInWorkbench,
  onBuyProjectParts,
}: DiyBlueprintsViewProps) {
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | DiyDifficulty>('All');
  const [selectedId, setSelectedId] = useState<string>(DIY_BLUEPRINTS[0].id);
  const [boughtId, setBoughtId] = useState<string | null>(null);
  const detailColumnRef = useRef<HTMLElement | null>(null);

  const countsByDifficulty = useMemo(() => {
    const counts: Record<'All' | DiyDifficulty, number> = {
      All: DIY_BLUEPRINTS.length,
      Essential: 0,
      Easy: 0,
      Intermediate: 0,
      Hard: 0,
    };
    for (const bp of DIY_BLUEPRINTS) {
      counts[bp.difficulty]++;
    }
    return counts;
  }, []);

  const filtered = useMemo(() => {
    if (difficultyFilter === 'All') return DIY_BLUEPRINTS;
    return DIY_BLUEPRINTS.filter((b) => b.difficulty === difficultyFilter);
  }, [difficultyFilter]);

  useEffect(() => {
    if (filtered.length > 0 && !filtered.some((b) => b.id === selectedId)) {
      setSelectedId(filtered[0].id);
    }
  }, [filtered, selectedId]);

  const activeBlueprint = useMemo(
    () => filtered.find((b) => b.id === selectedId) ?? filtered[0] ?? DIY_BLUEPRINTS[0],
    [filtered, selectedId]
  );

  const activeMcu = useMemo(
    () => MICROCONTROLLERS.find((m) => m.id === activeBlueprint.mcuId) ?? MICROCONTROLLERS[0],
    [activeBlueprint]
  );

  const activePartsList = useMemo(() => {
    const mcuListing = getVietnamListing(activeMcu.id, activeMcu.name, activeMcu.priceUsd);
    const list: CartItem[] = [
      {
        id: activeMcu.id,
        name: activeMcu.name,
        sku: activeMcu.sku,
        category: 'Microcontrollers',
        unitPriceUsd: activeMcu.priceUsd,
        unitPriceVnd: mcuListing.vndPrice,
        quantity: 1,
      },
    ];
    for (const req of activeBlueprint.componentIds) {
      const comp = HARDWARE_COMPONENTS.find((c) => c.id === req.id);
      if (!comp) continue;
      const listing = getVietnamListing(comp.id, comp.name, comp.priceUsd);
      list.push({
        id: comp.id,
        name: comp.name,
        sku: comp.sku,
        category: comp.category,
        unitPriceUsd: comp.priceUsd,
        unitPriceVnd: listing.vndPrice,
        quantity: req.qty,
      });
    }
    return list;
  }, [activeBlueprint, activeMcu]);

  const totalCostUsd = useMemo(
    () =>
      Math.round(
        activePartsList.reduce((sum, item) => sum + item.unitPriceUsd * item.quantity, 0) * 100
      ) / 100,
    [activePartsList]
  );
  const totalCostVnd = useMemo(
    () =>
      activePartsList.reduce(
        (sum, item) => sum + (item.unitPriceVnd ?? usdToVnd(item.unitPriceUsd)) * item.quantity,
        0
      ),
    [activePartsList]
  );

  function handleBuyAll() {
    onBuyProjectParts(activePartsList);
    setBoughtId(activeBlueprint.id);
    window.setTimeout(() => setBoughtId(null), 1500);
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-6 animate-cf-enter">
      {/* Header & Difficulty Filter Bar */}
      <section className="rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0D1829] overflow-hidden shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <div className="text-[11px] font-mono text-cyan-700 dark:text-cyan-400">
                LAB_BLUEPRINTS · ESSENTIAL TO HARD · VIDEO GUIDES &amp; ITEMIZED BOM
              </div>
              <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
                DIY Engineering Blueprints
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                Browse {DIY_BLUEPRINTS.length} practical hardware builds sorted progressively from Essential to Hard. Watch the YouTube build walkthrough, review the itemized BOM, or launch the pre-wired circuit straight into the 3D simulator.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-[#081020] border border-slate-200 dark:border-slate-800 rounded-lg self-start">
              {DIFFICULTIES.map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setDifficultyFilter(diff)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    difficultyFilter === diff
                      ? 'bg-white dark:bg-cyan-600 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {diff} ({countsByDifficulty[diff]})
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 min-h-[210px] bg-slate-100 dark:bg-[#081020] border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800">
            <img
              src="/src/assets/images/hero_workbench_hardware_1795428174912.jpg"
              alt="Arduino UNO R3, ESP32, Raspberry Pi, OLED, and ultrasonic sensor wired on an engineering mat"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Master-Detail Blueprint Split with Independent Desktop Scrolling */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside
          data-testid="diy-list-column"
          aria-label="DIY blueprint list"
          className="lg:col-span-4 lg:h-[calc(100vh-12.5rem)] lg:overflow-y-auto rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0D1829] divide-y divide-slate-100 dark:divide-slate-800 shadow-xs"
        >
          {filtered.map((bp) => {
            const selected = bp.id === activeBlueprint.id;
            const mcu = MICROCONTROLLERS.find((m) => m.id === bp.mcuId);
            return (
              <button
                key={bp.id}
                type="button"
                onClick={() => {
                  setSelectedId(bp.id);
                  detailColumnRef.current?.scrollTo({ top: 0, behavior: 'auto' });
                }}
                className={`w-full text-left p-4 transition-colors ${
                  selected
                    ? 'bg-cyan-50/80 dark:bg-[#132642]'
                    : 'hover:bg-slate-50 dark:hover:bg-[#111F36]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span
                    className={`font-mono font-semibold ${
                      bp.difficulty === 'Hard'
                        ? 'text-rose-700 dark:text-rose-400'
                        : bp.difficulty === 'Intermediate'
                        ? 'text-orange-700 dark:text-orange-400'
                        : bp.difficulty === 'Easy'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-cyan-700 dark:text-cyan-400'
                    }`}
                  >
                    {bp.difficulty}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{bp.category}</span>
                  <span className="ml-auto font-mono tabular-nums shrink-0">{bp.estimatedHours}h</span>
                </div>
                <div className="mt-1 text-sm font-display font-semibold text-slate-900 dark:text-white">
                  {bp.title}
                </div>
                <div className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{bp.summary}</div>
                <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  <span>MCU: {mcu?.shortName}</span>
                  <span>{bp.componentIds.length} module types</span>
                </div>
              </button>
            );
          })}
        </aside>

        <main
          ref={detailColumnRef}
          data-testid="diy-detail-column"
          className="lg:col-span-8 lg:h-[calc(100vh-12.5rem)] lg:overflow-y-auto rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-6 space-y-6 shadow-xs"
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-cyan-700 dark:text-cyan-400">{activeBlueprint.difficulty}</span>
                <span aria-hidden="true">·</span>
                <span>{activeBlueprint.category}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Est. {activeBlueprint.estimatedHours} hrs</span>
                <span aria-hidden="true">·</span>
                <span>Target: {activeMcu.shortName}</span>
              </div>
              <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
                {activeBlueprint.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{activeBlueprint.summary}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onLoadBlueprintInWorkbench(activeBlueprint)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-cyan-700 hover:bg-cyan-800 dark:bg-cyan-600 dark:hover:bg-cyan-500 rounded-lg transition-colors whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Open in Simulator</span>
              </button>
              <button
                type="button"
                onClick={handleBuyAll}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0B162C] dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap"
              >
                {boughtId === activeBlueprint.id ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Added All to Cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Buy Kit ({formatVnd(totalCostVnd)})</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* YouTube Video Build Walkthrough */}
          <section className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Youtube className="w-4 h-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
                  Video Walkthrough: {activeBlueprint.youtubeTitle}
                </h3>
              </div>
              <a
                href={`https://www.youtube.com/watch?v=${activeBlueprint.youtubeVideoId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-mono text-cyan-700 dark:text-cyan-400 hover:underline"
              >
                <span>Watch on YouTube</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
            <div className="aspect-video w-full rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950">
              <iframe
                key={activeBlueprint.youtubeVideoId}
                src={`https://www.youtube-nocookie.com/embed/${activeBlueprint.youtubeVideoId}`}
                title={activeBlueprint.youtubeTitle}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
          </section>

          {/* Required Parts Table */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
                Components Required to Buy
              </h3>
              <span className="text-xs font-mono text-slate-600 dark:text-cyan-400 tabular-nums">
                Total Kit: {formatVnd(totalCostVnd)} (${totalCostUsd.toFixed(2)})
              </span>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-[#081020] border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-mono">
                  <tr>
                    <th className="py-2 px-3 font-medium">SKU</th>
                    <th className="py-2 px-3 font-medium">Part Name</th>
                    <th className="py-2 px-3 font-medium text-right">Qty</th>
                    <th className="py-2 px-3 font-medium text-right">Est. VND</th>
                    <th className="py-2 px-3 font-medium text-right">USD Ref</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {activePartsList.map((part) => (
                    <tr key={part.id} className="hover:bg-slate-50 dark:hover:bg-[#132238]/60">
                      <td className="py-2 px-3 font-mono text-slate-500 dark:text-slate-400">{part.sku}</td>
                      <td className="py-2 px-3 font-medium text-slate-900 dark:text-slate-100">{part.name}</td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums">{part.quantity}</td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        {formatVnd(part.unitPriceVnd ?? usdToVnd(part.unitPriceUsd))}
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        ${part.unitPriceUsd.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="blueprint-rule" aria-hidden="true" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="space-y-3">
              <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
                Step-by-Step Build Instructions
              </h3>
              <ol className="space-y-3">
                {activeBlueprint.steps.map((step, i) => (
                  <li
                    key={i}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] p-3 space-y-1"
                  >
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {step.title}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{step.detail}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section className="space-y-3">
              <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
                Pinout Connections &amp; Starter Firmware
              </h3>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] p-3 space-y-1.5">
                {activeBlueprint.wiringNotes.map((note, i) => (
                  <div
                    key={i}
                    className="text-xs font-mono text-slate-800 dark:text-slate-200 flex items-center gap-2"
                  >
                    <Cpu className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" aria-hidden="true" />
                    <span>{note}</span>
                  </div>
                ))}
              </div>
              <CodeBlock
                code={activeBlueprint.starterCode}
                language={activeMcu.language.toLowerCase().includes('python') ? 'python' : 'cpp'}
                filename={`${activeBlueprint.id}.${activeMcu.language.toLowerCase().includes('python') ? 'py' : 'ino'}`}
                maxHeightClass="max-h-[300px]"
              />
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

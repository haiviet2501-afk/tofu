import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { OnboardingTourModal } from './components/OnboardingTourModal';
import { TopBar } from './components/TopBar';
import { WorkbenchView } from './components/WorkbenchView';
import { HARDWARE_COMPONENTS } from './data/components';
import { DIY_BLUEPRINTS } from './data/diyProjects';
import { MICROCONTROLLERS } from './data/mcus';
import { getLabChallengeById } from './engine/labGrader';
import { getUiText } from './i18n/translations';
import {
  AppTab,
  CartItem,
  CloudProject,
  DiyBlueprint,
  GraphicsQualityMode,
  LanguageCode,
  PlacedComponent,
  SimulatorLabChallenge,
  WireConnection,
} from './types/iot';
import {
  adaptWiresForMcu,
  formatHashRoute,
  mergeItemsIntoCart,
  parseHashRoute,
} from './utils/projectHelpers';

const LazyMarketplaceView = lazy(() =>
  import('./components/MarketplaceView').then((m) => ({ default: m.MarketplaceView }))
);
const LazyDiyBlueprintsView = lazy(() =>
  import('./components/DiyBlueprintsView').then((m) => ({ default: m.DiyBlueprintsView }))
);
const LazyAcademyView = lazy(() =>
  import('./components/AcademyView').then((m) => ({ default: m.AcademyView }))
);
const LazyCloudStorageView = lazy(() =>
  import('./components/CloudStorageView').then((m) => ({ default: m.CloudStorageView }))
);
const LazyHelpBugReportView = lazy(() =>
  import('./components/HelpBugReportView').then((m) => ({ default: m.HelpBugReportView }))
);

const INITIAL_BLUEPRINT =
  DIY_BLUEPRINTS.find((b) => b.id === 'diy-esp32-weather-station') ?? DIY_BLUEPRINTS[0];

export default function App() {
  const initialRoute = parseHashRoute(typeof window !== 'undefined' ? window.location.hash : '');
  const [activeTab, setActiveTab] = useState<AppTab>(initialRoute.tab);
  const [pendingAnchor, setPendingAnchor] = useState<string | undefined>(initialRoute.sectionAnchor);

  const [language, setLanguage] = useState<LanguageCode>(() => {
    try {
      return localStorage.getItem('cf_lang') === 'vi' ? 'vi' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('cf_lang', language);
    } catch {
      // Ignore storage errors
    }
  }, [language]);

  const [graphicsMode, setGraphicsMode] = useState<GraphicsQualityMode>(() => {
    try {
      const saved = localStorage.getItem('cf_graphics_mode');
      if (saved === 'lightweight' || saved === '2d' || saved === 'high') return saved;
      return 'high';
    } catch {
      return 'high';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('cf_graphics_mode', graphicsMode);
    } catch {
      // Ignore storage errors
    }
  }, [graphicsMode]);

  const [tourOpen, setTourOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('tour') === '1';
  });

  const navigateTo = useCallback((tab: AppTab, anchor?: string) => {
    setActiveTab(tab);
    setPendingAnchor(anchor);
    const nextHash = formatHashRoute(tab, anchor);
    if (typeof window !== 'undefined' && window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute(window.location.hash);
      setActiveTab(parsed.tab);
      setPendingAnchor(parsed.sectionAnchor);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (pendingAnchor) {
      const timer = window.setTimeout(() => {
        const el = document.getElementById(pendingAnchor);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          setPendingAnchor(undefined);
        }
      }, 180);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeTab, pendingAnchor]);

  // Persistent Dark Mode State
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('cf_theme') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('cf_theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  // Workbench Circuit State
  const [projectTitle, setProjectTitle] = useState<string>(INITIAL_BLUEPRINT.title);
  const [selectedMcuId, setSelectedMcuId] = useState<string>(INITIAL_BLUEPRINT.mcuId);
  const [placedComponents, setPlacedComponents] = useState<PlacedComponent[]>(
    INITIAL_BLUEPRINT.presetComponents
  );
  const [wires, setWires] = useState<WireConnection[]>(INITIAL_BLUEPRINT.presetWires);
  const [code, setCode] = useState<string>(INITIAL_BLUEPRINT.starterCode);
  const [activeLabChallenge, setActiveLabChallenge] = useState<SimulatorLabChallenge | null>(null);

  // Cart State
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('cf_cart_items');
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('cf_cart_items', JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota issues
    }
  }, [cartItems]);

  // Academy Progress State (Lessons, Homework, Simulator Labs & Badges)
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('cf_academy_done');
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [completedHomeworkIds, setCompletedHomeworkIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('cf_academy_hw_done');
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [completedLabIds, setCompletedLabIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('cf_lab_done');
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [earnedBadgeIds, setEarnedBadgeIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('cf_badges');
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('cf_academy_done', JSON.stringify(completedLessonIds));
    } catch {}
  }, [completedLessonIds]);

  useEffect(() => {
    try {
      localStorage.setItem('cf_academy_hw_done', JSON.stringify(completedHomeworkIds));
    } catch {}
  }, [completedHomeworkIds]);

  useEffect(() => {
    try {
      localStorage.setItem('cf_lab_done', JSON.stringify(completedLabIds));
    } catch {}
  }, [completedLabIds]);

  useEffect(() => {
    try {
      localStorage.setItem('cf_badges', JSON.stringify(earnedBadgeIds));
    } catch {}
  }, [earnedBadgeIds]);

  // Cloud Storage State (backed by Express /api/projects)
  const [cloudProjects, setCloudProjects] = useState<CloudProject[]>([]);
  const [cloudLoading, setCloudLoading] = useState(true);
  const [cloudError, setCloudError] = useState<string | null>(null);

  async function fetchCloudProjects() {
    setCloudLoading(true);
    setCloudError(null);
    try {
      const res = await fetch('/api/projects');
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Failed to load cloud projects (${res.status})`);
      }
      const data = await res.json();
      setCloudProjects(data.projects ?? []);
    } catch (err) {
      setCloudError(err instanceof Error ? err.message : 'Unable to reach cloud project service.');
    } finally {
      setCloudLoading(false);
    }
  }

  useEffect(() => {
    fetchCloudProjects();
  }, []);

  // Workbench Handlers
  function handleSelectMcu(mcuId: string) {
    const prevMcu = MICROCONTROLLERS.find((m) => m.id === selectedMcuId);
    const mcu = MICROCONTROLLERS.find((m) => m.id === mcuId);
    setSelectedMcuId(mcuId);
    if (mcu) {
      setWires((prevWires) => adaptWiresForMcu(mcu, prevWires, placedComponents, prevMcu));
      setCode(mcu.defaultCode);
      setProjectTitle(`${mcu.shortName} Custom Prototype`);
    }
  }

  function handleAddComponent(componentId: string) {
    setPlacedComponents((prev) => {
      const idx = prev.length;
      const col = idx % 2;
      const row = Math.floor(idx / 2) % 5;
      const newComp: PlacedComponent = {
        instanceId: `comp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        componentId,
        x: 410 + col * 200 + (Math.floor(idx / 10) % 2) * 28,
        y: 64 + row * 82,
      };
      return [...prev, newComp];
    });
  }

  function handleSwapComponentInCircuit(fromComponentId: string, toComponentId: string) {
    if (MICROCONTROLLERS.some((m) => m.id === toComponentId)) {
      handleSelectMcu(toComponentId);
      return;
    }
    setPlacedComponents((prev) =>
      prev.map((p) => (p.componentId === fromComponentId ? { ...p, componentId: toComponentId } : p))
    );
  }

  function handleMoveComponent(instanceId: string, x: number, y: number) {
    setPlacedComponents((prev) =>
      prev.map((c) => (c.instanceId === instanceId ? { ...c, x, y } : c))
    );
  }

  function handleRemoveComponent(instanceId: string) {
    setPlacedComponents((prev) => prev.filter((c) => c.instanceId !== instanceId));
    setWires((prev) =>
      prev.filter((w) => w.fromNode !== instanceId && w.toNode !== instanceId)
    );
  }

  function handleAddWire(wire: WireConnection) {
    setWires((prev) => {
      const duplicate = prev.some(
        (w) =>
          (w.fromNode === wire.fromNode &&
            w.fromPin === wire.fromPin &&
            w.toNode === wire.toNode &&
            w.toPin === wire.toPin) ||
          (w.fromNode === wire.toNode &&
            w.fromPin === wire.toPin &&
            w.toNode === wire.fromNode &&
            w.toPin === wire.fromPin)
      );
      return duplicate ? prev : [...prev, wire];
    });
  }

  function handleRemoveWire(wireId: string) {
    setWires((prev) => prev.filter((w) => w.id !== wireId));
  }

  function handleResetCircuit() {
    setPlacedComponents([]);
    setWires([]);
    const mcu = MICROCONTROLLERS.find((m) => m.id === selectedMcuId);
    if (mcu) {
      setCode(mcu.defaultCode);
      setProjectTitle(`${mcu.shortName} Blank Bench`);
    }
  }

  // Academy Lab -> Workbench
  function handleLaunchLabInSimulator(labId: string) {
    const lab = getLabChallengeById(labId);
    if (!lab) return;
    setSelectedMcuId(lab.mcuId);
    setPlacedComponents(lab.presetComponents);
    setWires(lab.presetWires);
    setCode(lab.starterCode);
    setProjectTitle(language === 'vi' ? lab.titleVi : lab.title);
    setActiveLabChallenge(lab);
    navigateTo('workbench');
  }

  function handleCompleteLabChallenge(labId: string, badgeId: string) {
    setCompletedLabIds((prev) => (prev.includes(labId) ? prev : [...prev, labId]));
    setEarnedBadgeIds((prev) => (prev.includes(badgeId) ? prev : [...prev, badgeId]));
  }

  // Blueprint -> Workbench
  function handleLoadBlueprintInWorkbench(bp: DiyBlueprint) {
    setActiveLabChallenge(null);
    setSelectedMcuId(bp.mcuId);
    setPlacedComponents(bp.presetComponents);
    setWires(bp.presetWires);
    setCode(bp.starterCode);
    setProjectTitle(bp.title);
    navigateTo('workbench');
  }

  // Marketplace -> Workbench
  function handleLaunchPartInWorkbench(kind: 'mcu' | 'component', id: string) {
    setActiveLabChallenge(null);
    if (kind === 'mcu') {
      handleSelectMcu(id);
    } else {
      handleAddComponent(id);
    }
    navigateTo('workbench');
  }

  // Cart Handlers
  function handleAddSingleToCart(item: CartItem) {
    setCartItems((prev) => mergeItemsIntoCart(prev, [item]));
  }

  function handleAddMultipleToCart(items: CartItem[]) {
    setCartItems((prev) => mergeItemsIntoCart(prev, items));
    setCartOpen(true);
  }

  function handleUpdateCartQty(id: string, delta: number) {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function handleRemoveCartItem(id: string) {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  }

  // Cloud Storage Handlers
  async function handleSaveToCloud(name: string, description: string): Promise<void> {
    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        description,
        mcuId: selectedMcuId,
        placedComponents,
        wires,
        code,
        notes: description || `Saved from Workbench (${HARDWARE_COMPONENTS.length} catalog parts available).`,
        version: 'v1.0',
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Failed to save project (${res.status})`);
    }
    setCloudProjects((prev) => [data.project as CloudProject, ...prev]);
    setProjectTitle(name);
  }

  async function handleCreateNewCloudProject(name: string, mcuId: string): Promise<CloudProject> {
    const mcu = MICROCONTROLLERS.find((m) => m.id === mcuId) ?? MICROCONTROLLERS[0];
    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        description: `Blank cloud workspace targeting ${mcu.name}.`,
        mcuId,
        placedComponents: [],
        wires: [],
        code: mcu.defaultCode,
        notes: `# ${name}\nTarget MCU: ${mcu.name}`,
        version: 'v1.0',
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Failed to create cloud project (${res.status})`);
    }
    const created = data.project as CloudProject;
    setCloudProjects((prev) => [created, ...prev]);
    return created;
  }

  async function handleDeleteCloudProject(id: string): Promise<void> {
    const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Failed to delete project (${res.status})`);
    }
    setCloudProjects((prev) => prev.filter((p) => p.id !== id));
  }

  async function handleImportCloudProject(proj: Partial<CloudProject>): Promise<CloudProject> {
    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(proj),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Failed to import project (${res.status})`);
    }
    const imported = data.project as CloudProject;
    setCloudProjects((prev) => [imported, ...prev]);
    return imported;
  }

  function handleOpenCloudInWorkbench(proj: CloudProject) {
    setActiveLabChallenge(null);
    setSelectedMcuId(proj.mcuId);
    setPlacedComponents(proj.placedComponents);
    setWires(proj.wires);
    setCode(proj.code);
    setProjectTitle(proj.name);
    navigateTo('workbench');
  }

  function handleToggleLessonComplete(lessonId: string) {
    setCompletedLessonIds((prev) =>
      prev.includes(lessonId)
        ? prev.filter((id) => id !== lessonId)
        : [...prev, lessonId]
    );
  }

  function handleToggleHomeworkComplete(homeworkId: string, forceState?: boolean) {
    setCompletedHomeworkIds((prev) => {
      const nextDone = forceState !== undefined ? forceState : !prev.includes(homeworkId);
      if (nextDone) {
        return prev.includes(homeworkId) ? prev : [...prev, homeworkId];
      }
      return prev.filter((id) => id !== homeworkId);
    });
  }

  const cartItemCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const t = getUiText(language);

  return (
    <div className="min-h-screen flex flex-col text-slate-900 dark:text-slate-100">
      <TopBar
        activeTab={activeTab}
        onSelectTab={navigateTo}
        cartItemCount={cartItemCount}
        onOpenCart={() => setCartOpen(true)}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        language={language}
        onToggleLanguage={() => setLanguage((l) => (l === 'en' ? 'vi' : 'en'))}
        graphicsMode={graphicsMode}
        onChangeGraphicsMode={setGraphicsMode}
        onStartTour={() => setTourOpen(true)}
      />

      <main className="flex-1">
        {activeTab === 'workbench' && (
          <WorkbenchView
            selectedMcuId={selectedMcuId}
            placedComponents={placedComponents}
            wires={wires}
            code={code}
            projectTitle={projectTitle}
            darkMode={darkMode}
            language={language}
            graphicsMode={graphicsMode}
            onChangeGraphicsMode={setGraphicsMode}
            activeLabChallenge={activeLabChallenge}
            onExitLabChallenge={() => setActiveLabChallenge(null)}
            onCompleteLabChallenge={handleCompleteLabChallenge}
            completedLabIds={completedLabIds}
            onSwapComponentInCircuit={handleSwapComponentInCircuit}
            onSelectMcu={handleSelectMcu}
            onAddComponent={handleAddComponent}
            onMoveComponent={handleMoveComponent}
            onRemoveComponent={handleRemoveComponent}
            onAddWire={handleAddWire}
            onRemoveWire={handleRemoveWire}
            onResetCircuit={handleResetCircuit}
            onChangeCode={setCode}
            onAddBomToCart={handleAddMultipleToCart}
            onSaveToCloud={handleSaveToCloud}
          />
        )}

        <Suspense
          fallback={
            activeTab !== 'workbench' ? (
              <div className="max-w-[1440px] mx-auto px-6 py-16 text-center text-xs font-mono text-slate-500">
                Loading Engineering Workspace...
              </div>
            ) : null
          }
        >
          {activeTab === 'marketplace' && (
            <LazyMarketplaceView
              language={language}
              graphicsMode={graphicsMode}
              onAddToCart={handleAddSingleToCart}
              onLaunchInWorkbench={handleLaunchPartInWorkbench}
            />
          )}

          {activeTab === 'diy' && (
            <LazyDiyBlueprintsView
              onLoadBlueprintInWorkbench={handleLoadBlueprintInWorkbench}
              onBuyProjectParts={handleAddMultipleToCart}
            />
          )}

          {activeTab === 'academy' && (
            <LazyAcademyView
              language={language}
              onChangeLanguage={setLanguage}
              completedLessonIds={completedLessonIds}
              onToggleLessonComplete={handleToggleLessonComplete}
              completedHomeworkIds={completedHomeworkIds}
              onToggleHomeworkComplete={handleToggleHomeworkComplete}
              completedLabIds={completedLabIds}
              earnedBadgeIds={earnedBadgeIds}
              onLaunchLabInSimulator={handleLaunchLabInSimulator}
            />
          )}

          {activeTab === 'cloud' && (
            <LazyCloudStorageView
              projects={cloudProjects}
              loading={cloudLoading}
              loadError={cloudError}
              onRetryLoad={fetchCloudProjects}
              onOpenInWorkbench={handleOpenCloudInWorkbench}
              onCreateNewProject={handleCreateNewCloudProject}
              onDeleteProject={handleDeleteCloudProject}
              onImportProject={handleImportCloudProject}
            />
          )}

          {activeTab === 'help' && (
            <LazyHelpBugReportView
              language={language}
              graphicsMode={graphicsMode}
              onChangeGraphicsMode={setGraphicsMode}
              onStartTour={() => setTourOpen(true)}
            />
          )}
        </Suspense>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B162C] mt-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono">
            CIRCUITFORGE STUDIO · REV 2.5 · IOT &amp; MECHATRONICS LAB · BILINGUAL EN/VI
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => navigateTo('workbench')}
              className="hover:text-slate-900 dark:hover:text-cyan-300 transition-colors"
            >
              {t.navWorkbench}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('marketplace', 'offline-shops-vn')}
              className="hover:text-slate-900 dark:hover:text-cyan-300 transition-colors"
            >
              VN Offline Shops
            </button>
            <button
              type="button"
              onClick={() => navigateTo('academy', 'mechatronics-track')}
              className="hover:text-slate-900 dark:hover:text-cyan-300 transition-colors"
            >
              Mechatronics
            </button>
            <a
              href="/courses"
              className="hover:text-slate-900 dark:hover:text-cyan-300 transition-colors"
            >
              Course Index
            </a>
            <a
              href="/blueprints"
              className="hover:text-slate-900 dark:hover:text-cyan-300 transition-colors"
            >
              Blueprints Index
            </a>
            <button
              type="button"
              onClick={() => navigateTo('help', 'help-faq')}
              className="hover:text-slate-900 dark:hover:text-cyan-300 transition-colors"
            >
              {t.navHelp}
            </button>
          </div>
        </div>
      </footer>

      <CartDrawer
        open={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCartItems([])}
      />

      <OnboardingTourModal
        open={tourOpen}
        language={language}
        onClose={() => setTourOpen(false)}
        onJumpToTab={navigateTo}
      />
    </div>
  );
}

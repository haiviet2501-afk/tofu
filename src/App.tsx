import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { OnboardingTourModal } from './components/OnboardingTourModal';
import { HomeView } from './components/HomeView';
import { BrandMark, TopBar } from './components/TopBar';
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

const LazyWorkbenchView = lazy(() =>
  import('./components/WorkbenchView').then((m) => ({ default: m.WorkbenchView }))
);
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
      const saved = localStorage.getItem('cf_lang');
      if (saved === 'vi' || saved === 'en') return saved;
    } catch {
      // Ignore storage errors
    }
    return typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('vi') ? 'vi' : 'en';
  });

  useEffect(() => {
    try {
      localStorage.setItem('cf_lang', language);
    } catch {
      // Ignore storage errors
    }
    document.documentElement.lang = language;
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
      const saved = localStorage.getItem('cf_theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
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

  useEffect(() => {
    const names: Record<AppTab, string> = {
      home: language === 'vi' ? 'Bàn thí nghiệm IoT trực tuyến' : 'Online IoT workbench',
      workbench: t.navWorkbench,
      marketplace: t.navMarketplace,
      diy: t.navDiy,
      academy: t.navAcademy,
      cloud: t.navCloud,
      help: t.navHelp,
    };
    document.title = `${names[activeTab]} — CircuitForge Studio`;
  }, [activeTab, language, t]);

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

      <main id="main-content" tabIndex={-1} className="flex-1 pb-20 lg:pb-0 focus:outline-none">
        {activeTab === 'home' && (
          <HomeView
            language={language}
            onNavigate={navigateTo}
            onLoadBlueprint={handleLoadBlueprintInWorkbench}
          />
        )}

        <Suspense
          fallback={
            <div role="status" className="max-w-[1440px] mx-auto px-6 py-24 flex items-center justify-center gap-3 text-sm text-slate-500 dark:text-slate-400">
              <span className="w-4 h-4 rounded-full border-2 border-slate-300 border-t-cyan-600 animate-spin" aria-hidden="true" />
              {t.loadingView}
            </div>
          }
        >
          {activeTab === 'workbench' && (
          <LazyWorkbenchView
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
              language={language}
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
              language={language}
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

      <footer className="mt-16 bg-white dark:bg-[#0e1431]">
        <div className="rail-stripe" aria-hidden="true" />
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 pb-28 lg:pb-10 grid grid-cols-1 md:grid-cols-12 gap-8 text-sm">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <BrandMark className="w-6 h-6" />
              <span className="font-display font-bold text-lg text-slate-900 dark:text-white">CircuitForge Studio</span>
            </div>
            <p className="text-slate-600 dark:text-slate-400 max-w-sm leading-relaxed">
              {language === 'vi'
                ? 'Bàn thí nghiệm IoT trực tuyến cho sinh viên và người tự làm phần cứng tại Việt Nam.'
                : 'An online IoT workbench for students and hardware makers in Vietnam.'}
            </p>
          </div>
          <nav aria-label="Footer" className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="font-semibold text-slate-900 dark:text-white">{language === 'vi' ? 'Làm mạch' : 'Build'}</div>
              <button type="button" onClick={() => navigateTo('workbench')} className="block text-left text-slate-600 dark:text-slate-400 hover:text-cyan-700 dark:hover:text-cyan-300">{t.navWorkbench}</button>
              <button type="button" onClick={() => navigateTo('diy')} className="block text-left text-slate-600 dark:text-slate-400 hover:text-cyan-700 dark:hover:text-cyan-300">{t.navDiy}</button>
              <button type="button" onClick={() => navigateTo('cloud')} className="block text-left text-slate-600 dark:text-slate-400 hover:text-cyan-700 dark:hover:text-cyan-300">{t.navCloud}</button>
            </div>
            <div className="space-y-2">
              <div className="font-semibold text-slate-900 dark:text-white">{language === 'vi' ? 'Học' : 'Learn'}</div>
              <button type="button" onClick={() => navigateTo('academy', 'leveled-path')} className="block text-left text-slate-600 dark:text-slate-400 hover:text-cyan-700 dark:hover:text-cyan-300">{t.leveledPathTitle}</button>
              <button type="button" onClick={() => navigateTo('academy', 'mechatronics-track')} className="block text-left text-slate-600 dark:text-slate-400 hover:text-cyan-700 dark:hover:text-cyan-300">{language === 'vi' ? 'Cơ điện tử' : 'Mechatronics'}</button>
              <a href="/courses" className="block text-left text-slate-600 dark:text-slate-400 hover:text-cyan-700 dark:hover:text-cyan-300">{language === 'vi' ? 'Danh mục khóa học' : 'Course index'}</a>
              <a href="/blueprints" className="block text-left text-slate-600 dark:text-slate-400 hover:text-cyan-700 dark:hover:text-cyan-300">{language === 'vi' ? 'Danh mục dự án' : 'Project index'}</a>
            </div>
            <div className="space-y-2">
              <div className="font-semibold text-slate-900 dark:text-white">{language === 'vi' ? 'Mua và hỗ trợ' : 'Buy and support'}</div>
              <button type="button" onClick={() => navigateTo('marketplace', 'offline-shops-vn')} className="block text-left text-slate-600 dark:text-slate-400 hover:text-cyan-700 dark:hover:text-cyan-300">{t.offlineShopsTitle}</button>
              <button type="button" onClick={() => navigateTo('help', 'help-faq')} className="block text-left text-slate-600 dark:text-slate-400 hover:text-cyan-700 dark:hover:text-cyan-300">{t.navHelp}</button>
              <button type="button" onClick={() => navigateTo('help', 'bug-report')} className="block text-left text-slate-600 dark:text-slate-400 hover:text-cyan-700 dark:hover:text-cyan-300">{t.reportBug}</button>
            </div>
          </nav>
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

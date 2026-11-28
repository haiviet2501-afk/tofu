import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Bug,
  Compass,
  FolderOpen,
  HelpCircle,
  Home,
  Layers,
  MoreHorizontal,
  Moon,
  Package,
  ShoppingBag,
  Sun,
  Wrench,
} from 'lucide-react';
import { getUiText } from '../i18n/translations';
import { AppTab, GraphicsQualityMode, LanguageCode } from '../types/iot';

interface TopBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab, anchor?: string) => void;
  cartItemCount: number;
  onOpenCart: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  language: LanguageCode;
  onToggleLanguage: () => void;
  graphicsMode: GraphicsQualityMode;
  onChangeGraphicsMode: (mode: GraphicsQualityMode) => void;
  onStartTour: () => void;
}

/** Brand mark: a chip sitting across the breadboard's red (+) and blue (−) rails. */
export function BrandMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect x="7" y="6" width="18" height="20" rx="3" className="fill-slate-900 dark:fill-white" />
      <rect x="2" y="10" width="28" height="2.5" rx="1" fill="#e0313a" />
      <rect x="2" y="19.5" width="28" height="2.5" rx="1" fill="#2347d9" />
      <circle cx="11" cy="9" r="1.2" className="fill-white dark:fill-slate-900" />
    </svg>
  );
}

export function TopBar({
  activeTab,
  onSelectTab,
  cartItemCount,
  onOpenCart,
  darkMode,
  onToggleDarkMode,
  language,
  onToggleLanguage,
  graphicsMode,
  onChangeGraphicsMode,
  onStartTour,
}: TopBarProps) {
  const t = getUiText(language);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const navItems: { id: AppTab; label: string; icon: typeof Home }[] = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'workbench', label: t.navWorkbench, icon: Wrench },
    { id: 'marketplace', label: t.navMarketplace, icon: Package },
    { id: 'diy', label: t.navDiy, icon: Layers },
    { id: 'academy', label: t.navAcademy, icon: BookOpen },
    { id: 'cloud', label: t.navCloud, icon: FolderOpen },
  ];
  // Phone bottom bar keeps five targets; "Saved" lives in the More menu there.
  const shortVi: Partial<Record<AppTab, string>> = { workbench: 'Thí nghiệm', diy: 'Dự án' };
  const shortEn: Partial<Record<AppTab, string>> = { workbench: 'Bench' };
  const mobileItems = navItems
    .filter((i) => i.id !== 'cloud')
    .map((i) => ({ ...i, label: (language === 'vi' ? shortVi : shortEn)[i.id] ?? i.label }));

  function go(tab: AppTab, anchor?: string) {
    setMenuOpen(false);
    onSelectTab(tab, anchor);
  }

  const menuItemClass =
    'w-full flex items-center gap-2.5 px-3 py-2 text-sm text-left rounded-md text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1f2856]';

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-white focus:text-slate-900 focus:shadow-lg"
      >
        {t.skipToContent}
      </a>

      <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#0a0e26]/90 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => go('home')}
            className="inline-flex items-center gap-2.5 shrink-0 rounded-md"
            aria-label={`CircuitForge — ${t.navHome}`}
          >
            <BrandMark />
            <span className="text-xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
              CircuitForge
            </span>
          </button>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => go(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative px-3 py-2 text-sm font-medium rounded-md whitespace-nowrap transition-colors ${
                    active
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#141b40]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className="absolute left-3 right-3 -bottom-[13px] h-[3px] rounded-full bg-cyan-600 dark:bg-cyan-400"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div
              role="group"
              aria-label="Language / Ngôn ngữ"
              className="hidden sm:inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-[#141b40] text-xs font-semibold"
            >
              {(['vi', 'en'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  data-testid={code === 'en' ? 'global-lang-toggle' : undefined}
                  aria-pressed={language === code}
                  onClick={() => language !== code && onToggleLanguage()}
                  className={`px-2.5 py-1.5 rounded-md transition-colors ${
                    language === code
                      ? 'bg-white dark:bg-cyan-600 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={t.themeToggle}
              aria-pressed={darkMode}
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#141b40] transition-colors"
            >
              {darkMode ? <Sun className="w-[18px] h-[18px]" aria-hidden="true" /> : <Moon className="w-[18px] h-[18px]" aria-hidden="true" />}
            </button>

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-haspopup="true"
                aria-label={t.navMore}
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#141b40] transition-colors"
              >
                <MoreHorizontal className="w-5 h-5" aria-hidden="true" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-72 p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#121940] shadow-xl shadow-slate-900/10 animate-cf-enter">
                  <div className="sm:hidden px-3 pt-1 pb-2">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Ngôn ngữ / Language</div>
                    <button type="button" onClick={onToggleLanguage} className="text-sm font-medium text-cyan-700 dark:text-cyan-300">
                      {language === 'vi' ? 'Switch to English' : 'Chuyển sang tiếng Việt'}
                    </button>
                  </div>

                  <div className="px-3 pt-1 pb-2">
                    <div id="graphics-mode-label" className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                      {t.graphicsLabel}
                    </div>
                    <div role="radiogroup" aria-labelledby="graphics-mode-label" className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-[#0a0e26]">
                      {(['high', 'lightweight', '2d'] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          role="radio"
                          aria-checked={graphicsMode === mode}
                          data-testid={`graphics-mode-${mode}`}
                          onClick={() => onChangeGraphicsMode(mode)}
                          className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
                            graphicsMode === mode
                              ? 'bg-white dark:bg-cyan-600 text-slate-900 dark:text-white shadow-sm'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {mode === 'high' ? t.graphicsHigh : mode === 'lightweight' ? t.graphicsLite : t.graphics2D}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="my-1 h-px bg-slate-200 dark:bg-slate-700" />

                  <button type="button" onClick={() => go('cloud')} className={`${menuItemClass} lg:hidden`}>
                    <FolderOpen className="w-4 h-4 text-slate-400" aria-hidden="true" />
                    {t.navCloud}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onStartTour();
                    }}
                    className={menuItemClass}
                  >
                    <Compass className="w-4 h-4 text-slate-400" aria-hidden="true" />
                    {t.tourStart}
                  </button>
                  <button type="button" data-testid="nav-help-faq" onClick={() => go('help', 'help-faq')} className={menuItemClass}>
                    <HelpCircle className="w-4 h-4 text-slate-400" aria-hidden="true" />
                    {t.navHelp}
                  </button>
                  <button type="button" onClick={() => go('help', 'bug-report')} className={menuItemClass}>
                    <Bug className="w-4 h-4 text-rose-500" aria-hidden="true" />
                    {t.reportBug}
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`${t.cartLabel}: ${cartItemCount}`}
              className="relative inline-flex items-center gap-2 h-10 px-3 sm:px-4 text-sm font-semibold text-white bg-slate-900 dark:bg-cyan-600 hover:bg-slate-800 dark:hover:bg-cyan-500 rounded-lg transition-colors"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t.cartLabel}</span>
              {cartItemCount > 0 && (
                <span className="min-w-5 h-5 px-1 inline-flex items-center justify-center rounded-full bg-[#e0313a] text-[11px] font-bold tabular-nums">
                  {cartItemCount}
                </span>
              )}
            </button>
          </div>
        </div>
        <div className="rail-stripe" aria-hidden="true" />
      </header>

      {/* Phone navigation: bottom tab bar within thumb reach */}
      <nav
        aria-label="Mobile"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#0a0e26]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5">
          {mobileItems.map((item) => {
            const active = activeTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-1 h-16 text-[11px] font-medium ${
                  active ? 'text-cyan-700 dark:text-cyan-300' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className="truncate max-w-full px-1">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}

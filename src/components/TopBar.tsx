import { Bug, Compass, Cpu, HelpCircle, Languages, Monitor, Moon, ShoppingBag, Sun } from 'lucide-react';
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

  const navItems: { id: AppTab; label: string }[] = [
    { id: 'workbench', label: t.navWorkbench },
    { id: 'marketplace', label: t.navMarketplace },
    { id: 'diy', label: t.navDiy },
    { id: 'academy', label: t.navAcademy },
    { id: 'cloud', label: t.navCloud },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#0B162C]/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onSelectTab('workbench')}
            className="inline-flex items-center gap-2 text-lg font-display font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 rounded"
          >
            <Cpu className="w-5 h-5 text-cyan-600 dark:text-cyan-400 shrink-0" aria-hidden="true" />
            <span>CircuitForge</span>
          </button>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-5">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`py-1.5 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 ${
                    active
                      ? 'border-cyan-600 dark:border-cyan-400 text-slate-900 dark:text-white'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Switch to light blueprint mode' : 'Switch to dark blueprint mode'}
              title={darkMode ? 'Light Blueprint Mode' : 'Dark Blueprint Mode'}
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#111F36] text-slate-700 dark:text-cyan-300 hover:bg-slate-100 dark:hover:bg-[#182B49] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600"
            >
              {darkMode ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-mono font-medium text-white bg-[#0B162C] dark:bg-cyan-600 hover:bg-slate-800 dark:hover:bg-cyan-500 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600"
            >
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="tabular-nums">
                {t.cartLabel} ({cartItemCount})
              </span>
            </button>
          </div>
        </div>

        {/* Compact Mobile Primary Navigation */}
        <nav
          aria-label="Mobile"
          className="md:hidden flex items-center justify-between gap-2 px-3 py-1.5 border-t border-slate-200 dark:border-slate-800 overflow-x-auto"
        >
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`text-[11px] font-medium tracking-tight whitespace-nowrap shrink-0 pb-0.5 border-b-2 transition-colors ${
                  active
                    ? 'border-cyan-600 dark:border-cyan-400 text-slate-900 dark:text-white'
                    : 'border-transparent text-slate-600 dark:text-slate-400'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Secondary Engineering Utility Bar (outside <header> to keep header compact on mobile & desktop) */}
      <div className="bg-slate-100/90 dark:bg-[#081020] border-b border-slate-200 dark:border-slate-800/80">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-1.5 flex items-center justify-between gap-3 overflow-x-auto text-[11px] font-mono">
          <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
            <button
              type="button"
              data-testid="global-lang-toggle"
              onClick={onToggleLanguage}
              className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 hover:text-cyan-700 dark:hover:text-cyan-300"
            >
              <Languages className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
              <span>{language === 'en' ? 'EN / Tiếng Việt' : 'Tiếng Việt / EN'}</span>
            </button>

            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">|</span>

            <div className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
              <Monitor className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
              <span className="hidden sm:inline">{t.graphicsLabel}:</span>
              {(['high', 'lightweight', '2d'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  data-testid={`graphics-mode-${mode}`}
                  onClick={() => onChangeGraphicsMode(mode)}
                  className={`px-1.5 py-0.5 rounded transition-colors ${
                    graphicsMode === mode
                      ? 'bg-cyan-700 text-white font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  {mode === 'high' ? t.graphicsHigh : mode === 'lightweight' ? t.graphicsLite : t.graphics2D}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
            <button
              type="button"
              onClick={onStartTour}
              className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 hover:text-cyan-700 dark:hover:text-cyan-300"
            >
              <Compass className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
              <span>{t.tourStart}</span>
            </button>

            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">|</span>

            <button
              type="button"
              data-testid="nav-help-faq"
              onClick={() => onSelectTab('help', 'help-faq')}
              className={`inline-flex items-center gap-1 ${
                activeTab === 'help'
                  ? 'text-cyan-700 dark:text-cyan-300 font-semibold'
                  : 'text-slate-700 dark:text-slate-300 hover:text-cyan-700 dark:hover:text-cyan-300'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.navHelp}</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('help', 'bug-report')}
              className="inline-flex items-center gap-1 text-orange-700 dark:text-orange-400 hover:underline"
            >
              <Bug className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.reportBug}</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

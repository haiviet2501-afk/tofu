import { lazy, Suspense, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  Award,
  Box,
  Cpu,
  ExternalLink,
  Info,
  MapPin,
  Navigation,
  Phone,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { HARDWARE_COMPONENTS } from '../data/components';
import { MICROCONTROLLERS } from '../data/mcus';
import {
  COUNTERFEIT_ADVISORIES,
  getPartSubstitutes,
  getVietnamListing,
  MARKET_LAST_UPDATED,
  resolveVietnamAnchorFromAddress,
  VietnamMarketListing,
  VN_ADDRESS_ANCHORS,
  VN_OFFLINE_SHOPS,
} from '../data/vietnamMarket';
import { getUiText } from '../i18n/translations';
import { CartItem, ComponentCategory, GraphicsQualityMode, LanguageCode, SimBehavior } from '../types/iot';
import { formatVnd, haversineKm } from '../utils/projectHelpers';
import { ComponentIconSvg } from './ComponentIconSvg';

const LazyHardwareProduct3DModal = lazy(() =>
  import('./HardwareProduct3DModal').then((m) => ({ default: m.HardwareProduct3DModal }))
);

interface MarketplaceViewProps {
  language?: LanguageCode;
  graphicsMode?: GraphicsQualityMode;
  onAddToCart: (item: CartItem) => void;
  onLaunchInWorkbench: (kind: 'mcu' | 'component', id: string) => void;
}

type MarketFilter = 'All' | 'Microcontrollers' | ComponentCategory;

interface MarketProduct {
  id: string;
  kind: 'mcu' | 'component';
  name: string;
  sku: string;
  category: Exclude<MarketFilter, 'All'>;
  voltageLabel: string;
  interfaceLabel: string;
  description: string;
  priceUsd: number;
  stock: number;
  simBehavior?: SimBehavior;
  vn: VietnamMarketListing;
}

const FILTERS: MarketFilter[] = [
  'All',
  'Microcontrollers',
  'Sensors',
  'Actuators & Displays',
  'Communication',
  'Power & Passives',
];

const CITIES: ('All' | 'TP.HCM' | 'Hà Nội' | 'Đà Nẵng')[] = ['TP.HCM', 'Hà Nội', 'Đà Nẵng', 'All'];

export function MarketplaceView({
  language = 'en',
  graphicsMode = 'high',
  onAddToCart,
  onLaunchInWorkbench,
}: MarketplaceViewProps) {
  const t = getUiText(language);
  const [filter, setFilter] = useState<MarketFilter>('All');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [failedPhotoIds, setFailedPhotoIds] = useState<Record<string, boolean>>({});
  const [inspect3DProduct, setInspect3DProduct] = useState<{
    id: string;
    kind: 'mcu' | 'component';
    name: string;
    sku: string;
    shopeeUrl: string;
  } | null>(null);

  // Vietnam Offline Shop Finder state
  const [cityFilter, setCityFilter] = useState<'All' | 'TP.HCM' | 'Hà Nội' | 'Đà Nẵng'>('TP.HCM');
  const [addressQuery, setAddressQuery] = useState('ĐH Bách Khoa TP.HCM & Nguyễn Thị Nhỏ (Q.10)');

  const catalog: MarketProduct[] = useMemo(() => {
    const mcuItems: MarketProduct[] = MICROCONTROLLERS.map((m) => ({
      id: m.id,
      kind: 'mcu',
      name: m.name,
      sku: m.sku,
      category: 'Microcontrollers',
      voltageLabel: `${m.operatingVoltage.toFixed(1)}V Logic`,
      interfaceLabel: `${m.clockMHz} MHz · ${m.connectivity[0]}`,
      description: m.summary,
      priceUsd: m.priceUsd,
      stock: m.stock,
      vn: getVietnamListing(m.id, m.name, m.priceUsd, m.stock),
    }));

    const compItems: MarketProduct[] = HARDWARE_COMPONENTS.map((c) => ({
      id: c.id,
      kind: 'component',
      name: c.name,
      sku: c.sku,
      category: c.category,
      voltageLabel: c.operatingVoltage,
      interfaceLabel: c.interfaceType,
      description: c.description,
      priceUsd: c.priceUsd,
      stock: c.stock,
      simBehavior: c.simBehavior,
      vn: getVietnamListing(c.id, c.name, c.priceUsd, c.stock),
    }));

    return [...mcuItems, ...compItems];
  }, []);

  const visibleProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = catalog.filter((item) => {
      const matchFilter = filter === 'All' || item.category === filter;
      const matchQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.interfaceLabel.toLowerCase().includes(q) ||
        item.vn.shopeeShop.toLowerCase().includes(q);
      return matchFilter && matchQuery;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.vn.vndPrice - b.vn.vndPrice);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.vn.vndPrice - a.vn.vndPrice);
    }
    return list;
  }, [catalog, filter, query, sortBy]);

  const userAnchor = useMemo(
    () => resolveVietnamAnchorFromAddress(addressQuery, cityFilter),
    [addressQuery, cityFilter]
  );

  const nearbyShops = useMemo(() => {
    return VN_OFFLINE_SHOPS.filter((s) => cityFilter === 'All' || s.city === cityFilter)
      .map((s) => ({
        ...s,
        distanceKm: haversineKm(userAnchor.lat, userAnchor.lng, s.lat, s.lng),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [cityFilter, userAnchor]);

  function handleAdd(item: MarketProduct) {
    onAddToCart({
      id: item.id,
      name: item.name,
      sku: item.sku,
      category: item.category,
      unitPriceUsd: item.priceUsd,
      unitPriceVnd: item.vn.vndPrice,
      quantity: 1,
    });
    setRecentlyAddedId(item.id);
    window.setTimeout(() => setRecentlyAddedId(null), 1200);
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-8 animate-cf-enter">
      {/* Vietnam Hardware Procurement Hero */}
      <section className="rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0D1829] overflow-hidden shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-center space-y-4">
            <div className="text-[11px] font-mono text-cyan-700 dark:text-cyan-400">
              VIETNAM_HARDWARE_MARKET · VND PRICING · SHOPEE MALL &amp; LOCAL LAB SHOPS
            </div>
            <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
              {t.marketTitle}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              {t.marketSubtitle}
            </p>
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
              {t.lastUpdatedLabel}: {MARKET_LAST_UPDATED} · 6 VN stores verified (TP.HCM · Hà Nội · Đà Nẵng)
            </div>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => setFilter('Microcontrollers')}
                className="px-4 py-2 text-xs font-medium text-white bg-[#0B162C] dark:bg-cyan-600 hover:bg-slate-800 dark:hover:bg-cyan-500 rounded-lg transition-colors"
              >
                {language === 'vi' ? 'Xem Vi Điều Khiển' : 'Browse Microcontrollers'}
              </button>
              <a
                href="#offline-shops-vn"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-[#132238] border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-[#1A2F4D] rounded-lg transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" aria-hidden="true" />
                <span>{language === 'vi' ? 'Cửa Hàng Gần Bạn' : 'Offline Shops Near You'}</span>
              </a>
              <a
                href="#counterfeit-guide"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 rounded-lg transition-colors"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <span>{language === 'vi' ? 'Cảnh Báo Hàng Nhái' : 'Clone & Counterfeit Guide'}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 relative bg-slate-100 dark:bg-[#081020] min-h-[240px] border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800">
            <img
              src="/src/assets/images/product_mcu_boards_1795428175052.jpg"
              alt="Arduino UNO R3, ESP32, and Raspberry Pi boards"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Transparent Affiliate & Sourcing Disclosure */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-[#0B162C] px-5 py-3.5 flex items-start gap-3 text-xs text-slate-600 dark:text-slate-300">
        <Info className="w-4 h-4 text-cyan-600 dark:text-cyan-400 mt-0.5 shrink-0" aria-hidden="true" />
        <div>
          <span className="font-semibold text-slate-900 dark:text-white">
            {t.affiliateDisclosureTitle}:{' '}
          </span>
          <span>{t.affiliateDisclosureBody}</span>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/75 dark:bg-[#0D1829] border border-slate-300/60 dark:border-slate-800 rounded-lg">
          {FILTERS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filter === cat
                  ? 'bg-white dark:bg-cyan-600 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <label htmlFor="market-search" className="sr-only">
              Search marketplace parts
            </label>
            <input
              id="market-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ESP32, Hshop, I2C, SKU..."
              className="w-full pl-8 pr-3 py-2 text-xs bg-white dark:bg-[#0D1829] text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-600"
            />
          </div>

          <label htmlFor="market-sort" className="sr-only">
            Sort parts
          </label>
          <select
            id="market-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
            className="px-3 py-2 text-xs bg-white dark:bg-[#0D1829] text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-600"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Giá VND: Thấp đến Cao</option>
            <option value="price-desc">Giá VND: Cao đến Thấp</option>
          </select>
        </div>
      </section>

      {/* Product Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleProducts.map((item) => {
          const added = recentlyAddedId === item.id;
          const showPhoto = Boolean(item.vn.photoUrl && !failedPhotoIds[item.id]);
          const isOutOfStock = item.stock <= 0;
          const substitutes = getPartSubstitutes(item.id);
          const primarySub = substitutes[0];
          const subProduct = primarySub ? catalog.find((p) => p.id === primarySub.substituteId) : undefined;

          return (
            <article
              key={item.id}
              className="rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0D1829] overflow-hidden flex flex-col justify-between hover:border-cyan-500/60 dark:hover:border-cyan-500/50 transition-colors shadow-xs"
            >
              <div>
                {/* Realistic 2D Product Photo + 3D Inspector Trigger */}
                <div className="relative h-48 engineering-grid border-b border-slate-200 dark:border-slate-800 flex items-center justify-center overflow-hidden bg-slate-50 dark:bg-[#081020]">
                  {showPhoto ? (
                    <img
                      src={item.vn.photoUrl}
                      alt={item.name}
                      onError={() =>
                        setFailedPhotoIds((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="w-full h-full object-contain p-3 bg-white dark:bg-[#0E192B]"
                    />
                  ) : (
                    <div className="p-5 flex items-center justify-center w-full h-full">
                      <ComponentIconSvg
                        kind={item.kind}
                        behavior={item.simBehavior}
                        className="w-44 h-32"
                      />
                    </div>
                  )}

                  <span
                    className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono font-semibold rounded border ${
                      item.vn.credibilityBadge === 'Shopee Mall'
                        ? 'bg-rose-700 text-white border-rose-800'
                        : 'bg-orange-600 text-white border-orange-700'
                    }`}
                  >
                    <Award className="w-3 h-3" aria-hidden="true" />
                    <span>{item.vn.credibilityBadge}</span>
                  </span>

                  {graphicsMode !== '2d' && (
                    <button
                      type="button"
                      onClick={() =>
                        setInspect3DProduct({
                          id: item.id,
                          kind: item.kind,
                          name: item.name,
                          sku: item.sku,
                          shopeeUrl: item.vn.shopeeUrl,
                        })
                      }
                      aria-label={`View 3D Model of ${item.name}`}
                      className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-mono font-medium bg-[#0B162C]/90 hover:bg-cyan-700 text-white rounded-md border border-slate-600 transition-colors"
                    >
                      <Box className="w-3 h-3 text-cyan-300" aria-hidden="true" />
                      <span>3D Model</span>
                    </button>
                  )}
                </div>

                <div className="p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="text-cyan-700 dark:text-cyan-400 font-medium">{item.category}</span>
                    <span className="font-mono">{item.sku}</span>
                  </div>

                  <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                    {item.name}
                  </h2>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                    {item.description}
                  </p>

                  {/* Seller Credibility, Price Freshness & Source */}
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] px-3 py-2 space-y-1 text-[11px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {item.vn.shopeeShop}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-amber-600 dark:text-amber-400 shrink-0 tabular-nums">
                        <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                        <span>{item.vn.rating.toFixed(1)}</span>
                        <span className="text-slate-400">· {item.vn.monthlySold}</span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                        <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                        <span>{item.vn.qualityTier}</span>
                      </span>
                      <span className="font-mono">{item.voltageLabel}</span>
                    </div>
                    <div className="pt-1 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 text-[10px] font-mono text-slate-500 dark:text-slate-400">
                      <span>{t.lastUpdatedLabel}: {item.vn.lastUpdated}</span>
                      <a
                        href={item.vn.realStoreUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-700 dark:text-cyan-400 hover:underline inline-flex items-center gap-0.5 truncate"
                      >
                        <span>{item.vn.sourceLabel}</span>
                        <ExternalLink className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                      </a>
                    </div>
                  </div>

                  {/* Clone Warning Pointer (ESP32, STM32, CH340/FT232) */}
                  {item.vn.cloneAdvisoryId && (
                    <a
                      href="#counterfeit-guide"
                      className="flex items-center gap-1.5 text-[11px] font-medium text-amber-800 dark:text-amber-300 hover:underline"
                    >
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                      <span>
                        {language === 'vi'
                          ? 'Kiểm tra lưu ý phân biệt chip thật/nhái bên dưới'
                          : 'View counterfeit & clone verification checks below'}
                      </span>
                    </a>
                  )}

                  {/* Automatic Out-of-Stock Drop-In Substitute Callout */}
                  {isOutOfStock && primarySub && (
                    <div
                      data-testid={`substitute-box-${item.id}`}
                      className="rounded-lg border border-orange-300 dark:border-orange-800 bg-orange-50/80 dark:bg-orange-950/35 p-3 space-y-1.5 text-[11px]"
                    >
                      <div className="font-mono font-bold text-orange-800 dark:text-orange-300 flex items-center gap-1">
                        <ArrowRightLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.substituteTitle}: {primarySub.substituteSku}</span>
                      </div>
                      <p className="text-orange-950 dark:text-orange-100 leading-relaxed">
                        {language === 'vi' ? primarySub.reasonVi : primarySub.reason}
                      </p>
                      <div className="font-mono text-[10px] text-orange-800/90 dark:text-orange-200/90">
                        {language === 'vi' ? primarySub.wiringDiffVi : primarySub.wiringDiff}
                      </div>
                      {subProduct && (
                        <button
                          type="button"
                          onClick={() => handleAdd(subProduct)}
                          className="mt-1 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-orange-600 hover:bg-orange-500 rounded"
                        >
                          <Plus className="w-3 h-3" aria-hidden="true" />
                          <span>{t.useSubstitute} ({primarySub.substituteSku})</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#081020] space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <div className="text-lg font-mono font-bold text-orange-600 dark:text-orange-400 tabular-nums">
                      {formatVnd(item.vn.vndPrice)}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      Ref: ${item.priceUsd.toFixed(2)} ·{' '}
                      <span className={isOutOfStock ? 'text-rose-600 dark:text-rose-400 font-semibold' : ''}>
                        {isOutOfStock ? t.outOfStock : `${item.stock} ${t.inStockLabel}`}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <a
                      href={item.vn.realStoreUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2 py-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#111F36] border border-slate-300 dark:border-slate-700 hover:bg-slate-100 rounded-lg whitespace-nowrap"
                    >
                      <span>{language === 'vi' ? 'Web Shop' : 'Store'}</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                    <a
                      href={item.vn.shopeeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-orange-700 dark:text-orange-300 bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800/70 hover:bg-orange-100 dark:hover:bg-orange-900/50 rounded-lg whitespace-nowrap"
                    >
                      <span>Shopee VN</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onLaunchInWorkbench(item.kind, item.id)}
                    title="Open in Circuit Workbench"
                    aria-label={`Test ${item.name} in Workbench`}
                    className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#111F36] border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-[#182B49] rounded-lg whitespace-nowrap"
                  >
                    <Cpu className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                    <span>{language === 'vi' ? 'Mô phỏng' : 'Simulate'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => handleAdd(item)}
                    aria-label={`Add ${item.name} to cart`}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                      isOutOfStock
                        ? 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                        : added
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#0B162C] dark:bg-cyan-600 hover:bg-slate-800 dark:hover:bg-cyan-500 text-white'
                    }`}
                  >
                    {isOutOfStock ? (
                      <span>{t.outOfStock}</span>
                    ) : added ? (
                      <>
                        <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{language === 'vi' ? 'Đã thêm' : 'Added'}</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{language === 'vi' ? 'Thêm vào giỏ' : 'Add to Cart'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Counterfeit & Clone Verification Guide (ESP32, STM32, CH340 vs FT232) */}
      <section
        id="counterfeit-guide"
        data-testid="counterfeit-guide-section"
        className="rounded-xl border border-amber-300/80 dark:border-amber-900/70 bg-white dark:bg-[#0D1829] p-6 sm:p-8 space-y-5 shadow-xs"
      >
        <div className="space-y-1.5">
          <div className="text-[11px] font-mono uppercase tracking-wider text-amber-700 dark:text-amber-400">
            HARDWARE_QUALITY_CONTROL · ESP32 · STM32 · CH340 / FT232RL
          </div>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-white">
            {t.counterfeitGuideTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {COUNTERFEIT_ADVISORIES.map((adv) => (
            <article
              key={adv.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] p-5 space-y-3 text-xs"
            >
              <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{adv.severity.toUpperCase()}</span>
              </div>
              <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                {language === 'vi' ? adv.titleVi : adv.title}
              </h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {language === 'vi' ? adv.summaryVi : adv.summary}
              </p>

              <div className="space-y-1">
                <div className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                  {language === 'vi' ? 'Dấu hiệu hàng chuẩn:' : 'Genuine Markers:'}
                </div>
                <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                  {(language === 'vi' ? adv.authenticMarkersVi : adv.authenticMarkers).map((m, idx) => (
                    <li key={idx}>{m}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1">
                <div className="font-mono font-semibold text-rose-700 dark:text-rose-400">
                  {language === 'vi' ? 'Dấu hiệu hàng nhái / clone:' : 'Clone Warning Signs:'}
                </div>
                <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                  {(language === 'vi' ? adv.cloneMarkersVi : adv.cloneMarkers).map((m, idx) => (
                    <li key={idx}>{m}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Offline Electronics Shops Around Your Address in Vietnam */}
      <section
        id="offline-shops-vn"
        data-testid="vn-offline-shops-section"
        className="rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-6 sm:p-8 space-y-6 shadow-xs"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1.5">
            <div className="text-[11px] font-mono text-orange-600 dark:text-orange-400">
              VIETNAM_OFFLINE_LOCATOR · CAMPUS DISTANCE RADAR · GOOGLE MAPS LINKS
            </div>
            <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
              Offline Electronics Stores Around Your Address
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
              Enter your district/university or pick a city hub below to rank trusted local component suppliers (Hshop, Nshop, Thế Giới IC, Minh Hà, 3M, Vi Chip) by distance and open turn-by-turn directions in Google Maps.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-[#081020] border border-slate-200 dark:border-slate-800 rounded-lg self-start">
            {CITIES.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => {
                  setCityFilter(city);
                  if (city === 'TP.HCM') setAddressQuery('ĐH Bách Khoa TP.HCM & Nguyễn Thị Nhỏ (Q.10)');
                  if (city === 'Hà Nội') setAddressQuery('ĐH Bách Khoa Hà Nội & Hàng Bài');
                  if (city === 'Đà Nẵng') setAddressQuery('ĐH Bách Khoa Đà Nẵng (Liên Chiểu)');
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  cityFilter === city
                    ? 'bg-white dark:bg-cyan-600 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {city === 'All' ? 'All Cities' : city}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Address Bar + Quick Campus Anchors + Local Radar Map */}
          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="vn-address-input"
                className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300"
              >
                YOUR ADDRESS / DISTRICT / UNIVERSITY
              </label>
              <div className="relative">
                <MapPin
                  className="w-4 h-4 text-orange-600 dark:text-orange-400 absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="vn-address-input"
                  type="text"
                  value={addressQuery}
                  onChange={(e) => setAddressQuery(e.target.value)}
                  placeholder="VD: Thủ Đức, Quận 10, Bách Khoa Hà Nội, Liên Chiểu..."
                  className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 dark:bg-[#081020] text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-600"
                />
              </div>
              <div className="text-[11px] font-mono text-cyan-700 dark:text-cyan-400">
                Reference Pin: {userAnchor.label} ({userAnchor.lat.toFixed(4)}, {userAnchor.lng.toFixed(4)})
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {VN_ADDRESS_ANCHORS.map((anchor) => (
                <button
                  key={anchor.id}
                  type="button"
                  onClick={() => {
                    setCityFilter(anchor.city);
                    setAddressQuery(anchor.label);
                  }}
                  className={`px-2.5 py-1 text-[11px] rounded-md border transition-colors ${
                    userAnchor.id === anchor.id
                      ? 'bg-cyan-50 dark:bg-cyan-950/60 border-cyan-500 text-cyan-900 dark:text-cyan-200 font-medium'
                      : 'bg-slate-50 dark:bg-[#081020] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {anchor.label}
                </button>
              ))}
            </div>

            {/* Local Relative Proximity Radar (Zero Google Maps JS SDK) */}
            <div className="rounded-xl border border-slate-300 dark:border-slate-800 bg-[#081222] p-4 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-cyan-300">
                <span>LOCAL PROXIMITY PLOT ({cityFilter})</span>
                <span>CENTER = YOU</span>
              </div>
              <svg
                viewBox="0 0 320 220"
                className="w-full h-48 rounded border border-slate-800 bg-[#060E1B]"
                aria-label="Local distance plot of Vietnam electronics shops relative to your selected address"
              >
                <circle cx="160" cy="110" r="35" fill="none" stroke="#1e293b" strokeDasharray="3 3" />
                <circle cx="160" cy="110" r="70" fill="none" stroke="#1e293b" strokeDasharray="3 3" />
                <circle cx="160" cy="110" r="102" fill="none" stroke="#1e293b" strokeDasharray="3 3" />
                <line x1="160" y1="8" x2="160" y2="212" stroke="#0f172a" />
                <line x1="8" y1="110" x2="312" y2="110" stroke="#0f172a" />

                {/* Shop relative vectors */}
                {nearbyShops.slice(0, 6).map((shop, idx) => {
                  const dLat = (shop.lat - userAnchor.lat) * 820;
                  const dLng = (shop.lng - userAnchor.lng) * 820;
                  const px = Math.max(24, Math.min(296, 160 + dLng));
                  const py = Math.max(22, Math.min(198, 110 - dLat));
                  return (
                    <g key={shop.id}>
                      <line
                        x1="160"
                        y1="110"
                        x2={px}
                        y2={py}
                        stroke="rgba(34,211,238,0.35)"
                        strokeWidth="1"
                      />
                      <circle cx={px} cy={py} r="5" fill="#22d3ee" />
                      <text
                        x={px + 7}
                        y={py + (idx % 2 === 0 ? -4 : 10)}
                        fill="#cbd5e1"
                        fontSize="8.5"
                        fontFamily="monospace"
                      >
                        {shop.name
                          .replace('Linh Kiện Điện Tử ', '')
                          .replace('Banlinhkien ', '')
                          .replace(' — Điện Tử & Robot', '')
                          .replace(' (Thegioiic.com)', '')
                          .slice(0, 18)}{' '}
                        ({shop.distanceKm}km)
                      </text>
                    </g>
                  );
                })}

                {/* User Reference Pin */}
                <circle cx="160" cy="110" r="6" fill="#f97316" stroke="#ffffff" strokeWidth="2" />
              </svg>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `linh kien dien tu near ${addressQuery}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-cyan-700 hover:bg-cyan-600 rounded-lg transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Search All Nearby Stores in Google Maps</span>
              </a>
            </div>
          </div>

          {/* Right: Ranked Verified Offline Shop Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-4">
            {nearbyShops.map((shop) => {
              const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                `${shop.name}, ${shop.address}`
              )}`;
              const mapsDirUrl = `https://www.google.com/maps/dir/?api=1&origin=${userAnchor.lat},${userAnchor.lng}&destination=${shop.lat},${shop.lng}`;

              return (
                <article
                  key={shop.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] p-4 flex flex-col justify-between gap-3 hover:border-cyan-500/60 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                      <span className="px-2 py-0.5 rounded bg-cyan-50 dark:bg-cyan-950/60 text-cyan-800 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800/60">
                        {shop.city} · {shop.district}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400 font-semibold tabular-nums">
                          <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                          <span>{shop.rating.toFixed(1)}</span>
                        </span>
                        <span className="font-semibold text-orange-600 dark:text-orange-400 tabular-nums">
                          {shop.distanceKm} km away
                        </span>
                      </div>
                    </div>

                    <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                      {shop.name}
                    </h3>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {shop.address}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                      <span className="inline-flex items-center gap-1">
                        <Phone className="w-3 h-3" aria-hidden="true" />
                        <span>{shop.phone}</span>
                      </span>
                      <span>{shop.hours}</span>
                    </div>

                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {shop.specialties.map((sp) => (
                        <span
                          key={sp}
                          className="px-2 py-0.5 text-[10px] font-mono rounded bg-white dark:bg-[#0D1829] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                        >
                          {sp}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
                    <a
                      href={mapsSearchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-slate-800 dark:text-slate-100 bg-white dark:bg-[#111F36] border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-[#182B49] rounded-lg"
                    >
                      <MapPin className="w-3 h-3 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                      <span>Google Maps</span>
                    </a>
                    <a
                      href={mapsDirUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-white bg-cyan-700 hover:bg-cyan-600 rounded-lg"
                    >
                      <Navigation className="w-3 h-3" aria-hidden="true" />
                      <span>Chỉ đường</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {inspect3DProduct && (
        <Suspense fallback={null}>
          <LazyHardwareProduct3DModal
            product={inspect3DProduct}
            onClose={() => setInspect3DProduct(null)}
          />
        </Suspense>
      )}
    </div>
  );
}

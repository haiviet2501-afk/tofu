import { useEffect, useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  CheckCircle2,
  ExternalLink,
  ShoppingBag,
  Store,
  X,
} from 'lucide-react';
import { HARDWARE_COMPONENTS } from '../data/components';
import { MICROCONTROLLERS } from '../data/mcus';
import { getVietnamListing, MARKET_LAST_UPDATED } from '../data/vietnamMarket';
import { BomLineItem, CartItem, LanguageCode } from '../types/iot';
import { compareBomAcrossShops, formatVnd } from '../utils/projectHelpers';

interface BomCompareModalProps {
  open: boolean;
  bomItems: BomLineItem[];
  language: LanguageCode;
  onClose: () => void;
  onAddShopBomToCart: (items: CartItem[]) => void;
  onSwapComponentInCircuit?: (fromComponentId: string, toComponentId: string) => void;
}

export function BomCompareModal({
  open,
  bomItems,
  language,
  onClose,
  onAddShopBomToCart,
  onSwapComponentInCircuit,
}: BomCompareModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const enrichedBom = useMemo(
    () =>
      bomItems.map((b) => {
        const comp = HARDWARE_COMPONENTS.find((c) => c.id === b.id);
        const mcu = MICROCONTROLLERS.find((m) => m.id === b.id);
        return {
          ...b,
          inStock: comp?.stock ?? mcu?.stock ?? b.inStock ?? 20,
        };
      }),
    [bomItems]
  );

  const shopRows = useMemo(() => compareBomAcrossShops(enrichedBom), [enrichedBom]);

  if (!open) return null;

  const bestShop = shopRows[0];

  function handleBuyAtShop(shopId: string) {
    const chosen = shopRows.find((r) => r.shopId === shopId);
    if (!chosen) return;
    const cartItems: CartItem[] = enrichedBom.map((b) => {
      const line = chosen.itemBreakdown.find((i) => i.partId === b.id);
      const vn = getVietnamListing(b.id, b.name, b.unitPriceUsd, b.inStock);
      return {
        id: b.id,
        name: b.name,
        sku: b.sku,
        category: `${chosen.shopName} BOM`,
        unitPriceUsd: b.unitPriceUsd,
        unitPriceVnd: line?.unitVnd ?? vn.vndPrice,
        quantity: b.quantity,
      };
    });
    onAddShopBomToCart(cartItems);
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bom-compare-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/65 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[88vh] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1829] shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111F36] flex items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
              {language === 'vi'
                ? `SO SÁNH BOM TẠI CỬA HÀNG VN · CẬP NHẬT ${MARKET_LAST_UPDATED}`
                : `VIETNAM BOM CROSS-SHOP COMPARISON · UPDATED ${MARKET_LAST_UPDATED}`}
            </div>
            <h2
              id="bom-compare-title"
              className="text-lg font-display font-bold text-slate-900 dark:text-white"
            >
              {language === 'vi'
                ? 'Danh Sách Mua Linh Kiện & So Sánh Giá Các Shop'
                : 'Circuit BOM Shopping List & Shop Price Comparison'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close BOM comparison dialog"
            className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {bestShop && (
            <div className="rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1 text-xs">
                <div className="font-mono font-semibold text-emerald-800 dark:text-emerald-300">
                  {language === 'vi' ? 'GỢI Ý TỐI ƯU NHẤT' : 'BEST OVERALL SHOP MATCH'} ·{' '}
                  {bestShop.city}
                </div>
                <div className="text-sm font-display font-bold text-slate-900 dark:text-white">
                  {bestShop.shopName} — {formatVnd(bestShop.totalVnd)}
                </div>
                <div className="text-slate-600 dark:text-slate-300">
                  {bestShop.missingItemIds.length === 0
                    ? language === 'vi'
                      ? `Đủ tất cả ${bestShop.availableCount} linh kiện trong kho.`
                      : `All ${bestShop.availableCount} BOM line items ready in stock.`
                    : language === 'vi'
                    ? `${bestShop.missingItemIds.length} linh kiện hết hàng — xem gợi ý thay thế bên dưới.`
                    : `${bestShop.missingItemIds.length} item(s) out of stock — drop-in substitute suggested below.`}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleBuyAtShop(bestShop.shopId)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-600 rounded-lg whitespace-nowrap shrink-0"
              >
                <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {language === 'vi' ? 'Mua BOM tại shop này' : 'Order BOM from Best Shop'}
                </span>
              </button>
            </div>
          )}

          {/* Cross-shop comparison table */}
          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-[#081020] border-b border-slate-200 dark:border-slate-800 font-mono text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="py-2.5 px-4 font-medium">
                    {language === 'vi' ? 'Cửa hàng' : 'Supplier Shop'}
                  </th>
                  <th className="py-2.5 px-4 font-medium">
                    {language === 'vi' ? 'Thành phố' : 'City'}
                  </th>
                  <th className="py-2.5 px-4 font-medium">
                    {language === 'vi' ? 'Tình trạng kho' : 'Stock Coverage'}
                  </th>
                  <th className="py-2.5 px-4 font-medium text-right">
                    {language === 'vi' ? 'Tổng BOM (VND)' : 'Estimated Total'}
                  </th>
                  <th className="py-2.5 px-4 font-medium text-right">
                    {language === 'vi' ? 'Thao tác' : 'Action'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {shopRows.map((row) => (
                  <tr key={row.shopId} className="hover:bg-slate-50 dark:hover:bg-[#132238]/60">
                    <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">
                      <div className="flex items-center gap-2">
                        <Store className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" aria-hidden="true" />
                        <span>{row.shopName}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300">
                      {row.city}
                    </td>
                    <td className="py-3 px-4">
                      {row.missingItemIds.length === 0 ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {row.availableCount}/{row.itemBreakdown.length}{' '}
                            {language === 'vi' ? 'có sẵn' : 'in stock'}
                          </span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-orange-700 dark:text-orange-400 font-medium">
                          <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {row.missingItemIds.length}{' '}
                            {language === 'vi' ? 'hết hàng' : 'out of stock'}
                          </span>
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-orange-600 dark:text-orange-400 tabular-nums">
                      {formatVnd(row.totalVnd)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <a
                          href={row.storeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <span>{language === 'vi' ? 'Web Shop' : 'Store'}</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleBuyAtShop(row.shopId)}
                          className="px-2.5 py-1 text-[11px] font-medium text-white bg-[#0B162C] dark:bg-cyan-600 hover:bg-slate-800 dark:hover:bg-cyan-500 rounded"
                        >
                          {language === 'vi' ? 'Chọn shop' : 'Select'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Line Item Stock & Automatic Substitute Suggestions */}
          {bestShop && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-slate-700 dark:text-slate-300">
                {language === 'vi'
                  ? 'Chi tiết từng linh kiện & thay thế khi hết hàng'
                  : 'Line-Item Breakdown & Out-of-Stock Substitutes'}
              </h3>
              <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800">
                {bestShop.itemBreakdown.map((line) => (
                  <div
                    key={line.partId}
                    className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {line.qty}× {line.name}
                      </div>
                      <div className="font-mono text-slate-500 dark:text-slate-400">
                        {formatVnd(line.unitVnd)} / {language === 'vi' ? 'cái' : 'unit'} ·{' '}
                        {line.inStock > 0
                          ? `${line.inStock} ${language === 'vi' ? 'còn hàng' : 'in stock'}`
                          : language === 'vi'
                          ? 'Tạm hết hàng tại nguồn chính'
                          : 'Out of stock'}
                      </div>
                      {line.substituteSuggested && (
                        <div className="mt-1.5 rounded border border-orange-300 dark:border-orange-800 bg-orange-50/70 dark:bg-orange-950/30 p-2.5 text-orange-950 dark:text-orange-100 space-y-1">
                          <div className="font-semibold">
                            {language === 'vi' ? 'Gợi ý thay thế:' : 'Suggested Substitute:'}{' '}
                            {line.substituteSuggested.substituteName} (
                            {line.substituteSuggested.substituteSku})
                          </div>
                          <div>
                            {language === 'vi'
                              ? line.substituteSuggested.reasonVi
                              : line.substituteSuggested.reason}
                          </div>
                          <div className="font-mono text-[11px] opacity-85">
                            {language === 'vi'
                              ? line.substituteSuggested.wiringDiffVi
                              : line.substituteSuggested.wiringDiff}
                          </div>
                        </div>
                      )}
                    </div>

                    {line.substituteSuggested && onSwapComponentInCircuit && (
                      <button
                        type="button"
                        onClick={() =>
                          onSwapComponentInCircuit(
                            line.partId,
                            line.substituteSuggested!.substituteId
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium text-white bg-orange-600 hover:bg-orange-500 rounded-lg whitespace-nowrap shrink-0 self-start sm:self-center"
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {language === 'vi'
                            ? `Đổi sang ${line.substituteSuggested.substituteSku}`
                            : `Swap to ${line.substituteSuggested.substituteSku}`}
                        </span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

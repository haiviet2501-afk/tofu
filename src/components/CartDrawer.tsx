import { useEffect, useState } from 'react';
import { CheckCircle2, Minus, Plus, Trash2, X } from 'lucide-react';
import { CartItem, MarketplaceOrder } from '../types/iot';
import { calculateCartTotals, formatVnd, usdToVnd } from '../utils/projectHelpers';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [shippingTier, setShippingTier] = useState<'Standard' | 'Express Lab'>('Standard');
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<MarketplaceOrder | null>(null);
  const [confirmedVndTotal, setConfirmedVndTotal] = useState<number | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setConfirmedOrder(null);
        setConfirmedVndTotal(null);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const totals = calculateCartTotals(items, shippingTier);

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    if (!customerName.trim() || !email.trim() || !shippingAddress.trim()) {
      setErrorMsg('Please complete recipient name, email, and shipping address.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          email: email.trim(),
          shippingAddress: shippingAddress.trim(),
          shippingTier,
          items,
          subtotalUsd: totals.subtotalUsd,
          shippingUsd: totals.shippingUsd,
          totalUsd: totals.totalUsd,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not place order.');
      } else {
        setConfirmedVndTotal(totals.totalVnd);
        setConfirmedOrder(data.order as MarketplaceOrder);
        onClearCart();
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Network error submitting order.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={() => {
        setConfirmedOrder(null);
        setConfirmedVndTotal(null);
        onClose();
      }}
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white dark:bg-[#0D1829] h-full border-l border-slate-300 dark:border-slate-800 flex flex-col justify-between overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111F36] flex items-center justify-between">
          <div>
            <h2 id="cart-drawer-title" className="text-base font-display font-bold text-slate-900 dark:text-white">
              Hardware Procurement Cart
            </h2>
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {totals.itemCount} item{totals.itemCount === 1 ? '' : 's'} selected
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Cart"
            onClick={() => {
              setConfirmedOrder(null);
              onClose();
            }}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {confirmedOrder ? (
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-5 space-y-3">
              <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-display font-semibold">
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                <span>Order {confirmedOrder.id} Confirmed</span>
              </div>
              <p className="text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
                Dispatch queued for {confirmedOrder.customerName} ({confirmedOrder.shippingTier}). Total charged:{' '}
                <span className="font-mono font-semibold tabular-nums">
                  {formatVnd(confirmedVndTotal ?? usdToVnd(confirmedOrder.totalUsd))} (${confirmedOrder.totalUsd.toFixed(2)})
                </span>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setConfirmedOrder(null);
                  setConfirmedVndTotal(null);
                  onClose();
                }}
                className="px-4 py-2 text-xs font-medium text-white bg-[#0B162C] dark:bg-cyan-600 hover:bg-slate-800 dark:hover:bg-cyan-500 rounded-lg"
              >
                Continue Engineering
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Your hardware cart is empty</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Add parts from the Marketplace, DIY Blueprints, or your Workbench Bill of Materials.
              </p>
            </div>
          ) : (
            <>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((item) => (
                  <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                        {item.sku} · {formatVnd(item.unitPriceVnd ?? usdToVnd(item.unitPriceUsd))} (${item.unitPriceUsd.toFixed(2)})
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="inline-flex items-center border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-[#081020]">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.name}`}
                          onClick={() => onUpdateQty(item.id, -1)}
                          className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                        >
                          <Minus className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <span className="px-2 text-xs font-mono tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.name}`}
                          onClick={() => onUpdateQty(item.id, 1)}
                          className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                        >
                          <Plus className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${item.name} from cart`}
                        onClick={() => onRemoveItem(item.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <form
                id="checkout-form"
                onSubmit={handleCheckout}
                className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800"
              >
                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Shipping &amp; Lab Dispatch
                </h3>
                <div>
                  <label htmlFor="ship-tier" className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                    Delivery Speed
                  </label>
                  <select
                    id="ship-tier"
                    value={shippingTier}
                    onChange={(e) => setShippingTier(e.target.value as 'Standard' | 'Express Lab')}
                    className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-[#081020] text-slate-900 dark:text-slate-100"
                  >
                    <option value="Standard">Standard Ground (25.000₫ · Free over 500.000₫)</option>
                    <option value="Express Lab">Express Lab Overnight (45.000₫ / $14.50)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="order-name" className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                    Engineer / Recipient Name
                  </label>
                  <input
                    id="order-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nguyễn Minh Khôi"
                    className="w-full px-3 py-2 text-xs bg-white dark:bg-[#081020] text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                </div>

                <div>
                  <label htmlFor="order-email" className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                    Receipt Email
                  </label>
                  <input
                    id="order-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="khoi@hcmut.edu.vn"
                    className="w-full px-3 py-2 text-xs bg-white dark:bg-[#081020] text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                </div>

                <div>
                  <label htmlFor="order-address" className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                    Lab / Shipping Address
                  </label>
                  <input
                    id="order-address"
                    type="text"
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="268 Lý Thường Kiệt, P.14, Q.10, TP.HCM"
                    className="w-full px-3 py-2 text-xs bg-white dark:bg-[#081020] text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                </div>

                {errorMsg && (
                  <p
                    role="alert"
                    className="text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-lg p-2.5"
                  >
                    {errorMsg}
                  </p>
                )}
              </form>
            </>
          )}
        </div>

        {items.length > 0 && !confirmedOrder && (
          <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111F36] space-y-3">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">
                  {formatVnd(totals.subtotalVnd)} (${totals.subtotalUsd.toFixed(2)})
                </span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Shipping ({shippingTier})</span>
                <span className="font-mono tabular-nums">
                  {totals.shippingVnd === 0
                    ? 'FREE'
                    : `${formatVnd(totals.shippingVnd)} ($${totals.shippingUsd.toFixed(2)})`}
                </span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-slate-900 dark:text-white pt-1 border-t border-slate-200 dark:border-slate-700">
                <span>Total</span>
                <span className="font-mono tabular-nums text-orange-600 dark:text-orange-400">
                  {formatVnd(totals.totalVnd)} (${totals.totalUsd.toFixed(2)})
                </span>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              disabled={submitting}
              className="w-full py-2.5 px-4 text-xs font-medium text-white bg-cyan-700 hover:bg-cyan-800 dark:bg-cyan-600 dark:hover:bg-cyan-500 disabled:opacity-60 rounded-lg transition-colors"
            >
              {submitting ? 'Confirming Order...' : `Place Order (${formatVnd(totals.totalVnd)})`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

import { HARDWARE_COMPONENTS } from '../data/components';
import { MICROCONTROLLERS } from '../data/mcus';
import { getPartSubstitutes, getVietnamListing } from '../data/vietnamMarket';
import {
  AcademyCourse,
  AppTab,
  BomLineItem,
  BomShopComparisonRow,
  CartItem,
  CloudProject,
  ComponentCategory,
  HardwareComponent,
  MicrocontrollerSpec,
  PlacedComponent,
  WireConnection,
} from '../types/iot';

export type VoltageFilter = 'All' | '3.3V' | '5V';

export function filterHardwareComponents(
  components: HardwareComponent[],
  opts: {
    query: string;
    category: 'All' | ComponentCategory;
    voltageFilter?: VoltageFilter;
  }
): HardwareComponent[] {
  const q = opts.query.trim().toLowerCase();
  const vFilter = opts.voltageFilter ?? 'All';

  return components.filter((c) => {
    const catMatch = opts.category === 'All' || c.category === opts.category;
    if (!catMatch) return false;

    if (vFilter === '3.3V') {
      const supports3v3 =
        c.operatingVoltage === '3.3V' ||
        c.operatingVoltage === '3.3V-5V' ||
        c.operatingVoltage === 'Passive';
      if (!supports3v3) return false;
    } else if (vFilter === '5V') {
      const supports5v =
        c.operatingVoltage === '5V' ||
        c.operatingVoltage === '3.3V-5V' ||
        c.operatingVoltage === '5V-12V' ||
        c.operatingVoltage === 'Passive';
      if (!supports5v) return false;
    }

    if (!q) return true;
    const haystack = [
      c.name,
      c.partNumber,
      c.sku,
      c.interfaceType,
      c.operatingVoltage,
      c.category,
      c.description,
    ]
      .join(' ')
      .toLowerCase();

    return q.split(/\s+/).every((term) => haystack.includes(term));
  });
}

export function mergeItemsIntoCart(existing: CartItem[], additions: CartItem[]): CartItem[] {
  const map = new Map<string, CartItem>();
  for (const item of existing) {
    map.set(item.id, { ...item });
  }
  for (const add of additions) {
    const prev = map.get(add.id);
    if (prev) {
      prev.quantity += add.quantity;
    } else {
      map.set(add.id, { ...add });
    }
  }
  return Array.from(map.values());
}

export function calculateCartTotals(
  items: CartItem[],
  shippingTier: 'Standard' | 'Express Lab'
): {
  itemCount: number;
  subtotalUsd: number;
  shippingUsd: number;
  totalUsd: number;
  subtotalVnd: number;
  shippingVnd: number;
  totalVnd: number;
} {
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotalUsd =
    Math.round(items.reduce((sum, i) => sum + i.unitPriceUsd * i.quantity, 0) * 100) / 100;
  const subtotalVnd = items.reduce(
    (sum, i) => sum + (i.unitPriceVnd ?? usdToVnd(i.unitPriceUsd)) * i.quantity,
    0
  );
  const shippingUsd =
    items.length === 0 ? 0 : shippingTier === 'Express Lab' ? 14.5 : subtotalUsd >= 50 ? 0 : 6.9;
  const shippingVnd =
    items.length === 0 ? 0 : shippingTier === 'Express Lab' ? 45000 : subtotalVnd >= 500000 ? 0 : 25000;
  const totalUsd = Math.round((subtotalUsd + shippingUsd) * 100) / 100;
  const totalVnd = subtotalVnd + shippingVnd;
  return { itemCount, subtotalUsd, shippingUsd, totalUsd, subtotalVnd, shippingVnd, totalVnd };
}

export function adaptWiresForMcu(
  targetMcu: MicrocontrollerSpec,
  wires: WireConnection[],
  placedComponents: PlacedComponent[],
  sourceMcu?: MicrocontrollerSpec
): WireConnection[] {
  const validCompIds = new Set(placedComponents.map((p) => p.instanceId));
  const pinMap = new Map(targetMcu.pins.map((p) => [p.id, p]));
  const power5VPin = targetMcu.pins.find((p) => p.type === 'power-5v');
  const power3v3Pin = targetMcu.pins.find((p) => p.type === 'power-3v3');
  const gndPin = targetMcu.pins.find((p) => p.type === 'gnd');
  const sdaPin = targetMcu.pins.find((p) => p.type === 'i2c-sda');
  const sclPin = targetMcu.pins.find((p) => p.type === 'i2c-scl');

  const KNOWN_SDA_PINS = new Set(['SDA', 'A4', 'GPIO21', 'GP4', 'PB7', 'D2']);
  const KNOWN_SCL_PINS = new Set(['SCL', 'A5', 'GPIO22', 'GP5', 'PB6', 'D1']);

  const remapMcuPin = (pinId: string, peerPinId?: string): string | null => {
    const sourcePin = sourceMcu?.pins.find((p) => p.id === pinId);
    const upper = pinId.toUpperCase();
    const peerUpper = (peerPinId ?? '').toUpperCase();

    if (sourcePin?.type === 'power-5v' && power5VPin) return power5VPin.id;
    if (sourcePin?.type === 'power-3v3' && power3v3Pin) return power3v3Pin.id;
    if (sourcePin?.type === 'gnd' && gndPin) return gndPin.id;
    if (sourcePin?.type === 'i2c-sda' && sdaPin) return sdaPin.id;
    if (sourcePin?.type === 'i2c-scl' && sclPin) return sclPin.id;

    if (pinMap.has(pinId)) return pinId;

    if ((upper === '5V' || upper === 'VIN' || upper === 'VBUS') && power5VPin) return power5VPin.id;
    if ((upper === '3V3' || upper === '3.3V') && power3v3Pin) return power3v3Pin.id;
    if (upper === 'GND' && gndPin) return gndPin.id;
    if ((upper.includes('SDA') || KNOWN_SDA_PINS.has(upper) || peerUpper === 'SDA') && sdaPin) {
      return sdaPin.id;
    }
    if ((upper.includes('SCL') || KNOWN_SCL_PINS.has(upper) || peerUpper === 'SCL') && sclPin) {
      return sclPin.id;
    }
    return null;
  };

  const next: WireConnection[] = [];
  for (const w of wires) {
    let fromPin = w.fromPin;
    let toPin = w.toPin;

    if (w.fromNode === 'mcu') {
      const mapped = remapMcuPin(w.fromPin, w.toPin);
      if (!mapped) continue;
      fromPin = mapped;
    } else if (!validCompIds.has(w.fromNode)) {
      continue;
    }

    if (w.toNode === 'mcu') {
      const mapped = remapMcuPin(w.toPin, w.fromPin);
      if (!mapped) continue;
      toPin = mapped;
    } else if (!validCompIds.has(w.toNode)) {
      continue;
    }

    next.push({ ...w, fromPin, toPin });
  }
  return next;
}

export function calculateAcademyProgress(
  courses: AcademyCourse[],
  completedLessonIds: string[]
): { totalLessons: number; completedCount: number; percent: number } {
  const totalLessons = courses.reduce((sum, c) => sum + c.lessons.length, 0);
  const completedSet = new Set(completedLessonIds);
  let completedCount = 0;
  for (const c of courses) {
    for (const l of c.lessons) {
      if (completedSet.has(l.id)) completedCount++;
    }
  }
  const percent = totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100);
  return { totalLessons, completedCount, percent };
}

export function buildProjectCsvBom(project: CloudProject): string {
  const mcu = MICROCONTROLLERS.find((m) => m.id === project.mcuId);
  const rows: string[] = ['SKU,Name,Kind,Quantity,UnitPriceUSD,TotalUSD'];
  if (mcu) {
    rows.push(`${mcu.sku},"${mcu.name}",MCU,1,${mcu.priceUsd.toFixed(2)},${mcu.priceUsd.toFixed(2)}`);
  }
  const counts = new Map<string, number>();
  for (const p of project.placedComponents) {
    counts.set(p.componentId, (counts.get(p.componentId) ?? 0) + 1);
  }
  for (const [id, qty] of counts.entries()) {
    const comp = HARDWARE_COMPONENTS.find((c) => c.id === id);
    if (!comp) continue;
    rows.push(
      `${comp.sku},"${comp.name}",${comp.category},${qty},${comp.priceUsd.toFixed(2)},${(
        comp.priceUsd * qty
      ).toFixed(2)}`
    );
  }
  return rows.join('\n');
}

export function calculateOhmLedResistor(
  supplyV: number,
  forwardV: number,
  targetMa: number
): { resistanceOhm: number; powerMw: number; valid: boolean } {
  if (supplyV <= forwardV || targetMa <= 0) {
    return { resistanceOhm: 0, powerMw: 0, valid: false };
  }
  const currentA = targetMa / 1000;
  const resistanceOhm = Math.round(((supplyV - forwardV) / currentA) * 10) / 10;
  const powerMw = Math.round(currentA * currentA * resistanceOhm * 1000 * 10) / 10;
  return { resistanceOhm, powerMw, valid: true };
}

export function calculateGearOutputTorque(
  motorTorqueNm: number,
  driverTeeth: number,
  drivenTeeth: number,
  efficiencyPct: number
): { ratio: number; outputTorqueNm: number } {
  if (driverTeeth <= 0 || drivenTeeth <= 0 || efficiencyPct <= 0) {
    return { ratio: 0, outputTorqueNm: 0 };
  }
  const ratio = Math.round((drivenTeeth / driverTeeth) * 100) / 100;
  const outputTorqueNm =
    Math.round(motorTorqueNm * ratio * (efficiencyPct / 100) * 1000) / 1000;
  return { ratio, outputTorqueNm };
}

export const DIY_LEVEL_ORDER: Record<'Essential' | 'Easy' | 'Intermediate' | 'Hard', number> = {
  Essential: 0,
  Easy: 1,
  Intermediate: 2,
  Hard: 3,
};

export function sortDiyBlueprintsByLevel<T extends { difficulty: 'Essential' | 'Easy' | 'Intermediate' | 'Hard'; estimatedHours: number }>(
  blueprints: T[]
): T[] {
  return [...blueprints].sort((a, b) => {
    const rankDiff = DIY_LEVEL_ORDER[a.difficulty] - DIY_LEVEL_ORDER[b.difficulty];
    if (rankDiff !== 0) return rankDiff;
    return a.estimatedHours - b.estimatedHours;
  });
}

export function formatVnd(amountVnd: number): string {
  const rounded = Math.round(amountVnd / 1000) * 1000;
  return `${rounded.toLocaleString('vi-VN')}₫`;
}

export function usdToVnd(usd: number): number {
  return Math.round((usd * 25400) / 1000) * 1000;
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function gradeHomeworkAnswer(
  params:
    | { type: 'numeric'; rawInput: string; expected: number; tolerance: number }
    | { type: 'choice'; selectedIndex: number | null; correctIndex: number }
): { checked: boolean; correct: boolean; feedback: string } {
  if (params.type === 'choice') {
    if (params.selectedIndex === null) {
      return { checked: false, correct: false, feedback: 'Select an option to check your solution.' };
    }
    const ok = params.selectedIndex === params.correctIndex;
    return {
      checked: true,
      correct: ok,
      feedback: ok
        ? 'Correct! Engineering calculation verified.'
        : 'Not quite — check the formula, units, and hint below.',
    };
  }

  const trimmed = params.rawInput.trim();
  if (!trimmed) {
    return { checked: false, correct: false, feedback: 'Enter a numeric value before checking.' };
  }
  const val = Number(trimmed.replace(',', '.'));
  if (!Number.isFinite(val)) {
    return { checked: true, correct: false, feedback: 'Please enter a valid number (e.g., 120 or 3.33).' };
  }
  const ok = Math.abs(val - params.expected) <= params.tolerance;
  return {
    checked: true,
    correct: ok,
    feedback: ok
      ? `Correct (${val}) — within ±${params.tolerance} tolerance.`
      : `Your answer (${val}) is outside the expected range (${params.expected} ± ${params.tolerance}).`,
  };
}

export function parseHashRoute(hash: string): { tab: AppTab; sectionAnchor?: string } {
  const clean = hash.replace(/^#/, '').trim().toLowerCase();
  if (!clean || clean === 'home') return { tab: 'home' };
  if (clean === 'workbench') return { tab: 'workbench' };
  if (clean === 'offline-shops-vn') {
    return { tab: 'marketplace', sectionAnchor: 'offline-shops-vn' };
  }
  if (clean === 'counterfeit-guide' || clean === 'marketplace') {
    return {
      tab: 'marketplace',
      sectionAnchor: clean === 'counterfeit-guide' ? 'counterfeit-guide' : undefined,
    };
  }
  if (clean === 'diy' || clean === 'diy-blueprints') {
    return { tab: 'diy' };
  }
  if (clean === 'academy' || clean === 'mechatronics-track' || clean === 'leveled-path') {
    return {
      tab: 'academy',
      sectionAnchor: clean === 'academy' ? undefined : clean,
    };
  }
  if (clean === 'cloud' || clean === 'cloud-files') {
    return { tab: 'cloud' };
  }
  if (clean === 'help' || clean === 'help-faq' || clean === 'bug-report') {
    return {
      tab: 'help',
      sectionAnchor: clean === 'bug-report' ? 'bug-report' : undefined,
    };
  }
  return { tab: 'home' };
}

export function formatHashRoute(tab: AppTab, sectionAnchor?: string): string {
  if (sectionAnchor) return `#${sectionAnchor}`;
  switch (tab) {
    case 'home':
      return '#home';
    case 'workbench':
      return '#workbench';
    case 'marketplace':
      return '#marketplace';
    case 'diy':
      return '#diy-blueprints';
    case 'academy':
      return '#academy';
    case 'cloud':
      return '#cloud-files';
    case 'help':
      return '#help-faq';
  }
}

export function compareBomAcrossShops(bomItems: BomLineItem[]): BomShopComparisonRow[] {
  if (bomItems.length === 0) return [];

  const listingEntries = bomItems.map((item) => ({
    item,
    listing: getVietnamListing(item.id, item.name, item.unitPriceUsd, item.inStock),
    substitutes: getPartSubstitutes(item.id),
  }));

  const shopBuckets = new Map<string, BomShopComparisonRow>();

  for (const entry of listingEntries) {
    for (const quote of entry.listing.shopQuotes) {
      let row = shopBuckets.get(quote.shopId);
      if (!row) {
        row = {
          shopId: quote.shopId,
          shopName: quote.shopName,
          city: quote.city,
          storeUrl: quote.storeUrl,
          totalVnd: 0,
          availableCount: 0,
          missingItemIds: [],
          itemBreakdown: [],
        };
        shopBuckets.set(quote.shopId, row);
      }
      const inStock = quote.inStock >= entry.item.quantity ? quote.inStock : 0;
      const lineVnd = quote.priceVnd * entry.item.quantity;
      if (inStock > 0) {
        row.availableCount++;
      } else {
        row.missingItemIds.push(entry.item.id);
      }
      row.totalVnd += lineVnd;
      row.itemBreakdown.push({
        partId: entry.item.id,
        name: entry.item.name,
        qty: entry.item.quantity,
        unitVnd: quote.priceVnd,
        lineVnd,
        inStock: quote.inStock,
        substituteSuggested: inStock === 0 ? entry.substitutes[0] : undefined,
      });
    }
  }

  return Array.from(shopBuckets.values()).sort((a, b) => {
    if (a.missingItemIds.length !== b.missingItemIds.length) {
      return a.missingItemIds.length - b.missingItemIds.length;
    }
    return a.totalVnd - b.totalVnd;
  });
}

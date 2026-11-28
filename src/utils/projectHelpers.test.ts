import test from 'node:test';
import assert from 'node:assert/strict';
import {
  adaptWiresForMcu,
  calculateAcademyProgress,
  calculateCartTotals,
  calculateGearOutputTorque,
  calculateOhmLedResistor,
  compareBomAcrossShops,
  filterHardwareComponents,
  formatHashRoute,
  formatVnd,
  gradeHomeworkAnswer,
  haversineKm,
  mergeItemsIntoCart,
  parseHashRoute,
  sortDiyBlueprintsByLevel,
  usdToVnd,
} from './projectHelpers';
import { ACADEMY_COURSES, ACADEMY_MAJOR_PROFILES } from '../data/academyCourses';
import { HARDWARE_COMPONENTS } from '../data/components';
import { MICROCONTROLLERS } from '../data/mcus';
import {
  COUNTERFEIT_ADVISORIES,
  MARKET_LAST_UPDATED,
  VN_OFFLINE_SHOPS,
  getPartSubstitutes,
  getVietnamListing,
  resolveVietnamAnchorFromAddress,
} from '../data/vietnamMarket';
import {
  generateBlueprintPageHtml,
  generateCoursePageHtml,
  generateSitemapXml,
} from './seoBuilder';
import { tokenizeCodeLine } from './syntaxHighlight';

test('mergeItemsIntoCart merges duplicate SKUs and sums quantities', () => {
  const initial = [
    { id: 'a', name: 'ESP32', sku: 'MCU-1', category: 'MCU', unitPriceUsd: 9.8, quantity: 1 },
  ];
  const added = [
    { id: 'a', name: 'ESP32', sku: 'MCU-1', category: 'MCU', unitPriceUsd: 9.8, quantity: 2 },
    { id: 'b', name: 'DHT22', sku: 'SEN-1', category: 'Sensors', unitPriceUsd: 4.5, quantity: 1 },
  ];
  const merged = mergeItemsIntoCart(initial, added);
  assert.equal(merged.length, 2);
  assert.equal(merged.find((m) => m.id === 'a')?.quantity, 3);
});

test('calculateCartTotals applies free standard shipping at $50+', () => {
  const low = calculateCartTotals(
    [{ id: 'a', name: 'Sensor', sku: 'S1', category: 'Sensors', unitPriceUsd: 10, quantity: 2 }],
    'Standard'
  );
  assert.equal(low.subtotalUsd, 20);
  assert.equal(low.shippingUsd, 6.9);
  assert.equal(low.totalUsd, 26.9);

  const high = calculateCartTotals(
    [{ id: 'b', name: 'Pi 5', sku: 'P5', category: 'MCU', unitPriceUsd: 80, quantity: 1 }],
    'Standard'
  );
  assert.equal(high.shippingUsd, 0);
  assert.equal(high.totalUsd, 80);
});

test('calculateAcademyProgress computes completion percentage accurately', () => {
  const firstLessonId = ACADEMY_COURSES[0].lessons[0].id;
  const progress = calculateAcademyProgress(ACADEMY_COURSES, [firstLessonId]);
  assert.equal(progress.completedCount, 1);
  assert.ok(progress.totalLessons > 5);
  assert.ok(progress.percent > 0 && progress.percent < 100);
});

test('engineering calculators return accurate LED resistor and gear torque values', () => {
  const led = calculateOhmLedResistor(5, 2.0, 15);
  assert.equal(led.valid, true);
  assert.equal(led.resistanceOhm, 200);

  const gear = calculateGearOutputTorque(0.5, 12, 48, 85);
  assert.equal(gear.ratio, 4);
  assert.equal(gear.outputTorqueNm, 1.7);
});

test('filterHardwareComponents searches across part number, name, interface, and voltage rail', () => {
  const loraMatches = filterHardwareComponents(HARDWARE_COMPONENTS, {
    query: 'lora',
    category: 'All',
    voltageFilter: 'All',
  });
  assert.ok(loraMatches.some((c) => c.id === 'lora-sx1278'));

  const only3v3Sensors = filterHardwareComponents(HARDWARE_COMPONENTS, {
    query: 'i2c',
    category: 'Sensors',
    voltageFilter: '3.3V',
  });
  assert.ok(only3v3Sensors.length >= 2);
  assert.ok(only3v3Sensors.every((c) => c.category === 'Sensors'));
  assert.ok(
    only3v3Sensors.every(
      (c) =>
        c.operatingVoltage === '3.3V' ||
        c.operatingVoltage === '3.3V-5V' ||
        c.operatingVoltage === 'Passive'
    )
  );
});

test('tokenizeCodeLine identifies directives, types, keywords, numbers, and functions', () => {
  const tokens = tokenizeCodeLine('  int pin = digitalRead(14); // status', 'cpp');
  assert.equal(tokens.find((t) => t.text === 'int')?.kind, 'type');
  assert.equal(tokens.find((t) => t.text === 'digitalRead')?.kind, 'function');
  assert.equal(tokens.find((t) => t.text === '14')?.kind, 'number');
  assert.equal(tokens.find((t) => t.text === '// status')?.kind, 'comment');
});

test('sortDiyBlueprintsByLevel sorts Essential -> Easy -> Intermediate -> Hard', () => {
  const sorted = sortDiyBlueprintsByLevel([
    { id: 'h', difficulty: 'Hard' as const, estimatedHours: 2 },
    { id: 'e', difficulty: 'Easy' as const, estimatedHours: 3 },
    { id: 'es', difficulty: 'Essential' as const, estimatedHours: 2 },
    { id: 'i', difficulty: 'Intermediate' as const, estimatedHours: 1 },
  ]);
  assert.deepEqual(
    sorted.map((s) => s.difficulty),
    ['Essential', 'Easy', 'Intermediate', 'Hard']
  );
});

test('VND formatting, conversion, Haversine distance, and homework grader work deterministically', () => {
  assert.equal(usdToVnd(10), 254000);
  assert.ok(formatVnd(145000).includes('₫'));

  const km = haversineKm(10.7725, 106.6579, 10.7589, 106.6626);
  assert.ok(km > 1.0 && km < 2.5);

  const numOk = gradeHomeworkAnswer({ type: 'numeric', rawInput: '1.7', expected: 1.7, tolerance: 0.05 });
  assert.equal(numOk.correct, true);

  const numBad = gradeHomeworkAnswer({ type: 'numeric', rawInput: '9.9', expected: 1.7, tolerance: 0.05 });
  assert.equal(numBad.correct, false);

  const choiceOk = gradeHomeworkAnswer({ type: 'choice', selectedIndex: 0, correctIndex: 0 });
  assert.equal(choiceOk.correct, true);
});

test('ACADEMY_MAJOR_PROFILES covers all 6 majors with videos, free course links, and homework', () => {
  assert.equal(ACADEMY_MAJOR_PROFILES.length, 6);
  const expectedDisciplines = [
    'Electronics',
    'Embedded Systems',
    'Control Systems',
    'Robotics',
    'Automation',
    'Mechanics',
  ];
  assert.deepEqual(
    ACADEMY_MAJOR_PROFILES.map((p) => p.discipline),
    expectedDisciplines
  );
  for (const major of ACADEMY_MAJOR_PROFILES) {
    assert.ok(major.videos.length >= 2);
    assert.ok(major.courseLinks.length >= 2);
    assert.ok(major.homework.length >= 2);
  }
});

test('Vietnam Marketplace provides Shopee listings, timestamps, realStoreUrl, substitutes, clone warnings, and Q.10 / Hàng Bài shops', () => {
  for (const mcu of MICROCONTROLLERS) {
    const listing = getVietnamListing(mcu.id, mcu.name, mcu.priceUsd, mcu.stock);
    assert.ok(listing.vndPrice >= 10000);
    assert.ok(listing.shopeeUrl.startsWith('https://shopee.vn/'));
    assert.ok(listing.realStoreUrl.startsWith('https://'));
    assert.equal(listing.lastUpdated, MARKET_LAST_UPDATED);
  }
  for (const comp of HARDWARE_COMPONENTS) {
    const listing = getVietnamListing(comp.id, comp.name, comp.priceUsd, comp.stock);
    assert.ok(listing.vndPrice >= 1000);
    assert.ok(listing.shopeeUrl.startsWith('https://shopee.vn/'));
    assert.ok(listing.realStoreUrl.startsWith('https://'));
  }

  assert.ok(VN_OFFLINE_SHOPS.some((s) => s.address.includes('Nguyễn Thị Nhỏ')));
  assert.ok(VN_OFFLINE_SHOPS.some((s) => s.address.includes('Hàng Bài')));
  assert.ok(VN_OFFLINE_SHOPS.some((s) => s.city === 'Đà Nẵng'));

  const q10 = resolveVietnamAnchorFromAddress('Nguyễn Thị Nhỏ, Quận 10');
  assert.equal(q10.city, 'TP.HCM');
  const hangBai = resolveVietnamAnchorFromAddress('Hàng Bài, Hoàn Kiếm');
  assert.equal(hangBai.city, 'Hà Nội');

  const l298nSubs = getPartSubstitutes('l298n-motor-driver');
  assert.ok(l298nSubs.some((s) => s.substituteId === 'tb6612-motor-driver'));
  assert.ok(COUNTERFEIT_ADVISORIES.some((a) => a.id === 'adv-esp32'));
  assert.ok(COUNTERFEIT_ADVISORIES.some((a) => a.id === 'adv-stm32'));
  assert.ok(COUNTERFEIT_ADVISORIES.some((a) => a.id === 'adv-ch340-ft232'));
});

test('calculateCartTotals uses curated unitPriceVnd for VN Shopee items', () => {
  const unoListing = getVietnamListing('arduino-uno-r3', 'Arduino UNO R3', 24.5);
  const res = calculateCartTotals(
    [
      {
        id: 'arduino-uno-r3',
        name: 'Arduino UNO R3',
        sku: 'MCU-UNO-R3',
        category: 'Microcontrollers',
        unitPriceUsd: 24.5,
        unitPriceVnd: unoListing.vndPrice,
        quantity: 1,
      },
    ],
    'Standard'
  );
  assert.equal(res.subtotalVnd, unoListing.vndPrice);
  assert.equal(res.shippingVnd, 25000);
  assert.equal(res.totalVnd, unoListing.vndPrice + 25000);

  const freeRes = calculateCartTotals(
    [
      {
        id: 'pi5',
        name: 'Raspberry Pi 5',
        sku: 'SBC-PI5',
        category: 'Microcontrollers',
        unitPriceUsd: 80,
        unitPriceVnd: 2250000,
        quantity: 1,
      },
    ],
    'Standard'
  );
  assert.equal(freeRes.shippingVnd, 0);
  assert.equal(freeRes.totalVnd, 2250000);
});

test('adaptWiresForMcu remaps power and I2C pins and prunes incompatible board wires', () => {
  const uno = MICROCONTROLLERS.find((m) => m.id === 'arduino-uno-r3')!;
  const placed = [
    { instanceId: 'c_bme', componentId: 'bme280-sensor', x: 520, y: 100 },
  ];
  const esp32Wires = [
    { id: 'w1', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_bme', toPin: 'VCC', color: '#dc2626' },
    { id: 'w2', fromNode: 'mcu', fromPin: 'GND', toNode: 'c_bme', toPin: 'GND', color: '#1e293b' },
    { id: 'w3', fromNode: 'mcu', fromPin: 'GPIO21', toNode: 'c_bme', toPin: 'SDA', color: '#059669' },
    { id: 'w4', fromNode: 'mcu', fromPin: 'GPIO22', toNode: 'c_bme', toPin: 'SCL', color: '#7c3aed' },
    { id: 'w5', fromNode: 'mcu', fromPin: 'GPIO14', toNode: 'c_bme', toPin: 'CS', color: '#2563eb' },
    { id: 'w6', fromNode: 'mcu', fromPin: '3V3', toNode: 'c_missing', toPin: 'VCC', color: '#dc2626' },
  ];
  const adapted = adaptWiresForMcu(uno, esp32Wires, placed);
  assert.equal(adapted.find((w) => w.id === 'w1')?.fromPin, '3V3');
  assert.equal(adapted.find((w) => w.id === 'w2')?.fromPin, 'GND');
  assert.equal(adapted.find((w) => w.id === 'w3')?.fromPin, 'A4');
  assert.equal(adapted.find((w) => w.id === 'w4')?.fromPin, 'A5');
  assert.equal(adapted.find((w) => w.id === 'w5'), undefined);
  assert.equal(adapted.find((w) => w.id === 'w6'), undefined);
});

test('hash routing parseHashRoute / formatHashRoute round-trips deep links accurately', () => {
  assert.deepEqual(parseHashRoute('#offline-shops-vn'), {
    tab: 'marketplace',
    sectionAnchor: 'offline-shops-vn',
  });
  assert.deepEqual(parseHashRoute('#mechatronics-track'), {
    tab: 'academy',
    sectionAnchor: 'mechatronics-track',
  });
  assert.deepEqual(parseHashRoute('#help-faq'), {
    tab: 'help',
    sectionAnchor: undefined,
  });
  assert.equal(formatHashRoute('marketplace', 'offline-shops-vn'), '#offline-shops-vn');
  assert.equal(formatHashRoute('diy'), '#diy-blueprints');
  assert.deepEqual(parseHashRoute(''), { tab: 'home' });
  assert.deepEqual(parseHashRoute('#workbench'), { tab: 'workbench' });
  assert.deepEqual(parseHashRoute('#unknown-page'), { tab: 'home' });
  assert.equal(formatHashRoute('home'), '#home');
});

test('compareBomAcrossShops compares VND prices across 6 VN stores and flags L298N substitute', () => {
  const rows = compareBomAcrossShops([
    { id: 'esp32-wroom-32', name: 'ESP32', sku: 'MCU-ESP32', kind: 'mcu', quantity: 1, unitPriceUsd: 9.8, totalPriceUsd: 9.8, inStock: 50 },
    { id: 'l298n-motor-driver', name: 'L298N', sku: 'ACT-L298N', kind: 'component', quantity: 1, unitPriceUsd: 4.5, totalPriceUsd: 4.5, inStock: 0 },
  ]);
  assert.equal(rows.length, 6);
  const first = rows[0];
  assert.ok(first.totalVnd > 0);
  const l298Line = first.itemBreakdown.find((i) => i.partId === 'l298n-motor-driver');
  assert.equal(l298Line?.substituteSuggested?.substituteId, 'tb6612-motor-driver');
});

test('SEO prerender builder outputs Schema.org JSON-LD HTML for courses, blueprints, and sitemap', () => {
  const courseHtml = generateCoursePageHtml('course-mechatronics-pid', 'https://example.com');
  assert.ok(courseHtml && courseHtml.includes('"@type":"Course"'));
  assert.ok(courseHtml.includes('Tiếng Việt'));

  const bpHtml = generateBlueprintPageHtml('diy-esp32-weather-station', 'https://example.com');
  assert.ok(bpHtml && bpHtml.includes('"@type":"HowTo"'));

  const xml = generateSitemapXml('https://example.com');
  assert.ok(xml.includes('https://example.com/courses/course-mechatronics-pid'));
});




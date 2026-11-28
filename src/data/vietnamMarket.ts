import {
  CounterfeitAdvisory,
  PartSubstituteSuggestion,
  ShopPriceQuote,
} from '../types/iot';
import { usdToVnd } from '../utils/projectHelpers';

export const MARKET_LAST_UPDATED = '2026-11-25';

export interface VietnamMarketListing {
  vndPrice: number;
  shopeeUrl: string;
  shopeeShop: string;
  realStoreUrl: string;
  sourceLabel: string;
  lastUpdated: string;
  credibilityBadge: 'Shopee Mall' | 'Yêu thích+';
  rating: number;
  monthlySold: string;
  qualityTier: 'Chính hãng / OEM' | 'Student QC Tested';
  photoUrl?: string;
  shopQuotes: ShopPriceQuote[];
  substituteIds: string[];
  cloneAdvisoryId?: string;
}

export interface VietnamOfflineShop {
  id: string;
  name: string;
  city: 'TP.HCM' | 'Hà Nội' | 'Đà Nẵng';
  district: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  hours: string;
  specialties: string[];
  website: string;
  rating: number;
}

export interface VietnamAddressAnchor {
  id: string;
  label: string;
  city: 'TP.HCM' | 'Hà Nội' | 'Đà Nẵng';
  lat: number;
  lng: number;
  keywords: string[];
}

export const VN_LOCAL_PHOTOS: Record<string, string> = {
  'arduino-uno-r3': '/assets/products/arduino-uno-r3.jpg',
  'arduino-nano-v3': '/assets/products/arduino-nano-v3.png',
  'arduino-mega-2560': '/assets/products/arduino-mega-2560.jpg',
  'esp32-wroom-32': '/assets/products/esp32-wroom-32.jpg',
  'esp32-s3': '/assets/products/esp32-s3.jpg',
  'esp8266-nodemcu': '/assets/products/esp8266-nodemcu.jpg',
  'raspberry-pi-5': '/assets/products/raspberry-pi-5.jpg',
  'raspberry-pi-4b': '/assets/products/raspberry-pi-4b.jpg',
  'rpi-pico-w': '/assets/products/rpi-pico-w.jpg',
  'teensy-4-1': '/assets/products/teensy-4-1.jpg',
  'dht22-sensor': '/assets/products/dht22-sensor.jpg',
  'hcsr04-ultrasonic': '/assets/products/hcsr04-ultrasonic.jpg',
  'mpu6050-imu': '/assets/products/mpu6050-imu.jpg',
  'ldr-module': '/assets/products/ldr-module.jpg',
  'sg90-servo': '/assets/products/sg90-servo.jpg',
};

const STORE_PORTALS: Record<string, { url: string; label: string }> = {
  'Hshop.vn Official': { url: 'https://hshop.vn', label: 'Hshop.vn Direct Store' },
  'Nshopvn Linh Kiện Điện Tử': { url: 'https://nshopvn.com', label: 'Nshopvn.com Catalog' },
  'Thế Giới IC Official': { url: 'https://www.thegioiic.com', label: 'Thegioiic.com Catalog' },
  'Linh Kiện Điện Tử 3M': { url: 'https://chotroihn.vn', label: 'Chotroihn.vn (3M)' },
  'Banlinhkien Minh Hà': { url: 'https://banlinhkien.com', label: 'Banlinhkien.com' },
};

export const PART_SUBSTITUTES: PartSubstituteSuggestion[] = [
  {
    primaryId: 'l298n-motor-driver',
    substituteId: 'tb6612-motor-driver',
    substituteName: 'TB6612FNG Dual MOSFET DC Motor Driver',
    substituteSku: 'ACT-TB6612',
    reason: 'L298N is currently out of stock. TB6612FNG drops only ~0.3V (vs 2.0V on L298N), runs cooler, and accepts 3.3V ESP32/STM32 logic directly.',
    reasonVi: 'L298N tạm hết hàng. TB6612FNG dùng MOSFET sụt áp rất thấp (~0.3V so với 2.0V của L298N), ít nóng và tương thích trực tiếp logic 3.3V.',
    wiringDiff: 'Map IN1->AIN1, ENA->PWMA, and connect VCC to 3.3V or 5V logic rail.',
    wiringDiffVi: 'Đổi chân IN1->AIN1, ENA->PWMA và cấp nguồn logic VCC 3.3V hoặc 5V.',
  },
  {
    primaryId: 'tb6612-motor-driver',
    substituteId: 'l298n-motor-driver',
    substituteName: 'L298N Dual H-Bridge DC / Stepper Driver',
    substituteSku: 'ACT-L298N',
    reason: 'Supports higher continuous 2A per channel on 12V motor supplies with onboard 5V regulator.',
    reasonVi: 'Chịu dòng liên tục tới 2A/kênh ở nguồn động cơ 12V, có sẵn IC ổn áp 5V.',
    wiringDiff: 'Requires 5V logic rail and screw terminal 7-12V motor input.',
    wiringDiffVi: 'Cần cấp nguồn logic 5V và đấu nguồn động cơ 7-12V vào domino.',
  },
  {
    primaryId: 'stm32-bluepill',
    substituteId: 'esp32-s3',
    substituteName: 'ESP32-S3-DevKitC-1 (AI Vector)',
    substituteSku: 'MCU-ESP32-S3',
    reason: 'Blue Pill genuine ST stock is depleted. ESP32-S3 delivers 240MHz dual-core performance, native USB-C JTAG debugging, and hardware PWM/DMA.',
    reasonVi: 'STM32F103 chính hãng đang tạm hết. ESP32-S3 có dual-core 240MHz, debug USB-C trực tiếp và đầy đủ PWM/DMA.',
    wiringDiff: 'Use 3.3V GPIO pins (GPIO8/9 for I2C, GPIO14 for PWM) with USB-C flashing.',
    wiringDiffVi: 'Dùng chân 3.3V (GPIO8/9 cho I2C, GPIO14 cho PWM), nạp code trực tiếp qua USB-C.',
  },
  {
    primaryId: 'dht22-sensor',
    substituteId: 'bme280-sensor',
    substituteName: 'BME280 Barometric, Temp & Humidity Breakout',
    substituteSku: 'SEN-BME280',
    reason: 'Faster I2C readout (400kHz) plus barometric pressure with ±0.5°C precision.',
    reasonVi: 'Đọc nhanh qua I2C (400kHz), đo thêm áp suất khí quyển với sai số thấp.',
    wiringDiff: 'Power strictly from 3.3V and connect SDA/SCL instead of 1-Wire DATA.',
    wiringDiffVi: 'Cấp nguồn 3.3V và nối SDA/SCL thay vì 1 dây DATA.',
  },
  {
    primaryId: 'hcsr04-ultrasonic',
    substituteId: 'vl53l0x-tof',
    substituteName: 'VL53L0X Time-of-Flight Laser Ranging Sensor',
    substituteSku: 'SEN-VL53L0X',
    reason: 'Native 3.3V I2C laser ranging without needing a 5V->3.3V resistor divider on ESP32.',
    reasonVi: 'Cảm biến laser ToF chạy chuẩn 3.3V I2C, không cần cầu phân áp 5V->3.3V trên ESP32.',
    wiringDiff: 'Use 3.3V I2C (SDA/SCL) for ranges up to 200cm.',
    wiringDiffVi: 'Dùng giao tiếp I2C 3.3V (SDA/SCL) đo tới 200cm.',
  },
];

export const COUNTERFEIT_ADVISORIES: CounterfeitAdvisory[] = [
  {
    id: 'adv-esp32',
    partKeywords: ['esp32', 'esp8266'],
    title: 'ESP32 Module & USB Bridge Clone Alert',
    titleVi: 'Cảnh báo hàng nhái module ESP32 & mạch nạp',
    severity: 'warning',
    summary:
      'Low-cost unbranded DevKit boards frequently use undersized 3.3V AMS1117 regulators that brown-out during Wi-Fi TX bursts (400mA+ peaks) or uncertified RF cans.',
    summaryVi:
      'Các bo DevKit giá rẻ thường dùng IC ổn áp 3.3V kém chất lượng gây sụt áp Reset khi phát Wi-Fi hoặc không có lồng chống nhiễu RF chuẩn.',
    authenticMarkers: [
      'Laser-etched Espressif Systems logo + QR matrix + FCC ID on metal RF shield',
      'Clean EN/BOOT tactile switches and 47µF–100µF bulk capacitor near 3V3 pin',
      'Genuine CP2102 or WCH CH340C USB-UART IC with crisp pin-1 dot',
    ],
    authenticMarkersVi: [
      'Nắp chống nhiễu RF khắc laser sắc nét logo Espressif, mã QR và FCC ID',
      'Có tụ lọc lớn 47µF–100µF cạnh chân 3V3 giúp không reset khi bật Wi-Fi',
      'Chip nạp CP2102 hoặc CH340C chữ khắc rõ, có chấm đánh dấu chân số 1',
    ],
    cloneMarkers: [
      'Blank silver RF shield or smeared ink stamp that wipes off with IPA alcohol',
      'Brownout Detector was triggered reboot loop right at WiFi.begin()',
    ],
    cloneMarkersVi: [
      'Nắp kim loại trơn hoặc chữ in mực mờ dễ trôi khi lau cồn',
      'Tự khởi động lại kèm lỗi "Brownout Detector was triggered" ngay khi gọi WiFi.begin()',
    ],
  },
  {
    id: 'adv-stm32',
    partKeywords: ['stm32', 'bluepill'],
    title: 'STM32F103 "Blue Pill" Remarked Silicon Warning',
    titleVi: 'Cảnh báo chip giả / đóng lại mã trên STM32F103 Blue Pill',
    severity: 'warning',
    summary:
      'Over 70% of unverified Blue Pill boards carry CS32F103, CKS32F103, or APM32 clones with remarked ST markings and an incorrect 10kΩ R10 USB pull-up resistor.',
    summaryVi:
      'Phần lớn mạch Blue Pill trôi nổi dùng chip CS32/CKS32 xóa chữ in lại thành STM32 và hàn sai điện trở kéo USB R10 (10kΩ thay vì 1.5kΩ).',
    authenticMarkers: [
      'ST-Link Utility reports genuine CoreSight DBGMCU IDCODE 0x2BA01477',
      'R10 near micro-USB labeled "152" (1.5 kΩ) for reliable USB CDC enumeration',
      'Deep engraved ST logo with chamfered QFP48 package edge',
    ],
    authenticMarkersVi: [
      'ST-Link đọc đúng IDCODE chính hãng 0x2BA01477 (không báo mismatch)',
      'Điện trở R10 gần cổng USB ghi mã 152 (1.5 kΩ) giúp nhận cổng USB ổn định',
      'Chữ ST khắc chìm sâu, cạnh vỏ chip QFP48 sắc gọn',
    ],
    cloneMarkers: [
      'OpenOCD throws "UNEXPECTED idcode: 0x2ba01477 vs 0x1ba01477"',
      'Sandpaper swirl marks on top of the QFP48 epoxy package',
    ],
    cloneMarkersVi: [
      'OpenOCD báo sai IDCODE hoặc không nạp được bootloader STM32duino',
      'Mặt lưng IC có vết mài nhám mờ trước khi khắc laser lại',
    ],
  },
  {
    id: 'adv-ch340-ft232',
    partKeywords: ['arduino', 'nano', 'uno', 'mega', 'ch340', 'ft232'],
    title: 'CH340 vs. FT232RL USB-UART Authenticity Guide',
    titleVi: 'Phân biệt chip nạp CH340 và FT232RL thật / giả',
    severity: 'caution',
    summary:
      'Cheap Nano/FTDI adapters often ship with counterfeit FT232RL silicon that fails on official Windows/macOS drivers. WCH CH340G/CH340C is genuinely low-cost and reliable when crystal-matched.',
    summaryVi:
      'Mạch Nano và USB-TTL giá rẻ hay dùng FT232RL nhái gây lỗi driver. Chip CH340G/CH340C chính hãng WCH ổn định hơn nếu đúng thạch anh 12MHz.',
    authenticMarkers: [
      'Authentic FT232RL has non-zero unique serial in FT_Prog & smooth laser engraving',
      'Authentic CH340C requires no external 12MHz crystal; CH340G includes 12.000MHz crystal',
    ],
    authenticMarkersVi: [
      'FT232RL thật có số serial riêng khi đọc bằng FT_Prog và không bị driver chặn',
      'CH340C tích hợp dao động nội; CH340G phải đi kèm thạch anh 12.000MHz chuẩn',
    ],
    cloneMarkers: [
      'FT232RL returning all-zero EEPROM or "NON GENUINE DEVICE FOUND" in Windows serial log',
      'CH340G missing bypass capacitor on V3 pin causing baud-rate drops above 115200bps',
    ],
    cloneMarkersVi: [
      'FT232RL trả về EEPROM toàn số 0 hoặc lỗi driver "NON GENUINE DEVICE FOUND"',
      'CH340G thiếu tụ lọc chân V3 khiến truyền serial trên 115200bps bị lỗi ký tự',
    ],
  },
];

const CUSTOM_VN_LISTINGS: Record<string, Partial<VietnamMarketListing>> = {
  'arduino-uno-r3': {
    vndPrice: 145000,
    shopeeShop: 'Hshop.vn Official',
    credibilityBadge: 'Shopee Mall',
    rating: 4.9,
    monthlySold: '2.4k/tháng',
    qualityTier: 'Student QC Tested',
    cloneAdvisoryId: 'adv-ch340-ft232',
  },
  'esp32-wroom-32': {
    vndPrice: 115000,
    shopeeShop: 'Nshopvn Linh Kiện Điện Tử',
    credibilityBadge: 'Shopee Mall',
    rating: 4.9,
    monthlySold: '4.1k/tháng',
    qualityTier: 'Chính hãng / OEM',
    cloneAdvisoryId: 'adv-esp32',
  },
  'esp32-s3': {
    vndPrice: 185000,
    shopeeShop: 'Thế Giới IC Official',
    credibilityBadge: 'Shopee Mall',
    rating: 4.9,
    monthlySold: '980/tháng',
    qualityTier: 'Chính hãng / OEM',
    cloneAdvisoryId: 'adv-esp32',
  },
  'raspberry-pi-5': {
    vndPrice: 2150000,
    shopeeShop: 'Hshop.vn Official',
    credibilityBadge: 'Shopee Mall',
    rating: 5.0,
    monthlySold: '410/tháng',
    qualityTier: 'Chính hãng / OEM',
  },
  'raspberry-pi-4b': {
    vndPrice: 1490000,
    shopeeShop: 'Thế Giới IC Official',
    credibilityBadge: 'Shopee Mall',
    rating: 4.9,
    monthlySold: '620/tháng',
    qualityTier: 'Chính hãng / OEM',
  },
  'rpi-pico-w': {
    vndPrice: 155000,
    shopeeShop: 'Nshopvn Linh Kiện Điện Tử',
    credibilityBadge: 'Shopee Mall',
    rating: 4.9,
    monthlySold: '1.7k/tháng',
    qualityTier: 'Chính hãng / OEM',
  },
  'arduino-nano-v3': {
    vndPrice: 78000,
    shopeeShop: 'Linh Kiện Điện Tử 3M',
    credibilityBadge: 'Yêu thích+',
    rating: 4.8,
    monthlySold: '3.2k/tháng',
    qualityTier: 'Student QC Tested',
    cloneAdvisoryId: 'adv-ch340-ft232',
  },
  'arduino-mega-2560': {
    vndPrice: 295000,
    shopeeShop: 'Banlinhkien Minh Hà',
    credibilityBadge: 'Yêu thích+',
    rating: 4.9,
    monthlySold: '840/tháng',
    qualityTier: 'Student QC Tested',
    cloneAdvisoryId: 'adv-ch340-ft232',
  },
  'esp8266-nodemcu': {
    vndPrice: 69000,
    shopeeShop: 'Linh Kiện Điện Tử 3M',
    credibilityBadge: 'Yêu thích+',
    rating: 4.8,
    monthlySold: '5.6k/tháng',
    qualityTier: 'Student QC Tested',
    cloneAdvisoryId: 'adv-esp32',
  },
  'stm32-bluepill': {
    vndPrice: 65000,
    shopeeShop: 'Banlinhkien Minh Hà',
    credibilityBadge: 'Yêu thích+',
    rating: 4.8,
    monthlySold: '1.9k/tháng',
    qualityTier: 'Student QC Tested',
    cloneAdvisoryId: 'adv-stm32',
  },
  'teensy-4-1': {
    vndPrice: 790000,
    shopeeShop: 'Hshop.vn Official',
    credibilityBadge: 'Shopee Mall',
    rating: 4.9,
    monthlySold: '210/tháng',
    qualityTier: 'Chính hãng / OEM',
  },
  'nrf52840-dk': {
    vndPrice: 1250000,
    shopeeShop: 'Thế Giới IC Official',
    credibilityBadge: 'Shopee Mall',
    rating: 4.9,
    monthlySold: '120/tháng',
    qualityTier: 'Chính hãng / OEM',
  },
  'dht22-sensor': {
    vndPrice: 62000,
    shopeeShop: 'Nshopvn Linh Kiện Điện Tử',
    credibilityBadge: 'Shopee Mall',
    rating: 4.9,
    monthlySold: '2.1k/tháng',
    qualityTier: 'Chính hãng / OEM',
  },
  'bme280-sensor': {
    vndPrice: 95000,
    shopeeShop: 'Hshop.vn Official',
    credibilityBadge: 'Shopee Mall',
    rating: 4.9,
    monthlySold: '1.1k/tháng',
    qualityTier: 'Chính hãng / OEM',
  },
  'hcsr04-ultrasonic': {
    vndPrice: 25000,
    shopeeShop: 'Linh Kiện Điện Tử 3M',
    credibilityBadge: 'Yêu thích+',
    rating: 4.8,
    monthlySold: '8.4k/tháng',
    qualityTier: 'Student QC Tested',
  },
  'mpu6050-imu': {
    vndPrice: 38000,
    shopeeShop: 'Nshopvn Linh Kiện Điện Tử',
    credibilityBadge: 'Shopee Mall',
    rating: 4.9,
    monthlySold: '2.8k/tháng',
    qualityTier: 'Student QC Tested',
  },
  'sg90-servo': {
    vndPrice: 29000,
    shopeeShop: 'Banlinhkien Minh Hà',
    credibilityBadge: 'Yêu thích+',
    rating: 4.8,
    monthlySold: '6.5k/tháng',
    qualityTier: 'Student QC Tested',
  },
  'oled-ssd1306': {
    vndPrice: 52000,
    shopeeShop: 'Hshop.vn Official',
    credibilityBadge: 'Shopee Mall',
    rating: 4.9,
    monthlySold: '3.4k/tháng',
    qualityTier: 'Student QC Tested',
  },
  'relay-5v-1ch': {
    vndPrice: 18000,
    shopeeShop: 'Linh Kiện Điện Tử 3M',
    credibilityBadge: 'Yêu thích+',
    rating: 4.8,
    monthlySold: '7.1k/tháng',
    qualityTier: 'Student QC Tested',
  },
  'l298n-motor-driver': {
    vndPrice: 36000,
    shopeeShop: 'Nshopvn Linh Kiện Điện Tử',
    credibilityBadge: 'Shopee Mall',
    rating: 4.9,
    monthlySold: '4.8k/tháng',
    qualityTier: 'Student QC Tested',
  },
  'tb6612-motor-driver': {
    vndPrice: 54000,
    shopeeShop: 'Hshop.vn Official',
    credibilityBadge: 'Shopee Mall',
    rating: 4.9,
    monthlySold: '1.6k/tháng',
    qualityTier: 'Chính hãng / OEM',
  },
  'rotary-encoder': {
    vndPrice: 195000,
    shopeeShop: 'Thế Giới IC Official',
    credibilityBadge: 'Shopee Mall',
    rating: 4.9,
    monthlySold: '420/tháng',
    qualityTier: 'Chính hãng / OEM',
  },
  'nema17-a4988': {
    vndPrice: 245000,
    shopeeShop: 'Thế Giới IC Official',
    credibilityBadge: 'Shopee Mall',
    rating: 4.9,
    monthlySold: '740/tháng',
    qualityTier: 'Chính hãng / OEM',
  },
  'lora-sx1278': {
    vndPrice: 105000,
    shopeeShop: 'Hshop.vn Official',
    credibilityBadge: 'Shopee Mall',
    rating: 4.9,
    monthlySold: '1.2k/tháng',
    qualityTier: 'Chính hãng / OEM',
  },
  'ina219-current': {
    vndPrice: 49000,
    shopeeShop: 'Thế Giới IC Official',
    credibilityBadge: 'Shopee Mall',
    rating: 4.9,
    monthlySold: '920/tháng',
    qualityTier: 'Chính hãng / OEM',
  },
  'tp4056-charger': {
    vndPrice: 15000,
    shopeeShop: 'Linh Kiện Điện Tử 3M',
    credibilityBadge: 'Yêu thích+',
    rating: 4.8,
    monthlySold: '9.2k/tháng',
    qualityTier: 'Student QC Tested',
  },
};

function buildShopQuotes(id: string, baseVnd: number, stockHint?: number): ShopPriceQuote[] {
  const roundK = (v: number) => Math.max(2000, Math.round(v / 1000) * 1000);
  const hash = id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const outOfStockGlobal = stockHint === 0;

  return [
    {
      shopId: 'shop-hshop-q11',
      shopName: 'Hshop.vn (Q.11 / TP.HCM)',
      city: 'TP.HCM',
      priceVnd: roundK(baseVnd * (hash % 2 === 0 ? 1.02 : 0.99)),
      inStock: outOfStockGlobal ? 0 : 18 + (hash % 40),
      storeUrl: 'https://hshop.vn',
    },
    {
      shopId: 'shop-nshop-tanphu',
      shopName: 'Nshopvn (Tân Phú / Thủ Đức)',
      city: 'TP.HCM',
      priceVnd: roundK(baseVnd * (hash % 3 === 0 ? 0.96 : 1.01)),
      inStock: outOfStockGlobal ? 0 : 25 + (hash % 55),
      storeUrl: 'https://nshopvn.com',
    },
    {
      shopId: 'shop-nguyenthinho-q10',
      shopName: 'Nhật Tảo — Nguyễn Thị Nhỏ (Q.10)',
      city: 'TP.HCM',
      priceVnd: roundK(baseVnd * 0.93),
      inStock: outOfStockGlobal || id === 'l298n-motor-driver' ? 0 : 12 + (hash % 28),
      storeUrl: 'https://banlinhkien.com',
    },
    {
      shopId: 'shop-thegioiic-thuduc',
      shopName: 'Thế Giới IC (Thủ Đức)',
      city: 'TP.HCM',
      priceVnd: roundK(baseVnd * 1.04),
      inStock: outOfStockGlobal ? 0 : 15 + (hash % 30),
      storeUrl: 'https://www.thegioiic.com',
    },
    {
      shopId: 'shop-3m-hbt',
      shopName: 'Linh Kiện 3M (Bách Khoa HN)',
      city: 'Hà Nội',
      priceVnd: roundK(baseVnd * 0.95),
      inStock: outOfStockGlobal ? 0 : 22 + (hash % 60),
      storeUrl: 'https://chotroihn.vn',
    },
    {
      shopId: 'shop-hangbai-hn',
      shopName: 'Linh Kiện Hàng Bài (Hoàn Kiếm HN)',
      city: 'Hà Nội',
      priceVnd: roundK(baseVnd * 0.98),
      inStock: outOfStockGlobal || id === 'stm32-bluepill' ? 0 : 9 + (hash % 20),
      storeUrl: 'https://banlinhkien.com',
    },
  ];
}

export function getPartSubstitutes(partId: string): PartSubstituteSuggestion[] {
  return PART_SUBSTITUTES.filter((s) => s.primaryId === partId);
}

export function getCloneAdvisory(advisoryId?: string, name = ''): CounterfeitAdvisory | undefined {
  if (advisoryId) {
    return COUNTERFEIT_ADVISORIES.find((a) => a.id === advisoryId);
  }
  const lower = name.toLowerCase();
  return COUNTERFEIT_ADVISORIES.find((a) => a.partKeywords.some((kw) => lower.includes(kw)));
}

export function getVietnamListing(
  id: string,
  name: string,
  priceUsd: number,
  stockHint?: number
): VietnamMarketListing {
  const custom = CUSTOM_VN_LISTINGS[id];
  const vndPrice = custom?.vndPrice ?? usdToVnd(priceUsd);
  const keyword = encodeURIComponent(name.replace(/\(.*?\)/g, '').trim());
  const shopeeShop = custom?.shopeeShop ?? 'Nshopvn Linh Kiện Điện Tử';
  const portal = STORE_PORTALS[shopeeShop] ?? {
    url: 'https://nshopvn.com',
    label: 'Nshopvn.com Catalog',
  };
  const substituteIds = PART_SUBSTITUTES.filter((s) => s.primaryId === id).map(
    (s) => s.substituteId
  );
  const advisory = getCloneAdvisory(custom?.cloneAdvisoryId, name);

  return {
    vndPrice,
    shopeeUrl: `https://shopee.vn/search?keyword=${keyword}`,
    shopeeShop,
    realStoreUrl: portal.url,
    sourceLabel: `${portal.label} & Shopee VN`,
    lastUpdated: MARKET_LAST_UPDATED,
    credibilityBadge: custom?.credibilityBadge ?? 'Yêu thích+',
    rating: custom?.rating ?? 4.8,
    monthlySold: custom?.monthlySold ?? '650+/tháng',
    qualityTier: custom?.qualityTier ?? 'Student QC Tested',
    photoUrl: VN_LOCAL_PHOTOS[id],
    shopQuotes: buildShopQuotes(id, vndPrice, stockHint),
    substituteIds,
    cloneAdvisoryId: advisory?.id,
  };
}

export const VN_OFFLINE_SHOPS: VietnamOfflineShop[] = [
  {
    id: 'shop-nguyenthinho-q10',
    name: 'Khu Linh Kiện Nhật Tảo — Nguyễn Thị Nhỏ',
    city: 'TP.HCM',
    district: 'Quận 10',
    address: '142 Nguyễn Thị Nhỏ (Chợ Nhật Tảo), P.15, Q.10 / Q.11, TP.HCM',
    lat: 10.7618,
    lng: 106.6566,
    phone: '028 3855 9102',
    hours: '07:30 – 18:30 (T2–CN)',
    specialties: ['Chợ Nhật Tảo Q.10', 'IC Nguồn & MOSFET', 'Module Arduino / ESP32'],
    website: 'https://banlinhkien.com',
    rating: 4.8,
  },
  {
    id: 'shop-hshop-q11',
    name: 'Hshop.vn — Điện Tử & Robot',
    city: 'TP.HCM',
    district: 'Quận 11',
    address: '269/20 Lý Thường Kiệt, P.15, Q.11, TP.HCM',
    lat: 10.7717,
    lng: 106.6579,
    phone: '028 6670 4455',
    hours: '08:00 – 19:00 (T2–T7)',
    specialties: ['Arduino Chính Hãng', 'ESP32 / Jetson', 'Cảm biến Công nghiệp'],
    website: 'https://hshop.vn',
    rating: 4.9,
  },
  {
    id: 'shop-nshop-tanphu',
    name: 'Linh Kiện Điện Tử Nshop (Tân Phú)',
    city: 'TP.HCM',
    district: 'Quận Tân Phú',
    address: 'Số 1 Bùi Xuân Phái, P. Tây Thạnh, Q. Tân Phú, TP.HCM',
    lat: 10.8065,
    lng: 106.6285,
    phone: '0902 643 978',
    hours: '08:00 – 20:00 (T2–CN)',
    specialties: ['ESP32 / Pico', 'Mach Nguồn & Relay', 'Dụng cụ Hàn SMD'],
    website: 'https://nshopvn.com',
    rating: 4.9,
  },
  {
    id: 'shop-nshop-thuduc',
    name: 'Linh Kiện Điện Tử Nshop (Thủ Đức)',
    city: 'TP.HCM',
    district: 'TP. Thủ Đức',
    address: 'Số 7 Trần Hưng Đạo, P. Hiệp Phú, TP. Thủ Đức, TP.HCM',
    lat: 10.8481,
    lng: 106.7745,
    phone: '0932 723 186',
    hours: '08:00 – 20:00 (T2–CN)',
    specialties: ['Kit Sinh Viên ĐH', 'Động cơ & CNC', 'Pin Li-Ion & Sạc'],
    website: 'https://nshopvn.com',
    rating: 4.8,
  },
  {
    id: 'shop-thegioiic-thuduc',
    name: 'Thế Giới IC (Thegioiic.com)',
    city: 'TP.HCM',
    district: 'TP. Thủ Đức',
    address: '939/1A Kha Vạn Cân, P. Linh Xuân, TP. Thủ Đức, TP.HCM',
    lat: 10.8712,
    lng: 106.7623,
    phone: '028 3896 8699',
    hours: '08:00 – 17:30 (T2–T7)',
    specialties: ['IC STM32 / Microchip', 'PCB Stencil', 'Đo lường & Dao động ký'],
    website: 'https://www.thegioiic.com',
    rating: 4.9,
  },
  {
    id: 'shop-minhha-q10',
    name: 'Banlinhkien Minh Hà (Ngô Quyền)',
    city: 'TP.HCM',
    district: 'Quận 10',
    address: 'Số 71 Ngô Quyền, P.6, Q.10, TP.HCM',
    lat: 10.7589,
    lng: 106.6634,
    phone: '0972 841 166',
    hours: '08:00 – 18:30 (T2–T7)',
    specialties: ['Nhật Tảo Hub', 'Cảm biến Sinh Viên', 'Module RF / LoRa'],
    website: 'https://banlinhkien.com',
    rating: 4.8,
  },
  {
    id: 'shop-hangbai-hn',
    name: 'Linh Kiện Điện Tử Hàng Bài (Hoàn Kiếm)',
    city: 'Hà Nội',
    district: 'Q. Hoàn Kiếm',
    address: '48 Hàng Bài, P. Hàng Bài, Q. Hoàn Kiếm, Hà Nội',
    lat: 21.0229,
    lng: 105.8522,
    phone: '024 3943 8821',
    hours: '08:30 – 19:00 (T2–T7)',
    specialties: ['Audio & Power IC', 'Mạch Nạp & Đồng Hồ Đo', 'Khu Phố Cổ HN'],
    website: 'https://banlinhkien.com',
    rating: 4.7,
  },
  {
    id: 'shop-3m-hbt',
    name: 'Linh Kiện 3M (Chợ Trời — Bách Khoa)',
    city: 'Hà Nội',
    district: 'Q. Hai Bà Trưng',
    address: 'Số 9, Ngõ 40/2 Tạ Quang Bửu, P. Bách Khoa, Q. Hai Bà Trưng, Hà Nội',
    lat: 21.0038,
    lng: 105.8475,
    phone: '0963 288 854',
    hours: '08:00 – 19:30 (T2–CN)',
    specialties: ['Sát ĐH Bách Khoa HN', 'Arduino / ESP32', 'Kit Đồ Án Tốt Nghiệp'],
    website: 'https://chotroihn.vn',
    rating: 4.9,
  },
  {
    id: 'shop-minhha-dcv',
    name: 'Banlinhkien Minh Hà (Đại Cồ Việt)',
    city: 'Hà Nội',
    district: 'Q. Hai Bà Trưng',
    address: 'Số 84 Đại Cồ Việt, Q. Hai Bà Trưng, Hà Nội',
    lat: 21.0074,
    lng: 105.8473,
    phone: '0972 841 166',
    hours: '08:00 – 19:00 (T2–CN)',
    specialties: ['IC Công Nghiệp', 'Raspberry Pi & Nguồn', 'Đồng hồ Vạn Năng'],
    website: 'https://banlinhkien.com',
    rating: 4.8,
  },
  {
    id: 'shop-minhha-btl',
    name: 'Banlinhkien Minh Hà (Trần Cung)',
    city: 'Hà Nội',
    district: 'Q. Bắc Từ Liêm',
    address: 'Số 256 Trần Cung, Cổ Nhuế 1, Q. Bắc Từ Liêm, Hà Nội',
    lat: 21.0558,
    lng: 105.7832,
    phone: '0972 841 166',
    hours: '08:30 – 18:30 (T2–T7)',
    specialties: ['Khu ĐH Mỏ / HVKTQS', 'Động cơ Bước CNC', 'Cảm biến Tự Động Hóa'],
    website: 'https://banlinhkien.com',
    rating: 4.8,
  },
  {
    id: 'shop-ha-danang',
    name: 'Điện Tử HA Đà Nẵng',
    city: 'Đà Nẵng',
    district: 'Q. Thanh Khê',
    address: 'Số 150/4 Nguyễn Hoàng, P. Vĩnh Trung, Q. Thanh Khê, Đà Nẵng',
    lat: 16.0605,
    lng: 108.2122,
    phone: '0984 131 390',
    hours: '08:00 – 19:00 (T2–CN)',
    specialties: ['ESP32 / Arduino', 'Mạch Công Suất', 'Sửa chữa & Đồ Án ĐH'],
    website: 'https://dientudanang.com',
    rating: 4.9,
  },
  {
    id: 'shop-vichip-danang',
    name: 'Điện Tử Vi Chip (Gần ĐH Bách Khoa ĐN)',
    city: 'Đà Nẵng',
    district: 'Q. Liên Chiểu',
    address: '380 Tôn Đức Thắng, Hòa Minh, Q. Liên Chiểu, Đà Nẵng',
    lat: 16.0695,
    lng: 108.1518,
    phone: '0903 592 983',
    hours: '08:00 – 18:30 (T2–T7)',
    specialties: ['Sát ĐH Bách Khoa ĐN', 'Robocon & Cảm biến', 'STM32 / LoRa'],
    website: 'https://linhkienvichip.com',
    rating: 4.8,
  },
];

export const VN_ADDRESS_ANCHORS: VietnamAddressAnchor[] = [
  {
    id: 'anchor-hcmut',
    label: 'ĐH Bách Khoa TP.HCM & Nguyễn Thị Nhỏ (Q.10)',
    city: 'TP.HCM',
    lat: 10.7721,
    lng: 106.6579,
    keywords: [
      'nguyen thi nho',
      'bach khoa',
      'ly thuong kiet',
      'quan 10',
      'q10',
      'q.10',
      'quan 11',
      'q11',
      'nhat tao',
      'tp.hcm',
      'hcm',
      'sai gon',
    ],
  },
  {
    id: 'anchor-spkt',
    label: 'ĐH SPKT & Làng ĐH Thủ Đức',
    city: 'TP.HCM',
    lat: 10.8506,
    lng: 106.7719,
    keywords: ['thu duc', 'spkt', 'kha van can', 'linh xuan', 'lang dai hoc', 'vo van ngan', 'hiep phu'],
  },
  {
    id: 'anchor-hcm-q1',
    label: 'Trung tâm Quận 1, TP.HCM',
    city: 'TP.HCM',
    lat: 10.7769,
    lng: 106.7009,
    keywords: ['quan 1', 'q1', 'q.1', 'ben thanh', 'quan 3', 'binh thanh'],
  },
  {
    id: 'anchor-hust',
    label: 'ĐH Bách Khoa Hà Nội & Hàng Bài',
    city: 'Hà Nội',
    lat: 21.0041,
    lng: 105.8438,
    keywords: ['hang bai', 'hoan kiem', 'ha noi', 'hanoi', 'bach khoa ha noi', 'hust', 'ta quang buu', 'dai co viet', 'hai ba trung'],
  },
  {
    id: 'anchor-caugiay',
    label: 'ĐH Công Nghệ / Cầu Giấy, Hà Nội',
    city: 'Hà Nội',
    lat: 21.0381,
    lng: 105.7827,
    keywords: ['cau giay', 'bac tu liem', 'tran cung', 'co nhue', 'vnu', 'xuan thuy'],
  },
  {
    id: 'anchor-dut',
    label: 'ĐH Bách Khoa Đà Nẵng (Liên Chiểu)',
    city: 'Đà Nẵng',
    lat: 16.0738,
    lng: 108.1499,
    keywords: ['da nang', 'danang', 'lien chieu', 'ton duc thang', 'thanh khe', 'nguyen hoang'],
  },
];

export function resolveVietnamAnchorFromAddress(
  rawQuery: string,
  cityFilter: 'All' | 'TP.HCM' | 'Hà Nội' | 'Đà Nẵng' = 'All'
): VietnamAddressAnchor {
  const normalized = rawQuery
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');

  if (normalized.trim().length > 0) {
    let bestAnchor: VietnamAddressAnchor | null = null;
    let bestScore = 0;

    for (const anchor of VN_ADDRESS_ANCHORS) {
      for (const kw of anchor.keywords) {
        if (normalized.includes(kw)) {
          const score = kw.length + (cityFilter !== 'All' && anchor.city === cityFilter ? 20 : 0);
          if (score > bestScore) {
            bestScore = score;
            bestAnchor = anchor;
          }
        }
      }
    }
    if (bestAnchor) return bestAnchor;
  }

  if (cityFilter === 'Hà Nội') return VN_ADDRESS_ANCHORS[3];
  if (cityFilter === 'Đà Nẵng') return VN_ADDRESS_ANCHORS[5];
  return VN_ADDRESS_ANCHORS[0];
}

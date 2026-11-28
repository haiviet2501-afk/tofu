import { LanguageCode } from '../types/iot';

export const UI_TRANSLATIONS: Record<
  LanguageCode,
  {
    navWorkbench: string;
    navMarketplace: string;
    navDiy: string;
    navAcademy: string;
    navCloud: string;
    navHelp: string;
    cartLabel: string;
    graphicsHigh: string;
    graphicsLite: string;
    graphics2D: string;
    graphicsLabel: string;
    langToggleLabel: string;
    tourStart: string;
    reportBug: string;
    runSim: string;
    pauseSim: string;
    stepSim: string;
    resetSim: string;
    clearBench: string;
    compareBomVn: string;
    addBomCart: string;
    saveToCloud: string;
    marketTitle: string;
    marketSubtitle: string;
    lastUpdatedLabel: string;
    sourceLabel: string;
    outOfStock: string;
    inStockLabel: string;
    substituteTitle: string;
    useSubstitute: string;
    counterfeitGuideTitle: string;
    affiliateDisclosureTitle: string;
    affiliateDisclosureBody: string;
    offlineShopsTitle: string;
    academyHeroTitle: string;
    academyHeroSubtitle: string;
    leveledPathTitle: string;
    leveledPathSubtitle: string;
    mechatronicsTrackTitle: string;
    launchSimLab: string;
    earnedBadgesTitle: string;
    chapterQuizTitle: string;
    labCheckPass: string;
    labCheckPending: string;
    submitLabBadge: string;
    helpTitle: string;
    helpSubtitle: string;
  }
> = {
  en: {
    navWorkbench: 'Workbench',
    navMarketplace: 'Marketplace',
    navDiy: 'DIY Blueprints',
    navAcademy: 'Academy',
    navCloud: 'Cloud Files',
    navHelp: 'Help & FAQ',
    cartLabel: 'Cart',
    graphicsHigh: '3D High',
    graphicsLite: '3D Lite',
    graphics2D: '2D Mode',
    graphicsLabel: 'Graphics',
    langToggleLabel: 'EN / VI',
    tourStart: 'Guided Tour',
    reportBug: 'Report Bug',
    runSim: 'Run Simulation',
    pauseSim: 'Pause Simulation',
    stepSim: 'Step',
    resetSim: 'Reset',
    clearBench: 'Clear Bench',
    compareBomVn: 'Compare BOM Across VN Shops',
    addBomCart: 'Add Circuit BOM to Cart',
    saveToCloud: 'Save to Cloud',
    marketTitle: 'Vietnam IoT Parts & Local Store Finder',
    marketSubtitle:
      'Compare verified VND prices across Shopee Mall and local Vietnamese electronics stores, inspect counterfeit warnings, check real-time stock, and auto-swap out-of-stock parts.',
    lastUpdatedLabel: 'Last updated',
    sourceLabel: 'Source',
    outOfStock: 'Out of Stock',
    inStockLabel: 'in stock',
    substituteTitle: 'Recommended Drop-In / Pin-Safe Substitute',
    useSubstitute: 'Add Substitute to Cart',
    counterfeitGuideTitle: 'Counterfeit & Clone Verification Guide (ESP32, STM32, CH340 vs FT232)',
    affiliateDisclosureTitle: 'Transparent Affiliate & Store Link Disclosure',
    affiliateDisclosureBody:
      'CircuitForge does not hide paid placements. External Shopee VN links may include partner referral parameters at zero extra cost to students; local store websites (Hshop, Nshop, Thế Giới IC, Minh Hà, 3M) are direct, non-monetized engineering links.',
    offlineShopsTitle: 'Vietnam Offline Electronics Store Map & Directory',
    academyHeroTitle: 'Structured Embedded & Mechatronics Academy',
    academyHeroSubtitle:
      'Progress step-by-step from Blinking LED to RTOS, MQTT IoT, and PID Mechatronics—run graded labs directly inside the circuit simulator and earn verifiable engineering badges.',
    leveledPathTitle: 'Leveled Mastery Path (LED → IoT & Mechatronics)',
    leveledPathSubtitle:
      'Follow the 8-stage embedded & mechatronics progression or dive into any of the 6 university engineering majors below.',
    mechatronicsTrackTitle: 'Mechatronics Specialization: PID, Encoders & Kinematics',
    launchSimLab: 'Open Lab in Simulator',
    earnedBadgesTitle: 'Engineering Badges Earned',
    chapterQuizTitle: 'End-of-Chapter Mastery Quiz',
    labCheckPass: 'Lab Verified — All Checks Passed',
    labCheckPending: 'Lab Checks Pending — Wire & Run Simulation',
    submitLabBadge: 'Claim Lab Completion & Badge',
    helpTitle: 'Help Center, FAQ & Troubleshooting',
    helpSubtitle:
      'Answers for simulator electrical checks, 3D graphics tuning on laptops/phones, Vietnam store sourcing, bilingual terminology, and direct bug reporting.',
  },
  vi: {
    navWorkbench: 'Bàn Thí Nghiệm',
    navMarketplace: 'Chợ Linh Kiện',
    navDiy: 'Dự Án DIY',
    navAcademy: 'Học Viện',
    navCloud: 'Lưu Trữ Cloud',
    navHelp: 'Hỏi Đáp & Hỗ Trợ',
    cartLabel: 'Giỏ hàng',
    graphicsHigh: '3D Cao',
    graphicsLite: '3D Nhẹ',
    graphics2D: 'Chế độ 2D',
    graphicsLabel: 'Đồ họa',
    langToggleLabel: 'VI / EN',
    tourStart: 'Hướng dẫn nhanh',
    reportBug: 'Báo lỗi',
    runSim: 'Chạy Mô Phỏng',
    pauseSim: 'Tạm Dừng',
    stepSim: 'Chạy 1 Bước',
    resetSim: 'Đặt Lại',
    clearBench: 'Xóa Mạch',
    compareBomVn: 'So Sánh Giá BOM Các Shop VN',
    addBomCart: 'Thêm BOM Vào Giỏ',
    saveToCloud: 'Lưu Lên Cloud',
    marketTitle: 'Chợ Linh Kiện IoT Việt Nam & Bản Đồ Cửa Hàng',
    marketSubtitle:
      'So sánh giá VND cập nhật giữa Shopee Mall và các cửa hàng điện tử uy tín tại Việt Nam, xem cảnh báo hàng nhái (ESP32, STM32, CH340/FT232) và gợi ý linh kiện thay thế khi hết hàng.',
    lastUpdatedLabel: 'Cập nhật',
    sourceLabel: 'Nguồn giá',
    outOfStock: 'Tạm hết hàng',
    inStockLabel: 'sản phẩm có sẵn',
    substituteTitle: 'Linh kiện thay thế tương thích gợi ý',
    useSubstitute: 'Thêm linh kiện thay thế',
    counterfeitGuideTitle: 'Cảnh Báo Hàng Nhái & Phân Biệt Chip (ESP32, STM32, CH340 vs FT232)',
    affiliateDisclosureTitle: 'Công Khai Minh Bạch Liên Kết Tiếp Thị (Affiliate Disclosure)',
    affiliateDisclosureBody:
      'CircuitForge không ẩn quảng cáo trả phí. Một số liên kết Shopee VN có thể gắn mã đối tác mà không làm tăng giá mua của sinh viên; các liên kết đến website cửa hàng (Hshop, Nshop, Thế Giới IC, Minh Hà, 3M) là liên kết kỹ thuật trực tiếp, không thu hoa hồng.',
    offlineShopsTitle: 'Bản Đồ Cửa Hàng Linh Kiện Điện Tử Tại Việt Nam',
    academyHeroTitle: 'Học Viện Hệ Thống Nhúng & Cơ Điện Tử (Bilingual)',
    academyHeroSubtitle:
      'Lộ trình học từ cơ bản đến chuyên sâu: LED → Cảm biến → Động cơ → Giao tiếp I2C/SPI/UART → Ngắt/Timer → RTOS → IoT MQTT & Cơ điện tử PID/Encoder, thực hành chấm điểm tự động ngay trên trình mô phỏng.',
    leveledPathTitle: 'Lộ Trình Chuẩn Hóa 8 Cấp Độ (LED → IoT & Cơ Điện Tử)',
    leveledPathSubtitle:
      'Học tuần tự theo 8 cấp độ hoặc chọn trực tiếp 1 trong 6 chuyên ngành kỹ thuật đại học bên dưới.',
    mechatronicsTrackTitle: 'Chuyên Đề Cơ Điện Tử: PID Động Cơ, Encoder & Điều Khiển Vị Trí',
    launchSimLab: 'Mở Bài Lab Trong Mô Phỏng',
    earnedBadgesTitle: 'Huy Hiệu Kỹ Thuật Đã Đạt',
    chapterQuizTitle: 'Bài Kiểm Tra Cuối Chương',
    labCheckPass: 'Đạt Yêu Cầu Bài Lab — Đã Kiểm Tra Tự Động',
    labCheckPending: 'Chưa Đạt Bài Lab — Nối Dây & Chạy Mô Phỏng',
    submitLabBadge: 'Xác Nhận Hoàn Thành & Nhận Huy Hiệu',
    helpTitle: 'Trung Tâm Trợ Giúp, FAQ & Báo Lỗi',
    helpSubtitle:
      'Giải đáp về kiểm tra an toàn mạch (ERC), chế độ đồ họa nhẹ cho laptop/điện thoại yếu, mua linh kiện tại Việt Nam, thuật ngữ song ngữ Anh–Việt và kênh báo lỗi trực tiếp.',
  },
};

export function getUiText(lang: LanguageCode) {
  return UI_TRANSLATIONS[lang] ?? UI_TRANSLATIONS.en;
}

import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bug,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  HelpCircle,
  Search,
  Send,
} from 'lucide-react';
import { getUiText } from '../i18n/translations';
import { BugReportRecord, GraphicsQualityMode, LanguageCode } from '../types/iot';

interface HelpBugReportViewProps {
  language: LanguageCode;
  graphicsMode: GraphicsQualityMode;
  onChangeGraphicsMode: (mode: GraphicsQualityMode) => void;
  onStartTour: () => void;
}

interface FaqItem {
  id: string;
  qEn: string;
  qVi: string;
  aEn: string;
  aVi: string;
  tag: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-3d-perf',
    tag: 'Performance / Mobile',
    qEn: 'How do I improve 3D simulator smoothness on an older laptop or phone?',
    qVi: 'Làm sao chạy trình mô phỏng mượt hơn trên laptop cấu hình yếu hoặc điện thoại?',
    aEn: 'Use the Graphics Mode switch (top utility strip or inside Workbench) to switch from 3D High to 3D Lite (disables shadows, anti-aliasing, and caps pixel ratio to 1x) or 2D Mode (pure SVG schematic with zero WebGL overhead).',
    aVi: 'Chọn chế độ Đồ họa 3D Nhẹ (3D Lite: tắt khử răng cưa, tắt đổ bóng và giữ DPR 1x) hoặc Chế độ 2D (sơ đồ SVG thuần không dùng WebGL) ở thanh công cụ phía trên.',
  },
  {
    id: 'faq-erc',
    tag: 'Simulator ERC',
    qEn: 'Why did the Electrical Rule Check (ERC) report an Over-Voltage error?',
    qVi: 'Vì sao mục kiểm tra ERC báo lỗi Quá Áp (Over-Voltage)?',
    aEn: 'Sensors rated for 3.3V logic (BME280, SSD1306 OLED, MPU6050, LoRa SX1278, VL53L0X) must connect to a 3V3 pin rather than 5V. Connect VCC to 3V3 and add a 220Ω series resistor for discrete LEDs.',
    aVi: 'Các module dùng nguồn 3.3V (BME280, OLED SSD1306, MPU6050, LoRa SX1278) phải nối chân 3V3 thay vì 5V. LED đơn 5mm cần mắc nối tiếp điện trở 220Ω để hạn dòng.',
  },
  {
    id: 'faq-vn-clones',
    tag: 'Vietnam Sourcing',
    qEn: 'How do I avoid counterfeit STM32 Blue Pill, ESP32, or FT232 boards in Vietnam?',
    qVi: 'Cách kiểm tra tránh mua nhầm STM32 Blue Pill, ESP32 hoặc FT232 hàng nhái tại VN?',
    aEn: 'Open Marketplace → Counterfeit & Clone Verification Guide. Check laser-etched Espressif QR/FCC stamps, verify STM32 DBGMCU IDCODE 0x2BA01477 with R10 = 1.5kΩ ("152"), and prefer genuine CH340C/CP2102 USB-UART bridges over suspect unbranded FT232RL chips.',
    aVi: 'Mở Chợ Linh Kiện → Hướng Dẫn Kiểm Tra Hàng Nhái. Kiểm tra mã QR khắc laser trên ESP32, đọc IDCODE 0x2BA01477 và điện trở R10 mã 152 (1.5kΩ) trên Blue Pill, ưu tiên mạch nạp CH340C/CP2102 chính hãng.',
  },
  {
    id: 'faq-academy-labs',
    tag: 'Academy Auto-Grader',
    qEn: 'How do Academy Simulator Labs grade my circuit and award badges?',
    qVi: 'Bài Lab trong Học Viện chấm điểm tự động và cấp huy hiệu như thế nào?',
    aEn: 'Clicking "Open Lab in Simulator" loads the lab starter circuit and criteria directly into the Workbench. The Live Auto-Grader checks required components, pin wiring, zero ERC errors, key firmware logic, and active simulation state—then lets you claim your stage badge in one click.',
    aVi: 'Khi nhấn "Mở Bài Lab Trong Mô Phỏng", mạch khởi tạo và tiêu chí chấm điểm được nạp vào Bàn Thí Nghiệm. Hệ thống kiểm tra đủ linh kiện, nối dây đúng chuẩn, không lỗi điện áp, đúng logic code và đang chạy mô phỏng để cấp huy hiệu.',
  },
  {
    id: 'faq-deeplinks',
    tag: 'Shareable Links',
    qEn: 'Can I share direct links to Vietnam Offline Shops, Mechatronics, or Courses?',
    qVi: 'Tôi có thể chia sẻ đường dẫn trực tiếp tới Cửa Hàng VN, Cơ Điện Tử hoặc Khóa Học không?',
    aEn: 'Yes. CircuitForge synchronizes stable hash URLs such as #offline-shops-vn, #counterfeit-guide, #mechatronics-track, #academy, #diy-blueprints, and #help-faq, plus search-engine-friendly /courses and /blueprints pages.',
    aVi: 'Có. Hệ thống đồng bộ URL trực tiếp như #offline-shops-vn, #counterfeit-guide, #mechatronics-track, #academy, #diy-blueprints và trang tĩnh SEO /courses, /blueprints.',
  },
];

export function HelpBugReportView({
  language,
  graphicsMode,
  onChangeGraphicsMode,
  onStartTour,
}: HelpBugReportViewProps) {
  const t = getUiText(language);
  const [faqSearch, setFaqSearch] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string>(FAQ_ITEMS[0].id);

  // Bug report form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<
    'Simulator' | 'Marketplace' | 'Academy' | '3D Performance' | 'Other'
  >('Simulator');
  const [severity, setSeverity] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [description, setDescription] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedTicket, setSubmittedTicket] = useState<BugReportRecord | null>(null);
  const [recentReports, setRecentReports] = useState<BugReportRecord[]>([]);

  useEffect(() => {
    fetch('/api/bug-reports')
      .then((r) => (r.ok ? r.json() : { reports: [] }))
      .then((d) => setRecentReports(Array.isArray(d.reports) ? d.reports.slice(0, 5) : []))
      .catch(() => {});
  }, []);

  const visibleFaqs = useMemo(() => {
    const q = faqSearch.trim().toLowerCase();
    if (!q) return FAQ_ITEMS;
    return FAQ_ITEMS.filter(
      (f) =>
        f.qEn.toLowerCase().includes(q) ||
        f.qVi.toLowerCase().includes(q) ||
        f.aEn.toLowerCase().includes(q) ||
        f.aVi.toLowerCase().includes(q) ||
        f.tag.toLowerCase().includes(q)
    );
  }, [faqSearch]);

  async function handleSubmitBug(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    setSubmittedTicket(null);
    try {
      const res = await fetch('/api/bug-reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          category,
          severity,
          description,
          contactEmail: contactEmail || undefined,
          pageHash: window.location.hash || '#help-faq',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Failed to submit bug report (${res.status})`);
      }
      const created = data.report as BugReportRecord;
      setSubmittedTicket(created);
      setRecentReports((prev) => [created, ...prev].slice(0, 5));
      setTitle('');
      setDescription('');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to send bug report.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div id="help-faq" className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-8 animate-cf-enter">
      {/* Header & Quick Performance / Tour Controls */}
      <section className="rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-6 sm:p-8 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
              SUPPORT_CENTER · FAQ · ONBOARDING · BUG CHANNEL
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white">
              {t.helpTitle}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.helpSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartTour}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-[#0B162C] dark:bg-cyan-600 hover:bg-slate-800 dark:hover:bg-cyan-500 rounded-lg transition-colors"
            >
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>{t.tourStart}</span>
            </button>

            <div className="inline-flex items-center gap-1 p-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-[#081020] text-xs">
              {(['high', 'lightweight', '2d'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onChangeGraphicsMode(mode)}
                  className={`px-2.5 py-1.5 rounded-md font-mono text-[11px] transition-colors ${
                    graphicsMode === mode
                      ? 'bg-white dark:bg-cyan-600 text-slate-900 dark:text-white font-semibold shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {mode === 'high' ? t.graphicsHigh : mode === 'lightweight' ? t.graphicsLite : t.graphics2D}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Searchable FAQ Accordion */}
        <section className="lg:col-span-7 rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-6 space-y-4 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
              <span>{language === 'vi' ? 'Câu Hỏi Thường Gặp (FAQ)' : 'Frequently Asked Questions'}</span>
            </h2>
            <div className="relative sm:w-64">
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="faq-search" className="sr-only">
                Search FAQ
              </label>
              <input
                id="faq-search"
                type="search"
                value={faqSearch}
                onChange={(e) => setFaqSearch(e.target.value)}
                placeholder={language === 'vi' ? 'Tìm ERC, 3D, STM32...' : 'Search ERC, 3D, STM32...'}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-[#081020] text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-600"
              />
            </div>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
            {visibleFaqs.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id} className="bg-white dark:bg-[#0D1829]">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                    className="w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-[#111F36] transition-colors"
                  >
                    <div>
                      <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
                        {item.tag}
                      </div>
                      <div className="text-sm font-display font-semibold text-slate-900 dark:text-white mt-0.5">
                        {language === 'vi' ? item.qVi : item.qEn}
                      </div>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50/70 dark:bg-[#081020]">
                      {language === 'vi' ? item.aVi : item.aEn}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Right: Bug Report Channel */}
        <section
          id="bug-report"
          className="lg:col-span-5 rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0D1829] p-6 space-y-4 shadow-xs"
        >
          <div className="space-y-1">
            <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
              <Bug className="w-4 h-4 text-orange-600 dark:text-orange-400" aria-hidden="true" />
              <span>{language === 'vi' ? 'Kênh Báo Lỗi & Góp Ý' : 'Report a Bug or Issue'}</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {language === 'vi'
                ? 'Gửi báo cáo trực tiếp tới hệ thống theo dõi lỗi CircuitForge.'
                : 'Submit simulator glitches, pin mismatches, or store price inaccuracies directly to the engineering log.'}
            </p>
          </div>

          {submittedTicket && (
            <div
              data-testid="bug-report-success"
              className="rounded-lg border border-emerald-400 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-3 text-xs text-emerald-900 dark:text-emerald-200 flex items-start gap-2"
            >
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <div className="font-mono font-bold">{submittedTicket.id} Logged</div>
                <div>{submittedTicket.title}</div>
              </div>
            </div>
          )}

          {submitError && (
            <div className="rounded-lg border border-rose-400 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-3 text-xs text-rose-900 dark:text-rose-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          <form onSubmit={handleSubmitBug} className="space-y-3 text-xs">
            <div>
              <label htmlFor="bug-title" className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                {language === 'vi' ? 'Tiêu đề lỗi' : 'Issue Title'}
              </label>
              <input
                id="bug-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  language === 'vi'
                    ? 'VD: Chân PWM GPIO14 ESP32-S3 không cập nhật'
                    : 'e.g., ESP32-S3 GPIO14 PWM reading freezes after step'
                }
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#081020] text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="bug-cat" className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {language === 'vi' ? 'Phân hệ' : 'Area'}
                </label>
                <select
                  id="bug-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as typeof category)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#081020] text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 rounded-lg"
                >
                  <option value="Simulator">Simulator</option>
                  <option value="Marketplace">Marketplace</option>
                  <option value="Academy">Academy</option>
                  <option value="3D Performance">3D Performance</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label htmlFor="bug-sev" className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {language === 'vi' ? 'Mức độ' : 'Severity'}
                </label>
                <select
                  id="bug-sev"
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value as typeof severity)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#081020] text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 rounded-lg"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="bug-desc" className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                {language === 'vi' ? 'Các bước tái hiện lỗi' : 'Steps to Reproduce / Details'}
              </label>
              <textarea
                id="bug-desc"
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  language === 'vi'
                    ? 'Mô tả thiết bị, bo mạch và thao tác gây lỗi...'
                    : 'Board selected, browser/phone model, and steps to trigger...'
                }
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#081020] text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-600"
              />
            </div>

            <div>
              <label htmlFor="bug-email" className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                {language === 'vi' ? 'Email liên hệ (tuỳ chọn)' : 'Contact Email (optional)'}
              </label>
              <input
                id="bug-email"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="student@university.edu.vn"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#081020] text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-600"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 font-medium text-white bg-[#0B162C] dark:bg-cyan-600 hover:bg-slate-800 dark:hover:bg-cyan-500 disabled:opacity-60 rounded-lg transition-colors"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {submitting
                  ? language === 'vi'
                    ? 'Đang gửi...'
                    : 'Submitting...'
                  : language === 'vi'
                  ? 'Gửi Báo Cáo Lỗi'
                  : 'Submit Bug Report'}
              </span>
            </button>
          </form>

          {recentReports.length > 0 && (
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {language === 'vi' ? 'Báo cáo gần đây' : 'Recent Filed Reports'}
              </div>
              <div className="space-y-1.5">
                {recentReports.map((r) => (
                  <div
                    key={r.id}
                    className="rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] px-3 py-2 text-[11px] flex items-center justify-between gap-2"
                  >
                    <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                      {r.id} · {r.title}
                    </span>
                    <span className="font-mono text-cyan-700 dark:text-cyan-400 shrink-0">
                      {r.category}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

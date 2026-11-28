import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Cpu,
  GraduationCap,
  HelpCircle,
  ShoppingBag,
  X,
} from 'lucide-react';
import { AppTab, LanguageCode } from '../types/iot';

interface OnboardingTourModalProps {
  open: boolean;
  language: LanguageCode;
  onClose: () => void;
  onJumpToTab: (tab: AppTab, anchor?: string) => void;
}

const TOUR_STEPS: {
  tab: AppTab;
  anchor?: string;
  titleEn: string;
  titleVi: string;
  bodyEn: string;
  bodyVi: string;
  icon: typeof Cpu;
}[] = [
  {
    tab: 'workbench',
    titleEn: '1. Interactive 3D & 2D Prototyping Workbench',
    titleVi: '1. Bàn Thí Nghiệm Mô Phỏng 3D & 2D',
    bodyEn:
      'Pick Arduino, ESP32, STM32, or Raspberry Pi, drag components from the searchable drawer, run real-time electrical diagnostics, and switch cleanly between 3D High, 3D Lite, and 2D Mode.',
    bodyVi:
      'Chọn Arduino, ESP32, STM32 hoặc Raspberry Pi, kéo linh kiện từ danh mục tìm kiếm nhanh, chạy kiểm tra điện áp ERC và chuyển đổi mượt giữa 3D Cao, 3D Nhẹ và Chế độ 2D.',
    icon: Cpu,
  },
  {
    tab: 'marketplace',
    anchor: 'offline-shops-vn',
    titleEn: '2. Vietnam Marketplace, BOM Compare & Store Map',
    titleVi: '2. Chợ Linh Kiện VN, So Sánh BOM & Cửa Hàng Offline',
    bodyEn:
      'Compare circuit BOM prices across 6 Vietnamese suppliers (including Nguyễn Thị Nhỏ Q.10 and Hàng Bài Hà Nội), inspect ESP32/STM32/CH340 counterfeit checks, and swap out-of-stock parts in 1 click.',
    bodyVi:
      'So sánh giá BOM tại 6 cửa hàng Việt Nam (gồm Nguyễn Thị Nhỏ Q.10 và Hàng Bài Hà Nội), xem hướng dẫn kiểm tra hàng nhái ESP32/STM32/CH340 và đổi linh kiện hết hàng chỉ với 1 lần nhấn.',
    icon: ShoppingBag,
  },
  {
    tab: 'academy',
    anchor: 'leveled-path',
    titleEn: '3. Bilingual Leveled Academy & Simulator Auto-Grader',
    titleVi: '3. Học Viện Song Ngữ & Chấm Điểm Bài Lab Tự Động',
    bodyEn:
      'Follow the 8-stage path from Blinking LED to RTOS, MQTT, and Mechatronics PID + Encoders. Launch any lab directly into the simulator to earn badges and pass end-of-chapter quizzes.',
    bodyVi:
      'Học từ Nhấp nháy LED đến RTOS, IoT MQTT và Cơ điện tử PID + Encoder. Mở bài lab trực tiếp trong trình mô phỏng để hệ thống tự động chấm đạt và trao huy hiệu.',
    icon: GraduationCap,
  },
  {
    tab: 'diy',
    titleEn: '4. Step-by-Step DIY Blueprints & Cloud Files',
    titleVi: '4. Thư Viện Dự Án DIY & Lưu Trữ Đám Mây',
    bodyEn:
      'Explore 14+ realistic hardware builds sorted from Essential to Hard with embedded tutorial videos, pre-wired circuits, and Cloud Workspace syncing.',
    bodyVi:
      'Khám phá hơn 14 dự án DIY từ Cơ bản đến Nâng cao kèm video hướng dẫn, mạch nối dây sẵn và lưu trữ đồng bộ trên Cloud.',
    icon: Box,
  },
  {
    tab: 'help',
    anchor: 'help-faq',
    titleEn: '5. Help, FAQ & Bug Reporting Channel',
    titleVi: '5. Trung Tâm Trợ Giúp, FAQ & Kênh Báo Lỗi',
    bodyEn:
      'Review ERC troubleshooting answers, tune graphics performance for mobile/laptops, or submit a bug report directly to our tracker.',
    bodyVi:
      'Tra cứu hướng dẫn sửa lỗi ERC, tối ưu đồ họa cho điện thoại/laptop hoặc gửi báo cáo lỗi trực tiếp.',
    icon: HelpCircle,
  },
];

export function OnboardingTourModal({
  open,
  language,
  onClose,
  onJumpToTab,
}: OnboardingTourModalProps) {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    if (!open) return;
    setStepIdx(0);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const step = TOUR_STEPS[stepIdx];
  const Icon = step.icon;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tour-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/65 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1829] shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111F36] flex items-center justify-between">
          <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
            CIRCUITFORGE TOUR · {stepIdx + 1} / {TOUR_STEPS.length}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guided tour"
            className="w-7 h-7 inline-flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="w-10 h-10 rounded-lg bg-cyan-50 dark:bg-cyan-950/70 border border-cyan-200 dark:border-cyan-800 flex items-center justify-center text-cyan-700 dark:text-cyan-400">
            <Icon className="w-5 h-5" aria-hidden="true" />
          </div>

          <h2 id="tour-modal-title" className="text-lg font-display font-bold text-slate-900 dark:text-white">
            {language === 'vi' ? step.titleVi : step.titleEn}
          </h2>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {language === 'vi' ? step.bodyVi : step.bodyEn}
          </p>

          <button
            type="button"
            onClick={() => {
              onJumpToTab(step.tab, step.anchor);
              onClose();
            }}
            className="text-xs font-mono font-semibold text-cyan-700 dark:text-cyan-400 hover:underline"
          >
            {language === 'vi' ? '→ Đi tới mục này ngay' : '→ Open this workspace now'}
          </button>
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#081020] flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-lg disabled:opacity-40"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{language === 'vi' ? 'Trước' : 'Previous'}</span>
          </button>

          <div className="flex items-center gap-1.5">
            {TOUR_STEPS.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Tour step ${idx + 1}`}
                onClick={() => setStepIdx(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === stepIdx ? 'w-5 bg-cyan-600' : 'w-2 bg-slate-300 dark:bg-slate-700'
                }`}
              />
            ))}
          </div>

          {stepIdx < TOUR_STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => setStepIdx((i) => Math.min(TOUR_STEPS.length - 1, i + 1))}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-medium text-white bg-[#0B162C] dark:bg-cyan-600 rounded-lg"
            >
              <span>{language === 'vi' ? 'Tiếp theo' : 'Next'}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-600 rounded-lg"
            >
              {language === 'vi' ? 'Hoàn tất' : 'Finish Tour'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

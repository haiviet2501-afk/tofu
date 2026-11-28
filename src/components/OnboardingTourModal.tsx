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
    titleEn: "1. Build a circuit on the workbench",
    titleVi: "1. Lắp mạch trên bàn thí nghiệm",
    bodyEn:
      "Pick an Arduino, ESP32, STM32 or Raspberry Pi, add parts from the list, and wire them up. The rule check warns you about wrong voltages before you run. Switch to 3D lite or 2D if your machine is slow.",
    bodyVi:
      "Chọn Arduino, ESP32, STM32 hoặc Raspberry Pi, thêm linh kiện từ danh sách rồi nối dây. Bộ kiểm tra sẽ báo khi sai mức điện áp trước khi bạn chạy. Máy yếu thì chuyển sang 3D nhẹ hoặc 2D.",
    icon: Cpu,
  },
  {
    tab: 'marketplace',
    anchor: 'offline-shops-vn',
    titleEn: "2. Find the parts in Vietnam",
    titleVi: "2. Tìm linh kiện tại Việt Nam",
    bodyEn:
      "Compare what your parts list costs at six Vietnamese shops, including Nguyễn Thị Nhỏ in District 10 and Hàng Bài in Hà Nội. Learn to spot clone ESP32, STM32 and CH340 chips, and swap a sold-out part in one click.",
    bodyVi:
      "So giá cả bộ linh kiện ở sáu cửa hàng Việt Nam, gồm Nguyễn Thị Nhỏ (Q.10) và Hàng Bài (Hà Nội). Học cách nhận biết chip ESP32, STM32, CH340 nhái, và đổi linh kiện hết hàng chỉ với một lần bấm.",
    icon: ShoppingBag,
  },
  {
    tab: 'academy',
    anchor: 'leveled-path',
    titleEn: "3. Learn step by step",
    titleVi: "3. Học theo từng bước",
    bodyEn:
      "Follow eight stages from a blinking LED to RTOS, MQTT and PID motor control. Each lab opens in the simulator, checks your circuit, and awards a badge when it passes.",
    bodyVi:
      "Đi qua tám chặng từ nháy LED đến RTOS, MQTT và điều khiển động cơ PID. Mỗi bài lab mở trong trình mô phỏng, tự kiểm tra mạch của bạn và trao huy hiệu khi đạt.",
    icon: GraduationCap,
  },
  {
    tab: 'diy',
    titleEn: "4. Start from a project",
    titleVi: "4. Bắt đầu từ dự án mẫu",
    bodyEn:
      "20 builds ordered from first steps to hard, each with a video, a pre-wired circuit and starter code. Save your own versions under Saved.",
    bodyVi:
      "20 dự án xếp từ nhập môn đến khó, mỗi dự án có video, mạch nối sẵn và code mẫu. Lưu phiên bản của riêng bạn trong mục Đã lưu.",
    icon: Box,
  },
  {
    tab: 'help',
    anchor: 'help-faq',
    titleEn: "5. Get help or report a bug",
    titleVi: "5. Nhận trợ giúp hoặc báo lỗi",
    bodyEn:
      "Find fixes for rule-check errors, make 3D run smoothly on phones and laptops, or send us a bug report.",
    bodyVi:
      "Tìm cách xử lý lỗi kiểm tra mạch, giúp 3D chạy mượt trên điện thoại và laptop, hoặc gửi báo lỗi cho chúng tôi.",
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
        className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#121940] shadow-2xl shadow-slate-900/30 overflow-hidden"
      >
        <div className="rail-stripe" aria-hidden="true" />
        <div className="px-5 py-4 flex items-center justify-between">
          <div className="text-sm font-semibold text-slate-900 dark:text-white">
            {language === 'vi' ? 'Hướng dẫn nhanh' : 'Quick tour'}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={language === 'vi' ? 'Đóng hướng dẫn' : 'Close tour'}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 pb-6 pt-2 space-y-4">
          <div className="w-10 h-10 rounded-lg bg-cyan-50 dark:bg-cyan-950/70 border border-cyan-200 dark:border-cyan-800 flex items-center justify-center text-cyan-700 dark:text-cyan-400">
            <Icon className="w-5 h-5" aria-hidden="true" />
          </div>

          <h2 id="tour-modal-title" className="text-2xl font-display font-bold text-slate-900 dark:text-white">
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
            className="inline-flex items-center h-9 px-3 -ml-3 rounded-lg text-sm font-semibold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-50 dark:hover:bg-cyan-950/60"
          >
            {language === 'vi' ? 'Mở mục này' : 'Go there now'}
          </button>
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0a0e26] flex items-center justify-between gap-3">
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
                aria-label={`${language === 'vi' ? 'Bước' : 'Step'} ${idx + 1}`}
                aria-current={idx === stepIdx ? 'step' : undefined}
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
              className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-medium text-white bg-[#0e1431] dark:bg-cyan-600 rounded-lg"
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
              {language === 'vi' ? 'Bắt đầu thôi' : 'Start building'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

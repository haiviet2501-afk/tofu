import { useEffect, useRef, useState } from 'react';
import { BookOpen, Clock, Cpu, Layers, Package, Play, Square, Wrench } from 'lucide-react';
import { HARDWARE_COMPONENTS } from '../data/components';
import { DIY_BLUEPRINTS } from '../data/diyProjects';
import { MICROCONTROLLERS } from '../data/mcus';
import { VN_OFFLINE_SHOPS } from '../data/vietnamMarket';
import { CURRICULUM_STAGES, SIMULATOR_LABS } from '../engine/labGrader';
import { AppTab, DiyBlueprint, DiyDifficulty, LanguageCode } from '../types/iot';

interface HomeViewProps {
  language: LanguageCode;
  onNavigate: (tab: AppTab, anchor?: string) => void;
  onLoadBlueprint: (bp: DiyBlueprint) => void;
}

const FEATURED_IDS = ['diy-esp32-weather-station', 'diy-smart-irrigation', 'diy-obstacle-robot-car'];

const DIFFICULTY_VI: Record<DiyDifficulty, string> = {
  Essential: 'Nhập môn',
  Easy: 'Dễ',
  Intermediate: 'Trung bình',
  Hard: 'Khó',
};

type FlashState = 'idle' | 'flashing' | 'running';

/** The hero: a breadboard you can actually "flash". Blink is the hello-world of embedded. */
function BlinkBreadboard({ language }: { language: LanguageCode }) {
  const L = (en: string, vi: string) => (language === 'vi' ? vi : en);
  const [state, setState] = useState<FlashState>('idle');
  const [ledOn, setLedOn] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  useEffect(() => {
    if (state !== 'running') return;
    let on = false;
    const id = window.setInterval(() => {
      on = !on;
      setLedOn(on);
      setLog((prev) => [...prev.slice(-3), on ? 'GPIO2 → HIGH  LED on' : 'GPIO2 → LOW   LED off']);
    }, 600);
    return () => window.clearInterval(id);
  }, [state]);

  function flash() {
    if (state === 'running') {
      setState('idle');
      setLedOn(false);
      setLog((prev) => [...prev.slice(-3), L('Stopped.', 'Đã dừng.')]);
      return;
    }
    setState('flashing');
    setLedOn(false);
    setLog([L('Connecting to ESP32-WROOM-32…', 'Đang kết nối ESP32-WROOM-32…'), 'Writing at 0x00010000…']);
    timers.current.push(
      window.setTimeout(() => {
        setLog((prev) => [...prev, L('Done. Hard resetting via RTS.', 'Xong. Khởi động lại bo mạch.')]);
        setState('running');
      }, 1400)
    );
  }

  const holes = [];
  for (let c = 0; c < 26; c++) {
    for (let r = 0; r < 5; r++) {
      holes.push(<rect key={`a${c}-${r}`} x={44 + c * 15} y={104 + r * 13} width="4" height="4" rx="1" className="fill-slate-300 dark:fill-slate-600" />);
      holes.push(<rect key={`b${c}-${r}`} x={44 + c * 15} y={190 + r * 13} width="4" height="4" rx="1" className="fill-slate-300 dark:fill-slate-600" />);
    }
  }
  const railHoles = [];
  for (let c = 0; c < 22; c++) {
    const x = 50 + c * 17.5;
    railHoles.push(<rect key={`r1${c}`} x={x} y="46" width="4" height="4" rx="1" className="fill-slate-300 dark:fill-slate-600" />);
    railHoles.push(<rect key={`r2${c}`} x={x} y="60" width="4" height="4" rx="1" className="fill-slate-300 dark:fill-slate-600" />);
    railHoles.push(<rect key={`r3${c}`} x={x} y="272" width="4" height="4" rx="1" className="fill-slate-300 dark:fill-slate-600" />);
    railHoles.push(<rect key={`r4${c}`} x={x} y="286" width="4" height="4" rx="1" className="fill-slate-300 dark:fill-slate-600" />);
  }

  return (
    <div className="relative">
      <svg
        viewBox="0 0 480 320"
        className="w-full h-auto drop-shadow-[0_24px_40px_rgba(16,22,58,0.18)]"
        role="img"
        aria-label={L(
          `Breadboard with an ESP32, a 220 ohm resistor and an LED. The LED is ${ledOn ? 'on' : 'off'}.`,
          `Breadboard gồm ESP32, điện trở 220 ohm và một đèn LED. LED đang ${ledOn ? 'sáng' : 'tắt'}.`
        )}
      >
        <rect x="16" y="24" width="448" height="284" rx="14" className="fill-white dark:fill-[#1b2350]" />
        {/* power rails */}
        <line x1="40" y1="38" x2="440" y2="38" stroke="#e0313a" strokeWidth="2" />
        <line x1="40" y1="72" x2="440" y2="72" stroke="#2347d9" strokeWidth="2" />
        <line x1="40" y1="264" x2="440" y2="264" stroke="#e0313a" strokeWidth="2" />
        <line x1="40" y1="298" x2="440" y2="298" stroke="#2347d9" strokeWidth="2" />
        {railHoles}
        <rect x="30" y="172" width="420" height="8" rx="2" className="fill-slate-100 dark:fill-[#141b40]" />
        {holes}

        {/* ESP32 dev board across the trench */}
        <g>
          <rect x="40" y="112" width="170" height="134" rx="6" fill="#10163a" />
          <rect x="70" y="128" width="96" height="74" rx="3" fill="#b9bfd3" />
          <rect x="76" y="134" width="84" height="62" rx="2" fill="#9aa1b9" />
          <text x="118" y="170" textAnchor="middle" fontSize="11" fontFamily="Chakra Petch, sans-serif" fontWeight="600" fill="#10163a">ESP32</text>
          <text x="118" y="184" textAnchor="middle" fontSize="7" fontFamily="JetBrains Mono, monospace" fill="#10163a">WROOM-32</text>
          <rect x="178" y="166" width="22" height="16" rx="2" fill="#c9ccd6" />
          {Array.from({ length: 10 }, (_, i) => (
            <g key={i}>
              <circle cx={52 + i * 15} cy={120} r="2.6" fill="#d9a441" />
              <circle cx={52 + i * 15} cy={238} r="2.6" fill="#d9a441" />
            </g>
          ))}
          <text x="47" y="230" fontSize="7" fontFamily="JetBrains Mono, monospace" fill="#ffffff" opacity="0.8">GND</text>
          <text x="180" y="230" fontSize="7" fontFamily="JetBrains Mono, monospace" fill="#ffffff" opacity="0.8">D2</text>
          {/* on-board power LED */}
          <circle cx="60" cy="210" r="3" fill={state === 'idle' ? '#3a2a2a' : '#ff4d4d'} />
        </g>

        {/* jumper wires */}
        <path d="M187 238 C 200 262, 236 254, 268 236" stroke="#f5b700" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M52 238 C 52 270, 60 284, 74 288" stroke="#2347d9" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M380 210 C 392 240, 400 270, 404 288" stroke="#10163a" strokeWidth="4" fill="none" strokeLinecap="round" className="dark:stroke-slate-300" />

        {/* 220 Ω resistor: red, red, brown, gold */}
        <line x1="268" y1="236" x2="292" y2="214" stroke="#9aa1b9" strokeWidth="2" />
        <line x1="332" y1="214" x2="350" y2="214" stroke="#9aa1b9" strokeWidth="2" />
        <rect x="290" y="206" width="44" height="16" rx="8" fill="#e8d3a8" />
        <rect x="298" y="206" width="4" height="16" fill="#e0313a" />
        <rect x="306" y="206" width="4" height="16" fill="#e0313a" />
        <rect x="314" y="206" width="4" height="16" fill="#7a4a1e" />
        <rect x="324" y="206" width="3" height="16" fill="#c9a227" />

        {/* LED */}
        <line x1="350" y1="214" x2="362" y2="196" stroke="#9aa1b9" strokeWidth="2" />
        <line x1="380" y1="210" x2="376" y2="196" stroke="#9aa1b9" strokeWidth="2" />
        {ledOn && <circle cx="369" cy="174" r="34" fill="#ff3b3b" opacity="0.28" />}
        {ledOn && <circle cx="369" cy="174" r="20" fill="#ff5a5a" opacity="0.35" />}
        <path d="M357 196 L357 176 A12 12 0 0 1 381 176 L381 196 Z" fill={ledOn ? '#ff4040' : '#b8434a'} opacity={ledOn ? 1 : 0.75} />
        <rect x="354" y="194" width="30" height="4" rx="1" fill={ledOn ? '#ff4040' : '#a33a40'} />
        <path d="M363 178 A6 6 0 0 1 369 172" stroke="#ffffff" strokeWidth="2" fill="none" opacity="0.6" />
      </svg>

      <div className="mt-4 mx-[3.3%] rounded-xl bg-slate-950 dark:bg-[#070a1e] text-slate-200 ring-1 ring-slate-800 overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-slate-800">
          <span className="text-xs font-medium text-slate-400">
            Serial monitor<span className="hidden sm:inline"> · 115200 baud</span>
          </span>
          <button
            type="button"
            onClick={flash}
            disabled={state === 'flashing'}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors disabled:opacity-60 ${
              state === 'running' ? 'bg-slate-800 text-white hover:bg-slate-700' : 'bg-[#e0313a] text-white hover:bg-[#c92530]'
            }`}
          >
            {state === 'running' ? <Square className="w-3 h-3" aria-hidden="true" /> : <Play className="w-3 h-3" aria-hidden="true" />}
            {state === 'running' ? L('Stop', 'Dừng') : state === 'flashing' ? L('Flashing…', 'Đang nạp…') : L('Flash Blink', 'Nạp code Blink')}
          </button>
        </div>
        {state === 'flashing' && (
          <div className="h-0.5 bg-slate-800">
            <div className="h-full bg-[#f5b700] flash-progress" />
          </div>
        )}
        <div className="px-4 py-3 h-[104px] font-mono text-xs leading-relaxed" aria-live="polite">
          {log.length === 0 ? (
            <p className="text-slate-500">
              {L('Press “Flash Blink” to upload the sketch and watch the LED.', 'Bấm “Nạp code Blink” để nạp chương trình và xem LED nhấp nháy.')}
            </p>
          ) : (
            log.map((line, i) => (
              <div key={`${i}-${line}`} className={line.includes('HIGH') ? 'text-[#ffb3b3]' : ''}>
                {line}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function HomeView({ language, onNavigate, onLoadBlueprint }: HomeViewProps) {
  const L = (en: string, vi: string) => (language === 'vi' ? vi : en);
  const featured = FEATURED_IDS.map((id) => DIY_BLUEPRINTS.find((b) => b.id === id)).filter(
    (b): b is DiyBlueprint => Boolean(b)
  );

  const areas: {
    tab: AppTab;
    icon: typeof Wrench;
    title: string;
    body: string;
    fact: string;
    cta: string;
  }[] = [
    {
      tab: 'workbench',
      icon: Wrench,
      title: L('Workbench', 'Bàn thí nghiệm'),
      body: L(
        'Drop parts on the board, draw wires, and run the circuit. Rule checks catch a 5 V sensor on a 3.3 V pin before it costs you a chip.',
        'Thả linh kiện, nối dây và chạy mạch. Bộ kiểm tra sẽ báo khi bạn cắm cảm biến 5 V vào chân 3,3 V, trước khi chip bị cháy thật.'
      ),
      fact: L(
        `${MICROCONTROLLERS.length} boards, ${HARDWARE_COMPONENTS.length} parts`,
        `${MICROCONTROLLERS.length} bo mạch, ${HARDWARE_COMPONENTS.length} linh kiện`
      ),
      cta: L('Open workbench', 'Mở bàn thí nghiệm'),
    },
    {
      tab: 'marketplace',
      icon: Package,
      title: L('Parts', 'Linh kiện'),
      body: L(
        'See what each part costs in VND at Shopee Mall and local shops, which sellers ship clones, and what to buy when one is sold out.',
        'Xem giá VND của từng linh kiện trên Shopee Mall và ở các shop trong nước, shop nào hay bán hàng nhái, và nên mua gì khi hết hàng.'
      ),
      fact: L(`${VN_OFFLINE_SHOPS.length} shops you can visit`, `${VN_OFFLINE_SHOPS.length} cửa hàng ghé trực tiếp được`),
      cta: L('Compare prices', 'So giá linh kiện'),
    },
    {
      tab: 'diy',
      icon: Layers,
      title: L('Projects', 'Dự án mẫu'),
      body: L(
        'Complete builds with wiring, step-by-step notes, starter code and a video. Load one onto the workbench and change it from there.',
        'Dự án hoàn chỉnh kèm sơ đồ nối dây, các bước làm, code mẫu và video. Mở lên bàn thí nghiệm rồi sửa theo ý bạn.'
      ),
      fact: L(`${DIY_BLUEPRINTS.length} projects`, `${DIY_BLUEPRINTS.length} dự án`),
      cta: L('Browse projects', 'Xem dự án'),
    },
    {
      tab: 'academy',
      icon: BookOpen,
      title: L('Academy', 'Học viện'),
      body: L(
        'Courses in Vietnamese and English, from Ohm’s law to FreeRTOS. Each stage ends with a lab the simulator grades for you.',
        'Khóa học tiếng Việt và tiếng Anh, từ định luật Ohm đến FreeRTOS. Mỗi chặng có một bài lab được trình mô phỏng chấm điểm.'
      ),
      fact: L(
        `${CURRICULUM_STAGES.length} stages, ${SIMULATOR_LABS.length} graded labs`,
        `${CURRICULUM_STAGES.length} chặng, ${SIMULATOR_LABS.length} bài lab chấm điểm`
      ),
      cta: L('Start learning', 'Bắt đầu học'),
    },
  ];

  return (
    <div className="animate-cf-enter">
      {/* Hero */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-10 sm:pt-16 pb-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div className="lg:col-span-6 space-y-6">
          <h1 className="text-[2.5rem] leading-[1.05] sm:text-6xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
            {L('Wire it. Flash it. Run it. Before the parts arrive.', 'Lắp mạch, nạp code, chạy thử. Trước cả khi linh kiện về tới.')}
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-300 max-w-[34rem] leading-relaxed">
            {L(
              'CircuitForge simulates ESP32, Arduino and Raspberry Pi circuits in your browser, helps you write the firmware with Gemini, and tells you where to buy the parts in Vietnam once it works.',
              'CircuitForge mô phỏng mạch ESP32, Arduino và Raspberry Pi ngay trên trình duyệt, giúp bạn viết firmware cùng Gemini, và chỉ chỗ mua linh kiện ở Việt Nam khi mạch đã chạy.'
            )}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('workbench')}
              className="w-full sm:w-auto justify-center inline-flex items-center gap-2 h-12 px-6 rounded-lg bg-[#2347d9] hover:bg-[#1c3bc0] text-white font-semibold transition-colors"
            >
              <Wrench className="w-4 h-4" aria-hidden="true" />
              {L('Open the workbench', 'Mở bàn thí nghiệm')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('academy', 'leveled-path')}
              className="w-full sm:w-auto justify-center inline-flex items-center gap-2 h-12 px-6 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white font-semibold hover:bg-white dark:hover:bg-[#141b40] transition-colors"
            >
              {L('Learn from zero', 'Học từ con số 0')}
            </button>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {L('Free, no account needed. Works on a school laptop.', 'Miễn phí, không cần tài khoản. Chạy được cả trên laptop cấu hình yếu.')}
          </p>
        </div>
        <div className="lg:col-span-6">
          <BlinkBreadboard language={language} />
        </div>
      </section>

      <div className="rail-stripe" aria-hidden="true" />

      {/* What's inside */}
      <section className="bg-white dark:bg-[#0e1431]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16">
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 dark:text-white max-w-2xl">
            {L('From idea to a board on your desk', 'Từ ý tưởng đến bo mạch trên bàn')}
          </h2>
          <ul className="mt-10 divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
            {areas.map((a) => {
              const Icon = a.icon;
              return (
                <li key={a.tab} className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 py-7 items-start">
                  <div className="md:col-span-3 flex items-center gap-3">
                    <span className="w-10 h-10 inline-flex items-center justify-center rounded-lg bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <h3 className="text-xl font-display font-semibold text-slate-900 dark:text-white">{a.title}</h3>
                  </div>
                  <div className="md:col-span-6">
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{a.body}</p>
                    <p className="mt-2 text-sm font-medium text-slate-900 dark:text-slate-100 tabular-nums">{a.fact}</p>
                  </div>
                  <div className="md:col-span-3 md:text-right">
                    <button
                      type="button"
                      onClick={() => onNavigate(a.tab)}
                      className="inline-flex items-center h-10 px-4 rounded-lg text-sm font-semibold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-50 dark:hover:bg-cyan-950/60 transition-colors"
                    >
                      {a.cta}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Featured projects */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 dark:text-white">
              {L('Start from a working circuit', 'Bắt đầu từ một mạch chạy được')}
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300">
              {L(
                'Each project opens on the workbench already wired, with code that runs. Break it, fix it, make it yours.',
                'Mỗi dự án mở ra đã nối dây sẵn, có code chạy được. Cứ thử, cứ sửa, biến nó thành của bạn.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('diy')}
            className="text-sm font-semibold text-cyan-700 dark:text-cyan-300 hover:underline underline-offset-4"
          >
            {L(`See all ${DIY_BLUEPRINTS.length} projects`, `Xem cả ${DIY_BLUEPRINTS.length} dự án`)}
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {featured.map((bp) => {
            const mcu = MICROCONTROLLERS.find((m) => m.id === bp.mcuId);
            return (
              <article
                key={bp.id}
                className="flex flex-col rounded-2xl bg-white dark:bg-[#121940] ring-1 ring-slate-200 dark:ring-slate-800 overflow-hidden"
              >
                <div className="px-6 pt-6 flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-[#1b2350] text-slate-700 dark:text-slate-200">
                    {language === 'vi' ? DIFFICULTY_VI[bp.difficulty] : bp.difficulty}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    {bp.estimatedHours} {L('h', 'giờ')}
                  </span>
                  {mcu && (
                    <span className="inline-flex items-center gap-1">
                      <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
                      {mcu.shortName}
                    </span>
                  )}
                </div>
                <h3 className="px-6 mt-3 text-lg font-display font-semibold leading-snug text-slate-900 dark:text-white">
                  {bp.title}
                </h3>
                <p className="px-6 mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">{bp.summary}</p>
                <div className="mt-auto px-6 pb-6 pt-5">
                  <button
                    type="button"
                    onClick={() => onLoadBlueprint(bp)}
                    className="w-full inline-flex items-center justify-center gap-2 h-10 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors"
                  >
                    {L('Open on workbench', 'Mở trên bàn thí nghiệm')}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Learning path: a true sequence, so it is numbered */}
      <section className="bg-slate-900 dark:bg-[#070a1e] text-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4">
              <h2 className="text-3xl sm:text-4xl font-display font-bold">
                {L('Eight stages from LED to robot', 'Tám chặng từ LED đến robot')}
              </h2>
              <p className="mt-4 text-slate-300 leading-relaxed">
                {L(
                  'Each stage builds on the last. Finish its lab in the simulator to earn the badge and unlock the next.',
                  'Mỗi chặng dựa trên chặng trước. Hoàn thành bài lab trong trình mô phỏng để nhận huy hiệu và mở chặng tiếp theo.'
                )}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('academy', 'leveled-path')}
                className="mt-6 inline-flex items-center h-11 px-5 rounded-lg bg-white text-slate-900 text-sm font-semibold hover:bg-slate-200 transition-colors"
              >
                {L('See the full path', 'Xem toàn bộ lộ trình')}
              </button>
            </div>
            <ol className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8">
              {CURRICULUM_STAGES.map((stage, i) => (
                <li key={stage.id} className="flex gap-4 py-4 border-t border-white/10">
                  <span className="font-display font-bold text-2xl text-[#f5b700] tabular-nums w-8 shrink-0">{i + 1}</span>
                  <div>
                    <div className="font-semibold">{language === 'vi' ? stage.titleVi : stage.title}</div>
                    <p className="mt-1 text-sm text-slate-400 leading-relaxed">
                      {language === 'vi' ? stage.summaryVi : stage.summary}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}

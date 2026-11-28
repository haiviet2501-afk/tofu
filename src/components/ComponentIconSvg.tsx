import { SimBehavior } from '../types/iot';

interface ComponentIconSvgProps {
  behavior?: SimBehavior;
  kind?: 'mcu' | 'component';
  className?: string;
}

export function ComponentIconSvg({ behavior, kind = 'component', className = 'w-full h-full' }: ComponentIconSvgProps) {
  if (kind === 'mcu') {
    return (
      <svg viewBox="0 0 160 110" className={className} aria-hidden="true">
        <rect x="20" y="14" width="120" height="82" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="2" />
        <rect x="12" y="34" width="16" height="24" rx="2" fill="#94a3b8" />
        <rect x="60" y="34" width="40" height="40" rx="3" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
        <rect x="68" y="42" width="24" height="24" rx="2" fill="#334155" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <g key={i}>
            <circle cx={34 + i * 15} cy="22" r="2.6" fill="#fbbf24" />
            <circle cx={34 + i * 15} cy="88" r="2.6" fill="#fbbf24" />
          </g>
        ))}
      </svg>
    );
  }

  switch (behavior) {
    case 'ultrasonic':
      return (
        <svg viewBox="0 0 160 110" className={className} aria-hidden="true">
          <rect x="20" y="24" width="120" height="58" rx="6" fill="#1d4ed8" stroke="#1e40af" strokeWidth="2" />
          <circle cx="54" cy="53" r="19" fill="#e2e8f0" stroke="#64748b" strokeWidth="3" />
          <circle cx="54" cy="53" r="10" fill="#334155" />
          <circle cx="106" cy="53" r="19" fill="#e2e8f0" stroke="#64748b" strokeWidth="3" />
          <circle cx="106" cy="53" r="10" fill="#334155" />
          <rect x="68" y="82" width="24" height="10" fill="#94a3b8" />
        </svg>
      );
    case 'servo':
      return (
        <svg viewBox="0 0 160 110" className={className} aria-hidden="true">
          <rect x="38" y="28" width="84" height="54" rx="5" fill="#2563eb" stroke="#1d4ed8" strokeWidth="2" />
          <rect x="24" y="46" width="112" height="10" rx="2" fill="#3b82f6" />
          <circle cx="96" cy="55" r="14" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
          <rect x="92" y="22" width="8" height="36" rx="4" fill="#f1f5f9" stroke="#64748b" strokeWidth="1.5" />
        </svg>
      );
    case 'oled':
      return (
        <svg viewBox="0 0 160 110" className={className} aria-hidden="true">
          <rect x="28" y="18" width="104" height="74" rx="5" fill="#1e3a8a" stroke="#1e40af" strokeWidth="2" />
          <rect x="36" y="30" width="88" height="48" rx="2" fill="#020617" stroke="#334155" strokeWidth="1.5" />
          <line x1="44" y1="44" x2="96" y2="44" stroke="#7d95ff" strokeWidth="2.5" />
          <line x1="44" y1="54" x2="112" y2="54" stroke="#94a3b8" strokeWidth="2" />
          <line x1="44" y1="64" x2="82" y2="64" stroke="#94a3b8" strokeWidth="2" />
        </svg>
      );
    case 'relay':
      return (
        <svg viewBox="0 0 160 110" className={className} aria-hidden="true">
          <rect x="24" y="20" width="112" height="70" rx="5" fill="#0f766e" stroke="#115e59" strokeWidth="2" />
          <rect x="36" y="30" width="52" height="50" rx="3" fill="#0284c7" stroke="#0369a1" strokeWidth="1.5" />
          <rect x="98" y="32" width="28" height="46" rx="2" fill="#16a34a" />
          <circle cx="112" cy="43" r="4" fill="#cbd5e1" />
          <circle cx="112" cy="55" r="4" fill="#cbd5e1" />
          <circle cx="112" cy="67" r="4" fill="#cbd5e1" />
        </svg>
      );
    case 'comms':
      return (
        <svg viewBox="0 0 160 110" className={className} aria-hidden="true">
          <rect x="34" y="24" width="92" height="66" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="2" />
          <rect x="52" y="38" width="48" height="38" rx="2" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.5" />
          <path d="M112 36 L112 20 M106 24 Q112 16 118 24" stroke="#7d95ff" strokeWidth="2.5" fill="none" />
          <circle cx="112" cy="39" r="3" fill="#fbbf24" />
        </svg>
      );
    case 'led':
      return (
        <svg viewBox="0 0 160 110" className={className} aria-hidden="true">
          <path d="M62 62 L62 42 A18 18 0 0 1 98 42 L98 62 Z" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="2" />
          <rect x="58" y="62" width="44" height="8" rx="2" fill="#2563eb" />
          <line x1="72" y1="70" x2="72" y2="96" stroke="#94a3b8" strokeWidth="3" />
          <line x1="88" y1="70" x2="88" y2="90" stroke="#94a3b8" strokeWidth="3" />
        </svg>
      );
    case 'resistor':
      return (
        <svg viewBox="0 0 160 110" className={className} aria-hidden="true">
          <line x1="16" y1="55" x2="144" y2="55" stroke="#94a3b8" strokeWidth="4" />
          <rect x="46" y="41" width="68" height="28" rx="8" fill="#d97706" stroke="#b45309" strokeWidth="2" />
          <rect x="58" y="41" width="7" height="28" fill="#dc2626" />
          <rect x="72" y="41" width="7" height="28" fill="#dc2626" />
          <rect x="86" y="41" width="7" height="28" fill="#78350f" />
          <rect x="100" y="41" width="6" height="28" fill="#fbbf24" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 160 110" className={className} aria-hidden="true">
          <rect x="34" y="22" width="92" height="66" rx="6" fill="#1e293b" stroke="#475569" strokeWidth="2" />
          <rect x="56" y="38" width="48" height="32" rx="3" fill="#0f172a" stroke="#64748b" strokeWidth="1.5" />
          <circle cx="46" cy="34" r="3" fill="#fbbf24" />
          <circle cx="46" cy="76" r="3" fill="#fbbf24" />
          <circle cx="114" cy="34" r="3" fill="#fbbf24" />
          <circle cx="114" cy="76" r="3" fill="#fbbf24" />
        </svg>
      );
  }
}

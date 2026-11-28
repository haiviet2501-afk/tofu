import { AcademyDiscipline } from '../types/iot';

interface AcademyMajorDecorProps {
  discipline: AcademyDiscipline;
  variant?: 'card' | 'banner';
}

export function AcademyMajorDecor({
  discipline,
  variant = 'card',
}: AcademyMajorDecorProps) {
  const isBanner = variant === 'banner';

  if (discipline === 'Electronics') {
    return (
      <svg
        viewBox={isBanner ? '0 0 420 140' : '0 0 320 110'}
        className="w-full h-full select-none pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <pattern id={`pcb-grid-${variant}`} width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M 16 0 L 0 0 0 16" fill="none" stroke="currentColor" strokeOpacity="0.08" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#pcb-grid-${variant})`} />
        {/* Differential PCB traces & vias */}
        <path
          d="M 14 26 L 78 26 L 96 44 L 165 44"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="1.6"
        />
        <path
          d="M 14 36 L 72 36 L 90 54 L 165 54"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.25"
          strokeWidth="1.6"
        />
        <circle cx="165" cy="44" r="3.5" fill="none" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.5" />
        <circle cx="165" cy="54" r="3.5" fill="none" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.5" />

        {/* Schematic Resistor Symbol */}
        <path
          d="M 22 82 L 42 82 L 47 73 L 55 91 L 63 73 L 71 91 L 79 73 L 84 82 L 106 82"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.6"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Capacitor symbol */}
        <line x1="120" y1="82" x2="138" y2="82" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.6" />
        <line x1="138" y1="68" x2="138" y2="96" stroke="currentColor" strokeOpacity="0.7" strokeWidth="2.2" />
        <line x1="146" y1="68" x2="146" y2="96" stroke="currentColor" strokeOpacity="0.7" strokeWidth="2.2" />
        <line x1="146" y1="82" x2="164" y2="82" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.6" />

        {/* Oscilloscope Waveform Frame */}
        <rect
          x={isBanner ? 210 : 185}
          y="16"
          width={isBanner ? 190 : 120}
          height={isBanner ? 106 : 78}
          rx="6"
          fill="currentColor"
          fillOpacity="0.06"
          stroke="currentColor"
          strokeOpacity="0.28"
          strokeWidth="1.2"
        />
        <path
          d={
            isBanner
              ? 'M 220 72 Q 245 26 270 72 T 320 72 T 370 72 L 392 72'
              : 'M 193 56 Q 210 24 227 56 T 261 56 T 295 56'
          }
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.75"
          strokeWidth="2"
        />
        <text
          x={isBanner ? 222 : 194}
          y={isBanner ? 34 : 30}
          fill="currentColor"
          fillOpacity="0.55"
          fontSize="8.5"
          fontFamily="monospace"
        >
          CH1 5.0V/div · RC
        </text>
      </svg>
    );
  }

  if (discipline === 'Embedded Systems') {
    return (
      <svg
        viewBox={isBanner ? '0 0 420 140' : '0 0 320 110'}
        className="w-full h-full select-none pointer-events-none"
        aria-hidden="true"
      >
        {/* QFP Microcontroller Package */}
        <g transform={isBanner ? 'translate(34, 24)' : 'translate(24, 14)'}>
          <rect
            x="16"
            y="16"
            width="54"
            height="54"
            rx="4"
            fill="currentColor"
            fillOpacity="0.1"
            stroke="currentColor"
            strokeOpacity="0.65"
            strokeWidth="1.6"
          />
          <circle cx="25" cy="25" r="2.5" fill="currentColor" fillOpacity="0.7" />
          <text x="24" y="48" fill="currentColor" fillOpacity="0.7" fontSize="8" fontFamily="monospace">
            ARM/MCU
          </text>
          {[24, 34, 44, 54, 62].map((pos, i) => (
            <g key={i}>
              <line x1="4" y1={pos} x2="16" y2={pos} stroke="currentColor" strokeOpacity="0.6" strokeWidth="2" />
              <line x1="70" y1={pos} x2="82" y2={pos} stroke="currentColor" strokeOpacity="0.6" strokeWidth="2" />
              <line x1={pos} y1="4" x2={pos} y2="16" stroke="currentColor" strokeOpacity="0.6" strokeWidth="2" />
              <line x1={pos} y1="70" x2={pos} y2="82" stroke="currentColor" strokeOpacity="0.6" strokeWidth="2" />
            </g>
          ))}
        </g>

        {/* SPI / I2C Clock & Data Timing Diagram */}
        <g transform={isBanner ? 'translate(160, 22)' : 'translate(132, 16)'}>
          <text x="0" y="10" fill="currentColor" fillOpacity="0.55" fontSize="8" fontFamily="monospace">
            SCLK
          </text>
          <path
            d="M 32 14 L 44 14 L 44 2 L 56 2 L 56 14 L 68 14 L 68 2 L 80 2 L 80 14 L 92 14 L 92 2 L 104 2 L 104 14 L 116 14 L 116 2 L 128 2 L 128 14 L 160 14"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.75"
            strokeWidth="1.6"
          />
          <text x="0" y="38" fill="currentColor" fillOpacity="0.55" fontSize="8" fontFamily="monospace">
            MOSI
          </text>
          <path
            d="M 32 42 L 48 42 L 54 28 L 88 28 L 94 42 L 120 42 L 126 28 L 160 28"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.6"
            strokeWidth="1.6"
          />
          <text x="0" y="66" fill="currentColor" fillOpacity="0.55" fontSize="8" fontFamily="monospace">
            IRQ#
          </text>
          <path
            d="M 32 60 L 82 60 L 84 74 L 108 74 L 110 60 L 160 60"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeDasharray="3 2"
            strokeWidth="1.5"
          />
        </g>
      </svg>
    );
  }

  if (discipline === 'Control Systems') {
    return (
      <svg
        viewBox={isBanner ? '0 0 420 140' : '0 0 320 110'}
        className="w-full h-full select-none pointer-events-none"
        aria-hidden="true"
      >
        {/* Closed-loop Block Diagram */}
        <line x1="18" y1="38" x2="46" y2="38" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.6" />
        <circle cx="56" cy="38" r="10" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.6" />
        <text x="53" y="41" fill="currentColor" fillOpacity="0.7" fontSize="10" fontFamily="monospace">
          Σ
        </text>
        <line x1="66" y1="38" x2="88" y2="38" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.6" />
        <rect x="88" y="23" width="54" height="30" rx="4" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.6" />
        <text x="103" y="41" fill="currentColor" fillOpacity="0.78" fontSize="9.5" fontFamily="monospace">
          PID(s)
        </text>
        <line x1="142" y1="38" x2="162" y2="38" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.6" />
        <rect x="162" y="23" width="54" height="30" rx="4" fill="currentColor" fillOpacity="0.07" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.6" />
        <text x="174" y="41" fill="currentColor" fillOpacity="0.7" fontSize="9.5" fontFamily="monospace">
          G(s)
        </text>
        <line x1="216" y1="38" x2="246" y2="38" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.6" />
        {/* Feedback return loop */}
        <path
          d="M 232 38 L 232 76 L 56 76 L 56 48"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeDasharray="4 3"
          strokeWidth="1.4"
        />

        {/* Damped Step Response Curve */}
        <line x1={isBanner ? 260 : 210} y1="90" x2={isBanner ? 404 : 306} y2="90" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
        <line x1={isBanner ? 260 : 210} y1="30" x2={isBanner ? 404 : 306} y2="30" stroke="currentColor" strokeOpacity="0.35" strokeDasharray="3 3" strokeWidth="1" />
        <path
          d={
            isBanner
              ? 'M 260 90 C 282 14, 304 16, 326 36 C 344 50, 362 28, 404 30'
              : 'M 210 90 C 228 16, 245 18, 260 36 C 274 48, 286 28, 306 30'
          }
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.8"
          strokeWidth="2"
        />
      </svg>
    );
  }

  if (discipline === 'Robotics') {
    return (
      <svg
        viewBox={isBanner ? '0 0 420 140' : '0 0 320 110'}
        className="w-full h-full select-none pointer-events-none"
        aria-hidden="true"
      >
        {/* Base mount */}
        <rect x="44" y="88" width="44" height="10" rx="2" fill="currentColor" fillOpacity="0.3" />
        {/* Link 1 & Link 2 */}
        <line x1="66" y1="88" x2="112" y2="40" stroke="currentColor" strokeOpacity="0.7" strokeWidth="6" strokeLinecap="round" />
        <line x1="112" y1="40" x2="176" y2="54" stroke="currentColor" strokeOpacity="0.55" strokeWidth="4.5" strokeLinecap="round" />
        {/* End effector gripper */}
        <path d="M 176 54 L 190 46 M 176 54 L 190 62" stroke="currentColor" strokeOpacity="0.75" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="66" cy="88" r="7" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeOpacity="0.75" strokeWidth="2" />
        <circle cx="112" cy="40" r="6" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeOpacity="0.75" strokeWidth="2" />
        <circle cx="176" cy="54" r="4" fill="currentColor" fillOpacity="0.7" />
        {/* Joint angle arc */}
        <path d="M 88 88 A 22 22 0 0 0 80 72" fill="none" stroke="currentColor" strokeOpacity="0.5" strokeDasharray="3 2" strokeWidth="1.4" />
        <text x="92" y="82" fill="currentColor" fillOpacity="0.6" fontSize="8.5" fontFamily="monospace">
          θ1, θ2
        </text>

        {/* LiDAR Sweep Arc */}
        <g transform={isBanner ? 'translate(310, 88)' : 'translate(258, 86)'}>
          <path d="M -42 -28 A 50 50 0 0 1 42 -28" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeDasharray="3 3" strokeWidth="1.3" />
          <path d="M -26 -18 A 32 32 0 0 1 26 -18" fill="none" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.3" />
          <line x1="0" y1="0" x2="-24" y2="-36" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
          <line x1="0" y1="0" x2="28" y2="-32" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
          <circle cx="0" cy="0" r="4" fill="currentColor" fillOpacity="0.7" />
          <text x="-18" y="13" fill="currentColor" fillOpacity="0.55" fontSize="8" fontFamily="monospace">
            LIDAR 2D
          </text>
        </g>
      </svg>
    );
  }

  if (discipline === 'Automation') {
    return (
      <svg
        viewBox={isBanner ? '0 0 420 140' : '0 0 320 110'}
        className="w-full h-full select-none pointer-events-none"
        aria-hidden="true"
      >
        {/* PLC Ladder Logic Rails */}
        <line x1="28" y1="18" x2="28" y2="92" stroke="currentColor" strokeOpacity="0.65" strokeWidth="2.4" />
        <line x1={isBanner ? 240 : 196} y1="18" x2={isBanner ? 240 : 196} y2="92" stroke="currentColor" strokeOpacity="0.65" strokeWidth="2.4" />

        {/* Rung 1 */}
        <line x1="28" y1="34" x2="66" y2="34" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.6" />
        <line x1="66" y1="26" x2="66" y2="42" stroke="currentColor" strokeOpacity="0.75" strokeWidth="2" />
        <line x1="76" y1="26" x2="76" y2="42" stroke="currentColor" strokeOpacity="0.75" strokeWidth="2" />
        <line x1="76" y1="34" x2="122" y2="34" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.6" />
        <line x1="122" y1="26" x2="122" y2="42" stroke="currentColor" strokeOpacity="0.75" strokeWidth="2" />
        <line x1="132" y1="26" x2="132" y2="42" stroke="currentColor" strokeOpacity="0.75" strokeWidth="2" />
        <line x1="132" y1="34" x2={isBanner ? 204 : 162} y2="34" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.6" />
        <circle cx={isBanner ? 214 : 172} cy="34" r="9" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeOpacity="0.75" strokeWidth="1.8" />
        <line x1={isBanner ? 223 : 181} y1="34" x2={isBanner ? 240 : 196} y2="34" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.6" />

        {/* Rung 2 */}
        <line x1="28" y1="74" x2="66" y2="74" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.6" />
        <rect x="66" y="63" width="46" height="22" rx="3" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.5" />
        <text x="73" y="77" fill="currentColor" fillOpacity="0.75" fontSize="8" fontFamily="monospace">
          TON 5s
        </text>
        <line x1="112" y1="74" x2={isBanner ? 240 : 196} y2="74" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.6" />

        {/* RS-485 Multi-Drop Nodes */}
        <g transform={isBanner ? 'translate(264, 24)' : 'translate(212, 20)'}>
          <line x1="8" y1="28" x2="108" y2="28" stroke="currentColor" strokeOpacity="0.6" strokeWidth="2" />
          {[14, 48, 82].map((x, idx) => (
            <g key={x}>
              <line x1={x + 12} y1="28" x2={x + 12} y2="46" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.5" />
              <rect x={x} y="46" width="24" height="18" rx="3" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.3" />
              <text x={x + 4} y="58" fill="currentColor" fillOpacity="0.75" fontSize="7" fontFamily="monospace">
                N{idx + 1}
              </text>
            </g>
          ))}
          <text x="8" y="16" fill="currentColor" fillOpacity="0.55" fontSize="8" fontFamily="monospace">
            RS-485 · 120Ω
          </text>
        </g>
      </svg>
    );
  }

  // Mechanics: Interlocking precision spur gears, pitch circles, torque moment vector, and blueprint M3 flange
  const gearTeeth = (cx: number, cy: number, rOuter: number, rInner: number, teeth: number) => {
    const pts: string[] = [];
    const step = (Math.PI * 2) / (teeth * 2);
    for (let i = 0; i < teeth * 2; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.65;
      const r = i % 2 === 0 ? rOuter : rInner;
      pts.push(`${(cx + Math.cos(a0) * r).toFixed(1)},${(cy + Math.sin(a0) * r).toFixed(1)}`);
      pts.push(`${(cx + Math.cos(a1) * r).toFixed(1)},${(cy + Math.sin(a1) * r).toFixed(1)}`);
    }
    return `M ${pts.join(' L ')} Z`;
  };

  return (
    <svg
      viewBox={isBanner ? '0 0 420 140' : '0 0 320 110'}
      className="w-full h-full select-none pointer-events-none"
      aria-hidden="true"
    >
      {/* Blueprint crosshairs */}
      <line x1="76" y1="6" x2="76" y2="104" stroke="currentColor" strokeOpacity="0.2" strokeDasharray="4 3" strokeWidth="1" />
      <line x1="18" y1="56" x2="210" y2="56" stroke="currentColor" strokeOpacity="0.2" strokeDasharray="4 3" strokeWidth="1" />

      {/* Large Driven Gear */}
      <path
        d={gearTeeth(76, 56, 36, 29, 14)}
        fill="currentColor"
        fillOpacity="0.1"
        stroke="currentColor"
        strokeOpacity="0.65"
        strokeWidth="1.6"
      />
      <circle cx="76" cy="56" r="19" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeDasharray="3 2" strokeWidth="1.2" />
      <circle cx="76" cy="56" r="8" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.6" />

      {/* Interlocking Driver Pinion Gear */}
      <path
        d={gearTeeth(136, 56, 24, 18, 10)}
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeOpacity="0.7"
        strokeWidth="1.6"
      />
      <circle cx="136" cy="56" r="6" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.5" />

      {/* Torque Vector Arc & M3 Flange Spec */}
      <path
        d="M 118 24 A 24 24 0 0 1 158 34"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.75"
        strokeWidth="1.8"
      />
      <polygon points="158,34 150,32 156,26" fill="currentColor" fillOpacity="0.75" />
      <text x={isBanner ? 188 : 178} y="36" fill="currentColor" fillOpacity="0.65" fontSize="8.5" fontFamily="monospace">
        τ = F · r × η
      </text>
      <text x={isBanner ? 188 : 178} y="54" fill="currentColor" fillOpacity="0.55" fontSize="8" fontFamily="monospace">
        N1:N2 = 10:14
      </text>
      <text x={isBanner ? 188 : 178} y="72" fill="currentColor" fillOpacity="0.5" fontSize="8" fontFamily="monospace">
        ISO M3 · ±0.15mm
      </text>
    </svg>
  );
}

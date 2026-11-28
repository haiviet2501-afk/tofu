import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Trash2, Zap } from 'lucide-react';
import { getComponentSpec } from '../engine/circuitSimulator';
import {
  ComponentSimOutput,
  MicrocontrollerSpec,
  PlacedComponent,
  WireConnection,
} from '../types/iot';

interface CircuitCanvasProps {
  mcu: MicrocontrollerSpec;
  placedComponents: PlacedComponent[];
  wires: WireConnection[];
  outputs: Record<string, ComponentSimOutput>;
  running: boolean;
  darkMode?: boolean;
  onMoveComponent: (instanceId: string, x: number, y: number) => void;
  onRemoveComponent: (instanceId: string) => void;
  onAddWire: (wire: WireConnection) => void;
  onRemoveWire: (wireId: string) => void;
  onSwitchTo3D?: () => void;
}

interface PendingPin {
  nodeId: string;
  pinId: string;
  label: string;
  x: number;
  y: number;
  pinType: string;
}

const MCU_X = 72;
const MCU_Y = 48;
const MCU_W = 240;

export function CircuitCanvas({
  mcu,
  placedComponents,
  wires,
  outputs,
  running,
  darkMode = false,
  onMoveComponent,
  onRemoveComponent,
  onAddWire,
  onRemoveWire,
  onSwitchTo3D,
}: CircuitCanvasProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [pendingPin, setPendingPin] = useState<PendingPin | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const dragOffset = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });

  const leftPins = useMemo(() => mcu.pins.filter((p) => p.side === 'left'), [mcu]);
  const rightPins = useMemo(() => mcu.pins.filter((p) => p.side === 'right'), [mcu]);
  const maxPinRows = Math.max(leftPins.length, rightPins.length);
  const mcuHeight = Math.max(260, 74 + maxPinRows * 30);

  const pinCoords = useMemo(() => {
    const map = new Map<string, { x: number; y: number }>();

    for (const p of leftPins) {
      map.set(`mcu:${p.id}`, { x: MCU_X + 12, y: MCU_Y + 64 + p.index * 30 });
    }
    for (const p of rightPins) {
      map.set(`mcu:${p.id}`, { x: MCU_X + MCU_W - 12, y: MCU_Y + 64 + p.index * 30 });
    }

    for (const placed of placedComponents) {
      const spec = getComponentSpec(placed.componentId);
      if (!spec) continue;
      spec.pins.forEach((pin, idx) => {
        map.set(`${placed.instanceId}:${pin.id}`, {
          x: placed.x + 12,
          y: placed.y + 42 + idx * 24,
        });
      });
    }
    return map;
  }, [leftPins, rightPins, placedComponents]);

  useEffect(() => {
    if (!draggingId) return;
    const endDrag = () => setDraggingId(null);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    return () => {
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
    };
  }, [draggingId]);

  useEffect(() => {
    if (!pendingPin) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPendingPin(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pendingPin]);

  function getSvgPoint(e: React.PointerEvent<SVGElement>): { x: number; y: number } {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const scaleX = 860 / Math.max(rect.width, 1);
    const scaleY = 530 / Math.max(rect.height, 1);
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  function pickWireColor(fromType: string, toType: string): string {
    if (fromType.includes('5v') || fromType.includes('3v3') || fromType === 'vcc' || toType === 'vcc') {
      return '#dc2626';
    }
    if (fromType === 'gnd' || toType === 'gnd') {
      return darkMode ? '#94a3b8' : '#0f172a';
    }
    if (fromType.includes('i2c') || toType.includes('i2c')) {
      return '#059669';
    }
    if (fromType === 'pwm' || toType === 'pwm') {
      return '#ea580c';
    }
    return '#0891b2';
  }

  function handlePinClick(e: React.MouseEvent, pin: PendingPin) {
    e.stopPropagation();
    if (!pendingPin) {
      setPendingPin(pin);
      return;
    }
    if (pendingPin.nodeId === pin.nodeId && pendingPin.pinId === pin.pinId) {
      setPendingPin(null);
      return;
    }
    const newWire: WireConnection = {
      id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fromNode: pendingPin.nodeId,
      fromPin: pendingPin.pinId,
      toNode: pin.nodeId,
      toPin: pin.pinId,
      color: pickWireColor(pendingPin.pinType, pin.pinType),
    };
    onAddWire(newWire);
    setPendingPin(null);
  }

  function startDrag(e: React.PointerEvent<SVGGElement>, placed: PlacedComponent) {
    e.stopPropagation();
    const pt = getSvgPoint(e);
    dragOffset.current = { dx: pt.x - placed.x, dy: pt.y - placed.y };
    setDraggingId(placed.instanceId);
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (!draggingId) return;
    const pt = getSvgPoint(e);
    const nx = Math.max(350, Math.min(670, Math.round(pt.x - dragOffset.current.dx)));
    const ny = Math.max(24, Math.min(370, Math.round(pt.y - dragOffset.current.dy)));
    onMoveComponent(draggingId, nx, ny);
  }

  function handlePointerUp() {
    setDraggingId(null);
  }

  return (
    <div className="relative rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0D1829] overflow-hidden shadow-xs">
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111F36] flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-300">
        <div className="flex items-center gap-3">
          <span className="font-display font-semibold text-slate-900 dark:text-slate-100">
            2D Pinout &amp; Schematic Wiring
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {pendingPin
              ? `Connecting from ${pendingPin.label} — click target pin (or click again to cancel)`
              : 'Click any two pins to route a jumper wire · Click a wire to delete · Drag modules to arrange'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {pendingPin && (
            <button
              type="button"
              onClick={() => setPendingPin(null)}
              className="px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded hover:bg-slate-100"
            >
              Cancel Wire
            </button>
          )}
          {onSwitchTo3D && (
            <button
              type="button"
              onClick={onSwitchTo3D}
              className="px-2.5 py-1 text-[11px] font-mono font-medium text-cyan-800 dark:text-cyan-300 bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-800/70 rounded hover:bg-cyan-100 dark:hover:bg-cyan-900/60 transition-colors"
            >
              View 3D Hardware
            </button>
          )}
        </div>
      </div>

      <div className="engineering-grid w-full overflow-x-auto relative">
        {/* Blueprint Corner Coordinate Markers */}
        <div className="pointer-events-none hidden sm:flex justify-between px-3 pt-2 text-[10px] font-mono text-slate-500 dark:text-cyan-500/70">
          <span>SCHEMATIC_SHEET // X:0..860 Y:0..530</span>
          <span>GRID 20PX · {mcu.shortName}</span>
        </div>

        <svg
          ref={svgRef}
          data-testid="circuit-canvas-svg"
          viewBox="0 0 860 530"
          className="w-full min-w-[720px] h-[480px] select-none touch-none"
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onClick={() => setPendingPin(null)}
        >
          {/* MCU Board */}
          <g>
            <rect
              x={MCU_X}
              y={MCU_Y}
              width={MCU_W}
              height={mcuHeight}
              rx={10}
              fill="#0B162C"
              stroke={darkMode ? '#22d3ee' : '#1e293b'}
              strokeWidth={1.75}
            />
            <rect x={MCU_X + 76} y={MCU_Y - 8} width={88} height={18} rx={3} fill="#94a3b8" />
            <text
              x={MCU_X + MCU_W / 2}
              y={MCU_Y + 28}
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="12"
              fontWeight="600"
              fontFamily="IBM Plex Sans, sans-serif"
            >
              {mcu.shortName}
            </text>
            <text
              x={MCU_X + MCU_W / 2}
              y={MCU_Y + 44}
              textAnchor="middle"
              fill="#38bdf8"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              {mcu.operatingVoltage.toFixed(1)}V Logic · {mcu.clockMHz} MHz
            </text>

            {/* MCU Power indicator */}
            <circle
              cx={MCU_X + MCU_W - 22}
              cy={MCU_Y + 24}
              r={4}
              fill={running ? '#22c55e' : '#475569'}
            />

            {/* Left Pins */}
            {leftPins.map((pin) => {
              const px = MCU_X + 12;
              const py = MCU_Y + 64 + pin.index * 30;
              const isSelected = pendingPin?.nodeId === 'mcu' && pendingPin.pinId === pin.id;
              const fill =
                pin.type.startsWith('power')
                  ? '#ef4444'
                  : pin.type === 'gnd'
                  ? '#64748b'
                  : '#fbbf24';
              return (
                <g
                  key={pin.id}
                  className="cursor-pointer"
                  onClick={(e) =>
                    handlePinClick(e, {
                      nodeId: 'mcu',
                      pinId: pin.id,
                      label: `${mcu.shortName} ${pin.label}`,
                      x: px,
                      y: py,
                      pinType: pin.type,
                    })
                  }
                >
                  <circle
                    cx={px}
                    cy={py}
                    r={isSelected ? 7.5 : 5.5}
                    fill={fill}
                    stroke={isSelected ? '#22d3ee' : '#0B162C'}
                    strokeWidth={2}
                  />
                  <text
                    x={px + 12}
                    y={py + 3.5}
                    fill="#e2e8f0"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {pin.label}
                  </text>
                </g>
              );
            })}

            {/* Right Pins */}
            {rightPins.map((pin) => {
              const px = MCU_X + MCU_W - 12;
              const py = MCU_Y + 64 + pin.index * 30;
              const isSelected = pendingPin?.nodeId === 'mcu' && pendingPin.pinId === pin.id;
              return (
                <g
                  key={pin.id}
                  className="cursor-pointer"
                  onClick={(e) =>
                    handlePinClick(e, {
                      nodeId: 'mcu',
                      pinId: pin.id,
                      label: `${mcu.shortName} ${pin.label}`,
                      x: px,
                      y: py,
                      pinType: pin.type,
                    })
                  }
                >
                  <circle
                    cx={px}
                    cy={py}
                    r={isSelected ? 7.5 : 5.5}
                    fill="#fbbf24"
                    stroke={isSelected ? '#22d3ee' : '#0B162C'}
                    strokeWidth={2}
                  />
                  <text
                    x={px - 12}
                    y={py + 3.5}
                    textAnchor="end"
                    fill="#e2e8f0"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {pin.label}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Placed Hardware Components */}
          {placedComponents.map((placed) => {
            const spec = getComponentSpec(placed.componentId);
            if (!spec) return null;
            const compH = Math.max(96, 46 + spec.pins.length * 24);
            const compW = 195;
            const simOut = outputs[placed.instanceId];

            return (
              <g
                key={placed.instanceId}
                transform={`translate(${placed.x}, ${placed.y})`}
                onPointerDown={(e) => startDrag(e, placed)}
                className="cursor-grab active:cursor-grabbing"
              >
                <rect
                  x={0}
                  y={0}
                  width={compW}
                  height={compH}
                  rx={8}
                  fill={darkMode ? '#0D1829' : '#ffffff'}
                  stroke={
                    simOut?.powered && simOut?.active
                      ? '#06b6d4'
                      : darkMode
                      ? '#334155'
                      : '#cbd5e1'
                  }
                  strokeWidth={simOut?.powered && simOut?.active ? 2 : 1.5}
                />

                {/* Component Header */}
                <rect
                  x={0}
                  y={0}
                  width={compW}
                  height={26}
                  rx={8}
                  fill={darkMode ? '#132238' : '#f8fafc'}
                />
                <line
                  x1={0}
                  y1={26}
                  x2={compW}
                  y2={26}
                  stroke={darkMode ? '#1e3250' : '#e2e8f0'}
                  strokeWidth={1}
                />
                <text
                  x={10}
                  y={17}
                  fill={darkMode ? '#f1f5f9' : '#0f172a'}
                  fontSize="11"
                  fontWeight="600"
                  fontFamily="IBM Plex Sans, sans-serif"
                >
                  {spec.partNumber}
                </text>

                {/* Delete component button */}
                <g
                  className="cursor-pointer"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveComponent(placed.instanceId);
                  }}
                >
                  <rect
                    x={compW - 24}
                    y={5}
                    width={18}
                    height={16}
                    rx={3}
                    fill={darkMode ? '#4c0519' : '#fee2e2'}
                  />
                  <text
                    x={compW - 15}
                    y={16}
                    textAnchor="middle"
                    fill={darkMode ? '#fda4af' : '#b91c1c'}
                    fontSize="11"
                    fontWeight="700"
                  >
                    ×
                  </text>
                </g>

                {/* Component Pins */}
                {spec.pins.map((pin, idx) => {
                  const py = 42 + idx * 24;
                  const isSelected =
                    pendingPin?.nodeId === placed.instanceId && pendingPin.pinId === pin.id;
                  const fill =
                    pin.type === 'vcc'
                      ? '#ef4444'
                      : pin.type === 'gnd'
                      ? '#64748b'
                      : '#0891b2';
                  return (
                    <g
                      key={pin.id}
                      className="cursor-pointer"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) =>
                        handlePinClick(e, {
                          nodeId: placed.instanceId,
                          pinId: pin.id,
                          label: `${spec.partNumber} ${pin.label}`,
                          x: placed.x + 12,
                          y: placed.y + py,
                          pinType: pin.type,
                        })
                      }
                    >
                      <circle
                        cx={12}
                        cy={py}
                        r={isSelected ? 7 : 5}
                        fill={fill}
                        stroke={isSelected ? '#22d3ee' : darkMode ? '#0D1829' : '#ffffff'}
                        strokeWidth={2}
                      />
                      <text
                        x={23}
                        y={py + 3.5}
                        fill={darkMode ? '#cbd5e1' : '#334155'}
                        fontSize="10"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {pin.label}
                      </text>
                    </g>
                  );
                })}

                {/* Live Visual Hardware State on Right Half of Module */}
                <g transform="translate(96, 36)">
                  {spec.simBehavior === 'led' && (
                    <g>
                      <circle
                        cx={44}
                        cy={24}
                        r={16}
                        fill={
                          simOut?.powered && simOut?.active
                            ? `rgba(6, 182, 212, ${simOut.ledBrightness ?? 0.9})`
                            : darkMode
                            ? '#1e293b'
                            : '#e2e8f0'
                        }
                        stroke="#0891b2"
                        strokeWidth={1.5}
                      />
                      <text
                        x={44}
                        y={54}
                        textAnchor="middle"
                        fontSize="9"
                        fill={darkMode ? '#94a3b8' : '#475569'}
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {simOut?.powered ? (simOut.active ? 'LIT' : 'OFF') : 'IDLE'}
                      </text>
                    </g>
                  )}

                  {spec.simBehavior === 'servo' && (
                    <g>
                      <circle
                        cx={44}
                        cy={28}
                        r={18}
                        fill={darkMode ? '#0f2942' : '#ecfeff'}
                        stroke="#06b6d4"
                        strokeWidth={1.5}
                      />
                      <g transform={`translate(44, 28) rotate(${(simOut?.servoAngleDeg ?? 90) - 90})`}>
                        <rect x={-3} y={-20} width={6} height={22} rx={3} fill="#0891b2" />
                        <circle cx={0} cy={0} r={4} fill={darkMode ? '#f8fafc' : '#0f172a'} />
                      </g>
                      <text
                        x={44}
                        y={56}
                        textAnchor="middle"
                        fontSize="9"
                        fill={darkMode ? '#e2e8f0' : '#0f172a'}
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {simOut?.servoAngleDeg ?? 90}°
                      </text>
                    </g>
                  )}

                  {spec.simBehavior === 'oled' && (
                    <g>
                      <rect x={0} y={0} width={88} height={54} rx={3} fill="#020617" stroke="#334155" />
                      {(simOut?.oledLines ?? ['SSD1306', 'I2C 0x3C', 'STANDBY']).slice(0, 4).map((line, li) => (
                        <text
                          key={li}
                          x={5}
                          y={13 + li * 11}
                          fill={simOut?.powered ? '#38bdf8' : '#475569'}
                          fontSize="7.5"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {line.slice(0, 15)}
                        </text>
                      ))}
                    </g>
                  )}

                  {spec.simBehavior === 'relay' && (
                    <g>
                      <rect
                        x={14}
                        y={6}
                        width={60}
                        height={34}
                        rx={4}
                        fill={simOut?.relayClosed ? '#dcfce7' : darkMode ? '#1e293b' : '#f1f5f9'}
                        stroke={simOut?.relayClosed ? '#16a34a' : '#64748b'}
                      />
                      <line
                        x1={26}
                        y1={24}
                        x2={simOut?.relayClosed ? 58 : 54}
                        y2={simOut?.relayClosed ? 24 : 13}
                        stroke={simOut?.relayClosed ? '#0f172a' : darkMode ? '#e2e8f0' : '#0f172a'}
                        strokeWidth={2.5}
                      />
                      <text
                        x={44}
                        y={53}
                        textAnchor="middle"
                        fontSize="9"
                        fill={darkMode ? '#cbd5e1' : '#334155'}
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {simOut?.relayClosed ? 'CLOSED' : 'OPEN'}
                      </text>
                    </g>
                  )}

                  {spec.simBehavior !== 'led' &&
                    spec.simBehavior !== 'servo' &&
                    spec.simBehavior !== 'oled' &&
                    spec.simBehavior !== 'relay' && (
                      <g>
                        <rect
                          x={4}
                          y={6}
                          width={82}
                          height={42}
                          rx={4}
                          fill={darkMode ? '#132238' : '#f8fafc'}
                          stroke={darkMode ? '#1e3250' : '#e2e8f0'}
                        />
                        <text
                          x={45}
                          y={24}
                          textAnchor="middle"
                          fontSize="8.5"
                          fontWeight="600"
                          fill={simOut?.powered ? (darkMode ? '#f8fafc' : '#0f172a') : '#64748b'}
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {simOut?.powered ? 'ACTIVE' : 'READY'}
                        </text>
                        <text
                          x={45}
                          y={38}
                          textAnchor="middle"
                          fontSize="8"
                          fill="#22d3ee"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {(simOut?.valueLabel ?? spec.interfaceType).slice(0, 14)}
                        </text>
                      </g>
                    )}
                </g>
              </g>
            );
          })}

          {/* Wires Layer */}
          {wires.map((wire, wireIndex) => {
            const p1 = pinCoords.get(`${wire.fromNode}:${wire.fromPin}`);
            const p2 = pinCoords.get(`${wire.toNode}:${wire.toPin}`);
            if (!p1 || !p2) return null;

            const isMcuLeftP1 =
              wire.fromNode === 'mcu' && p1.x < MCU_X + MCU_W / 2 && p2.x > MCU_X + MCU_W;
            const isMcuLeftP2 =
              wire.toNode === 'mcu' && p2.x < MCU_X + MCU_W / 2 && p1.x > MCU_X + MCU_W;

            let d: string;
            if (isMcuLeftP1 || isMcuLeftP2) {
              const mcuPt = isMcuLeftP1 ? p1 : p2;
              const compPt = isMcuLeftP1 ? p2 : p1;
              const gutterX = Math.max(16, MCU_X - 24 - (wireIndex % 5) * 6);
              const routeTop = mcuPt.y < MCU_Y + mcuHeight / 2;
              const gutterY = routeTop
                ? Math.max(16, MCU_Y - 18 - (wireIndex % 4) * 5)
                : Math.min(514, MCU_Y + mcuHeight + 18 + (wireIndex % 5) * 6);
              const entryX = MCU_X + MCU_W + 26 + (wireIndex % 4) * 6;
              d = `M ${mcuPt.x} ${mcuPt.y} L ${gutterX} ${mcuPt.y} L ${gutterX} ${gutterY} L ${entryX} ${gutterY} C ${entryX + 35} ${gutterY}, ${compPt.x - 45} ${compPt.y}, ${compPt.x} ${compPt.y}`;
            } else {
              const midX = (p1.x + p2.x) / 2;
              d = `M ${p1.x} ${p1.y} C ${midX} ${p1.y}, ${midX} ${p2.y}, ${p2.x} ${p2.y}`;
            }

            return (
              <g
                key={wire.id}
                className="cursor-pointer group"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveWire(wire.id);
                }}
              >
                <path d={d} fill="none" stroke="transparent" strokeWidth={10} />
                <path
                  d={d}
                  fill="none"
                  stroke={wire.color}
                  strokeWidth={2.25}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="group-hover:stroke-rose-500 transition-colors"
                />
                <circle cx={p1.x} cy={p1.y} r={3} fill={wire.color} />
                <circle cx={p2.x} cy={p2.y} r={3} fill={wire.color} />
              </g>
            );
          })}
        </svg>
      </div>

      {placedComponents.length === 0 && (
        <div className="px-4 py-3 bg-cyan-50/70 dark:bg-cyan-950/40 border-t border-cyan-200 dark:border-cyan-900/60 flex items-center justify-between text-xs text-cyan-900 dark:text-cyan-200">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
            <span>
              Click any sensor, actuator, or communication module in the left palette to place it on the schematic stage.
            </span>
          </div>
          <span className="font-mono text-cyan-700 dark:text-cyan-300">0 components</span>
        </div>
      )}

      {wires.length > 0 && (
        <div className="px-4 py-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111F36] flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono tabular-nums">
            {placedComponents.length} modules · {wires.length} jumper connections
          </span>
          <span className="inline-flex items-center gap-1">
            <Trash2 className="w-3 h-3" aria-hidden="true" />
            Click any wire to disconnect
          </span>
        </div>
      )}
    </div>
  );
}

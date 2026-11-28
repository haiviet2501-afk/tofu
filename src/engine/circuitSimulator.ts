import { HARDWARE_COMPONENTS } from '../data/components';
import {
  BomLineItem,
  ComponentSimOutput,
  DiagnosticIssue,
  EnvironmentInputs,
  HardwareComponent,
  MicrocontrollerSpec,
  PlacedComponent,
  SimulationSnapshot,
  WireConnection,
} from '../types/iot';

const COMPONENT_MAP = new Map<string, HardwareComponent>(
  HARDWARE_COMPONENTS.map((c) => [c.id, c])
);

export function getComponentSpec(componentId: string): HardwareComponent | undefined {
  return COMPONENT_MAP.get(componentId);
}

function getWiresForInstance(wires: WireConnection[], instanceId: string): WireConnection[] {
  return wires.filter((w) => w.fromNode === instanceId || w.toNode === instanceId);
}

function findConnectedMcuPin(
  mcu: MicrocontrollerSpec,
  wires: WireConnection[],
  instanceId: string,
  componentPinId: string
) {
  for (const w of wires) {
    if (w.fromNode === instanceId && w.fromPin === componentPinId && w.toNode === 'mcu') {
      return mcu.pins.find((p) => p.id === w.toPin);
    }
    if (w.toNode === instanceId && w.toPin === componentPinId && w.fromNode === 'mcu') {
      return mcu.pins.find((p) => p.id === w.fromPin);
    }
  }
  return undefined;
}

function findAnyConnectedNode(
  wires: WireConnection[],
  instanceId: string,
  componentPinId: string
): { nodeId: string; pinId: string } | undefined {
  for (const w of wires) {
    if (w.fromNode === instanceId && w.fromPin === componentPinId) {
      return { nodeId: w.toNode, pinId: w.toPin };
    }
    if (w.toNode === instanceId && w.toPin === componentPinId) {
      return { nodeId: w.fromNode, pinId: w.fromPin };
    }
  }
  return undefined;
}

export function validateCircuit(
  mcu: MicrocontrollerSpec,
  placedComponents: PlacedComponent[],
  wires: WireConnection[]
): DiagnosticIssue[] {
  const issues: DiagnosticIssue[] = [];

  // 1. Direct MCU power-to-ground short check
  for (const w of wires) {
    if (w.fromNode === 'mcu' && w.toNode === 'mcu') {
      const p1 = mcu.pins.find((p) => p.id === w.fromPin);
      const p2 = mcu.pins.find((p) => p.id === w.toPin);
      if (
        p1 &&
        p2 &&
        ((p1.type.startsWith('power') && p2.type === 'gnd') ||
          (p2.type.startsWith('power') && p1.type === 'gnd'))
      ) {
        issues.push({
          id: `short-${w.id}`,
          severity: 'error',
          title: 'Direct Power Rail Short Circuit',
          detail: `${p1.label} is shorted directly to ${p2.label} on ${mcu.shortName}. Remove wire immediately.`,
        });
      }
    }
  }

  // 2. Check each placed component's power, ground, and logic compatibility
  for (const placed of placedComponents) {
    const spec = getComponentSpec(placed.componentId);
    if (!spec) continue;

    const compWires = getWiresForInstance(wires, placed.instanceId);
    if (compWires.length === 0) {
      issues.push({
        id: `unwired-${placed.instanceId}`,
        severity: 'info',
        title: `${spec.partNumber} Not Wired`,
        detail: `Connect ${spec.partNumber} pins to ${mcu.shortName} to include it in live simulation.`,
      });
      continue;
    }

    const vccPin = spec.pins.find((p) => p.type === 'vcc');
    const gndPin = spec.pins.find((p) => p.type === 'gnd');

    if (vccPin) {
      const mcuPowerPin = findConnectedMcuPin(mcu, wires, placed.instanceId, vccPin.id);
      if (!mcuPowerPin) {
        issues.push({
          id: `no-vcc-${placed.instanceId}`,
          severity: 'warning',
          title: `Missing VCC on ${spec.partNumber}`,
          detail: `Connect ${spec.partNumber} ${vccPin.label} to a compatible power rail (${spec.operatingVoltage}).`,
        });
      } else {
        const railV = mcuPowerPin.voltage;
        if (railV > spec.maxVoltage + 0.1) {
          issues.push({
            id: `overvolt-${placed.instanceId}`,
            severity: 'error',
            title: `Over-Voltage Risk on ${spec.partNumber}`,
            detail: `${spec.partNumber} max rating is ${spec.maxVoltage}V, but it is wired to ${mcuPowerPin.label} (${railV}V). Use 3.3V rail or regulator.`,
          });
        } else if (railV > 0 && railV < spec.minVoltage - 0.1) {
          issues.push({
            id: `undervolt-${placed.instanceId}`,
            severity: 'warning',
            title: `Under-Voltage on ${spec.partNumber}`,
            detail: `${spec.partNumber} requires at least ${spec.minVoltage}V, currently wired to ${mcuPowerPin.label} (${railV}V).`,
          });
        }
      }
    }

    if (gndPin) {
      const mcuGndPin = findConnectedMcuPin(mcu, wires, placed.instanceId, gndPin.id);
      const anyGnd = findAnyConnectedNode(wires, placed.instanceId, gndPin.id);
      if (!mcuGndPin && !anyGnd) {
        issues.push({
          id: `no-gnd-${placed.instanceId}`,
          severity: 'warning',
          title: `Floating Ground on ${spec.partNumber}`,
          detail: `Wire ${spec.partNumber} ${gndPin.label} to ${mcu.shortName} GND to complete the circuit.`,
        });
      } else if (mcuGndPin && mcuGndPin.type !== 'gnd') {
        issues.push({
          id: `bad-gnd-${placed.instanceId}`,
          severity: 'error',
          title: `Reverse Polarity on ${spec.partNumber}`,
          detail: `${spec.partNumber} GND is connected to ${mcuGndPin.label} instead of GND.`,
        });
      }
    }

    // Check 5V signal feeding into 3.3V-only MCU GPIO
    if (mcu.gpioLogicMaxVoltage === 3.3 && spec.operatingVoltage === '5V') {
      const sigPins = spec.pins.filter((p) => p.type === 'signal' || p.type === 'uart');
      for (const sp of sigPins) {
        const target = findConnectedMcuPin(mcu, wires, placed.instanceId, sp.id);
        if (target && target.type !== 'gnd' && !target.type.startsWith('power')) {
          // Output sensors like HC-SR04 ECHO or MQ-135 AOUT send 5V to 3.3V GPIO
          if (sp.id === 'ECHO' || sp.id === 'AOUT') {
            issues.push({
              id: `levelshift-${placed.instanceId}-${sp.id}`,
              severity: 'warning',
              title: `5V -> 3.3V Logic Level Shift Advised (${spec.partNumber})`,
              detail: `${spec.partNumber} ${sp.label} outputs 5V signals into ${mcu.shortName} (${target.label}, max 3.3V). Add a 10kΩ/20kΩ voltage divider.`,
            });
          }
        }
      }
    }

    // Check LED direct connection without current-limiting resistor
    if (spec.simBehavior === 'led' && spec.id === 'led-5mm-cobalt') {
      const anodeTarget = findAnyConnectedNode(wires, placed.instanceId, 'ANODE');
      if (anodeTarget && anodeTarget.nodeId === 'mcu') {
        issues.push({
          id: `led-resistor-${placed.instanceId}`,
          severity: 'warning',
          title: 'LED Missing Current-Limiting Resistor',
          detail: `5mm LED anode is wired directly to ${mcu.shortName} (${anodeTarget.pinId}). Insert a 220Ω resistor in series to protect GPIO.`,
        });
      }
    }
  }

  // 3. Check total current budget against typical USB 500mA / 3V3 LDO 300mA
  const totalMa = calculateTotalCurrentMa(mcu, placedComponents, wires);
  if (totalMa > 500) {
    issues.push({
      id: 'power-budget-high',
      severity: 'warning',
      title: `High Current Draw (${totalMa.toFixed(0)} mA)`,
      detail: 'Circuit draw exceeds standard 500mA USB bus limits. Power high-current actuators from an external 5V/12V buck supply.',
    });
  }

  return issues;
}

export function calculateTotalCurrentMa(
  mcu: MicrocontrollerSpec,
  placedComponents: PlacedComponent[],
  wires: WireConnection[]
): number {
  let total = mcu.operatingVoltage === 3.3 ? 65 : 45;
  for (const placed of placedComponents) {
    const spec = getComponentSpec(placed.componentId);
    if (!spec) continue;
    const hasWires = getWiresForInstance(wires, placed.instanceId).length > 0;
    if (hasWires) {
      total += spec.currentDrawMa;
    }
  }
  return Math.round(total * 10) / 10;
}

function isComponentPowered(
  mcu: MicrocontrollerSpec,
  placed: PlacedComponent,
  spec: HardwareComponent,
  wires: WireConnection[]
): boolean {
  const compWires = getWiresForInstance(wires, placed.instanceId);
  if (compWires.length === 0) return false;

  const vccPin = spec.pins.find((p) => p.type === 'vcc');
  const gndPin = spec.pins.find((p) => p.type === 'gnd');

  let hasVcc = !vccPin;
  if (vccPin) {
    const mcuVcc = findConnectedMcuPin(mcu, wires, placed.instanceId, vccPin.id);
    if (mcuVcc && mcuVcc.voltage > 0) hasVcc = true;
  }

  let hasGnd = !gndPin;
  if (gndPin) {
    const anyGnd = findAnyConnectedNode(wires, placed.instanceId, gndPin.id);
    if (anyGnd) hasGnd = true;
  }

  // Special case for 2-pin LED or buzzer powered directly from GPIO + GND
  if (spec.simBehavior === 'led' && spec.id === 'led-5mm-cobalt') {
    const anode = findAnyConnectedNode(wires, placed.instanceId, 'ANODE');
    const cathode = findAnyConnectedNode(wires, placed.instanceId, 'CATHODE');
    return Boolean(anode && cathode);
  }
  if (spec.simBehavior === 'buzzer') {
    const sig = findAnyConnectedNode(wires, placed.instanceId, 'SIG');
    const gnd = findAnyConnectedNode(wires, placed.instanceId, 'GND');
    return Boolean(sig && gnd);
  }
  if (spec.simBehavior === 'resistor') {
    return compWires.length >= 2;
  }

  return hasVcc && hasGnd;
}

export function stepSimulation(
  mcu: MicrocontrollerSpec,
  placedComponents: PlacedComponent[],
  wires: WireConnection[],
  env: EnvironmentInputs,
  tick: number,
  running: boolean
): SimulationSnapshot {
  const diagnostics = validateCircuit(mcu, placedComponents, wires);
  const hasCriticalShort = diagnostics.some((d) => d.id.startsWith('short-'));
  const outputs: Record<string, ComponentSimOutput> = {};

  const totalCurrentMa = calculateTotalCurrentMa(mcu, placedComponents, wires);
  const totalPowerMw = Math.round(totalCurrentMa * mcu.operatingVoltage);

  const serialLines: string[] = [];
  let primarySignalVoltage = 0;

  for (const placed of placedComponents) {
    const spec = getComponentSpec(placed.componentId);
    if (!spec) continue;

    const powered = running && !hasCriticalShort && isComponentPowered(mcu, placed, spec, wires);

    if (!powered) {
      outputs[placed.instanceId] = {
        instanceId: placed.instanceId,
        powered: false,
        active: false,
        valueLabel: hasCriticalShort ? 'FAULT: SHORT' : running ? 'UNPOWERED' : 'STANDBY',
      };
      continue;
    }

    const pulsePhase = Math.sin(tick * 0.45);
    let out: ComponentSimOutput = {
      instanceId: placed.instanceId,
      powered: true,
      active: true,
      valueLabel: 'NOMINAL',
    };

    switch (spec.simBehavior) {
      case 'temp-humidity': {
        const temp = env.temperatureC;
        const hum = env.humidityPct;
        out.valueLabel = `${temp.toFixed(1)}°C · ${hum.toFixed(0)}% RH`;
        out.signalVoltage = mcu.gpioLogicMaxVoltage;
        if (tick % 4 === 0) {
          serialLines.push(`[${spec.partNumber}] Temp=${temp.toFixed(1)}C RH=${hum.toFixed(1)}%`);
        }
        break;
      }
      case 'ultrasonic': {
        const dist = env.distanceCm;
        const echoMs = (dist * 2) / 34.3;
        out.valueLabel = `${dist.toFixed(0)} cm (${echoMs.toFixed(2)} ms)`;
        out.active = dist < 100;
        primarySignalVoltage = dist < 40 ? mcu.gpioLogicMaxVoltage : mcu.gpioLogicMaxVoltage * 0.4;
        if (tick % 3 === 0) {
          serialLines.push(`[${spec.partNumber}] Range=${dist.toFixed(1)}cm Echo=${echoMs.toFixed(2)}ms`);
        }
        break;
      }
      case 'servo': {
        // Angle tracks potentiometer or sweeps smoothly if distance alert
        const baseAngle = Math.round((env.potentiometerPct / 100) * 180);
        const sweepAngle = env.distanceCm < 35 ? Math.round(90 + 75 * Math.sin(tick * 0.5)) : baseAngle;
        out.servoAngleDeg = Math.max(0, Math.min(180, sweepAngle));
        out.valueLabel = `${out.servoAngleDeg}° (${(1.0 + out.servoAngleDeg / 180).toFixed(2)} ms PWM)`;
        primarySignalVoltage = (out.servoAngleDeg / 180) * mcu.gpioLogicMaxVoltage;
        break;
      }
      case 'led': {
        const blinkOn = env.buttonPressed || env.temperatureC > 28 || env.distanceCm < 35 || tick % 2 === 0;
        const brightness = blinkOn ? Math.max(0.25, env.potentiometerPct / 100) : 0.08;
        out.ledBrightness = brightness;
        out.active = blinkOn;
        out.valueLabel = blinkOn ? `ON (${Math.round(brightness * 100)}% PWM)` : 'LOW';
        primarySignalVoltage = blinkOn ? mcu.gpioLogicMaxVoltage * brightness : 0;
        break;
      }
      case 'relay': {
        const closed = env.temperatureC > 28 || env.buttonPressed || env.potentiometerPct < 35;
        out.relayClosed = closed;
        out.active = closed;
        out.valueLabel = closed ? 'COIL ENERGIZED (NO CLOSED)' : 'IDLE (NC)';
        if (closed && tick % 4 === 0) {
          serialLines.push(`[${spec.partNumber}] Relay switched CLOSED`);
        }
        break;
      }
      case 'buzzer': {
        const alertActive = env.distanceCm < 30 || env.gasPpm > 450 || env.motionDetected;
        out.active = alertActive;
        out.buzzerHz = alertActive ? 2400 : 0;
        out.valueLabel = alertActive ? 'ALERT 2.4 kHz' : 'SILENT';
        break;
      }
      case 'oled': {
        out.oledLines = [
          `${mcu.shortName}`,
          `T:${env.temperatureC.toFixed(1)}C  H:${env.humidityPct.toFixed(0)}%`,
          `DIST:${env.distanceCm}cm  POT:${env.potentiometerPct}%`,
          env.distanceCm < 30 || env.gasPpm > 450 ? 'STATUS: ALERT' : 'STATUS: NOMINAL',
        ];
        out.valueLabel = '128x64 I2C ACTIVE';
        break;
      }
      case 'potentiometer': {
        const vOut = (env.potentiometerPct / 100) * mcu.operatingVoltage;
        out.valueLabel = `${env.potentiometerPct}% (${vOut.toFixed(2)}V)`;
        primarySignalVoltage = vOut;
        break;
      }
      case 'button': {
        out.active = env.buttonPressed;
        out.valueLabel = env.buttonPressed ? 'PRESSED (HIGH)' : 'RELEASED (LOW)';
        break;
      }
      case 'pir': {
        out.active = env.motionDetected;
        out.valueLabel = env.motionDetected ? 'MOTION DETECTED' : 'CLEAR';
        if (env.motionDetected && tick % 3 === 0) {
          serialLines.push(`[PIR] Motion trigger HIGH`);
        }
        break;
      }
      case 'ldr': {
        const vLdr = (Math.min(1000, env.lightLux) / 1000) * mcu.operatingVoltage;
        out.valueLabel = `${env.lightLux} lx (${vLdr.toFixed(2)}V)`;
        break;
      }
      case 'gas': {
        out.active = env.gasPpm > 450;
        out.valueLabel = `${env.gasPpm} ppm ${env.gasPpm > 450 ? 'HIGH' : 'OK'}`;
        break;
      }
      case 'motor-driver':
      case 'stepper': {
        const rpm = Math.round((env.potentiometerPct / 100) * 180);
        out.active = rpm > 10;
        out.valueLabel = rpm > 10 ? `${rpm} RPM (${pulsePhase >= 0 ? 'CW' : 'CCW'})` : 'BRAKED';
        break;
      }
      case 'imu': {
        const pitch = (Math.sin(tick * 0.25) * 4.2).toFixed(1);
        out.valueLabel = `Pitch ${pitch}° · Bus Nominal`;
        break;
      }
      case 'comms': {
        out.valueLabel = tick % 3 === 0 ? 'TX PACKET OK' : 'RX LISTENING';
        if (tick % 5 === 0) {
          serialLines.push(`[${spec.partNumber}] Packet RSSI=-62dBm ACK`);
        }
        break;
      }
      case 'resistor': {
        out.valueLabel = '220 Ω Limiting';
        break;
      }
      case 'power': {
        out.valueLabel = `${mcu.operatingVoltage.toFixed(1)}V Regulated`;
        break;
      }
    }

    outputs[placed.instanceId] = out;
  }

  // Generate 24 waveform samples representing live PWM / I2C / signal bus activity
  const waveformSamples: number[] = [];
  const baseAmp = primarySignalVoltage > 0 ? primarySignalVoltage : mcu.gpioLogicMaxVoltage * 0.8;
  const dutyCycle = Math.max(0.15, Math.min(0.9, env.potentiometerPct / 100));
  for (let i = 0; i < 24; i++) {
    if (!running || hasCriticalShort) {
      waveformSamples.push(0);
    } else {
      const phase = ((i + tick * 2) % 8) / 8;
      waveformSamples.push(phase < dutyCycle ? Number(baseAmp.toFixed(2)) : 0);
    }
  }

  if (running && serialLines.length === 0 && tick % 4 === 0) {
    serialLines.push(`[${mcu.shortName}] Loop OK | I=${totalCurrentMa}mA | P=${totalPowerMw}mW`);
  }

  return {
    running,
    tick,
    totalCurrentMa,
    totalPowerMw,
    diagnostics,
    outputs,
    waveformSamples,
    serialLines,
  };
}

export function buildCircuitBom(
  mcu: MicrocontrollerSpec,
  placedComponents: PlacedComponent[]
): BomLineItem[] {
  const lineItems: BomLineItem[] = [
    {
      id: mcu.id,
      name: mcu.name,
      sku: mcu.sku,
      kind: 'mcu',
      quantity: 1,
      unitPriceUsd: mcu.priceUsd,
      totalPriceUsd: mcu.priceUsd,
      inStock: mcu.stock,
    },
  ];

  const counts = new Map<string, number>();
  for (const placed of placedComponents) {
    counts.set(placed.componentId, (counts.get(placed.componentId) ?? 0) + 1);
  }

  for (const [componentId, qty] of counts.entries()) {
    const spec = getComponentSpec(componentId);
    if (!spec) continue;
    lineItems.push({
      id: spec.id,
      name: spec.name,
      sku: spec.sku,
      kind: 'component',
      quantity: qty,
      unitPriceUsd: spec.priceUsd,
      totalPriceUsd: Math.round(spec.priceUsd * qty * 100) / 100,
      inStock: spec.stock,
    });
  }

  return lineItems;
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { HARDWARE_COMPONENTS } from '../data/components';
import { DIY_BLUEPRINTS } from '../data/diyProjects';
import { MICROCONTROLLERS } from '../data/mcus';
import {
  buildCircuitBom,
  calculateTotalCurrentMa,
  stepSimulation,
  validateCircuit,
} from './circuitSimulator';
import { EnvironmentInputs, PlacedComponent, WireConnection } from '../types/iot';
import { DIY_LEVEL_ORDER } from '../utils/projectHelpers';

const DEFAULT_ENV: EnvironmentInputs = {
  temperatureC: 24,
  humidityPct: 52,
  distanceCm: 45,
  lightLux: 420,
  potentiometerPct: 50,
  gasPpm: 210,
  motionDetected: false,
  buttonPressed: false,
};

test('validateCircuit flags direct 5V-to-GND short circuit as error', () => {
  const uno = MICROCONTROLLERS.find((m) => m.id === 'arduino-uno-r3')!;
  const wires: WireConnection[] = [
    { id: 'w1', fromNode: 'mcu', fromPin: '5V', toNode: 'mcu', toPin: 'GND', color: '#dc2626' },
  ];
  const issues = validateCircuit(uno, [], wires);
  assert.equal(issues.some((i) => i.severity === 'error' && i.title.includes('Short Circuit')), true);
});

test('validateCircuit flags over-voltage when 3.3V BME280 is wired to 5V rail', () => {
  const uno = MICROCONTROLLERS.find((m) => m.id === 'arduino-uno-r3')!;
  const placed: PlacedComponent[] = [{ instanceId: 'bme1', componentId: 'bme280-sensor', x: 400, y: 120 }];
  const wires: WireConnection[] = [
    { id: 'w1', fromNode: 'mcu', fromPin: '5V', toNode: 'bme1', toPin: 'VCC', color: '#dc2626' },
    { id: 'w2', fromNode: 'mcu', fromPin: 'GND', toNode: 'bme1', toPin: 'GND', color: '#1e293b' },
  ];
  const issues = validateCircuit(uno, placed, wires);
  assert.equal(issues.some((i) => i.severity === 'error' && i.title.includes('Over-Voltage')), true);
});

test('validateCircuit passes cleanly when 3.3V BME280 is wired to ESP32 3V3 rail', () => {
  const esp32 = MICROCONTROLLERS.find((m) => m.id === 'esp32-wroom-32')!;
  const placed: PlacedComponent[] = [{ instanceId: 'bme1', componentId: 'bme280-sensor', x: 400, y: 120 }];
  const wires: WireConnection[] = [
    { id: 'w1', fromNode: 'mcu', fromPin: '3V3', toNode: 'bme1', toPin: 'VCC', color: '#dc2626' },
    { id: 'w2', fromNode: 'mcu', fromPin: 'GND', toNode: 'bme1', toPin: 'GND', color: '#1e293b' },
    { id: 'w3', fromNode: 'mcu', fromPin: 'GPIO21', toNode: 'bme1', toPin: 'SDA', color: '#059669' },
    { id: 'w4', fromNode: 'mcu', fromPin: 'GPIO22', toNode: 'bme1', toPin: 'SCL', color: '#7c3aed' },
  ];
  const issues = validateCircuit(esp32, placed, wires);
  assert.equal(issues.filter((i) => i.severity === 'error').length, 0);
});

test('stepSimulation drives relay closed when temperature exceeds 28C', () => {
  const uno = MICROCONTROLLERS.find((m) => m.id === 'arduino-uno-r3')!;
  const placed: PlacedComponent[] = [{ instanceId: 'r1', componentId: 'relay-5v-1ch', x: 450, y: 140 }];
  const wires: WireConnection[] = [
    { id: 'w1', fromNode: 'mcu', fromPin: '5V', toNode: 'r1', toPin: 'VCC', color: '#dc2626' },
    { id: 'w2', fromNode: 'mcu', fromPin: 'GND', toNode: 'r1', toPin: 'GND', color: '#1e293b' },
    { id: 'w3', fromNode: 'mcu', fromPin: 'D7', toNode: 'r1', toPin: 'IN', color: '#2563eb' },
  ];

  const coolSnap = stepSimulation(uno, placed, wires, { ...DEFAULT_ENV, temperatureC: 22 }, 4, true);
  assert.equal(coolSnap.outputs['r1'].powered, true);
  assert.equal(coolSnap.outputs['r1'].relayClosed, false);

  const hotSnap = stepSimulation(uno, placed, wires, { ...DEFAULT_ENV, temperatureC: 31 }, 4, true);
  assert.equal(hotSnap.outputs['r1'].relayClosed, true);
});

test('buildCircuitBom aggregates duplicate placed components and calculates current', () => {
  const uno = MICROCONTROLLERS.find((m) => m.id === 'arduino-uno-r3')!;
  const placed: PlacedComponent[] = [
    { instanceId: 'led1', componentId: 'led-5mm-cobalt', x: 400, y: 100 },
    { instanceId: 'led2', componentId: 'led-5mm-cobalt', x: 400, y: 180 },
  ];
  const wires: WireConnection[] = [
    { id: 'w1', fromNode: 'mcu', fromPin: 'D13', toNode: 'led1', toPin: 'ANODE', color: '#2563eb' },
    { id: 'w2', fromNode: 'led1', fromPin: 'CATHODE', toNode: 'mcu', toPin: 'GND', color: '#1e293b' },
  ];
  const bom = buildCircuitBom(uno, placed);
  const ledRow = bom.find((b) => b.id === 'led-5mm-cobalt');
  assert.equal(bom.length, 2);
  assert.equal(ledRow?.quantity, 2);
  assert.equal(ledRow?.totalPriceUsd, 0.8);

  const totalMa = calculateTotalCurrentMa(uno, placed, wires);
  assert.equal(totalMa, 45 + 18); // Only led1 is wired
});

test('every DIY blueprint has valid wiring, zero circuit errors, valid YouTube ID, and strict level order', () => {
  const seenIds = new Set<string>();
  let prevRank = -1;

  assert.ok(DIY_BLUEPRINTS.length >= 14, 'Expected at least 14 practical DIY blueprints');

  for (const bp of DIY_BLUEPRINTS) {
    assert.equal(seenIds.has(bp.id), false, `Duplicate blueprint id: ${bp.id}`);
    seenIds.add(bp.id);

    const rank = DIY_LEVEL_ORDER[bp.difficulty];
    assert.ok(rank >= prevRank, `Blueprint ${bp.id} (${bp.difficulty}) out of level order`);
    prevRank = rank;

    assert.match(bp.youtubeVideoId, /^[A-Za-z0-9_-]{11}$/, `Invalid YouTube ID for ${bp.id}`);
    assert.ok(bp.youtubeTitle.length > 5);

    const mcu = MICROCONTROLLERS.find((m) => m.id === bp.mcuId);
    assert.ok(mcu, `Unknown MCU ${bp.mcuId} in ${bp.id}`);

    for (const item of bp.componentIds) {
      assert.ok(
        HARDWARE_COMPONENTS.some((c) => c.id === item.id),
        `Unknown componentId ${item.id} in ${bp.id}`
      );
    }

    const diagnostics = validateCircuit(mcu, bp.presetComponents, bp.presetWires);
    const errors = diagnostics.filter((d) => d.severity === 'error');
    assert.equal(
      errors.length,
      0,
      `Blueprint ${bp.id} has circuit errors: ${errors.map((e) => e.title).join(', ')}`
    );

    const wiringGaps = diagnostics.filter(
      (d) =>
        d.id.startsWith('unwired-') ||
        d.id.startsWith('no-vcc-') ||
        d.id.startsWith('no-gnd-') ||
        d.id.startsWith('led-resistor-')
    );
    assert.equal(
      wiringGaps.length,
      0,
      `Blueprint ${bp.id} has incomplete component wiring: ${wiringGaps.map((w) => w.title).join(', ')}`
    );
  }
});

test('evaluateLabChallenge passes valid energized Mechatronics PID lab and fails when idle', async () => {
  const { CURRICULUM_STAGES, evaluateLabChallenge, getLabChallengeById } = await import('./labGrader');
  assert.equal(CURRICULUM_STAGES.length, 8);

  const pidLab = getLabChallengeById('lab-08-mechatronics-pid')!;
  assert.ok(pidLab);
  const mcu = MICROCONTROLLERS.find((m) => m.id === pidLab.mcuId)!;

  const idleSnap = stepSimulation(mcu, pidLab.presetComponents, pidLab.presetWires, DEFAULT_ENV, 0, false);
  const idleRes = evaluateLabChallenge(
    pidLab,
    mcu,
    pidLab.presetComponents,
    pidLab.presetWires,
    idleSnap,
    pidLab.starterCode
  );
  assert.equal(idleRes.passed, false);

  const runSnap = stepSimulation(mcu, pidLab.presetComponents, pidLab.presetWires, DEFAULT_ENV, 3, true);
  const runRes = evaluateLabChallenge(
    pidLab,
    mcu,
    pidLab.presetComponents,
    pidLab.presetWires,
    runSnap,
    pidLab.starterCode
  );
  assert.equal(runRes.passed, true);
  assert.equal(runRes.scorePct, 100);
});



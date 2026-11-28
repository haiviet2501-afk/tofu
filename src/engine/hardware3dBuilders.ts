import * as THREE from 'three';
import {
  ComponentSimOutput,
  HardwareComponent,
  MicrocontrollerSpec,
  PlacedComponent,
  WireConnection,
} from '../types/iot';

export interface AnimatedHardwareTargets {
  mcuRunLed?: THREE.MeshStandardMaterial;
  servoHorns: { instanceId: string; obj: THREE.Object3D }[];
  stepperShafts: { instanceId: string; obj: THREE.Object3D }[];
  ledDomes: { instanceId: string; mat: THREE.MeshStandardMaterial }[];
  relayLeds: { instanceId: string; mat: THREE.MeshStandardMaterial }[];
  oledScreens: {
    instanceId: string;
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    texture: THREE.CanvasTexture;
    lastKey: string;
  }[];
}

export function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        const std = m as THREE.MeshStandardMaterial;
        if (std.map) std.map.dispose();
        if (std.emissiveMap) std.emissiveMap.dispose();
        m.dispose();
      }
    }
  });
}

export function createSilkscreenTexture(
  bgHex: string,
  title: string,
  subtitle: string,
  accentHex = '#38bdf8'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(30 + i * 80, 20);
    ctx.lineTo(50 + i * 80, 70);
    ctx.lineTo(50 + i * 80, 236);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, 492, 236);

  ctx.fillStyle = '#eab308';
  for (const [fx, fy] of [
    [22, 22],
    [490, 22],
    [22, 234],
    [490, 234],
  ]) {
    ctx.beginPath();
    ctx.arc(fx, fy, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 28px monospace';
  ctx.fillText(title.slice(0, 22), 36, 118);

  ctx.fillStyle = accentHex;
  ctx.font = '18px monospace';
  ctx.fillText(subtitle.slice(0, 32), 36, 152);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function drawOledCanvas(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  powered: boolean
) {
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = powered ? '#0891b2' : '#1e293b';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 124);

  if (!powered) {
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('OLED SSD1306', 44, 58);
    ctx.font = '14px monospace';
    ctx.fillText('IDLE / STANDBY', 48, 84);
    return;
  }

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 20px monospace';
  lines.slice(0, 4).forEach((line, idx) => {
    ctx.fillText(line.slice(0, 18), 14, 28 + idx * 27);
  });
}

export function buildMcu3DModel(
  mcu: MicrocontrollerSpec,
  running: boolean,
  animTargets: AnimatedHardwareTargets,
  positionOffset: { x: number; z: number } = { x: -4.3, z: 0 }
): { group: THREE.Group; pinWorldPositions: Map<string, THREE.Vector3> } {
  const group = new THREE.Group();
  group.position.set(positionOffset.x, 0, positionOffset.z);

  const isArduino = mcu.family === 'Arduino';
  const isPi = mcu.family === 'Raspberry Pi';
  const isEsp = mcu.family === 'Espressif';

  const pcbW = isPi && !mcu.id.includes('pico') ? 3.5 : isArduino ? 3.1 : 2.3;
  const pcbD = isPi && !mcu.id.includes('pico') ? 4.4 : isArduino ? 4.3 : 4.2;
  const pcbColor = isArduino
    ? '#00798C'
    : isPi
    ? '#117A3D'
    : isEsp
    ? '#161C24'
    : '#123D86';

  const silkTex = createSilkscreenTexture(
    pcbColor,
    mcu.shortName,
    `${mcu.operatingVoltage.toFixed(1)}V · ${mcu.clockMHz}MHz`
  );

  const pcbMat = new THREE.MeshStandardMaterial({
    map: silkTex,
    roughness: 0.42,
    metalness: 0.12,
  });
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(pcbW, 0.14, pcbD), pcbMat);
  pcb.position.y = 0.09;
  pcb.castShadow = true;
  pcb.receiveShadow = true;
  pcb.userData.inspectId = 'mcu';
  group.add(pcb);

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xd4dbe4,
    metalness: 0.88,
    roughness: 0.24,
  });
  const darkPlasticMat = new THREE.MeshStandardMaterial({
    color: 0x161b22,
    roughness: 0.55,
    metalness: 0.08,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf5b942,
    metalness: 0.92,
    roughness: 0.22,
  });

  const usbW = isArduino ? 0.85 : 0.55;
  const usbH = isArduino ? 0.52 : 0.22;
  const usbD = isArduino ? 0.95 : 0.52;
  const usb = new THREE.Mesh(new THREE.BoxGeometry(usbW, usbH, usbD), metalMat);
  usb.position.set(isArduino ? -0.45 : 0, 0.16 + usbH / 2, -pcbD / 2 + usbD / 2 - 0.12);
  usb.castShadow = true;
  group.add(usb);

  if (isArduino) {
    const jack = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.5, 0.92), darkPlasticMat);
    jack.position.set(0.8, 0.4, -pcbD / 2 + 0.42);
    group.add(jack);

    const dipChip = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.22, 1.85), darkPlasticMat);
    dipChip.position.set(0.25, 0.27, 0.45);
    group.add(dipChip);
  } else if (isEsp) {
    const shield = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.26, 1.45), metalMat);
    shield.position.set(0, 0.28, 1.05);
    shield.castShadow = true;
    group.add(shield);

    const ant = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.45), goldMat);
    ant.position.set(0, 0.17, pcbD / 2 - 0.25);
    group.add(ant);
  } else if (isPi && !mcu.id.includes('pico')) {
    const rj45 = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.72, 1.1), metalMat);
    rj45.position.set(-0.95, 0.52, -pcbD / 2 + 0.55);
    group.add(rj45);
    const usbStack = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.76, 1.0), metalMat);
    usbStack.position.set(0.35, 0.54, -pcbD / 2 + 0.5);
    group.add(usbStack);
    const soc = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.16, 1.0), metalMat);
    soc.position.set(-0.15, 0.24, 0.35);
    group.add(soc);
  } else {
    const qfp = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 0.85), darkPlasticMat);
    qfp.position.set(0, 0.23, 0.2);
    qfp.rotation.y = Math.PI / 4;
    group.add(qfp);
  }

  const btnBase = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.28), metalMat);
  btnBase.position.set(-0.68, 0.21, -0.5);
  group.add(btnBase);
  const btnCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.09, 12),
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.4 })
  );
  btnCap.position.set(-0.68, 0.28, -0.5);
  group.add(btnCap);

  const pwrLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.07, 0.1),
    new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x16a34a,
      emissiveIntensity: 0.75,
    })
  );
  pwrLed.position.set(pcbW / 2 - 0.36, 0.18, -pcbD / 2 + 0.55);
  group.add(pwrLed);

  const runLedMat = new THREE.MeshStandardMaterial({
    color: running ? 0x38bdf8 : 0x475569,
    emissive: running ? 0x06b6d4 : 0x000000,
    emissiveIntensity: running ? 1.4 : 0,
  });
  animTargets.mcuRunLed = runLedMat;
  const runLed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.1), runLedMat);
  runLed.position.set(pcbW / 2 - 0.36, 0.18, -pcbD / 2 + 0.85);
  group.add(runLed);

  const pinWorldPositions = new Map<string, THREE.Vector3>();
  const leftPins = mcu.pins.filter((p) => p.side === 'left');
  const rightPins = mcu.pins.filter((p) => p.side === 'right');

  const placePinRow = (pins: typeof leftPins, sideSign: -1 | 1) => {
    if (pins.length === 0) return;
    const stripLen = Math.max(2.0, pins.length * 0.28);
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.14, stripLen),
      darkPlasticMat
    );
    const xLocal = sideSign * (pcbW / 2 - 0.19);
    strip.position.set(xLocal, 0.22, 0.18);
    group.add(strip);

    pins.forEach((pin, idx) => {
      const t = pins.length === 1 ? 0 : idx / (pins.length - 1) - 0.5;
      const zLocal = 0.18 + t * (stripLen - 0.32);
      const pinMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.24, 0.06),
        goldMat
      );
      pinMesh.position.set(xLocal, 0.31, zLocal);
      group.add(pinMesh);

      pinWorldPositions.set(
        `mcu:${pin.id}`,
        new THREE.Vector3(group.position.x + xLocal, 0.42, group.position.z + zLocal)
      );
    });
  };

  placePinRow(leftPins, -1);
  placePinRow(rightPins, 1);

  group.traverse((c) => {
    c.userData.inspectId = 'mcu';
  });

  return { group, pinWorldPositions };
}

export function buildComponent3DModel(
  placed: PlacedComponent,
  spec: HardwareComponent,
  pos: { x: number; z: number },
  simOut: ComponentSimOutput | undefined,
  animTargets: AnimatedHardwareTargets
): { group: THREE.Group; pinWorldPositions: Map<string, THREE.Vector3> } {
  const group = new THREE.Group();
  group.position.set(pos.x, 0, pos.z);

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf5b942,
    metalness: 0.9,
    roughness: 0.25,
  });
  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xd1d9e4,
    metalness: 0.88,
    roughness: 0.22,
  });
  const blackMat = new THREE.MeshStandardMaterial({
    color: 0x161b22,
    roughness: 0.52,
    metalness: 0.1,
  });

  const pcbHex =
    spec.simBehavior === 'gas' || spec.simBehavior === 'motor-driver'
      ? '#991B1B'
      : spec.simBehavior === 'comms' || spec.simBehavior === 'buzzer'
      ? '#1E293B'
      : spec.simBehavior === 'pir'
      ? '#14532D'
      : '#0B3B75';

  const silkTex = createSilkscreenTexture(pcbHex, spec.partNumber, spec.interfaceType, '#38bdf8');
  const pcbMat = new THREE.MeshStandardMaterial({
    map: silkTex,
    roughness: 0.42,
    metalness: 0.12,
  });

  let pcbW = 1.45;
  let pcbD = 1.25;

  switch (spec.simBehavior) {
    case 'ultrasonic': {
      pcbW = 1.65;
      pcbD = 0.95;
      const pcb = new THREE.Mesh(new THREE.BoxGeometry(pcbW, 0.1, pcbD), pcbMat);
      pcb.position.y = 0.07;
      group.add(pcb);

      for (const offsetZ of [-0.42, 0.42]) {
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.56, 20), silverMat);
        barrel.rotation.z = Math.PI / 2;
        barrel.position.set(0.18, 0.4, offsetZ * 0.65);
        group.add(barrel);

        const core = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.58, 16), blackMat);
        core.rotation.z = Math.PI / 2;
        core.position.set(0.19, 0.4, offsetZ * 0.65);
        group.add(core);
      }
      break;
    }

    case 'servo': {
      pcbW = 1.35;
      pcbD = 0.82;
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 0.95, 0.68),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 })
      );
      body.position.y = 0.5;
      group.add(body);

      const flange = new THREE.Mesh(
        new THREE.BoxGeometry(1.65, 0.1, 0.68),
        new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.4 })
      );
      flange.position.y = 0.72;
      group.add(flange);

      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.24, 18), silverMat);
      collar.position.set(0.28, 1.05, 0);
      group.add(collar);

      const hornPivot = new THREE.Group();
      hornPivot.position.set(0.28, 1.2, 0);
      const hornMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
      const hornHub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 16), hornMat);
      const hornArm = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.18), hornMat);
      hornArm.position.x = 0.32;
      hornPivot.add(hornHub, hornArm);
      hornPivot.rotation.y = THREE.MathUtils.degToRad((simOut?.servoAngleDeg ?? 90) - 90);
      group.add(hornPivot);
      animTargets.servoHorns.push({ instanceId: placed.instanceId, obj: hornPivot });
      break;
    }

    case 'oled': {
      pcbW = 1.5;
      pcbD = 1.4;
      const pcb = new THREE.Mesh(new THREE.BoxGeometry(pcbW, 0.1, pcbD), pcbMat);
      pcb.position.y = 0.07;
      group.add(pcb);

      const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.12, 0.96), blackMat);
      bezel.position.set(0.08, 0.16, 0);
      group.add(bezel);

      const oledCanvas = document.createElement('canvas');
      oledCanvas.width = 256;
      oledCanvas.height = 128;
      const ctx = oledCanvas.getContext('2d')!;
      const lines = simOut?.oledLines ?? ['SSD1306 128x64', 'I2C ADDR 0x3C', 'READY'];
      drawOledCanvas(ctx, lines, Boolean(simOut?.powered));
      const oledTex = new THREE.CanvasTexture(oledCanvas);
      oledTex.colorSpace = THREE.SRGBColorSpace;

      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(1.12, 0.82),
        new THREE.MeshBasicMaterial({ map: oledTex })
      );
      screen.rotation.x = -Math.PI / 2;
      screen.position.set(0.08, 0.225, 0);
      group.add(screen);

      animTargets.oledScreens.push({
        instanceId: placed.instanceId,
        canvas: oledCanvas,
        ctx,
        texture: oledTex,
        lastKey: `${Boolean(simOut?.powered)}|${lines.join('|')}`,
      });
      break;
    }

    case 'led': {
      pcbW = 0.72;
      pcbD = 0.72;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.1, 18), blackMat);
      base.position.y = 0.07;
      group.add(base);

      const lit = Boolean(simOut?.powered && simOut?.active);
      const ledMat = new THREE.MeshStandardMaterial({
        color: lit ? 0x38bdf8 : 0x64748b,
        emissive: lit ? 0x06b6d4 : 0x000000,
        emissiveIntensity: lit ? 1.8 : 0,
        roughness: 0.18,
      });
      animTargets.ledDomes.push({ instanceId: placed.instanceId, mat: ledMat });

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.34, 18), ledMat);
      stem.position.y = 0.29;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 12), ledMat);
      dome.position.y = 0.46;
      group.add(stem, dome);
      break;
    }

    case 'resistor': {
      pcbW = 0.85;
      pcbD = 0.48;
      const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xe6c79c, roughness: 0.45 });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.56, 16), ceramicMat);
      body.rotation.z = Math.PI / 2;
      body.position.y = 0.2;
      group.add(body);

      const bandColors = [0xdc2626, 0xdc2626, 0x78350f, 0xeab308];
      bandColors.forEach((col, bi) => {
        const band = new THREE.Mesh(
          new THREE.CylinderGeometry(0.136, 0.136, 0.05, 16),
          new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 })
        );
        band.rotation.z = Math.PI / 2;
        band.position.set(-0.18 + bi * 0.11, 0.2, 0);
        group.add(band);
      });

      const wireLead = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 8), silverMat);
      wireLead.rotation.z = Math.PI / 2;
      wireLead.position.y = 0.2;
      group.add(wireLead);
      break;
    }

    case 'relay': {
      pcbW = 1.45;
      pcbD = 1.2;
      const pcb = new THREE.Mesh(new THREE.BoxGeometry(pcbW, 0.1, pcbD), pcbMat);
      pcb.position.y = 0.07;
      group.add(pcb);

      const cube = new THREE.Mesh(
        new THREE.BoxGeometry(0.74, 0.68, 0.62),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.38 })
      );
      cube.position.set(-0.1, 0.45, 0);
      group.add(cube);

      const term = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.36, 0.72),
        new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.45 })
      );
      term.position.set(0.48, 0.3, 0);
      group.add(term);

      const closed = Boolean(simOut?.relayClosed);
      const relayLedMat = new THREE.MeshStandardMaterial({
        color: closed ? 0x22c55e : 0x475569,
        emissive: closed ? 0x22c55e : 0x000000,
        emissiveIntensity: closed ? 1.4 : 0,
      });
      animTargets.relayLeds.push({ instanceId: placed.instanceId, mat: relayLedMat });
      const ind = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.12), relayLedMat);
      ind.position.set(0.4, 0.15, -0.42);
      group.add(ind);
      break;
    }

    case 'comms': {
      pcbW = 1.45;
      pcbD = 1.3;
      const pcb = new THREE.Mesh(new THREE.BoxGeometry(pcbW, 0.1, pcbD), pcbMat);
      pcb.position.y = 0.07;
      group.add(pcb);

      const shield = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.18, 0.78), silverMat);
      shield.position.set(0.05, 0.2, 0.05);
      group.add(shield);

      const sma = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.24, 12), goldMat);
      sma.rotation.z = Math.PI / 2;
      sma.position.set(0.75, 0.16, 0);
      group.add(sma);

      const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.35, 10), blackMat);
      antenna.position.set(0.86, 0.8, 0);
      group.add(antenna);
      break;
    }

    case 'pir': {
      pcbW = 1.3;
      pcbD = 1.3;
      const pcb = new THREE.Mesh(new THREE.BoxGeometry(pcbW, 0.1, pcbD), pcbMat);
      pcb.position.y = 0.07;
      group.add(pcb);
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.48, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35 })
      );
      dome.position.y = 0.12;
      group.add(dome);
      break;
    }

    case 'gas': {
      pcbW = 1.3;
      pcbD = 1.1;
      const pcb = new THREE.Mesh(new THREE.BoxGeometry(pcbW, 0.1, pcbD), pcbMat);
      pcb.position.y = 0.07;
      group.add(pcb);
      const meshCap = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.5, 18), silverMat);
      meshCap.position.set(0.1, 0.37, 0);
      group.add(meshCap);
      break;
    }

    case 'buzzer': {
      pcbW = 1.0;
      pcbD = 1.0;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.42, 20), blackMat);
      body.position.y = 0.25;
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.44, 14), silverMat);
      ring.position.y = 0.25;
      group.add(body, ring);
      break;
    }

    case 'stepper': {
      pcbW = 1.45;
      pcbD = 1.45;
      const casing = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 1.2), blackMat);
      casing.position.y = 0.48;
      const endcap = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.16, 1.24), silverMat);
      endcap.position.y = 0.92;
      const shaftPivot = new THREE.Group();
      shaftPivot.position.set(0, 1.18, 0);
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.45, 14), silverMat);
      const flag = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.12), goldMat);
      flag.position.set(0.16, 0.16, 0);
      shaftPivot.add(shaft, flag);
      group.add(casing, endcap, shaftPivot);
      animTargets.stepperShafts.push({ instanceId: placed.instanceId, obj: shaftPivot });
      break;
    }

    case 'motor-driver': {
      pcbW = 1.6;
      pcbD = 1.5;
      const pcb = new THREE.Mesh(new THREE.BoxGeometry(pcbW, 0.1, pcbD), pcbMat);
      pcb.position.y = 0.07;
      const heatsink = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.72, 0.45), blackMat);
      heatsink.position.set(0.1, 0.48, 0);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.42, 14), blackMat);
      cap.position.set(-0.42, 0.32, 0.4);
      group.add(pcb, heatsink, cap);
      break;
    }

    case 'button': {
      pcbW = 0.95;
      pcbD = 0.95;
      const pcb = new THREE.Mesh(new THREE.BoxGeometry(pcbW, 0.08, pcbD), pcbMat);
      pcb.position.y = 0.06;
      const sw = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.18, 0.45), silverMat);
      sw.position.y = 0.18;
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.15, 0.16, 16),
        new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.35 })
      );
      cap.position.y = 0.31;
      group.add(pcb, sw, cap);
      break;
    }

    case 'potentiometer': {
      pcbW = 1.05;
      pcbD = 1.05;
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 0.3, 0.7),
        new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.45 })
      );
      base.position.y = 0.17;
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.45, 18), blackMat);
      knob.position.y = 0.5;
      group.add(base, knob);
      break;
    }

    default: {
      const pcb = new THREE.Mesh(new THREE.BoxGeometry(pcbW, 0.1, pcbD), pcbMat);
      pcb.position.y = 0.07;
      group.add(pcb);

      if (spec.partNumber.includes('DHT')) {
        const cage = new THREE.Mesh(
          new THREE.BoxGeometry(0.78, 0.38, 0.62),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
        );
        cage.position.set(0.15, 0.3, 0);
        group.add(cage);
      } else {
        const ic = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.36), blackMat);
        ic.position.set(0.15, 0.18, 0);
        group.add(ic);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.1), goldMat);
        cap.position.set(-0.18, 0.16, 0.2);
        group.add(cap);
      }
      break;
    }
  }

  const pinWorldPositions = new Map<string, THREE.Vector3>();
  const pinCount = spec.pins.length;
  const headerLen = Math.max(0.48, pinCount * 0.24);
  const headerPlastic = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, headerLen), blackMat);
  headerPlastic.position.set(-pcbW / 2 + 0.14, 0.16, 0);
  group.add(headerPlastic);

  spec.pins.forEach((pin, idx) => {
    const t = pinCount === 1 ? 0 : idx / (pinCount - 1) - 0.5;
    const zLocal = t * (headerLen - 0.18);
    const pMesh = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.05), goldMat);
    pMesh.position.set(-pcbW / 2 + 0.14, 0.24, zLocal);
    group.add(pMesh);

    pinWorldPositions.set(
      `${placed.instanceId}:${pin.id}`,
      new THREE.Vector3(pos.x - pcbW / 2 + 0.14, 0.34, pos.z + zLocal)
    );
  });

  group.traverse((c) => {
    c.userData.inspectId = placed.instanceId;
  });

  return { group, pinWorldPositions };
}

export function build3DWires(
  wires: WireConnection[],
  pinWorldMap: Map<string, THREE.Vector3>
): THREE.Group {
  const wireGroup = new THREE.Group();

  wires.forEach((wire, idx) => {
    const start = pinWorldMap.get(`${wire.fromNode}:${wire.fromPin}`);
    const end = pinWorldMap.get(`${wire.toNode}:${wire.toPin}`);
    if (!start || !end) return;

    const span = start.distanceTo(end);
    const archH = Math.min(1.85, 0.48 + span * 0.14 + (idx % 4) * 0.11);
    const sway = ((idx % 3) - 1) * 0.18;

    const p0 = start.clone();
    const p1 = new THREE.Vector3(
      THREE.MathUtils.lerp(start.x, end.x, 0.22),
      Math.max(start.y, end.y) + archH,
      THREE.MathUtils.lerp(start.z, end.z, 0.22) + sway
    );
    const p2 = new THREE.Vector3(
      THREE.MathUtils.lerp(start.x, end.x, 0.78),
      Math.max(start.y, end.y) + archH * 0.92,
      THREE.MathUtils.lerp(start.z, end.z, 0.78) + sway
    );
    const p3 = end.clone();

    const curve = new THREE.CatmullRomCurve3([p0, p1, p2, p3]);
    const tubeGeo = new THREE.TubeGeometry(curve, 22, 0.026, 7, false);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: wire.color,
      roughness: 0.4,
      metalness: 0.06,
    });
    const mesh = new THREE.Mesh(tubeGeo, tubeMat);
    wireGroup.add(mesh);

    const bootMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
    for (const pt of [start, end]) {
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.13, 0.085), bootMat);
      boot.position.set(pt.x, pt.y + 0.04, pt.z);
      wireGroup.add(boot);
    }
  });

  return wireGroup;
}

export function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const probeGl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!probeGl) return false;
    const dbg = probeGl.getExtension('WEBGL_debug_renderer_info');
    const name = dbg ? String(probeGl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
    const lose = probeGl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(name);
  } catch {
    return false;
  }
}

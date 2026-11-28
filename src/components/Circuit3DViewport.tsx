import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Box, ChevronDown, ChevronUp, Compass, Eye, RotateCcw } from 'lucide-react';
import { getComponentSpec } from '../engine/circuitSimulator';
import {
  AnimatedHardwareTargets,
  build3DWires,
  buildComponent3DModel,
  buildMcu3DModel,
  detectSoftwareWebGL,
  disposeObject3D,
  drawOledCanvas,
} from '../engine/hardware3dBuilders';
import {
  ComponentSimOutput,
  GraphicsQualityMode,
  MicrocontrollerSpec,
  PlacedComponent,
  WireConnection,
} from '../types/iot';

interface Circuit3DViewportProps {
  mcu: MicrocontrollerSpec;
  placedComponents: PlacedComponent[];
  wires: WireConnection[];
  outputs: Record<string, ComponentSimOutput>;
  running: boolean;
  darkMode: boolean;
  graphicsMode?: GraphicsQualityMode;
  onSwitchTo2D: () => void;
}

interface InspectInfo {
  title: string;
  subtitle: string;
  voltage: string;
  status: string;
  wiredCount: number;
}

type CameraPreset = 'iso' | 'top' | 'mcu';

function createBenchMatTexture(darkMode: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = darkMode ? '#091529' : '#0E203C';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = darkMode ? 'rgba(34, 211, 238, 0.12)' : 'rgba(56, 189, 248, 0.14)';
  ctx.lineWidth = 1;
  for (let x = 32; x < canvas.width; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 24);
    ctx.lineTo(x, canvas.height - 24);
    ctx.stroke();
  }
  for (let y = 32; y < canvas.height; y += 32) {
    ctx.beginPath();
    ctx.moveTo(24, y);
    ctx.lineTo(canvas.width - 24, y);
    ctx.stroke();
  }

  ctx.strokeStyle = darkMode ? 'rgba(34, 211, 238, 0.25)' : 'rgba(56, 189, 248, 0.26)';
  ctx.lineWidth = 1.5;
  for (let x = 128; x < canvas.width; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 24);
    ctx.lineTo(x, canvas.height - 24);
    ctx.stroke();
  }
  for (let y = 128; y < canvas.height; y += 128) {
    ctx.beginPath();
    ctx.moveTo(24, y);
    ctx.lineTo(canvas.width - 24, y);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

  ctx.fillStyle = 'rgba(186, 230, 253, 0.72)';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('CIRCUITFORGE // 3D ESD PROTOTYPING MAT // SCALE 1:1', 40, 48);
  ctx.fillText('ZONE A: MCU HOST', 40, canvas.height - 36);
  ctx.fillText('ZONE B: SENSORS / ACTUATORS / RF', 480, canvas.height - 36);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function computeComponentBenchPositions(placedComponents: PlacedComponent[]) {
  const raw = placedComponents.map((placed, idx) => {
    const normX = (placed.x - 400) / 300;
    const normZ = (placed.y - 210) / 180;
    const x = THREE.MathUtils.clamp(0.4 + normX * 4.4, -0.4, 6.2);
    const z = THREE.MathUtils.clamp(normZ * 3.4, -3.9, 3.9);
    return { instanceId: placed.instanceId, x, z, idx };
  });

  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < raw.length; i++) {
      for (let j = i + 1; j < raw.length; j++) {
        const dx = raw[j].x - raw[i].x;
        const dz = raw[j].z - raw[i].z;
        const dist = Math.hypot(dx, dz);
        const minSep = 2.05;
        if (dist < minSep) {
          const angle = dist < 0.01 ? j * 1.2 : Math.atan2(dz, dx);
          const push = (minSep - dist) * 0.55;
          raw[j].x = THREE.MathUtils.clamp(raw[j].x + Math.cos(angle) * push, -0.4, 6.4);
          raw[j].z = THREE.MathUtils.clamp(raw[j].z + Math.sin(angle) * push, -4.0, 4.0);
          raw[i].x = THREE.MathUtils.clamp(raw[i].x - Math.cos(angle) * push, -0.4, 6.4);
          raw[i].z = THREE.MathUtils.clamp(raw[i].z - Math.sin(angle) * push, -4.0, 4.0);
        }
      }
    }
  }

  const map = new Map<string, { x: number; z: number }>();
  for (const item of raw) {
    map.set(item.instanceId, { x: item.x, z: item.z });
  }
  return map;
}

export function Circuit3DViewport({
  mcu,
  placedComponents,
  wires,
  outputs,
  running,
  darkMode,
  graphicsMode = 'high',
  onSwitchTo2D,
}: Circuit3DViewportProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [controlsCollapsed, setControlsCollapsed] = useState(false);
  const [autoSpin, setAutoSpin] = useState(false);
  const [selectedInspectId, setSelectedInspectId] = useState<string>('mcu');

  const propsRef = useRef({
    mcu,
    placedComponents,
    wires,
    outputs,
    running,
    darkMode,
    autoSpin,
  });
  propsRef.current = {
    mcu,
    placedComponents,
    wires,
    outputs,
    running,
    darkMode,
    autoSpin,
  };

  const sceneApiRef = useRef<{
    rebuildCircuit: () => void;
    updateMatTheme: () => void;
    updateSimulationVisuals: () => void;
    setCameraPreset: (preset: CameraPreset) => void;
    requestRender: () => void;
  } | null>(null);

  const inspectInfo: InspectInfo = useMemo(() => {
    if (selectedInspectId === 'mcu') {
      const mcuWires = wires.filter((w) => w.fromNode === 'mcu' || w.toNode === 'mcu').length;
      return {
        title: mcu.name,
        subtitle: `${mcu.architecture} · ${mcu.clockMHz} MHz`,
        voltage: `${mcu.operatingVoltage.toFixed(1)}V Logic`,
        status: running ? 'Energized / Running' : 'Standby',
        wiredCount: mcuWires,
      };
    }

    const placed = placedComponents.find((p) => p.instanceId === selectedInspectId);
    const spec = placed ? getComponentSpec(placed.componentId) : undefined;
    if (!placed || !spec) {
      return {
        title: mcu.name,
        subtitle: mcu.architecture,
        voltage: `${mcu.operatingVoltage.toFixed(1)}V Logic`,
        status: running ? 'Energized' : 'Standby',
        wiredCount: wires.length,
      };
    }
    const sim = outputs[placed.instanceId];
    const wiredCount = wires.filter(
      (w) => w.fromNode === placed.instanceId || w.toNode === placed.instanceId
    ).length;
    return {
      title: spec.partNumber,
      subtitle: `${spec.name} · ${spec.interfaceType}`,
      voltage: spec.operatingVoltage,
      status: sim?.valueLabel ?? (sim?.powered ? 'Powered' : 'Unpowered'),
      wiredCount,
    };
  }, [selectedInspectId, mcu, placedComponents, wires, outputs, running]);

  // Mount Three.js WebGLRenderer cleanly once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isLowPower = graphicsMode === 'lightweight' || detectSoftwareWebGL();
    let lastW = Math.max(container.clientWidth, 320);
    let lastH = Math.max(container.clientHeight, 380);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, lastW / lastH, 0.1, 100);
    camera.position.set(1.2, 8.2, 10.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isLowPower,
      powerPreference: graphicsMode === 'lightweight' ? 'low-power' : 'high-performance',
      preserveDrawingBuffer: true,
    });

    const gl = renderer.getContext();

    renderer.setPixelRatio(isLowPower ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(lastW, lastH, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = !isLowPower;
    if (!isLowPower) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('data-testid', 'circuit-3d-canvas');
    renderer.domElement.setAttribute('data-graphics-mode', graphicsMode);
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D Microcontroller and Circuit Hardware Bench');
    container.appendChild(renderer.domElement);

    // Environment map skipped in lightweight mode to save GPU memory on low-end laptops/phones
    let envTarget: THREE.WebGLRenderTarget | null = null;
    if (graphicsMode !== 'lightweight') {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envTarget = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envTarget.texture;
      roomEnv.dispose();
      pmrem.dispose();
    }

    // Three-point bench lighting
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, graphicsMode === 'lightweight' ? 1.25 : 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, graphicsMode === 'lightweight' ? 1.55 : 1.85);
    keyLight.position.set(6, 11, 7);
    if (!isLowPower) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -9;
      keyLight.shadow.camera.right = 9;
      keyLight.shadow.camera.top = 7;
      keyLight.shadow.camera.bottom = -7;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.7);
    rimLight.position.set(-7, 5, -6);
    scene.add(rimLight);

    // ESD Blueprint Bench Mat
    let matTexture = createBenchMatTexture(propsRef.current.darkMode);
    const benchMat = new THREE.MeshStandardMaterial({
      map: matTexture,
      roughness: 0.76,
      metalness: 0.05,
    });
    const benchSlab = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.16, 10.8), benchMat);
    benchSlab.position.set(0.5, -0.08, 0);
    benchSlab.receiveShadow = true;
    scene.add(benchSlab);

    scene.background = new THREE.Color(propsRef.current.darkMode ? 0x060d19 : 0xcbd8e8);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isLowPower;
    controls.dampingFactor = 0.08;
    controls.target.set(0.4, 0.25, 0);
    controls.minDistance = 4.2;
    controls.maxDistance = 24;
    controls.maxPolarAngle = Math.PI / 2 - 0.08;
    controls.update();

    const circuitRoot = new THREE.Group();
    scene.add(circuitRoot);

    const animTargets: AnimatedHardwareTargets = {
      servoHorns: [],
      stepperShafts: [],
      ledDomes: [],
      relayLeds: [],
      oledScreens: [],
    };

    const rebuildCircuit = () => {
      disposeObject3D(circuitRoot);
      circuitRoot.clear();
      animTargets.mcuRunLed = undefined;
      animTargets.servoHorns = [];
      animTargets.stepperShafts = [];
      animTargets.ledDomes = [];
      animTargets.relayLeds = [];
      animTargets.oledScreens = [];

      const { mcu: curMcu, placedComponents: curPlaced, wires: curWires, outputs: curOut, running: isRunning } =
        propsRef.current;

      const pinWorldMap = new Map<string, THREE.Vector3>();
      const mcuBuilt = buildMcu3DModel(curMcu, isRunning, animTargets);
      circuitRoot.add(mcuBuilt.group);
      mcuBuilt.pinWorldPositions.forEach((v, k) => pinWorldMap.set(k, v));

      const compPositions = computeComponentBenchPositions(curPlaced);
      for (const placed of curPlaced) {
        const spec = getComponentSpec(placed.componentId);
        const pos = compPositions.get(placed.instanceId);
        if (!spec || !pos) continue;
        const builtComp = buildComponent3DModel(
          placed,
          spec,
          pos,
          curOut[placed.instanceId],
          animTargets
        );
        circuitRoot.add(builtComp.group);
        builtComp.pinWorldPositions.forEach((v, k) => pinWorldMap.set(k, v));
      }

      const wireGroup = build3DWires(curWires, pinWorldMap);
      circuitRoot.add(wireGroup);
    };

    const updateSimulationVisuals = () => {
      const { outputs: curOut, running: isRunning } = propsRef.current;
      if (animTargets.mcuRunLed) {
        animTargets.mcuRunLed.color.setHex(isRunning ? 0x38bdf8 : 0x475569);
        animTargets.mcuRunLed.emissive.setHex(isRunning ? 0x06b6d4 : 0x000000);
        animTargets.mcuRunLed.emissiveIntensity = isRunning ? 1.4 : 0;
      }
      for (const s of animTargets.servoHorns) {
        const deg = curOut[s.instanceId]?.servoAngleDeg ?? 90;
        s.obj.rotation.y = THREE.MathUtils.degToRad(deg - 90);
      }
      for (const l of animTargets.ledDomes) {
        const out = curOut[l.instanceId];
        const lit = Boolean(out?.powered && out?.active);
        l.mat.color.setHex(lit ? 0x38bdf8 : 0x64748b);
        l.mat.emissive.setHex(lit ? 0x06b6d4 : 0x000000);
        l.mat.emissiveIntensity = lit ? 1.8 : 0;
      }
      for (const r of animTargets.relayLeds) {
        const closed = Boolean(curOut[r.instanceId]?.relayClosed);
        r.mat.color.setHex(closed ? 0x22c55e : 0x475569);
        r.mat.emissive.setHex(closed ? 0x22c55e : 0x000000);
        r.mat.emissiveIntensity = closed ? 1.4 : 0;
      }
      for (const o of animTargets.oledScreens) {
        const out = curOut[o.instanceId];
        const lines = out?.oledLines ?? ['SSD1306 128x64', 'I2C ADDR 0x3C', 'READY'];
        const key = `${Boolean(out?.powered)}|${lines.join('|')}`;
        if (key !== o.lastKey) {
          drawOledCanvas(o.ctx, lines, Boolean(out?.powered));
          o.texture.needsUpdate = true;
          o.lastKey = key;
        }
      }
    };

    const updateMatTheme = () => {
      const dark = propsRef.current.darkMode;
      scene.background = new THREE.Color(dark ? 0x060d19 : 0xcbd8e8);
      const nextTex = createBenchMatTexture(dark);
      benchMat.map = nextTex;
      benchMat.needsUpdate = true;
      matTexture.dispose();
      matTexture = nextTex;
    };

    let renderPending = false;
    let rafId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      if (isLowPower && typeof (gl as WebGL2RenderingContext).fenceSync === 'function') {
        const gl2 = gl as WebGL2RenderingContext;
        const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (sync) {
          gl2.flush();
          const poll = () => {
            if (disposed) {
              gl2.deleteSync(sync);
              return;
            }
            const status = gl2.clientWaitSync(sync, 0, 0);
            if (status === gl2.TIMEOUT_EXPIRED) {
              window.setTimeout(poll, 4);
              return;
            }
            gl2.deleteSync(sync);
            window.setTimeout(cb, 80);
          };
          window.setTimeout(poll, 4);
          return;
        }
      }
      requestAnimationFrame(cb);
    };

    const drawFrame = () => {
      if (disposed) return;
      renderPending = false;
      controls.update();
      renderer.render(scene, camera);
      container.setAttribute('data-scene-ready', 'true');
    };

    const requestRender = () => {
      if (disposed || renderPending) return;
      renderPending = true;
      afterDraw(drawFrame);
    };

    const tickAnimLoop = () => {
      if (disposed) return;
      if (propsRef.current.autoSpin) {
        controls.autoRotate = !isLowPower;
        controls.autoRotateSpeed = 1.4;
        controls.update();
        renderer.render(scene, camera);
      } else if (propsRef.current.running && animTargets.stepperShafts.length > 0 && !isLowPower) {
        for (const st of animTargets.stepperShafts) {
          st.obj.rotation.y += 0.04;
        }
        renderer.render(scene, camera);
      }
      rafId = requestAnimationFrame(tickAnimLoop);
    };

    const setCameraPreset = (preset: CameraPreset) => {
      if (preset === 'iso') {
        camera.position.set(1.2, 8.2, 10.2);
        controls.target.set(0.4, 0.25, 0);
      } else if (preset === 'top') {
        camera.position.set(0.4, 13.8, 0.01);
        controls.target.set(0.4, 0, 0);
      } else {
        camera.position.set(-4.3, 5.2, 6.2);
        controls.target.set(-4.3, 0.2, 0);
      }
      controls.update();
      requestRender();
    };

    sceneApiRef.current = {
      rebuildCircuit,
      updateMatTheme,
      updateSimulationVisuals,
      setCameraPreset,
      requestRender,
    };

    rebuildCircuit();
    drawFrame();
    if (!isLowPower) {
      rafId = requestAnimationFrame(tickAnimLoop);
    }

    const onControlsChange = () => {
      requestRender();
    };
    controls.addEventListener('change', onControlsChange);

    // Raycast click-to-inspect 3D hardware modules
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (moved > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(circuitRoot.children, true);
      if (hits.length > 0) {
        const inspectId = hits[0].object.userData?.inspectId as string | undefined;
        if (inspectId) {
          setSelectedInspectId(inspectId);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(Math.round(entry.contentRect.width), 280);
      const h = Math.max(Math.round(entry.contentRect.height), 360);
      if (w === lastW && h === lastH) return;
      lastW = w;
      lastH = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      drawFrame();
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('change', onControlsChange);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      disposeObject3D(circuitRoot);
      benchSlab.geometry.dispose();
      benchMat.dispose();
      matTexture.dispose();
      envTarget?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [graphicsMode]);

  // React to MCU, placed components, or wires structural updates
  useEffect(() => {
    const api = sceneApiRef.current;
    if (!api) return;
    api.rebuildCircuit();
    api.requestRender();
  }, [mcu, placedComponents, wires]);

  // React to simulation outputs / running state without full scene rebuild
  useEffect(() => {
    const api = sceneApiRef.current;
    if (!api) return;
    api.updateSimulationVisuals();
    api.requestRender();
  }, [outputs, running]);

  // React to dark mode transitions
  useEffect(() => {
    const api = sceneApiRef.current;
    if (!api) return;
    api.updateMatTheme();
    api.requestRender();
  }, [darkMode]);

  return (
    <div className="relative rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0D1829] overflow-hidden shadow-xs">
      {/* Header Strip */}
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111F36] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-300">
          <Box className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" aria-hidden="true" />
          <span className="font-display font-semibold text-slate-900 dark:text-slate-100">
            3D Hardware Testing Field
          </span>
          <span aria-hidden="true" className="text-slate-400">·</span>
          <span className="font-mono text-cyan-700 dark:text-cyan-400">
            {graphicsMode === 'lightweight' ? '3D Lite (Low-Power)' : '3D High'}
          </span>
          <span aria-hidden="true" className="text-slate-400 hidden sm:inline">·</span>
          <span className="hidden sm:inline text-slate-600 dark:text-slate-400">
            Drag to orbit · Scroll to zoom · Click any 3D board to inspect telemetry
          </span>
        </div>

        <button
          type="button"
          onClick={onSwitchTo2D}
          className="px-2.5 py-1 text-[11px] font-mono font-medium text-cyan-800 dark:text-cyan-300 bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-800/70 rounded hover:bg-cyan-100 dark:hover:bg-cyan-900/60 transition-colors"
        >
          Edit Pin Wiring in 2D
        </button>
      </div>

      {/* Isolated 3D WebGL Mount + Crisp Opaque Overlays (No backdrop-blur over canvas) */}
      <div className="relative">
        <div ref={mountRef} className="w-full h-[390px] sm:h-[415px] cursor-grab active:cursor-grabbing" />

        {/* Top-Left Telemetry Inspection Readout */}
        <div className="pointer-events-none absolute top-3 left-3 max-w-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white/95 dark:bg-[#0B162C]/95 px-3 py-2.5 shadow-sm">
          <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
            INSPECTED NODE · {inspectInfo.voltage}
          </div>
          <div className="mt-0.5 text-xs font-display font-bold text-slate-900 dark:text-slate-100 truncate">
            {inspectInfo.title}
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
            {inspectInfo.subtitle}
          </div>
          <div className="mt-1.5 pt-1.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-[11px] font-mono">
            <span className="text-slate-800 dark:text-slate-200 truncate">{inspectInfo.status}</span>
            <span className="text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
              {inspectInfo.wiredCount} wires
            </span>
          </div>
        </div>

        {/* Bottom Collapsible Camera Controls Dock */}
        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white/95 dark:bg-[#0B162C]/95 p-1.5 shadow-sm">
            <button
              type="button"
              onClick={() => setControlsCollapsed((c) => !c)}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-mono font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
            >
              {controlsCollapsed ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Show Controls</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Hide Controls</span>
                </>
              )}
            </button>

            {!controlsCollapsed && (
              <>
                <span className="h-4 w-px bg-slate-200 dark:bg-slate-700" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => sceneApiRef.current?.setCameraPreset('iso')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-mono text-slate-700 dark:text-slate-200 hover:bg-cyan-50 dark:hover:bg-cyan-950/60 hover:text-cyan-800 dark:hover:text-cyan-300 rounded"
                >
                  <Compass className="w-3 h-3" aria-hidden="true" />
                  <span>Iso View</span>
                </button>
                <button
                  type="button"
                  onClick={() => sceneApiRef.current?.setCameraPreset('top')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-mono text-slate-700 dark:text-slate-200 hover:bg-cyan-50 dark:hover:bg-cyan-950/60 hover:text-cyan-800 dark:hover:text-cyan-300 rounded"
                >
                  <Eye className="w-3 h-3" aria-hidden="true" />
                  <span>Top-Down</span>
                </button>
                <button
                  type="button"
                  onClick={() => sceneApiRef.current?.setCameraPreset('mcu')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-mono text-slate-700 dark:text-slate-200 hover:bg-cyan-50 dark:hover:bg-cyan-950/60 hover:text-cyan-800 dark:hover:text-cyan-300 rounded"
                >
                  <span>MCU Focus</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAutoSpin((s) => !s);
                    sceneApiRef.current?.requestRender();
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-mono rounded ${
                    autoSpin
                      ? 'bg-cyan-600 text-white'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>Orbit: {autoSpin ? 'On' : 'Off'}</span>
                </button>
              </>
            )}
          </div>

          <div className="pointer-events-none hidden md:block rounded border border-slate-300 dark:border-slate-700 bg-white/95 dark:bg-[#0B162C]/95 px-2.5 py-1 text-[11px] font-mono text-slate-600 dark:text-slate-300 tabular-nums">
            {placedComponents.length} 3D modules · {wires.length} jumper leads
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Box, ExternalLink, RotateCcw, X } from 'lucide-react';
import { HARDWARE_COMPONENTS } from '../data/components';
import { MICROCONTROLLERS } from '../data/mcus';
import {
  AnimatedHardwareTargets,
  buildComponent3DModel,
  buildMcu3DModel,
  detectSoftwareWebGL,
  disposeObject3D,
} from '../engine/hardware3dBuilders';

interface HardwareProduct3DModalProps {
  product: {
    id: string;
    kind: 'mcu' | 'component';
    name: string;
    sku: string;
    shopeeUrl: string;
  } | null;
  onClose: () => void;
}

export function HardwareProduct3DModal({ product, onClose }: HardwareProduct3DModalProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const autoRotateRef = useRef(true);
  autoRotateRef.current = autoRotate;

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  useEffect(() => {
    if (!product) return;
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 340);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x091529);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(2.8, 2.9, 3.6);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('data-testid', 'product-3d-canvas');
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 0.9);
    const key = new THREE.DirectionalLight(0xffffff, 1.8);
    key.position.set(5, 8, 5);
    const rim = new THREE.DirectionalLight(0x38bdf8, 0.75);
    rim.position.set(-5, 4, -5);
    scene.add(hemi, key, rim);

    const grid = new THREE.GridHelper(10, 20, 0x22d3ee, 0x1e293b);
    grid.position.y = -0.01;
    scene.add(grid);

    const animTargets: AnimatedHardwareTargets = {
      servoHorns: [],
      stepperShafts: [],
      ledDomes: [],
      relayLeds: [],
      oledScreens: [],
    };

    const modelGroup = new THREE.Group();
    if (product.kind === 'mcu') {
      const mcuSpec = MICROCONTROLLERS.find((m) => m.id === product.id);
      if (mcuSpec) {
        const built = buildMcu3DModel(mcuSpec, true, animTargets, { x: 0, z: 0 });
        modelGroup.add(built.group);
        camera.position.set(3.4, 3.6, 4.4);
      }
    } else {
      const compSpec = HARDWARE_COMPONENTS.find((c) => c.id === product.id);
      if (compSpec) {
        const built = buildComponent3DModel(
          { instanceId: 'preview', componentId: compSpec.id, x: 0, y: 0 },
          compSpec,
          { x: 0, z: 0 },
          {
            instanceId: 'preview',
            powered: true,
            active: true,
            valueLabel: 'PREVIEW',
            oledLines: [compSpec.partNumber, compSpec.interfaceType, 'VN QC TESTED', 'READY'],
          },
          animTargets
        );
        modelGroup.add(built.group);
        camera.position.set(2.1, 2.0, 2.5);
      }
    }
    scene.add(modelGroup);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.target.set(0, 0.3, 0);
    controls.minDistance = 1.6;
    controls.maxDistance = 11;
    controls.update();

    let disposed = false;
    let rafId = 0;
    const gl = renderer.getContext();

    const afterDraw = (cb: () => void) => {
      if (isSoftwareGl && typeof (gl as WebGL2RenderingContext).fenceSync === 'function') {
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

    const drawOnce = () => {
      if (disposed) return;
      controls.update();
      renderer.render(scene, camera);
      container.setAttribute('data-product-3d-ready', 'true');
    };

    drawOnce();

    const tick = () => {
      if (disposed) return;
      if (autoRotateRef.current && !isSoftwareGl) {
        modelGroup.rotation.y += 0.008;
        controls.update();
        renderer.render(scene, camera);
      }
      rafId = requestAnimationFrame(tick);
    };

    if (!isSoftwareGl) {
      rafId = requestAnimationFrame(tick);
    }

    const onChange = () => {
      afterDraw(drawOnce);
    };
    controls.addEventListener('change', onChange);

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(Math.round(entry.contentRect.width), 280);
      const h = Math.max(Math.round(entry.contentRect.height), 280);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      drawOnce();
    });
    ro.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.removeEventListener('change', onChange);
      controls.dispose();
      disposeObject3D(modelGroup);
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [product]);

  if (!product) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-3d-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#121940] overflow-hidden shadow-2xl"
      >
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#182050] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-mono text-cyan-700 dark:text-cyan-400">
              INTERACTIVE 3D HARDWARE INSPECTOR · {product.sku}
            </div>
            <h2
              id="product-3d-title"
              className="text-base font-display font-bold text-slate-900 dark:text-white truncate"
            >
              {product.name}
            </h2>
          </div>

          <button
            type="button"
            aria-label="Close 3D Inspector"
            onClick={onClose}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div ref={mountRef} className="w-full h-[360px] bg-[#0c1230] cursor-grab active:cursor-grabbing" />

        <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0a0e26] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
            <Box className="w-4 h-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
            <span>Drag to rotate 360° · Scroll to zoom pinout &amp; PCB footprint</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoRotate((r) => !r)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 font-mono rounded-lg border ${
                autoRotate
                  ? 'bg-cyan-600 text-white border-cyan-600'
                  : 'bg-white dark:bg-[#182050] text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Spin: {autoRotate ? 'On' : 'Off'}</span>
            </button>

            <a
              href={product.shopeeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 font-medium text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors"
            >
              <span>Shopee VN</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

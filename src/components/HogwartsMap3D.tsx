import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { buildHogwartsWorld, HOGWARTS_LOCATIONS, MapLocationDef } from '../lib/hogwartsMapBuilder';
import { NotchedFrame } from './ArcaneUi';
import { deckAudio } from '../deck/audio';

interface HogwartsMap3DProps {
  onTravelToLocation: (locId: string) => void;
  onReturnHome: () => void;
}

interface FlightState {
  startTime: number;
  duration: number;
  fromPos: THREE.Vector3;
  toPos: THREE.Vector3;
  fromTarget: THREE.Vector3;
  toTarget: THREE.Vector3;
  arcLift: number;
}

const OVERVIEW_DESKTOP = {
  pos: new THREE.Vector3(-15, 30, 50),
  target: new THREE.Vector3(-1.0, 3.8, -0.5),
};

const OVERVIEW_MOBILE = {
  pos: new THREE.Vector3(-19, 37, 58),
  target: new THREE.Vector3(-1.0, 3.5, -0.5),
};

export const HogwartsMap3D: React.FC<HogwartsMap3DProps> = ({
  onTravelToLocation,
  onReturnHome,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const beaconRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const flightRef = useRef<FlightState | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [offMapHint, setOffMapHint] = useState<string | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const selectedLoc = HOGWARTS_LOCATIONS.find((l) => l.id === selectedId) || null;

  const flyTo = (toPos: THREE.Vector3, toTarget: THREE.Vector3, arcLift = 4.5, duration = 1150) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    flightRef.current = {
      startTime: performance.now(),
      duration,
      fromPos: cam.position.clone(),
      toPos: toPos.clone(),
      fromTarget: ctrl.target.clone(),
      toTarget: toTarget.clone(),
      arcLift,
    };
  };

  const selectLocation = (loc: MapLocationDef) => {
    deckAudio.playChime(580);
    setOffMapHint(null);
    setSelectedId(loc.id);
    flyTo(
      new THREE.Vector3(...loc.camPos),
      new THREE.Vector3(...loc.camTarget),
      4.2,
      1150
    );
  };

  const resetOverview = () => {
    deckAudio.playChime(460);
    setSelectedId(null);
    setOffMapHint(null);
    const isMob = window.innerWidth < 640;
    const ov = isMob ? OVERVIEW_MOBILE : OVERVIEW_DESKTOP;
    flyTo(ov.pos, ov.target, 5.5, 1100);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isMobileInit = width < 640;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(isMobileInit ? 45 : 38, width / height, 0.5, 240);
    const ovInit = isMobileInit ? OVERVIEW_MOBILE : OVERVIEW_DESKTOP;
    camera.position.copy(ovInit.pos);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(ovInit.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = true;
    controls.panSpeed = 0.72;
    controls.rotateSpeed = 0.75;
    controls.zoomSpeed = 0.85;
    controls.minDistance = 12;
    controls.maxDistance = 68;
    controls.minPolarAngle = 0.18;
    controls.maxPolarAngle = Math.PI * 0.455;
    controls.update();
    controlsRef.current = controls;

    // Cancel camera flight immediately if user drags/zooms manually
    const onControlStart = () => {
      flightRef.current = null;
    };
    controls.addEventListener('start', onControlStart);

    const world = buildHogwartsWorld(renderer);

    // Post-processing stack: MSAA HalfFloat target -> RenderPass -> UnrealBloomPass -> OutputPass
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rt = new THREE.WebGLRenderTarget(Math.max(1, Math.floor(width * dpr)), Math.max(1, Math.floor(height * dpr)), {
      type: THREE.HalfFloatType,
      samples: 4,
    });
    const composer = new EffectComposer(renderer, rt);
    composer.setPixelRatio(dpr);
    composer.setSize(width, height);
    composer.addPass(new RenderPass(world.scene, camera));
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.4, 0.55, 0.76);
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());

    // Raycaster for direct 3D landmark click/tap (ignoring orbit drags > 6px)
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(world.scene.children, true);
      for (const h of hits) {
        const locId = h.object.userData?.locationId as string | undefined;
        if (locId) {
          const found = HOGWARTS_LOCATIONS.find((l) => l.id === locId);
          if (found) {
            selectLocation(found);
          }
          break;
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.fov = w < 640 ? 45 : 38;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
      bloomPass.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Pre-allocated projection vectors (zero GC per frame)
    const projVec = new THREE.Vector3();
    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      // Smooth arced camera flight
      const fl = flightRef.current;
      if (fl) {
        const rawT = Math.min(1, (performance.now() - fl.startTime) / fl.duration);
        const ease = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
        camera.position.lerpVectors(fl.fromPos, fl.toPos, ease);
        camera.position.y += Math.sin(ease * Math.PI) * fl.arcLift;
        controls.target.lerpVectors(fl.fromTarget, fl.toTarget, ease);
        if (rawT >= 1) flightRef.current = null;
      }

      controls.update();
      world.update(elapsed, dt);
      composer.render();

      // Project all 10 fine-gold diamond beacons from 3D world coords to crisp screen coords
      const w = container.clientWidth;
      const h = container.clientHeight;
      for (const loc of HOGWARTS_LOCATIONS) {
        const el = beaconRefs.current[loc.id];
        if (!el) continue;
        projVec.set(loc.anchor[0], loc.anchor[1], loc.anchor[2]);
        projVec.project(camera);
        if (projVec.z > 1) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }
        const sx = (projVec.x * 0.5 + 0.5) * w;
        const sy = (-projVec.y * 0.5 + 0.5) * h;
        const inView = sx > 16 && sx < w - 16 && sy > 58 && sy < h - 78;
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
        el.style.opacity = inView ? '1' : '0';
        el.style.pointerEvents = inView ? 'auto' : 'none';
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', onControlStart);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      composer.dispose();
      rt.dispose();
      world.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div className="hl-map3d-fallback">
        <p>当前浏览器暂不支持 WebGL 3D 渲染。</p>
      </div>
    );
  }

  return (
    <div className="hl-map3d-wrap">
      {/* 3D WebGL Canvas Mount */}
      <div ref={mountRef} className="hl-map3d-canvas" />

      {/* Top Floating Compass Bar */}
      <div className="hl-map3d-hud-top">
        <div className="hl-map3d-compass-pills">
          <button type="button" className="hl-map3d-pill" onClick={onReturnHome}>
            <span className="hl-diamond hl-diamond--sm" />
            <span>家中 · 伦敦郊外</span>
          </button>
          <button
            type="button"
            className="hl-map3d-pill"
            onClick={() => {
              deckAudio.playChime(520);
              setSelectedId(null);
              setOffMapHint('对角巷位于伦敦查令十字路破釜酒吧后院，7 月 31 日随海格登门后启程前往。');
            }}
          >
            <span>对角巷</span>
          </button>
        </div>

        <button type="button" className="hl-map3d-reset" onClick={resetOverview}>
          <span>◎ 全景重置</span>
        </button>
      </div>

      {/* Subtle Drag Hint */}
      {!selectedLoc && !offMapHint && (
        <div className="hl-map3d-hint">拖拽旋转视角 · 滚轮/双指缩放 · 点击细金菱标探索霍格沃茨全境</div>
      )}

      {/* 10 Projected Fine-Gold Diamond Location Beacons */}
      <div className="hl-map3d-beacons" aria-label="霍格沃茨3D地标">
        {HOGWARTS_LOCATIONS.map((loc) => {
          const isActive = selectedId === loc.id;
          return (
            <button
              key={loc.id}
              ref={(el) => {
                beaconRefs.current[loc.id] = el;
              }}
              type="button"
              className={isActive ? 'hl-map3d-beacon hl-map3d-beacon--active' : 'hl-map3d-beacon'}
              onClick={() => selectLocation(loc)}
            >
              <span className="hl-map3d-beacon__gem" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18">
                  <polygon
                    points="12,2 22,12 12,22 2,12"
                    fill={isActive ? 'rgba(232, 208, 156, 0.28)' : 'rgba(11, 18, 25, 0.78)'}
                    stroke={isActive ? '#fff2cc' : '#c9a96e'}
                    strokeWidth={isActive ? '1.6' : '1.2'}
                  />
                  <polygon
                    points="12,7 17,12 12,17 7,12"
                    fill={isActive ? '#ffe6ad' : '#c9a96e'}
                  />
                </svg>
              </span>
              <span className="hl-map3d-beacon__label">{loc.name}</span>
            </button>
          );
        })}
      </div>

      {/* Off-Map Hint Toast */}
      {offMapHint && (
        <div className="hl-map3d-sheet">
          <NotchedFrame className="hl-map3d-card" active>
            <div className="hl-map3d-card__head">
              <div>
                <div className="hl-map3d-card__cat">LONDON · 离境坐标</div>
                <h3 className="hl-map3d-card__title">对角巷 · 破釜酒吧</h3>
              </div>
              <button type="button" className="hl-map3d-card__close" onClick={() => setOffMapHint(null)}>
                ×
              </button>
            </div>
            <p className="hl-map3d-card__desc">{offMapHint}</p>
            <div className="hl-map3d-card__actions">
              <button
                type="button"
                className="hl-map3d-travel-btn"
                onClick={() => {
                  deckAudio.playFanfare();
                  onTravelToLocation('diagon_alley');
                }}
              >
                <span>前往对角巷 · 进入探索</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </NotchedFrame>
        </div>
      )}

      {/* Bottom Stepped-Corner Selected Location Card */}
      {selectedLoc && (
        <div className="hl-map3d-sheet">
          <NotchedFrame className="hl-map3d-card" active>
            <div className="hl-map3d-card__head">
              <div>
                <div className="hl-map3d-card__cat">{selectedLoc.category}</div>
                <h3 className="hl-map3d-card__title">{selectedLoc.name}</h3>
              </div>
              <button type="button" className="hl-map3d-card__close" onClick={() => setSelectedId(null)}>
                ×
              </button>
            </div>
            <p className="hl-map3d-card__desc">{selectedLoc.desc}</p>
            <div className="hl-map3d-card__actions">
              <button
                type="button"
                className="hl-map3d-travel-btn"
                onClick={() => {
                  deckAudio.playFanfare();
                  onTravelToLocation(selectedLoc.id);
                }}
              >
                <span>前往此地 · 进入探索</span>
                <span aria-hidden="true">→</span>
              </button>
              <button type="button" className="hl-map3d-sub-btn" onClick={resetOverview}>
                返回全景
              </button>
            </div>
          </NotchedFrame>
        </div>
      )}
    </div>
  );
};

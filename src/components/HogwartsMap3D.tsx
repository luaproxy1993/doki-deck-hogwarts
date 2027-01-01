import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import {
  createHogwartsLukeGkiWorld,
  HOGWARTS_LOCATIONS,
  MapLocationDef,
} from '../lib/hogwartsLukeGkiWorld';
import { NotchedFrame } from './ArcaneUi';
import {
  ProgressionState,
  STAGE_META,
  isLocationUnlocked,
  getLocationLockReason,
} from '../data/progression';
import { deckAudio } from '../deck/audio';
import { AudioToggleButton } from './AudioToggleButton';

interface HogwartsMap3DProps {
  progression: ProgressionState;
  onTravelToLocation: (locId: string) => void;
  onReturnHome: () => void;
}

const LockSvg: React.FC<{ size?: number }> = ({ size = 12 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);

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
  pos: new THREE.Vector3(27, 26, 35),
  target: new THREE.Vector3(2.2, 7.6, 3.8),
};

const OVERVIEW_MOBILE = {
  pos: new THREE.Vector3(42, 42, 52),
  target: new THREE.Vector3(3.0, 6.0, 2.0),
};

export const HogwartsMap3D: React.FC<HogwartsMap3DProps> = ({
  progression,
  onTravelToLocation,
  onReturnHome,
}) => {
  const [previewAll, setPreviewAll] = useState(false);
  const canEnter = (locId: string) => previewAll || isLocationUnlocked(locId, progression);
  const diagonUnlocked = canEnter('diagon_alley');
  const mountRef = useRef<HTMLDivElement | null>(null);
  const beaconRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const flightRef = useRef<FlightState | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [offMapHint, setOffMapHint] = useState<string | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [loadPct, setLoadPct] = useState(0);
  const [modelReady, setModelReady] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const selectedLoc = HOGWARTS_LOCATIONS.find((l) => l.id === selectedId) || null;

  const flyTo = (toPos: THREE.Vector3, toTarget: THREE.Vector3, arcLift = 4.2, duration = 1150) => {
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
    deckAudio.playMapWhoosh();
    setOffMapHint(null);
    setSelectedId(loc.id);
    flyTo(
      new THREE.Vector3(...loc.camPos),
      new THREE.Vector3(...loc.camTarget),
      3.8,
      1150
    );
  };

  const resetOverview = () => {
    deckAudio.playMapWhoosh();
    setSelectedId(null);
    setOffMapHint(null);
    const isMob = window.innerWidth < 640;
    const ov = isMob ? OVERVIEW_MOBILE : OVERVIEW_DESKTOP;
    flyTo(ov.pos, ov.target, 5.0, 1100);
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
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(isMobileInit ? 46 : 38, width / height, 0.5, 320);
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
    controls.minDistance = 10;
    controls.maxDistance = 86;
    controls.minPolarAngle = 0.2;
    controls.maxPolarAngle = Math.PI * 0.445;
    controls.update();
    controlsRef.current = controls;

    const onControlStart = () => {
      flightRef.current = null;
    };
    controls.addEventListener('start', onControlStart);

    const world = createHogwartsLukeGkiWorld(renderer, {
      onProgress: (pct) => setLoadPct(pct),
      onLoaded: (stats) => {
        setModelReady(true);
        (window as unknown as Record<string, unknown>).__HOGWARTS_MAP_STATS__ = {
          ...stats,
          getRenderInfo: () => ({
            calls: renderer.info.render.calls,
            triangles: renderer.info.render.triangles,
            geometries: renderer.info.memory.geometries,
            textures: renderer.info.memory.textures,
          }),
          setCamera: (pos: [number, number, number], target: [number, number, number]) => {
            flightRef.current = null;
            camera.position.set(...pos);
            controls.target.set(...target);
            controls.update();
          },
        };
      },
      onError: () => setLoadError(true),
    });

    // MSAA EffectComposer with subtle twilight bloom
    const rt = new THREE.WebGLRenderTarget(width, height, {
      samples: 4,
      type: THREE.HalfFloatType,
    });
    const composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(world.scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.28,
      0.48,
      0.86
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());

    // Raycast clicks on 3D landmark gems (only when user clicks without dragging)
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(world.hitTargets, false);
      if (hits.length > 0) {
        const locId = hits[0].object.userData?.locationId as string | undefined;
        if (locId) {
          const found = HOGWARTS_LOCATIONS.find((l) => l.id === locId);
          if (found) selectLocation(found);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.fov = w < 640 ? 46 : 38;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
      bloomPass.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const projVec = new THREE.Vector3();
    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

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

      {/* Clean GLB Streaming Progress Overlay */}
      {!modelReady && !loadError && (
        <div className="hl-map3d-loading" role="status" aria-live="polite">
          <div className="hl-map3d-loading__box">
            <span className="hl-diamond hl-diamond--sm" />
            <span>正在载入霍格沃茨与周边高地 3D 模型{loadPct > 0 ? ` · ${loadPct}%` : '…'}</span>
          </div>
        </div>
      )}

      {loadError && (
        <div className="hl-map3d-loading" role="alert">
          <div className="hl-map3d-loading__box">
            <span>3D 地图模型加载失败，请刷新重试。</span>
          </div>
        </div>
      )}

      {/* Top Floating Compass Bar */}
      <div className="hl-map3d-hud-top">
        <div className="hl-map3d-compass-pills">
          <button type="button" className="hl-map3d-pill" onClick={onReturnHome}>
            <span className="hl-diamond hl-diamond--sm" />
            <span>家中 · 伦敦郊外</span>
          </button>
          <button
            type="button"
            className={diagonUnlocked ? 'hl-map3d-pill' : 'hl-map3d-pill hl-map3d-pill--locked'}
            onClick={() => {
              deckAudio.playChime(520);
              setSelectedId(null);
              setOffMapHint('对角巷位于伦敦查令十字路破釜酒吧后院，奥利凡德魔杖店、丽痕书店与摩金夫人长袍专卖店均在此处。');
            }}
          >
            {!diagonUnlocked && <LockSvg size={11} />}
            <span>对角巷</span>
          </button>
        </div>

        <div className="hl-map3d-hud-right">
          <button
            type="button"
            className={previewAll ? 'hl-map3d-reset hl-map3d-preview--on' : 'hl-map3d-reset hl-map3d-preview'}
            aria-pressed={previewAll}
            onClick={() => {
              deckAudio.playChime(previewAll ? 460 : 620);
              setPreviewAll((v) => !v);
            }}
            title="开启后可临时自由预览未解锁地点，关闭后恢复严格主线进度"
          >
            <span>{previewAll ? '全图预览 · 开' : '全图预览'}</span>
          </button>
          <button type="button" className="hl-map3d-reset" onClick={resetOverview}>
            <span>◎ 全景重置</span>
          </button>
          <AudioToggleButton />
        </div>
      </div>

      {/* Subtle Drag Hint + Current Story Stage */}
      {!selectedLoc && !offMapHint && (
        <div className="hl-map3d-hint">
          {STAGE_META[progression.storyStage].label} · 拖拽旋转视角 · 点击地标查看解锁进度
        </div>
      )}

      {/* 12 Projected Fine-Gold Diamond Location Beacons */}
      <div className="hl-map3d-beacons" aria-label="霍格沃茨3D地标">
        {HOGWARTS_LOCATIONS.map((loc) => {
          const isActive = selectedId === loc.id;
          const unlocked = canEnter(loc.id);
          return (
            <button
              key={loc.id}
              ref={(el) => {
                beaconRefs.current[loc.id] = el;
              }}
              type="button"
              className={
                'hl-map3d-beacon' +
                (isActive ? ' hl-map3d-beacon--active' : '') +
                (!unlocked ? ' hl-map3d-beacon--locked' : '')
              }
              onClick={() => selectLocation(loc)}
            >
              <span className="hl-map3d-beacon__gem" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18">
                  <polygon
                    points="12,2 22,12 12,22 2,12"
                    fill={
                      !unlocked
                        ? 'rgba(16, 22, 30, 0.82)'
                        : isActive
                        ? 'rgba(232, 208, 156, 0.28)'
                        : 'rgba(11, 18, 25, 0.78)'
                    }
                    stroke={!unlocked ? '#7a8290' : isActive ? '#fff2cc' : '#c9a96e'}
                    strokeWidth={isActive ? '1.6' : '1.2'}
                  />
                  {unlocked ? (
                    <polygon
                      points="12,7 17,12 12,17 7,12"
                      fill={isActive ? '#ffe6ad' : '#c9a96e'}
                    />
                  ) : (
                    <g stroke="#9ca4b0" strokeWidth="1.7" fill="none">
                      <rect x="9" y="11" width="6" height="4.5" rx="0.8" />
                      <path d="M10.3 11V9.5a1.7 1.7 0 0 1 3.4 0V11" />
                    </g>
                  )}
                </svg>
              </span>
              <span className="hl-map3d-beacon__label">
                {!unlocked && <LockSvg size={10} />}
                <span>{loc.name}</span>
              </span>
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
            {!diagonUnlocked && (
              <div className="hl-map3d-lock-notice">
                <LockSvg size={13} />
                <span>当前阶段未解锁：{getLocationLockReason('diagon_alley', progression)}</span>
              </div>
            )}
            <div className="hl-map3d-card__actions">
              <button
                type="button"
                className="hl-map3d-travel-btn"
                disabled={!diagonUnlocked}
                onClick={() => {
                  if (!diagonUnlocked) return;
                  deckAudio.playFanfare();
                  onTravelToLocation('diagon_alley');
                }}
              >
                <span>{diagonUnlocked ? '前往对角巷 · 进入探索' : '尚未解锁 · 完成家中启程后开放'}</span>
                {diagonUnlocked && <span aria-hidden="true">→</span>}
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
            {!canEnter(selectedLoc.id) && (
              <div className="hl-map3d-lock-notice">
                <LockSvg size={13} />
                <span>当前阶段未解锁：{getLocationLockReason(selectedLoc.id, progression)}</span>
              </div>
            )}
            <div className="hl-map3d-card__actions">
              <button
                type="button"
                className="hl-map3d-travel-btn"
                disabled={!canEnter(selectedLoc.id)}
                onClick={() => {
                  if (!canEnter(selectedLoc.id)) return;
                  deckAudio.playFanfare();
                  onTravelToLocation(selectedLoc.id);
                }}
              >
                <span>{canEnter(selectedLoc.id) ? '前往此地 · 进入探索' : '当前阶段未解锁'}</span>
                {canEnter(selectedLoc.id) && <span aria-hidden="true">→</span>}
              </button>
              <button type="button" className="hl-map3d-sub-btn" onClick={resetOverview}>
                返回全景
              </button>
            </div>
          </NotchedFrame>
        </div>
      )}

      {/* Subtle CC-BY-NC-SA 4.0 Attribution */}
      <div className="hl-map3d-credit">
        3D Map:{' '}
        <a
          href="https://sketchfab.com/3d-models/hogwarts-grounds-hogsmeade-harry-potter-books-b112f6e9f05c4230bb14078372432d3e"
          target="_blank"
          rel="noopener noreferrer"
        >
          LukeGki
        </a>{' '}
        (CC BY-NC-SA 4.0)
      </div>
    </div>
  );
};

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import {
  createBlackLakeMaterial,
  createHighlandTerrainMaterial,
  mountHogwartsLandmarks,
  MountedArchitectureHandle,
} from './hogwartsArchitecture';

export interface MapLocationDef {
  id: string;
  name: string;
  category: string;
  desc: string;
  status: string;
  deckCard?: 'narrative' | 'potions' | 'duel' | 'dorm' | 'forest';
  anchor: [number, number, number];
  camPos: [number, number, number];
  camTarget: [number, number, number];
}

// Calibrated to LukeGki's Scottish Highlands valley + our mounted Studio Tour miniature architecture
export const HOGWARTS_LOCATIONS: MapLocationDef[] = [
  {
    id: 'great_hall',
    name: '大礼堂',
    category: '城堡主群 · 中央高地',
    desc: '高耸的哥特扶壁、石砌花窗与铜绿尖顶钟楼俯瞰黑湖绝壁，四学院长桌与施了魔法的星穹天花板就藏在这座石砌礼堂之下。',
    status: '可前往探索',
    deckCard: 'narrative',
    anchor: [1.3, 11.1, 9.2],
    camPos: [13.5, 16.0, 21.5],
    camTarget: [0.8, 8.6, 8.9],
  },
  {
    id: 'astronomy_tower',
    name: '天文塔',
    category: '城堡主群 · 最高塔楼',
    desc: '霍格沃茨海拔最高的纤细尖塔，鎏金黄铜浑天仪在苏格兰高地的夜风中缓缓转动，辛尼斯塔教授常在此开设午夜观星课。',
    status: '可前往探索',
    deckCard: 'dorm',
    anchor: [3.2, 13.8, 7.6],
    camPos: [13.8, 18.2, 17.5],
    camTarget: [2.6, 10.6, 7.8],
  },
  {
    id: 'clock_tower',
    name: '钟楼与高架桥',
    category: '城堡西翼 · 钟楼庭院',
    desc: '古铜罗马数字钟盘在暮色中透出琥珀微光，六孔石拱高架桥跨越幽深峡谷，管理员费尔奇与洛丽丝夫人常在此巡逻。',
    status: '可前往探索',
    deckCard: 'narrative',
    anchor: [-3.9, 11.8, 9.5],
    camPos: [-13.5, 15.8, 20.5],
    camTarget: [-2.8, 8.8, 9.2],
  },
  {
    id: 'boathouse',
    name: '黑湖船屋',
    category: '黑湖岸畔 · 新生登陆点',
    desc: '紧贴花岗岩绝壁水面的木构船屋，提灯在墨蓝湖面上拖出碎金倒影，一年级新生随海格乘船渡湖后由此登岸。',
    status: '可前往探索',
    deckCard: 'narrative',
    anchor: [-3.9, 7.9, 4.9],
    camPos: [-13.8, 12.8, 14.5],
    camTarget: [-3.9, 6.6, 4.9],
  },
  {
    id: 'greenhouses',
    name: '草药学温室',
    category: '城堡东南翼 · 玻璃穹顶',
    desc: '三座维多利亚铸铁拱形玻璃温室依墙而建，透出温润翠绿与暖金微光，斯普劳特教授在此照料曼德拉草与魔鬼网。',
    status: '可前往探索',
    deckCard: 'potions',
    anchor: [4.6, 8.7, 12.6],
    camPos: [14.2, 13.6, 22.0],
    camTarget: [4.6, 7.1, 12.6],
  },
  {
    id: 'hagrid_hut',
    name: '海格小屋',
    category: '南坡草坪 · 禁林边沿',
    desc: '连体双圆石屋与尖顶石板瓦，烟囱冒着淡淡青烟，院外干石墙边堆满浑圆的橙色大南瓜，猎犬牙牙常在门口摇尾迎客。',
    status: '可前往探索',
    deckCard: 'forest',
    anchor: [8.5, 9.1, 11.4],
    camPos: [18.5, 13.8, 21.8],
    camTarget: [8.5, 7.2, 11.4],
  },
  {
    id: 'quidditch_pitch',
    name: '魁地奇球场',
    category: '东岸草场 · 竞技场',
    desc: '十二座深木维多利亚看台环绕下沉式绿茵草场，四学院纹章长旗迎风轻拂，两端矗立着六枚鎏金圆环球门。',
    status: '可前往探索',
    deckCard: 'duel',
    anchor: [12.4, 8.9, 1.0],
    camPos: [25.0, 15.2, 12.8],
    camTarget: [12.4, 7.2, 1.0],
  },
  {
    id: 'whomping_willow',
    name: '打人柳',
    category: '城堡外坪 · 独木空地',
    desc: '孤零零立在湖岸斜坡空地上的盘根古柳，扭曲粗枝在苏格兰夜风中不安地微微晃动，树根深处暗藏通往尖叫棚屋的密道。',
    status: '可前往探索',
    deckCard: 'forest',
    anchor: [5.5, 8.7, 5.6],
    camPos: [16.0, 13.8, 15.8],
    camTarget: [5.5, 7.0, 5.6],
  },
  {
    id: 'forbidden_forest',
    name: '禁林边缘',
    category: '南麓林海 · 禁区',
    desc: '数百棵三层幽暗苏格兰冷杉铺满南坡山谷，蜿蜒林径深处浮动着清冷银雾，马人费伦泽与独角兽隐没在林影之中。',
    status: '可前往探索',
    deckCard: 'forest',
    anchor: [3.8, 9.2, 21.5],
    camPos: [18.0, 16.5, 34.0],
    camTarget: [3.8, 7.2, 21.5],
  },
  {
    id: 'owlery',
    name: '猫头鹰棚屋',
    category: '西侧孤峰 · 塔楼',
    desc: '孤悬于城堡西南角峭壁上的圆石塔，暮色中仍有数只猫头鹰绕着塔檐盘旋起落，维系着魔法界的书信往来。',
    status: '可前往探索',
    deckCard: 'dorm',
    anchor: [-3.8, 11.1, 12.6],
    camPos: [-14.8, 15.2, 23.2],
    camTarget: [-3.8, 8.2, 12.6],
  },
  {
    id: 'hogsmeade',
    name: '霍格莫德村',
    category: '北谷小镇 · 巫师村落',
    desc: '全英国唯一的纯巫师村落，覆着微霜的石砌木屋沿山路排开，三把扫帚酒吧的窗格在夜色中透出暖黄灯光。',
    status: '三年级解锁 · 可远眺',
    deckCard: 'narrative',
    anchor: [11.0, 12.1, -31.0],
    camPos: [25.5, 20.5, -18.5],
    camTarget: [11.0, 10.2, -31.0],
  },
  {
    id: 'diagon_alley',
    name: '对角巷 · 伦敦特快',
    category: '霍格莫德车站 · 离境传送',
    desc: '从黑湖西岸的霍格莫德特快车站启程，搭乘猩红色霍格沃茨特快经国王十字车站直达伦敦对角巷，购置魔杖、课本与法袍。',
    status: '离境采购',
    deckCard: 'narrative',
    anchor: [-14.0, 8.7, -6.5],
    camPos: [-24.5, 15.0, 4.2],
    camTarget: [-14.0, 6.8, -6.5],
  },
];

export interface HogwartsWorldHandle {
  scene: THREE.Scene;
  hitTargets: THREE.Object3D[];
  update: (elapsed: number, dt: number) => void;
  dispose: () => void;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function createSkyDome(): THREE.Mesh {
  const skyGeo = new THREE.SphereGeometry(185, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTop: { value: new THREE.Color(0x091120) },
      uMid: { value: new THREE.Color(0x182844) },
      uHorizon: { value: new THREE.Color(0x2e3c54) },
      uGlow: { value: new THREE.Color(0x5a4c3e) },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTop;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uGlow;
      varying vec3 vWorldPos;
      void main() {
        vec3 d = normalize(vWorldPos);
        float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
        vec3 col = mix(uHorizon, uMid, smoothstep(0.46, 0.68, h));
        col = mix(col, uTop, smoothstep(0.64, 0.94, h));
        float sunHint = pow(max(0.0, dot(d, normalize(vec3(0.65, 0.14, 0.55)))), 5.0);
        col += uGlow * sunHint * 0.42;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(skyGeo, skyMat);
}

function createSoftGlowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255, 240, 196, 1)');
    grad.addColorStop(0.35, 'rgba(244, 206, 128, 0.62)');
    grad.addColorStop(1, 'rgba(244, 206, 128, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFireflies(glowTex: THREE.CanvasTexture): THREE.Points {
  const count = 95;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const t = (i * 2654435761) >>> 0;
    const r1 = (t % 1000) / 1000;
    const r2 = (((t * 1664525 + 1013904223) >>> 0) % 1000) / 1000;
    const r3 = (((t * 22695477 + 1) >>> 0) % 1000) / 1000;
    positions[i * 3] = (r1 - 0.5) * 54;
    positions[i * 3 + 1] = 7.6 + r2 * 7.8;
    positions[i * 3 + 2] = (r3 - 0.5) * 72;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: 0xf7d894,
    map: glowTex,
    size: 0.44,
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  return new THREE.Points(geo, mat);
}

/**
 * Flattens LukeGki's blobby low-poly castle/stadium/hut/tree bumps in world-space
 * while preserving the authentic Scottish Highlands valley, cliffs, and mountains.
 */
function sculptLukeGkiTerrain(geom: THREE.BufferGeometry, lakeY: number) {
  const pos = geom.attributes.position as THREE.BufferAttribute;
  const count = pos.count;

  // Coarse low-pass grid over the southern Forbidden Forest basin to erase tiny clay pine cones
  const fgMinX = -22, fgMaxX = 18, fgMinZ = 13, fgMaxZ = 44;
  const fgCols = 28, fgRows = 22;
  const fgSum = new Float32Array(fgCols * fgRows);
  const fgCnt = new Uint32Array(fgCols * fgRows);
  for (let i = 0; i < count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (x >= fgMinX && x < fgMaxX && z >= fgMinZ && z < fgMaxZ) {
      const c = Math.floor(((x - fgMinX) / (fgMaxX - fgMinX)) * fgCols);
      const r = Math.floor(((z - fgMinZ) / (fgMaxZ - fgMinZ)) * fgRows);
      const idx = r * fgCols + c;
      fgSum[idx] += y;
      fgCnt[idx] += 1;
    }
  }
  const fgAvg = new Float32Array(fgCols * fgRows);
  for (let k = 0; k < fgAvg.length; k++) {
    fgAvg[k] = fgCnt[k] > 0 ? fgSum[k] / fgCnt[k] : lakeY + 0.6;
  }

  // Elliptical flat-pad zones: [cx, cz, rx, rz, targetY, clampOnly]
  const pads: Array<[number, number, number, number, number, boolean]> = [
    // Castle promontory: erase LukeGki's blobby castle bumps & adjacent ridge completely
    [0.6, 9.6, 6.4, 5.9, lakeY + 0.88, true],
    // Quidditch Pitch plateau: erase clay stadium bump cleanly
    [12.4, 1.0, 3.6, 4.4, lakeY + 0.62, false],
    // Greenhouses terrace
    [4.6, 12.6, 2.7, 2.3, lakeY + 0.72, true],
    // Hagrid's Hut terrace
    [8.5, 11.4, 2.5, 2.5, lakeY + 0.72, true],
    // Owlery crag
    [-3.8, 12.6, 1.9, 1.9, lakeY + 1.35, true],
  ];

  for (let i = 0; i < count; i++) {
    const x = pos.getX(i);
    let y = pos.getY(i);
    const z = pos.getZ(i);

    // 1. Erase blobby architectural bumps at landmark pads
    for (const [cx, cz, rx, rz, targetY, clampOnly] of pads) {
      const dx = (x - cx) / rx;
      const dz = (z - cz) / rz;
      const d = Math.hypot(dx, dz);
      if (d < 1.0) {
        const w = 1.0 - smoothstep(0.58, 1.0, d);
        if (clampOnly) {
          if (y > targetY) {
            y = y + (targetY - y) * w;
          }
        } else {
          y = y + (targetY - y) * w;
        }
      }
    }

    // 2. Smooth out LukeGki's tiny clay tree spikes in the Forbidden Forest basin
    if (x >= fgMinX && x < fgMaxX && z >= fgMinZ && z < fgMaxZ) {
      const c = Math.min(fgCols - 1, Math.floor(((x - fgMinX) / (fgMaxX - fgMinX)) * fgCols));
      const r = Math.min(fgRows - 1, Math.floor(((z - fgMinZ) / (fgMaxZ - fgMinZ)) * fgRows));
      const localAvg = fgAvg[r * fgCols + c];
      if (y > localAvg + 0.22) {
        y = localAvg + (y - localAvg) * 0.25;
      }
    }

    pos.setY(i, y);
  }

  pos.needsUpdate = true;
  geom.computeVertexNormals();
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
}

/**
 * Rasterizes the world-space terrain geometry into a fast O(1) 2D heightfield sampler.
 */
function buildTerrainHeightSampler(geom: THREE.BufferGeometry, fallbackY: number): (x: number, z: number) => number {
  const minX = -35, maxX = 35, minZ = -52, maxZ = 52;
  const cols = 180, rows = 260;
  const grid = new Float32Array(cols * rows);
  grid.fill(-9999);

  const pos = geom.attributes.position as THREE.BufferAttribute;
  const index = geom.index;
  const triCount = index ? index.count / 3 : pos.count / 3;

  const toCol = (x: number) => ((x - minX) / (maxX - minX)) * (cols - 1);
  const toRow = (z: number) => ((z - minZ) / (maxZ - minZ)) * (rows - 1);

  for (let t = 0; t < triCount; t++) {
    const i0 = index ? index.getX(t * 3) : t * 3;
    const i1 = index ? index.getX(t * 3 + 1) : t * 3 + 1;
    const i2 = index ? index.getX(t * 3 + 2) : t * 3 + 2;

    const x0 = pos.getX(i0), y0 = pos.getY(i0), z0 = pos.getZ(i0);
    const x1 = pos.getX(i1), y1 = pos.getY(i1), z1 = pos.getZ(i1);
    const x2 = pos.getX(i2), y2 = pos.getY(i2), z2 = pos.getZ(i2);

    const cMin = Math.max(0, Math.floor(toCol(Math.min(x0, x1, x2))));
    const cMax = Math.min(cols - 1, Math.ceil(toCol(Math.max(x0, x1, x2))));
    const rMin = Math.max(0, Math.floor(toRow(Math.min(z0, z1, z2))));
    const rMax = Math.min(rows - 1, Math.ceil(toRow(Math.max(z0, z1, z2))));

    const det = (z1 - z2) * (x0 - x2) + (x2 - x1) * (z0 - z2);
    if (Math.abs(det) < 1e-7) continue;

    for (let r = rMin; r <= rMax; r++) {
      const gz = minZ + (r / (rows - 1)) * (maxZ - minZ);
      for (let c = cMin; c <= cMax; c++) {
        const gx = minX + (c / (cols - 1)) * (maxX - minX);
        const l0 = ((z1 - z2) * (gx - x2) + (x2 - x1) * (gz - z2)) / det;
        const l1 = ((z2 - z0) * (gx - x2) + (x0 - x2) * (gz - z2)) / det;
        const l2 = 1 - l0 - l1;
        if (l0 >= -0.02 && l1 >= -0.02 && l2 >= -0.02) {
          const hy = l0 * y0 + l1 * y1 + l2 * y2;
          const idx = r * cols + c;
          if (hy > grid[idx]) grid[idx] = hy;
        }
      }
    }
  }

  return (x: number, z: number) => {
    const fc = ((x - minX) / (maxX - minX)) * (cols - 1);
    const fr = ((z - minZ) / (maxZ - minZ)) * (rows - 1);
    const c0 = Math.max(0, Math.min(cols - 1, Math.floor(fc)));
    const r0 = Math.max(0, Math.min(rows - 1, Math.floor(fr)));
    const c1 = Math.min(cols - 1, c0 + 1);
    const r1 = Math.min(rows - 1, r0 + 1);
    const tx = Math.max(0, Math.min(1, fc - c0));
    const tz = Math.max(0, Math.min(1, fr - r0));

    const v00 = grid[r0 * cols + c0];
    const v10 = grid[r0 * cols + c1];
    const v01 = grid[r1 * cols + c0];
    const v11 = grid[r1 * cols + c1];
    if (v00 < -999 || v10 < -999 || v01 < -999 || v11 < -999) {
      const best = Math.max(v00, v10, v01, v11);
      return best > -999 ? best : fallbackY;
    }
    const a = v00 * (1 - tx) + v10 * tx;
    const b = v01 * (1 - tx) + v11 * tx;
    return a * (1 - tz) + b * tz;
  };
}

export function createHogwartsLukeGkiWorld(
  renderer: THREE.WebGLRenderer,
  callbacks?: {
    onProgress?: (pct: number) => void;
    onLoaded?: (stats: { triangles: number; meshes: number }) => void;
    onError?: (err: unknown) => void;
  }
): HogwartsWorldHandle {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0f1a2b);
  scene.fog = new THREE.FogExp2(0x0f1a2b, 0.0102);

  const skyDome = createSkyDome();
  scene.add(skyDome);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(createSkyDome());
  const envRT = pmrem.fromScene(envScene, 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.68;
  pmrem.dispose();

  const hemi = new THREE.HemisphereLight(0xa9c8f0, 0x262420, 1.05);
  scene.add(hemi);

  const moonKey = new THREE.DirectionalLight(0xffe4be, 2.05);
  moonKey.position.set(42, 46, 30);
  moonKey.castShadow = true;
  moonKey.shadow.mapSize.set(2048, 2048);
  moonKey.shadow.camera.near = 10;
  moonKey.shadow.camera.far = 160;
  moonKey.shadow.camera.left = -46;
  moonKey.shadow.camera.right = 46;
  moonKey.shadow.camera.top = 52;
  moonKey.shadow.camera.bottom = -52;
  moonKey.shadow.bias = -0.0005;
  moonKey.shadow.normalBias = 0.03;
  scene.add(moonKey);

  const highlandRim = new THREE.DirectionalLight(0x6d98d8, 0.85);
  highlandRim.position.set(-46, 30, -40);
  scene.add(highlandRim);

  // Warm golden candle/lantern point lights at castle, village & key landmarks
  const warmLights: THREE.PointLight[] = [];
  const warmSpots: Array<[number, number, number, number, number]> = [
    [1.2, 11.4, 9.0, 4.2, 24],
    [-3.4, 8.2, 6.9, 1.8, 12],
    [4.6, 8.6, 12.6, 1.6, 12],
    [8.5, 9.0, 11.4, 1.8, 14],
    [12.4, 9.2, 1.0, 2.0, 16],
    [11.0, 12.2, -31.0, 2.6, 22],
    [-14.0, 8.5, -6.5, 1.6, 14],
  ];
  for (const [x, y, z, intensity, dist] of warmSpots) {
    const pt = new THREE.PointLight(0xffb454, intensity, dist, 1.6);
    pt.position.set(x, y, z);
    scene.add(pt);
    warmLights.push(pt);
  }

  const glowTex = createSoftGlowTexture();
  const hitTargets: THREE.Object3D[] = [];
  const hitGeo = new THREE.SphereGeometry(0.95, 8, 6);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });

  for (const loc of HOGWARTS_LOCATIONS) {
    const hit = new THREE.Mesh(hitGeo, hitMat);
    hit.position.set(loc.anchor[0], loc.anchor[1] - 0.5, loc.anchor[2]);
    hit.userData.locationId = loc.id;
    scene.add(hit);
    hitTargets.push(hit);
  }

  const fireflies = createFireflies(glowTex);
  scene.add(fireflies);

  // Deep twilight highland mist floor skirt so outer edges blend seamlessly
  const skirtGeo = new THREE.CircleGeometry(175, 48);
  const skirtMat = new THREE.MeshStandardMaterial({
    color: 0x0d1726,
    roughness: 0.96,
    metalness: 0.04,
  });
  const skirt = new THREE.Mesh(skirtGeo, skirtMat);
  skirt.rotation.x = -Math.PI / 2;
  skirt.position.y = 0.05;
  scene.add(skirt);

  let disposed = false;
  let loadedModel: THREE.Group | null = null;
  let terrainMatHandle: { material: THREE.MeshStandardMaterial; dispose: () => void } | null = null;
  let lakeMatHandle: { material: THREE.MeshStandardMaterial; waterBump: THREE.CanvasTexture; dispose: () => void } | null = null;
  let archHandle: MountedArchitectureHandle | null = null;

  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('/draco/');
  const gltfLoader = new GLTFLoader();
  gltfLoader.setDRACOLoader(dracoLoader);

  gltfLoader.load(
    '/assets/models/hogwarts_grounds_lukegki.glb',
    (gltf) => {
      if (disposed) return;
      const model = gltf.scene;

      const rawBox = new THREE.Box3().setFromObject(model);
      const rawSize = rawBox.getSize(new THREE.Vector3());
      const rawCenter = rawBox.getCenter(new THREE.Vector3());
      const scale = 100 / Math.max(rawSize.x, rawSize.z);
      model.scale.setScalar(scale);
      model.position.set(
        -rawCenter.x * scale,
        -rawBox.min.y * scale,
        -rawCenter.z * scale
      );
      model.updateMatrixWorld(true);

      let terrainMesh: THREE.Mesh | null = null;
      let lakeMesh: THREE.Mesh | null = null;

      model.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        const origMat = obj.material as THREE.MeshStandardMaterial | undefined;
        if (origMat && !origMat.map) {
          lakeMesh = obj;
        } else {
          terrainMesh = obj;
        }
      });

      // Bake world transforms into both geometries so vertex coordinates are directly in world space
      const worldGroup = new THREE.Group();
      let lakeY = 6.2;

      if (lakeMesh) {
        const lm = lakeMesh as THREE.Mesh;
        const lakeGeo = lm.geometry.clone();
        lakeGeo.applyMatrix4(lm.matrixWorld);
        lakeGeo.computeBoundingBox();
        if (lakeGeo.boundingBox) {
          lakeY = lakeGeo.boundingBox.max.y;
        }
        lakeMatHandle = createBlackLakeMaterial();
        const bakedLake = new THREE.Mesh(lakeGeo, lakeMatHandle.material);
        bakedLake.receiveShadow = true;
        worldGroup.add(bakedLake);
      }

      let sampleY = (_x: number, _z: number) => lakeY + 0.8;

      if (terrainMesh) {
        const tm = terrainMesh as THREE.Mesh;
        const terrainGeo = tm.geometry.clone();
        terrainGeo.applyMatrix4(tm.matrixWorld);

        // 1. Sculpt & flatten LukeGki's blobby castle/stadium/hut/tree bumps cleanly
        sculptLukeGkiTerrain(terrainGeo, lakeY);

        // 2. Build fast O(1) exact terrain height sampler for all mounted architecture & 380 pines
        sampleY = buildTerrainHeightSampler(terrainGeo, lakeY - 1.0);

        // 3. Apply crisp high-res world-space procedural PBR Scottish Highland material
        terrainMatHandle = createHighlandTerrainMaterial(lakeY);
        const bakedTerrain = new THREE.Mesh(terrainGeo, terrainMatHandle.material);
        bakedTerrain.castShadow = true;
        bakedTerrain.receiveShadow = true;
        worldGroup.add(bakedTerrain);
      }

      // Dispose original GLB materials & textures immediately to free GPU memory
      model.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const mat of mats) {
            if (!mat) continue;
            for (const v of Object.values(mat)) {
              if (v && typeof v === 'object' && 'isTexture' in v) {
                (v as THREE.Texture).dispose();
              }
            }
            mat.dispose();
          }
        }
      });

      loadedModel = worldGroup;
      scene.add(worldGroup);

      // 4. Mount our high-detail Studio Tour Hogwarts Castle & all surrounding landmarks onto LukeGki's landform!
      archHandle = mountHogwartsLandmarks(scene, sampleY, lakeY, hitTargets);

      // Count total scene triangles & meshes for verification stats
      let triangles = 0;
      let meshes = 0;
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.visible) {
          meshes += 1;
          const geom = obj.geometry as THREE.BufferGeometry;
          const baseTris = geom.index
            ? Math.round(geom.index.count / 3)
            : Math.round((geom.attributes.position?.count || 0) / 3);
          triangles += obj instanceof THREE.InstancedMesh ? baseTris * obj.count : baseTris;
        }
      });

      callbacks?.onProgress?.(100);
      callbacks?.onLoaded?.({ triangles, meshes });
    },
    (xhr) => {
      if (disposed) return;
      if (xhr.total > 0) {
        const pct = Math.min(99, Math.round((xhr.loaded / xhr.total) * 100));
        callbacks?.onProgress?.(pct);
      }
    },
    (err) => {
      if (disposed) return;
      console.error('[HogwartsMap3D] Failed to load LukeGki GLB:', err);
      callbacks?.onError?.(err);
    }
  );

  const update = (elapsed: number, dt: number) => {
    for (let i = 0; i < warmLights.length; i++) {
      const baseInt = warmSpots[i][3];
      warmLights[i].intensity = baseInt * (0.94 + Math.sin(elapsed * 3.1 + i * 1.7) * 0.06);
    }
    fireflies.rotation.y = elapsed * 0.012;
    if (lakeMatHandle) {
      lakeMatHandle.waterBump.offset.x = elapsed * 0.008;
      lakeMatHandle.waterBump.offset.y = elapsed * 0.005;
    }
    archHandle?.update(elapsed, dt);
  };

  const dispose = () => {
    disposed = true;
    dracoLoader.dispose();
    envRT.dispose();
    skyDome.geometry.dispose();
    (skyDome.material as THREE.Material).dispose();
    glowTex.dispose();
    hitGeo.dispose();
    hitMat.dispose();
    fireflies.geometry.dispose();
    (fireflies.material as THREE.Material).dispose();
    skirtGeo.dispose();
    skirtMat.dispose();
    archHandle?.dispose();
    terrainMatHandle?.dispose();
    lakeMatHandle?.dispose();
    if (loadedModel) {
      scene.remove(loadedModel);
      loadedModel.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry?.dispose();
        }
      });
    }
  };

  return { scene, hitTargets, update, dispose };
}

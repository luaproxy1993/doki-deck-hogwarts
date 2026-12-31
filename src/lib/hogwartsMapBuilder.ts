import * as THREE from 'three';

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

export const HOGWARTS_LOCATIONS: MapLocationDef[] = [
  {
    id: 'great_hall',
    name: '大礼堂',
    category: '城堡主群 · 中央高地',
    desc: '高耸的哥特扶壁与拱形彩窗在暮色中透出琥珀烛火，四个学院的长桌与施了魔法的天花板就藏在这座石砌礼堂之下。',
    status: '可前往探索',
    deckCard: 'narrative',
    anchor: [0.5, 11.2, -5.2],
    camPos: [-11, 14.5, 7.5],
    camTarget: [0.5, 7.6, -5.5],
  },
  {
    id: 'astronomy_tower',
    name: '天文塔',
    category: '城堡主群 · 最高塔楼',
    desc: '霍格沃茨海拔最高的尖塔，塔顶鎏金黄铜浑天仪在苏格兰高地的夜风中缓缓转动，可俯瞰整片黑湖与禁林。',
    status: '可前往探索',
    deckCard: 'dorm',
    anchor: [4.6, 17.6, -8.8],
    camPos: [16.5, 20.5, 3.5],
    camTarget: [4.2, 12.2, -8.5],
  },
  {
    id: 'boathouse',
    name: '黑湖船屋',
    category: '黑湖岸畔 · 新生登陆点',
    desc: '紧贴绝壁水面的木构船屋，提灯在墨绿湖面上拖出碎金倒影，一年级新生正是从这里乘小船初见城堡。',
    status: '可前往探索',
    deckCard: 'narrative',
    anchor: [-10.2, 2.4, 3.2],
    camPos: [-20.5, 8.2, 14.5],
    camTarget: [-9.8, 1.5, 2.8],
  },
  {
    id: 'greenhouses',
    name: '草药学温室',
    category: '城堡东翼 · 玻璃穹顶',
    desc: '三座维多利亚铸铁拱形玻璃温室依墙而建，透出温润的翠绿与暖金微光，曼德拉草与毒触手都在里面生长。',
    status: '可前往探索',
    deckCard: 'potions',
    anchor: [10.4, 6.9, -4.6],
    camPos: [21.5, 12.2, 5.0],
    camTarget: [10.0, 5.2, -4.6],
  },
  {
    id: 'hagrid_hut',
    name: '海格小屋',
    category: '南坡草坪 · 禁林边沿',
    desc: '连体双圆石屋与尖顶石板瓦，烟囱冒着淡淡青烟，院外石墙边堆满浑圆的橙色大南瓜与稻草人。',
    status: '可前往探索',
    deckCard: 'forest',
    anchor: [13.5, 5.8, 7.2],
    camPos: [23.0, 11.2, 18.5],
    camTarget: [13.2, 3.6, 7.0],
  },
  {
    id: 'quidditch_pitch',
    name: '魁地奇球场',
    category: '西南草场 · 竞技场',
    desc: '十二座绘有四学院旗帜的高耸木质看台环绕椭圆形绿茵草皮，两端矗立着六枚纤细的金色圆环球门。',
    status: '可前往探索',
    deckCard: 'duel',
    anchor: [-13.5, 5.6, 15.2],
    camPos: [-26.5, 14.8, 28.5],
    camTarget: [-13.5, 2.6, 15.0],
  },
  {
    id: 'whomping_willow',
    name: '打人柳',
    category: '城堡南麓 · 独木空地',
    desc: '孤零零立在斜坡空地上的扭曲古柳，粗壮嶙峋的枝干在暮风里不安地微微晃动，树根深处暗藏密道。',
    status: '可前往探索',
    deckCard: 'forest',
    anchor: [5.4, 5.4, 11.4],
    camPos: [13.5, 10.2, 22.0],
    camTarget: [5.2, 3.0, 11.2],
  },
  {
    id: 'forbidden_forest',
    name: '禁林边缘',
    category: '东北部山脊 · 禁区',
    desc: '数百棵高大幽暗的苏格兰冷杉与云杉层层叠叠铺满山脊，林间终年浮动着一层清冷的银色薄雾。',
    status: '可前往探索',
    deckCard: 'forest',
    anchor: [22.8, 8.2, -2.5],
    camPos: [32.0, 16.5, 13.0],
    camTarget: [21.0, 5.5, -3.5],
  },
  {
    id: 'owlery',
    name: '猫头鹰棚屋',
    category: '西侧孤峰 · 塔楼',
    desc: '孤悬于西面礁石绝壁上的残顶圆石塔，暮色中仍有数只猫头鹰绕着塔檐盘旋起落，维系着魔法界的书信往来。',
    status: '可前往探索',
    deckCard: 'dorm',
    anchor: [-18.8, 10.8, -8.2],
    camPos: [-30.0, 15.5, 3.5],
    camTarget: [-18.8, 7.6, -8.2],
  },
  {
    id: 'hogsmeade',
    name: '霍格莫德村',
    category: '北谷小镇 · 列车高架',
    desc: '全英国唯一的纯巫师村落，歪斜的石砌木屋屋顶覆着微霜、窗格透出暖黄灯光，不远处拱形铁路高架正有蒸汽光点驶过。',
    status: '三年级解锁 · 可远眺',
    deckCard: 'narrative',
    anchor: [-15.8, 6.2, -23.5],
    camPos: [-28.5, 15.0, -10.0],
    camTarget: [-15.5, 3.6, -23.5],
  },
];

// Deterministic seeded PRNG so procedural textures & forest are identical every load
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2D(ix: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise2D(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2D(ix, iz);
  const b = hash2D(ix + 1, iz);
  const c = hash2D(ix, iz + 1);
  const d = hash2D(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm(x: number, z: number, octaves = 4): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * (valueNoise2D(x * freq, z * freq) * 2 - 1);
    freq *= 2.04;
    amp *= 0.48;
  }
  return val;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/** Continuous sculpted Scottish Highland terrain heightfield (Black Lake at y = 0) */
export function getTerrainY(x: number, z: number): number {
  // Base rolling Highland hills
  let h = 1.6 + fbm(x * 0.045, z * 0.045, 4) * 2.1 + fbm(x * 0.11 + 4.3, z * 0.11 - 2.1, 3) * 0.55;

  // Dramatic northern & eastern mountain backdrop behind Forbidden Forest & Hogsmeade
  const northRidge = smoothstep(-18, -38, z) * 11.5;
  const eastRidge = smoothstep(20, 42, x) * 9.5;
  const farWestRidge = smoothstep(-24, -42, x) * 6.5;
  h += (northRidge + eastRidge + farWestRidge) * (0.65 + 0.55 * Math.max(0, fbm(x * 0.06, z * 0.06, 3) + 0.5));

  // Carve the Black Lake basin on the south-west & front-center
  const dLake1 = Math.hypot((x + 8.5) / 14.5, (z - 3.5) / 10.5);
  const dLake2 = Math.hypot((x + 1.5) / 11.5, (z - 8.5) / 7.5);
  const dLake3 = Math.hypot((x + 21.0) / 11.5, (z - 4.0) / 9.5);
  const lakeMask = Math.max(
    1 - smoothstep(0.55, 1.12, dLake1),
    1 - smoothstep(0.45, 1.05, dLake2),
    1 - smoothstep(0.5, 1.1, dLake3)
  );
  h = h * (1 - lakeMask) + -2.6 * lakeMask;

  // Hogwarts Castle rocky crag promontory (steep granite plateau overlooking Black Lake)
  const dCastle = Math.hypot((x - 1.2) / 9.8, (z + 6.8) / 7.4);
  const castleMask = 1 - smoothstep(0.58, 1.12, dCastle);
  h = h * (1 - castleMask) + 5.2 * castleMask;

  // Herbology Greenhouse terrace on eastern castle shoulder
  const dGreen = Math.hypot((x - 10.2) / 4.2, (z + 4.8) / 3.8);
  const greenMask = 1 - smoothstep(0.55, 1.15, dGreen);
  h = h * (1 - greenMask) + 4.0 * greenMask;

  // Owlery isolated western rocky crag
  const dOwl = Math.hypot((x + 18.8) / 4.2, (z + 8.2) / 4.2);
  const owlMask = 1 - smoothstep(0.45, 1.05, dOwl);
  h = h * (1 - owlMask) + 5.6 * owlMask;

  // Quidditch Pitch level recessed oval turf stadium
  const dQuid = Math.hypot((x + 13.5) / 7.2, (z - 15.2) / 5.4);
  const quidMask = 1 - smoothstep(0.68, 1.12, dQuid);
  h = h * (1 - quidMask) + 1.65 * quidMask;

  // Hagrid's Hut gentle mossy slope
  const dHagrid = Math.hypot((x - 13.5) / 5.6, (z - 7.0) / 5.2);
  const hagridMask = 1 - smoothstep(0.55, 1.15, dHagrid);
  h = h * (1 - hagridMask) + 2.4 * hagridMask;

  // Whomping Willow clearing
  const dWillow = Math.hypot((x - 5.4) / 3.6, (z - 11.4) / 3.6);
  const willowMask = 1 - smoothstep(0.55, 1.15, dWillow);
  h = h * (1 - willowMask) + 1.9 * willowMask;

  // Hogsmeade Village nestled in scenic northern valley
  const dHogs = Math.hypot((x + 15.8) / 8.8, (z + 23.5) / 6.8);
  const hogsMask = 1 - smoothstep(0.55, 1.15, dHogs);
  h = h * (1 - hogsMask) + 2.35 * hogsMask;

  // Gentle circular island dropoff at outer boundary so horizon blends into twilight fog
  const distEdge = Math.hypot(x, z);
  if (distEdge > 38) {
    h -= smoothstep(38, 52, distEdge) * 4.5;
  }

  return h;
}

function makeCanvasTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeatX = 1,
  repeatY = 1,
  isColor = true
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createMaterialLibrary() {
  const rng = mulberry32(19910731);

  // 1. Weathered Scottish Highland granite / ashlar masonry
  const stoneMap = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#6f675b';
    ctx.fillRect(0, 0, w, h);
    const rows = 16;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 6 + Math.floor(rng() * 3);
      let x = (r % 2) * -14;
      for (let c = 0; c <= cols + 1; c++) {
        const bw = (w / cols) * (0.85 + rng() * 0.3);
        const shade = 92 + Math.floor(rng() * 36);
        const warm = Math.floor(rng() * 14);
        ctx.fillStyle = `rgb(${shade + warm}, ${shade + Math.floor(warm * 0.6)}, ${shade - 8})`;
        ctx.fillRect(x + 1, r * rh + 1, bw - 2, rh - 2);
        // Subtle moss / weathering streaks
        if (rng() > 0.72) {
          ctx.fillStyle = 'rgba(42, 48, 36, 0.24)';
          ctx.fillRect(x + 2, r * rh + 1, bw - 4, rh * 0.45);
        }
        x += bw;
      }
      ctx.fillStyle = 'rgba(26, 24, 21, 0.42)';
      ctx.fillRect(0, r * rh, w, 1.3);
    }
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(255,248,235,0.06)' : 'rgba(18,16,14,0.09)';
      ctx.fillRect(rng() * w, rng() * h, 2, 2);
    }
  }, 2, 2, true);

  const stoneBump = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    const rows = 16;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(0, r * rh, w, 1.5);
      for (let c = 0; c < 8; c++) {
        ctx.fillStyle = rng() > 0.5 ? '#9c9c9c' : '#6c6c6c';
        ctx.fillRect(c * (w / 8) + 2, r * rh + 2, w / 8 - 3, rh - 3);
      }
    }
  }, 2, 2, false);

  // 2. Welsh dark blue-grey slate roof shingles
  const slateMap = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#222c38';
    ctx.fillRect(0, 0, w, h);
    const rows = 20;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 12;
      const bw = w / cols;
      const off = (r % 2) * (bw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const v = 30 + Math.floor(rng() * 20);
        ctx.fillStyle = `rgb(${v}, ${v + 10}, ${v + 20})`;
        ctx.fillRect(c * bw + off + 1, r * rh + 1, bw - 1.5, rh - 1.5);
      }
      ctx.fillStyle = 'rgba(8, 12, 18, 0.55)';
      ctx.fillRect(0, r * rh, w, 1.2);
    }
  }, 2, 2, true);

  // 3. Glowing Gothic stained-glass windows (warm amber candlelight)
  const windowMap = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#5c554a';
    ctx.fillRect(0, 0, w, h);
    const cols = 4;
    const rows = 2;
    const cw = w / cols;
    const ch = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = c * cw + cw * 0.5;
        const topY = r * ch + 18;
        const winW = cw * 0.46;
        const winH = ch * 0.68;
        // Stone recess
        ctx.fillStyle = '#241e18';
        ctx.beginPath();
        ctx.arc(cx, topY + winW * 0.5, winW * 0.54, Math.PI, 0);
        ctx.lineTo(cx + winW * 0.54, topY + winH);
        ctx.lineTo(cx - winW * 0.54, topY + winH);
        ctx.closePath();
        ctx.fill();
        // Warm amber glow glass
        const grad = ctx.createLinearGradient(cx, topY, cx, topY + winH);
        grad.addColorStop(0, '#ffd480');
        grad.addColorStop(0.55, '#f2a949');
        grad.addColorStop(1, '#b86824');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, topY + winW * 0.5, winW * 0.44, Math.PI, 0);
        ctx.lineTo(cx + winW * 0.44, topY + winH - 3);
        ctx.lineTo(cx - winW * 0.44, topY + winH - 3);
        ctx.closePath();
        ctx.fill();
        // Mullion tracery
        ctx.strokeStyle = '#2c2319';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, topY + 2);
        ctx.lineTo(cx, topY + winH - 3);
        ctx.moveTo(cx - winW * 0.44, topY + winH * 0.52);
        ctx.lineTo(cx + winW * 0.44, topY + winH * 0.52);
        ctx.stroke();
      }
    }
  }, 1, 1, true);

  const windowEmissive = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);
    const cols = 4;
    const rows = 2;
    const cw = w / cols;
    const ch = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = c * cw + cw * 0.5;
        const topY = r * ch + 18;
        const winW = cw * 0.44;
        const winH = ch * 0.66;
        ctx.fillStyle = '#ffbe5c';
        ctx.beginPath();
        ctx.arc(cx, topY + winW * 0.5, winW * 0.42, Math.PI, 0);
        ctx.lineTo(cx + winW * 0.42, topY + winH - 4);
        ctx.lineTo(cx - winW * 0.42, topY + winH - 4);
        ctx.closePath();
        ctx.fill();
      }
    }
  }, 1, 1, true);

  // 4. Water ripple bump/normal texture
  const waterBump = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      const rx = rng() * w;
      const ry = rng() * h;
      const rw = 14 + rng() * 34;
      const rh = 3 + rng() * 6;
      const g = ctx.createRadialGradient(rx, ry, 1, rx, ry, rw * 0.5);
      g.addColorStop(0, rng() > 0.5 ? 'rgba(215,215,215,0.28)' : 'rgba(55,55,55,0.28)');
      g.addColorStop(1, 'rgba(128,128,128,0)');
      ctx.fillStyle = g;
      ctx.save();
      ctx.translate(rx, ry);
      ctx.scale(1, rh / rw);
      ctx.beginPath();
      ctx.arc(0, 0, rw * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }, 9, 9, false);

  // 5. Terrain micro-detail bump
  const terrainBump = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 3200; i++) {
      const v = 90 + Math.floor(rng() * 80);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(rng() * w, rng() * h, 2 + rng() * 3, 2 + rng() * 3);
    }
  }, 16, 16, false);

  const stone = new THREE.MeshStandardMaterial({
    map: stoneMap,
    bumpMap: stoneBump,
    bumpScale: 0.14,
    roughness: 0.86,
    metalness: 0.04,
  });

  const stoneDark = new THREE.MeshStandardMaterial({
    map: stoneMap,
    bumpMap: stoneBump,
    bumpScale: 0.18,
    color: new THREE.Color('#7f786d'),
    roughness: 0.9,
    metalness: 0.04,
  });

  const slate = new THREE.MeshStandardMaterial({
    map: slateMap,
    bumpMap: stoneBump,
    bumpScale: 0.08,
    roughness: 0.56,
    metalness: 0.18,
  });

  const castleWindows = new THREE.MeshStandardMaterial({
    map: windowMap,
    emissiveMap: windowEmissive,
    emissive: new THREE.Color('#ffb95a'),
    emissiveIntensity: 1.55,
    roughness: 0.78,
    metalness: 0.06,
  });

  const brass = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#d8b36a'),
    roughness: 0.3,
    metalness: 0.86,
  });

  const warmGlow = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffe0a0'),
    emissive: new THREE.Color('#ffb54a'),
    emissiveIntensity: 2.2,
    roughness: 0.4,
  });

  const timber = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#4a3525'),
    roughness: 0.88,
    metalness: 0.04,
  });

  const greenhouseGlass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#8ec9b0'),
    emissive: new THREE.Color('#3c7a57'),
    emissiveIntensity: 0.52,
    roughness: 0.14,
    metalness: 0.08,
    transmission: 0.45,
    transparent: true,
    opacity: 0.84,
  });

  const water = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#18465c'),
    bumpMap: waterBump,
    bumpScale: 0.14,
    roughness: 0.08,
    metalness: 0.38,
    envMapIntensity: 2.35,
  });

  return {
    stone,
    stoneDark,
    slate,
    castleWindows,
    brass,
    warmGlow,
    timber,
    greenhouseGlass,
    water,
    waterBump,
    terrainBump,
  };
}

function tagLocation(obj: THREE.Object3D, locationId: string) {
  obj.traverse((child) => {
    child.userData.locationId = locationId;
  });
}

export interface BuiltHogwartsScene {
  scene: THREE.Scene;
  update: (elapsed: number, dt: number) => void;
  dispose: () => void;
}

export function buildHogwartsWorld(renderer: THREE.WebGLRenderer): BuiltHogwartsScene {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x1d2e44, 0.0082);

  const mats = createMaterialLibrary();
  const disposables: { dispose: () => void }[] = [];
  const rng = mulberry32(421991);

  // ---------- 1. TWILIGHT HIGHLAND SKY DOME + PMREM ENVIRONMENT ----------
  const skyGeo = new THREE.SphereGeometry(140, 32, 24);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uZenith: { value: new THREE.Color('#10203a') },
      uMid: { value: new THREE.Color('#2c486b') },
      uHorizon: { value: new THREE.Color('#cf976d') },
      uSunDir: { value: new THREE.Vector3(-0.68, 0.26, 0.42).normalize() },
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
      uniform vec3 uZenith;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uSunDir;
      varying vec3 vWorldPos;
      void main() {
        vec3 d = normalize(vWorldPos);
        float h = clamp(d.y * 1.45, 0.0, 1.0);
        vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.28, h));
        col = mix(col, uZenith, smoothstep(0.22, 0.85, h));
        float sunAmt = max(dot(d, uSunDir), 0.0);
        col += vec3(1.0, 0.72, 0.44) * pow(sunAmt, 14.0) * 0.48;
        col += vec3(1.0, 0.85, 0.62) * pow(sunAmt, 96.0) * 0.55;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyDome);

  // Bake PMREM environment map directly from the twilight sky for authentic water & slate reflections
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(skyGeo, skyMat));
  const envRT = pmrem.fromScene(envScene, 0.04);
  scene.environment = envRT.texture;
  pmrem.dispose();
  disposables.push(envRT);

  // ---------- 2. LIGHTING (One Shadow-Casting Low Twilight Sun + Restrained Practicals) ----------
  const hemi = new THREE.HemisphereLight(0x88b0e0, 0x2c3d2e, 0.96);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffc98c, 2.55);
  sun.position.set(-38, 26, 22);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 6;
  sun.shadow.camera.far = 115;
  sun.shadow.camera.left = -42;
  sun.shadow.camera.right = 42;
  sun.shadow.camera.top = 42;
  sun.shadow.camera.bottom = -42;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.08;
  scene.add(sun);

  // Cool moonlight rim from opposite high angle for crisp gothic silhouette separation
  const rimLight = new THREE.DirectionalLight(0x86b2e8, 0.85);
  rimLight.position.set(32, 24, -26);
  scene.add(rimLight);

  // Warm practical point lights (physical decay = 2)
  const addPractical = (x: number, y: number, z: number, color: number, intensity: number, dist: number) => {
    const pt = new THREE.PointLight(color, intensity, dist, 2);
    pt.position.set(x, y, z);
    scene.add(pt);
  };
  addPractical(0.5, 9.5, -5.0, 0xffb357, 26, 22);     // Great Hall warm hearth glow
  addPractical(-10.2, 2.2, 3.2, 0xffb860, 14, 14);   // Boathouse dock lanterns
  addPractical(13.5, 5.2, 7.0, 0xffa64a, 14, 14);    // Hagrid's Hut windows
  addPractical(-15.8, 4.8, -23.5, 0xffb255, 20, 18); // Hogsmeade Village warmth

  // ---------- 3. SCULPTED HIGHLAND TERRAIN ----------
  const tSize = 104;
  const tSegs = 136;
  const terrainGeo = new THREE.PlaneGeometry(tSize, tSize, tSegs, tSegs);
  terrainGeo.rotateX(-Math.PI / 2);
  const pos = terrainGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const cShore = new THREE.Color('#363c38');
  const cMoss = new THREE.Color('#355235');
  const cLawn = new THREE.Color('#48683e');
  const cRock = new THREE.Color('#635e57');
  const cPeak = new THREE.Color('#7a787e');
  const cQuidTurf = new THREE.Color('#376e3b');
  const tmpCol = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = getTerrainY(x, z);
    pos.setY(i, y);
  }
  terrainGeo.computeVertexNormals();
  const norm = terrainGeo.attributes.normal;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ny = norm.getY(i);
    const slope = 1 - ny;

    const dQuid = Math.hypot((x + 13.5) / 6.2, (z - 15.2) / 4.2);
    if (dQuid < 1.0) {
      tmpCol.copy(cQuidTurf);
    } else if (y < 0.35) {
      tmpCol.copy(cShore);
    } else if (slope > 0.24) {
      tmpCol.copy(cRock).lerp(cPeak, smoothstep(6, 15, y));
    } else {
      const grassMix = 0.5 + 0.5 * fbm(x * 0.14, z * 0.14, 2);
      tmpCol.copy(cMoss).lerp(cLawn, grassMix);
      if (y > 7.5) tmpCol.lerp(cPeak, smoothstep(7.5, 14.5, y) * 0.72);
    }
    colors[i * 3] = tmpCol.r;
    colors[i * 3 + 1] = tmpCol.g;
    colors[i * 3 + 2] = tmpCol.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    bumpMap: mats.terrainBump,
    bumpScale: 0.16,
    roughness: 0.92,
    metalness: 0.02,
  });
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.receiveShadow = true;
  terrain.castShadow = true;
  scene.add(terrain);

  // ---------- 4. ANIMATED BLACK LAKE WATER PLANE ----------
  const waterGeo = new THREE.PlaneGeometry(98, 98, 1, 1);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMesh = new THREE.Mesh(waterGeo, mats.water);
  waterMesh.position.y = 0.02;
  waterMesh.receiveShadow = true;
  scene.add(waterMesh);

  // Helper: Cylindrical Gothic Tower with Conical Slate Spire & Brass Finial
  function buildTower(
    radius: number,
    height: number,
    spireH: number,
    opts?: { corbel?: boolean; windows?: boolean; dark?: boolean }
  ): THREE.Group {
    const g = new THREE.Group();
    const baseMat = opts?.dark ? mats.stoneDark : mats.stone;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.96, radius * 1.04, height, 16), baseMat);
    body.position.y = height * 0.5;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    if (opts?.windows) {
      const winBand = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.985, radius * 0.985, Math.min(height * 0.55, 2.8), 16, 1, true),
        mats.castleWindows
      );
      winBand.position.y = height * 0.62;
      g.add(winBand);
    }

    // Corbelled stone parapet collar
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.12, radius * 0.98, 0.52, 16),
      mats.stoneDark
    );
    collar.position.y = height + 0.15;
    collar.castShadow = true;
    g.add(collar);

    // Conical slate spire
    if (spireH > 0) {
      const spire = new THREE.Mesh(new THREE.ConeGeometry(radius * 1.18, spireH, 16), mats.slate);
      spire.position.y = height + 0.35 + spireH * 0.5;
      spire.castShadow = true;
      g.add(spire);

      const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.9, 6), mats.brass);
      finial.position.y = height + 0.35 + spireH + 0.4;
      g.add(finial);
    }
    return g;
  }

  // ---------- 5. HOGWARTS CASTLE MAIN COMPLEX ----------
  const castleGroup = new THREE.Group();
  const baseY = 4.95;

  // Massive stone retaining foundations + sculpted granite crag boulders bridging into cliff
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(15.2, 4.6, 10.8), mats.stoneDark);
  plinth.position.set(1.2, baseY - 1.95, -6.8);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  castleGroup.add(plinth);

  const cragGeo = new THREE.DodecahedronGeometry(2.2, 1);
  const cragMat = new THREE.MeshStandardMaterial({ color: 0x57524b, roughness: 0.94, flatShading: true });
  for (let c = 0; c < 14; c++) {
    const ang = (c / 14) * Math.PI * 2;
    const rx = 1.2 + Math.cos(ang) * 7.8;
    const rz = -6.8 + Math.sin(ang) * 5.6;
    const boulder = new THREE.Mesh(cragGeo, cragMat);
    boulder.position.set(rx, baseY - 2.6 + (c % 3) * 0.45, rz);
    boulder.scale.set(1.1 + (c % 3) * 0.35, 1.45, 1.0 + (c % 2) * 0.4);
    boulder.rotation.set(c * 0.4, c * 0.9, 0.2);
    boulder.castShadow = true;
    boulder.receiveShadow = true;
    castleGroup.add(boulder);
  }

  // 5A. GREAT HALL (大礼堂)
  const greatHallGroup = new THREE.Group();
  const ghLen = 8.4;
  const ghW = 3.6;
  const ghH = 3.8;
  const ghBody = new THREE.Mesh(new THREE.BoxGeometry(ghLen, ghH, ghW), mats.castleWindows);
  ghBody.position.set(0.2, baseY + ghH * 0.5, -5.0);
  ghBody.castShadow = true;
  ghBody.receiveShadow = true;
  greatHallGroup.add(ghBody);

  // Steep pitched slate roof (prism via 3-sided cylinder)
  const ghRoofShape = new THREE.Shape();
  ghRoofShape.moveTo(-ghW * 0.58, 0);
  ghRoofShape.lineTo(ghW * 0.58, 0);
  ghRoofShape.lineTo(0, 2.55);
  ghRoofShape.closePath();
  const ghRoofGeo = new THREE.ExtrudeGeometry(ghRoofShape, { depth: ghLen + 0.4, bevelEnabled: false });
  ghRoofGeo.rotateY(Math.PI / 2);
  const ghRoof = new THREE.Mesh(ghRoofGeo, mats.slate);
  ghRoof.position.set(0.2 - (ghLen + 0.4) * 0.5, baseY + ghH - 0.05, -5.0);
  ghRoof.castShadow = true;
  greatHallGroup.add(ghRoof);

  // 6 pairs of exterior gothic stone buttresses along Great Hall flanks
  for (let i = 0; i < 6; i++) {
    const bx = -3.2 + i * 1.36;
    for (const side of [-1, 1]) {
      const but = new THREE.Mesh(new THREE.BoxGeometry(0.32, ghH + 0.3, 0.52), mats.stone);
      but.position.set(bx, baseY + ghH * 0.5, -5.0 + side * (ghW * 0.5 + 0.14));
      but.castShadow = true;
      greatHallGroup.add(but);

      const pinnacle = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.9, 4), mats.stoneDark);
      pinnacle.position.set(bx, baseY + ghH + 0.55, -5.0 + side * (ghW * 0.5 + 0.14));
      greatHallGroup.add(pinnacle);
    }
  }

  // Central Great Hall bell flèche spire
  const fleche = buildTower(0.42, 1.5, 2.2, { dark: true });
  fleche.position.set(0.2, baseY + ghH + 1.8, -5.0);
  greatHallGroup.add(fleche);

  // Entrance Courtyard terrace & low crenellated wall
  const courtyard = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.7, 3.8), mats.stone);
  courtyard.position.set(-5.6, baseY + 0.2, -5.0);
  courtyard.receiveShadow = true;
  greatHallGroup.add(courtyard);
  tagLocation(greatHallGroup, 'great_hall');
  castleGroup.add(greatHallGroup);

  // 5B. GRAND STAIRCASE TOWER (主楼梯塔 — massive keep + clinging watch turrets)
  const keep = buildTower(2.35, 7.6, 5.2, { windows: true });
  keep.position.set(0.8, baseY, -9.2);
  // 3 clinging corbelled watch-turrets
  for (const ang of [0.5, 2.3, 4.1]) {
    const miniT = buildTower(0.68, 4.8, 2.6, { dark: true });
    miniT.position.set(Math.cos(ang) * 2.15, 3.1, Math.sin(ang) * 2.15);
    keep.add(miniT);
  }
  tagLocation(keep, 'great_hall');
  castleGroup.add(keep);

  // 5C. ASTRONOMY TOWER (天文塔 — tallest spire + animated brass armillary astrolabe!)
  const astroGroup = new THREE.Group();
  const astroTower = buildTower(1.45, 9.8, 3.2, { windows: true });
  astroTower.position.set(4.6, baseY, -8.8);
  astroGroup.add(astroTower);

  // Flanking slender Ravenclaw / North turrets
  const subT1 = buildTower(1.05, 6.8, 3.6, { windows: true, dark: true });
  subT1.position.set(6.8, baseY, -7.2);
  astroGroup.add(subT1);

  const subT2 = buildTower(0.88, 6.0, 3.2, { dark: true });
  subT2.position.set(3.4, baseY, -11.4);
  astroGroup.add(subT2);

  // Connecting stone cloister gallery
  const cloister = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.2, 2.4), mats.castleWindows);
  cloister.position.set(4.8, baseY + 1.6, -6.2);
  cloister.castShadow = true;
  astroGroup.add(cloister);

  // Animated golden brass astrolabe armillary rings crowning the Astronomy Tower
  const astrolabe = new THREE.Group();
  astrolabe.position.set(4.6, baseY + 13.8, -8.8);
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.055, 8, 32), mats.brass);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.045, 8, 28), mats.brass);
  ring2.rotation.x = Math.PI * 0.35;
  const ring3 = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.04, 8, 24), mats.brass);
  ring3.rotation.y = Math.PI * 0.4;
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), mats.warmGlow);
  astrolabe.add(ring1, ring2, ring3, orb);
  astroGroup.add(astrolabe);
  tagLocation(astroGroup, 'astronomy_tower');
  castleGroup.add(astroGroup);

  // 5D. STONE-ARCH VIADUCT BRIDGE & CLOCK TOWER (石拱高架桥与钟楼)
  const viaductGroup = new THREE.Group();
  const vDeck = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.55, 1.55), mats.stone);
  vDeck.position.set(-7.6, baseY + 0.15, -6.8);
  vDeck.rotation.y = 0.25;
  vDeck.castShadow = true;
  vDeck.receiveShadow = true;
  viaductGroup.add(vDeck);

  // 4 tall stone viaduct piers
  for (let i = 0; i < 4; i++) {
    const t = i / 3;
    const px = -5.2 - t * 5.0;
    const pz = -6.2 - t * 1.25;
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.55, 5.2, 1.35), mats.stoneDark);
    pier.position.set(px, baseY - 2.3, pz);
    pier.castShadow = true;
    viaductGroup.add(pier);
  }

  // Clock Tower with glowing golden clock face
  const clockTower = new THREE.Mesh(new THREE.BoxGeometry(2.5, 6.2, 2.5), mats.stone);
  clockTower.position.set(-11.2, baseY + 2.5, -7.8);
  clockTower.castShadow = true;
  viaductGroup.add(clockTower);

  const clockRoof = new THREE.Mesh(new THREE.ConeGeometry(2.05, 3.1, 4), mats.slate);
  clockRoof.rotation.y = Math.PI / 4;
  clockRoof.position.set(-11.2, baseY + 5.6 + 1.55, -7.8);
  clockRoof.castShadow = true;
  viaductGroup.add(clockRoof);

  const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.75, 20), mats.warmGlow);
  clockFace.position.set(-11.2, baseY + 4.1, -6.53);
  viaductGroup.add(clockFace);

  // Iconic Covered Wooden Bridge descending toward grounds
  const woodBridge = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.9, 1.1), mats.timber);
  woodBridge.position.set(-11.2, baseY - 0.5, -3.8);
  woodBridge.rotation.y = Math.PI / 2;
  woodBridge.rotation.z = -0.18;
  woodBridge.castShadow = true;
  viaductGroup.add(woodBridge);
  tagLocation(viaductGroup, 'great_hall');
  castleGroup.add(viaductGroup);

  scene.add(castleGroup);

  // ---------- 6. BOATHOUSE & BOBBING ROWBOATS (黑湖船屋) ----------
  const boathouseGroup = new THREE.Group();
  const bhX = -10.2;
  const bhZ = 3.2;
  const bhDeck = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.45, 4.2), mats.stoneDark);
  bhDeck.position.set(bhX, 0.25, bhZ);
  bhDeck.receiveShadow = true;
  boathouseGroup.add(bhDeck);

  const bhWalls = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.6, 3.2), mats.timber);
  bhWalls.position.set(bhX, 1.15, bhZ);
  bhWalls.castShadow = true;
  boathouseGroup.add(bhWalls);

  const bhRoof = new THREE.Mesh(new THREE.ConeGeometry(2.55, 1.6, 4), mats.slate);
  bhRoof.rotation.y = Math.PI / 4;
  bhRoof.position.set(bhX, 2.7, bhZ);
  bhRoof.castShadow = true;
  boathouseGroup.add(bhRoof);

  // Dock lanterns
  for (const sx of [-1.4, 1.4]) {
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), mats.warmGlow);
    lantern.position.set(bhX + sx, 1.25, bhZ + 1.9);
    boathouseGroup.add(lantern);
  }

  // Stone stair steps climbing the rocky cliff from Boathouse toward Castle
  for (let s = 0; s < 10; s++) {
    const t = s / 9;
    const sx = THREE.MathUtils.lerp(bhX + 1.0, -5.2, t);
    const sz = THREE.MathUtils.lerp(bhZ - 1.2, -3.5, t);
    const sy = Math.max(0.35, getTerrainY(sx, sz)) + 0.12;
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.28, 0.7), mats.stone);
    step.position.set(sx, sy, sz);
    step.receiveShadow = true;
    boathouseGroup.add(step);
  }

  // 3 Moored wooden rowboats gently bobbing on Black Lake
  const boats: THREE.Mesh[] = [];
  for (let b = 0; b < 3; b++) {
    const boat = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.18, 1.15), mats.timber);
    boat.position.set(bhX - 2.2 - b * 0.9, 0.12, bhZ + 2.4 + (b % 2) * 0.8);
    boat.rotation.y = 0.4 + b * 0.35;
    boathouseGroup.add(boat);
    boats.push(boat);
  }
  tagLocation(boathouseGroup, 'boathouse');
  scene.add(boathouseGroup);

  // ---------- 7. HERBOLOGY GREENHOUSES (草药学温室 — 3 Victorian Glass Domes) ----------
  const greenGroup = new THREE.Group();
  const gx = 10.2;
  const gz = -4.8;
  const gy = getTerrainY(gx, gz);
  const gBase = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.2, 4.6), mats.stone);
  gBase.position.set(gx, gy - 0.1, gz);
  gBase.receiveShadow = true;
  greenGroup.add(gBase);

  for (let i = -1; i <= 1; i++) {
    const domeX = gx + i * 1.72;
    const glassBody = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.05, 3.6), mats.greenhouseGlass);
    glassBody.position.set(domeX, gy + 1.0, gz);
    greenGroup.add(glassBody);

    const vault = new THREE.Mesh(
      new THREE.CylinderGeometry(0.71, 0.71, 3.6, 12, 1, false, 0, Math.PI),
      mats.greenhouseGlass
    );
    vault.rotation.z = Math.PI / 2;
    vault.rotation.y = Math.PI / 2;
    vault.position.set(domeX, gy + 1.52, gz);
    greenGroup.add(vault);

    // Dark iron central cupola rib
    const rib = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.12, 0.12), mats.slate);
    rib.position.set(domeX, gy + 2.25, gz);
    greenGroup.add(rib);
  }
  tagLocation(greenGroup, 'greenhouses');
  scene.add(greenGroup);

  // ---------- 8. HAGRID'S HUT & PUMPKIN PATCH (海格小屋与南瓜地) ----------
  const hagridGroup = new THREE.Group();
  const hx = 13.5;
  const hz = 7.0;
  const hy = getTerrainY(hx, hz);

  // Main round stone cottage
  const hutMain = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.98, 2.3, 12), mats.stoneDark);
  hutMain.position.set(hx, hy + 1.0, hz);
  hutMain.castShadow = true;
  hutMain.receiveShadow = true;
  hagridGroup.add(hutMain);

  const hutRoof1 = new THREE.Mesh(new THREE.ConeGeometry(2.35, 2.1, 12), mats.slate);
  hutRoof1.position.set(hx, hy + 3.15, hz);
  hutRoof1.castShadow = true;
  hagridGroup.add(hutRoof1);

  // Smaller adjoining roundhouse
  const hutSub = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.28, 1.85, 10), mats.stone);
  hutSub.position.set(hx + 2.15, hy + 0.85, hz + 0.7);
  hutSub.castShadow = true;
  hagridGroup.add(hutSub);

  const hutRoof2 = new THREE.Mesh(new THREE.ConeGeometry(1.58, 1.55, 10), mats.slate);
  hutRoof2.position.set(hx + 2.15, hy + 2.52, hz + 0.7);
  hutRoof2.castShadow = true;
  hagridGroup.add(hutRoof2);

  // Warm glowing cottage windows
  const hutWin = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.15), mats.warmGlow);
  hutWin.position.set(hx - 1.55, hy + 1.2, hz + 1.05);
  hutWin.rotation.y = -0.85;
  hagridGroup.add(hutWin);

  // Stone chimney + animated smoke puffs
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.7, 0.45), mats.stoneDark);
  chimney.position.set(hx - 0.8, hy + 3.6, hz - 0.5);
  hagridGroup.add(chimney);

  const smokePuffs: { mesh: THREE.Mesh; phase: number; baseX: number; baseY: number; baseZ: number }[] = [];
  const smokeMat = new THREE.MeshStandardMaterial({
    color: 0xbac3ce,
    transparent: true,
    opacity: 0.34,
    roughness: 1,
    depthWrite: false,
  });
  for (let p = 0; p < 5; p++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), smokeMat);
    hagridGroup.add(puff);
    smokePuffs.push({ mesh: puff, phase: p / 5, baseX: hx - 0.8, baseY: hy + 4.5, baseZ: hz - 0.5 });
  }

  // Pumpkin patch (clusters of warm orange pumpkins + tiny scarecrow)
  const pumpkinMat = new THREE.MeshStandardMaterial({ color: 0xd96b27, roughness: 0.72 });
  for (let k = 0; k < 14; k++) {
    const px = hx - 2.6 + rng() * 4.4;
    const pz = hz + 2.1 + rng() * 2.6;
    const py = getTerrainY(px, pz);
    const pr = 0.22 + rng() * 0.18;
    const pump = new THREE.Mesh(new THREE.SphereGeometry(pr, 8, 6), pumpkinMat);
    pump.scale.set(1.15, 0.78, 1.15);
    pump.position.set(px, py + pr * 0.65, pz);
    pump.castShadow = true;
    hagridGroup.add(pump);
  }
  tagLocation(hagridGroup, 'hagrid_hut');
  scene.add(hagridGroup);

  // ---------- 9. QUIDDITCH PITCH (魁地奇球场 — 12 House Towers + 6 Golden Goal Hoops) ----------
  const quidGroup = new THREE.Group();
  const qx = -13.5;
  const qz = 15.2;
  const qy = getTerrainY(qx, qz);

  const houseBannerCols = [0x8b1e24, 0x1b5c3e, 0x1f497d, 0xb88b28];
  const houseBannerMats = houseBannerCols.map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 })
  );

  // 12 spectator towers ringing the oval stadium
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const tx = qx + Math.cos(ang) * 6.0;
    const tz = qz + Math.sin(ang) * 4.1;
    const ty = getTerrainY(tx, tz);
    const hMat = houseBannerMats[i % 4];

    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.7, 0.95), mats.timber);
    stand.position.set(tx, ty + 1.25, tz);
    stand.lookAt(qx, ty + 1.25, qz);
    stand.castShadow = true;
    quidGroup.add(stand);

    const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.76, 1.35, 4), hMat);
    canopy.position.set(tx, ty + 3.25, tz);
    canopy.rotation.y = ang + Math.PI / 4;
    canopy.castShadow = true;
    quidGroup.add(canopy);

    // Hanging House banner strip
    const banner = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.65, 0.08), hMat);
    banner.position.set(
      tx - Math.cos(ang) * 0.52,
      ty + 1.55,
      tz - Math.sin(ang) * 0.52
    );
    banner.lookAt(qx, ty + 1.55, qz);
    quidGroup.add(banner);
  }

  // 6 Golden Quidditch Goal Hoops (3 at each end, varied movie heights)
  for (const dir of [-1, 1]) {
    const heights = [2.2, 3.1, 2.45];
    const offsets = [-1.15, 0, 1.15];
    for (let g = 0; g < 3; g++) {
      const gxPos = qx + dir * 4.25;
      const gzPos = qz + offsets[g];
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, heights[g], 6), mats.brass);
      pole.position.set(gxPos, qy + heights[g] * 0.5, gzPos);
      quidGroup.add(pole);

      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 8, 18), mats.brass);
      hoop.position.set(gxPos, qy + heights[g] + 0.34, gzPos);
      hoop.rotation.y = Math.PI / 2;
      quidGroup.add(hoop);
    }
  }
  tagLocation(quidGroup, 'quidditch_pitch');
  scene.add(quidGroup);

  // ---------- 10. WHOMPING WILLOW (打人柳 — Gnarled Animated Limbs) ----------
  const willowGroup = new THREE.Group();
  const wx = 5.4;
  const wz = 11.4;
  const wy = getTerrainY(wx, wz);
  willowGroup.position.set(wx, wy, wz);

  const barkMat = new THREE.MeshStandardMaterial({ color: 0x31261e, roughness: 0.94 });
  const willowLeafMat = new THREE.MeshStandardMaterial({ color: 0x2a3b24, roughness: 0.88 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.82, 2.5, 9), barkMat);
  trunk.position.y = 1.15;
  trunk.castShadow = true;
  willowGroup.add(trunk);

  const willowBranches: { pivot: THREE.Group; phase: number; baseZ: number }[] = [];
  for (let b = 0; b < 6; b++) {
    const ang = (b / 6) * Math.PI * 2 + 0.3;
    const pivot = new THREE.Group();
    pivot.position.set(Math.cos(ang) * 0.32, 2.15, Math.sin(ang) * 0.32);
    pivot.rotation.y = ang;
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.24, 2.5, 6), barkMat);
    limb.position.set(0.75, 0.72, 0);
    limb.rotation.z = -0.82;
    limb.castShadow = true;
    pivot.add(limb);

    const tuft = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), willowLeafMat);
    tuft.position.set(1.65, 1.18, 0);
    tuft.scale.set(1.2, 0.75, 1.0);
    pivot.add(tuft);

    willowGroup.add(pivot);
    willowBranches.push({ pivot, phase: b * 1.1, baseZ: 0 });
  }
  tagLocation(willowGroup, 'whomping_willow');
  scene.add(willowGroup);

  // ---------- 11. OWLERY (猫头鹰棚屋 + Circling Animated Owls) ----------
  const owleryGroup = new THREE.Group();
  const ox = -18.8;
  const oz = -8.2;
  const oy = getTerrainY(ox, oz);
  const owlTower = buildTower(1.42, 4.9, 1.85, { dark: true, windows: true });
  owlTower.position.set(ox, oy - 0.5, oz);
  owleryGroup.add(owlTower);

  // 5 circling owl silhouettes above the Owlery
  const owls: { mesh: THREE.Mesh; radius: number; speed: number; angle: number; height: number }[] = [];
  const owlMat = new THREE.MeshStandardMaterial({ color: 0xe3dccb, roughness: 0.75 });
  for (let i = 0; i < 5; i++) {
    const owlMesh = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 4), owlMat);
    owlMesh.rotation.x = Math.PI / 2;
    owleryGroup.add(owlMesh);
    owls.push({
      mesh: owlMesh,
      radius: 2.2 + i * 0.55,
      speed: 0.55 + i * 0.12,
      angle: i * 1.3,
      height: oy + 5.8 + (i % 3) * 0.75,
    });
  }
  tagLocation(owleryGroup, 'owlery');
  scene.add(owleryGroup);

  // ---------- 12. FORBIDDEN FOREST (禁林 — InstancedMesh 320 Highland Conifers + Silver Mist) ----------
  const treeCount = 320;
  const trunkGeo = new THREE.CylinderGeometry(0.12, 0.2, 1.4, 5);
  const canopyGeo = new THREE.ConeGeometry(0.95, 3.2, 6);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x2d2118, roughness: 0.95 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88 });

  const instTrunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const instCanopies = new THREE.InstancedMesh(canopyGeo, canopyMat, treeCount);
  instCanopies.castShadow = true;
  instCanopies.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const treePalette = [
    new THREE.Color('#192d22'),
    new THREE.Color('#1e3828'),
    new THREE.Color('#162925'),
    new THREE.Color('#233d29'),
    new THREE.Color('#1b3030'),
  ];

  let placed = 0;
  let attempts = 0;
  while (placed < treeCount && attempts < 2200) {
    attempts++;
    // Concentrate dense conifer forest on eastern & northern mountain ridges
    const pickEast = rng() < 0.62;
    const tx = pickEast ? 16.5 + rng() * 21.0 : -8.0 + rng() * 40.0;
    const tz = pickEast ? -24.0 + rng() * 42.0 : -34.0 + rng() * 19.0;
    const ty = getTerrainY(tx, tz);

    // Keep clear of water, castle crag, Hagrid's Hut, greenhouses & Hogsmeade
    if (ty < 0.8) continue;
    if (Math.hypot(tx - 1.2, tz + 6.8) < 11.5) continue;
    if (Math.hypot(tx - 13.5, tz - 7.0) < 5.6) continue;
    if (Math.hypot(tx - 10.2, tz + 4.8) < 4.5) continue;
    if (Math.hypot(tx + 15.8, tz + 23.5) < 8.0) continue;

    const sc = 0.72 + rng() * 0.95;
    dummy.position.set(tx, ty + 0.55 * sc, tz);
    dummy.rotation.set(0, rng() * Math.PI * 2, 0);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    instTrunks.setMatrixAt(placed, dummy.matrix);

    dummy.position.set(tx, ty + 2.25 * sc, tz);
    dummy.scale.set(sc * (0.85 + rng() * 0.35), sc * (0.9 + rng() * 0.35), sc * (0.85 + rng() * 0.35));
    dummy.updateMatrix();
    instCanopies.setMatrixAt(placed, dummy.matrix);
    instCanopies.setColorAt(placed, treePalette[Math.floor(rng() * treePalette.length)]);
    placed++;
  }
  instTrunks.count = placed;
  instCanopies.count = placed;
  instTrunks.instanceMatrix.needsUpdate = true;
  instCanopies.instanceMatrix.needsUpdate = true;
  if (instCanopies.instanceColor) instCanopies.instanceColor.needsUpdate = true;

  const forestGroup = new THREE.Group();
  forestGroup.add(instTrunks, instCanopies);

  // Low drifting translucent silver mist bands along Forbidden Forest edge
  const mistBands: { mesh: THREE.Mesh; baseX: number; phase: number }[] = [];
  const mistMat = new THREE.MeshBasicMaterial({
    color: 0x9bb3c8,
    transparent: true,
    opacity: 0.08,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (let m = 0; m < 6; m++) {
    const mist = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 2.8), mistMat);
    const mx = 19.5 + (m % 3) * 4.5;
    const mz = -12 + m * 4.8;
    mist.position.set(mx, getTerrainY(mx, mz) + 1.4, mz);
    mist.rotation.y = 0.45 + m * 0.3;
    forestGroup.add(mist);
    mistBands.push({ mesh: mist, baseX: mx, phase: m * 1.05 });
  }
  tagLocation(forestGroup, 'forbidden_forest');
  scene.add(forestGroup);

  // ---------- 13. HOGSMEADE VILLAGE & HOGWARTS EXPRESS VIADUCT (霍格莫德村) ----------
  const hogsGroup = new THREE.Group();
  const hgx = -15.8;
  const hgz = -23.5;

  const cottageOffsets: [number, number, number][] = [
    [-3.2, -1.8, 0.2],
    [-0.8, -2.5, -0.15],
    [2.0, -1.6, 0.35],
    [-2.4, 0.9, -0.3],
    [0.4, 0.6, 0.1],
    [3.1, 1.1, -0.25],
    [-1.2, 3.0, 0.25],
    [1.8, 2.9, -0.1],
  ];
  const frostRoofMat = new THREE.MeshStandardMaterial({ color: 0x5c6a7a, roughness: 0.68 });

  for (const [dx, dz, rot] of cottageOffsets) {
    const cx = hgx + dx;
    const cz = hgz + dz;
    const cy = getTerrainY(cx, cz);
    const cot = new THREE.Group();
    cot.position.set(cx, cy, cz);
    cot.rotation.y = rot;

    const w = 1.4 + rng() * 0.6;
    const h = 1.2 + rng() * 0.55;
    const d = 1.2 + rng() * 0.45;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.stone);
    body.position.y = h * 0.5;
    body.castShadow = true;
    cot.add(body);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.85, 1.25, 4), frostRoofMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = h + 0.58;
    roof.castShadow = true;
    cot.add(roof);

    // Glowing cozy cottage window
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.38), mats.warmGlow);
    win.position.set(0, h * 0.52, d * 0.51);
    cot.add(win);
    hogsGroup.add(cot);
  }

  // Curved Hogwarts Express Stone Railway Viaduct + tiny glowing train lantern
  const viaductPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const vx = -26.5 + t * 18.0;
    const vz = -28.0 + Math.sin(t * Math.PI) * 3.8;
    viaductPts.push(new THREE.Vector3(vx, 5.2, vz));
    if (i < 8) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.55, 4.4, 0.85), mats.stoneDark);
      pier.position.set(vx, 3.0, vz);
      hogsGroup.add(pier);
    }
  }
  const railCurve = new THREE.CatmullRomCurve3(viaductPts);
  const railGeo = new THREE.TubeGeometry(railCurve, 24, 0.34, 6, false);
  const railDeck = new THREE.Mesh(railGeo, mats.stone);
  hogsGroup.add(railDeck);

  // Tiny Hogwarts Express scarlet engine + warm headlight moving along viaduct
  const expressGroup = new THREE.Group();
  const expressBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.48, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x8e1f24, roughness: 0.45, metalness: 0.25 })
  );
  const expressLight = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), mats.warmGlow);
  expressLight.position.set(0.58, 0.05, 0);
  expressGroup.add(expressBody, expressLight);
  hogsGroup.add(expressGroup);

  tagLocation(hogsGroup, 'hogsmeade');
  scene.add(hogsGroup);

  // ---------- 14. FLOATING GOLDEN FIREFLIES / MAGIC DUST MOTES ----------
  const moteCount = 110;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (rng() - 0.5) * 58;
    motePos[i * 3 + 1] = 2.0 + rng() * 14.5;
    motePos[i * 3 + 2] = (rng() - 0.5) * 54;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const moteMat = new THREE.PointsMaterial({
    color: 0xffd78a,
    size: 0.22,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  scene.add(motes);

  // ---------- ANIMATION LOOP ----------
  const update = (elapsed: number, dt: number) => {
    // 1. Subtle Black Lake water ripple scroll
    mats.waterBump.offset.x += dt * 0.018;
    mats.waterBump.offset.y += dt * 0.012;

    // 2. Astronomy Tower brass astrolabe slow rotation
    astrolabe.rotation.y = elapsed * 0.28;
    ring2.rotation.z = elapsed * 0.42;
    ring3.rotation.x = elapsed * 0.35;

    // 3. Circling Owlery owls
    for (const o of owls) {
      const a = o.angle + elapsed * o.speed;
      const nx = ox + Math.cos(a) * o.radius;
      const nz = oz + Math.sin(a) * o.radius;
      o.mesh.position.set(nx, o.height + Math.sin(elapsed * 2.2 + o.angle) * 0.22, nz);
      o.mesh.rotation.y = -a;
    }

    // 4. Hagrid's Hut rising chimney smoke wisps
    for (const s of smokePuffs) {
      const t = (elapsed * 0.18 + s.phase) % 1;
      s.mesh.position.set(
        s.baseX + Math.sin(elapsed + s.phase * 6) * 0.25 + t * 0.65,
        s.baseY + t * 2.6,
        s.baseZ + t * 0.35
      );
      const sc = 0.45 + t * 1.35;
      s.mesh.scale.setScalar(sc);
    }

    // 5. Whomping Willow swaying limbs
    for (const b of willowBranches) {
      b.pivot.rotation.z = Math.sin(elapsed * 1.45 + b.phase) * 0.16;
    }

    // 6. Bobbing Boathouse rowboats
    for (let i = 0; i < boats.length; i++) {
      boats[i].position.y = 0.11 + Math.sin(elapsed * 1.8 + i * 1.6) * 0.04;
      boats[i].rotation.z = Math.sin(elapsed * 1.3 + i) * 0.04;
    }

    // 7. Drifting Forbidden Forest mist
    for (const m of mistBands) {
      m.mesh.position.x = m.baseX + Math.sin(elapsed * 0.22 + m.phase) * 1.4;
    }

    // 8. Hogwarts Express gliding gently across the northern viaduct
    const trainT = (elapsed * 0.035) % 1;
    const pNow = railCurve.getPointAt(trainT);
    const pNext = railCurve.getPointAt((trainT + 0.01) % 1);
    expressGroup.position.set(pNow.x, pNow.y + 0.42, pNow.z);
    expressGroup.lookAt(pNext.x, pNext.y + 0.42, pNext.z);

    // 9. Gentle magic firefly drift
    motes.rotation.y = elapsed * 0.014;
  };

  const dispose = () => {
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
      const mat = (obj as THREE.Mesh).material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    });
    for (const d of disposables) d.dispose();
  };

  return { scene, update, dispose };
}

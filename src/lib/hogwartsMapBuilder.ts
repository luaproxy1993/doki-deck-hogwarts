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
    desc: '高耸的哥特扶壁、石砌花窗与铜绿尖顶钟楼在暮色中透出琥珀烛火，四个学院的长桌与施了魔法的天花板就藏在这座石砌礼堂之下。',
    status: '可前往探索',
    deckCard: 'narrative',
    anchor: [0.5, 11.4, -5.2],
    camPos: [-13.5, 14.2, 8.8],
    camTarget: [-1.5, 8.0, -6.0],
  },
  {
    id: 'astronomy_tower',
    name: '天文塔',
    category: '城堡主群 · 最高塔楼',
    desc: '霍格沃茨海拔最高的尖塔，悬挑观星石廊之上鎏金黄铜浑天仪在苏格兰高地的夜风中缓缓转动，可俯瞰整片黑湖与禁林。',
    status: '可前往探索',
    deckCard: 'dorm',
    anchor: [4.8, 18.2, -9.0],
    camPos: [16.5, 20.5, 4.5],
    camTarget: [4.5, 12.6, -8.8],
  },
  {
    id: 'clock_tower',
    name: '钟楼与高架桥',
    category: '城堡西翼 · 钟楼庭院',
    desc: '古铜罗马数字钟盘在暮色中透出琥珀微光，六孔石拱高架桥跨越幽深峡谷，管理员费尔奇与洛丽丝夫人常在此巡逻。',
    status: '可前往探索',
    deckCard: 'narrative',
    anchor: [-11.4, 14.5, -7.8],
    camPos: [-22.0, 15.8, 3.8],
    camTarget: [-11.0, 9.0, -7.5],
  },
  {
    id: 'boathouse',
    name: '黑湖船屋',
    category: '黑湖岸畔 · 新生登陆点',
    desc: '紧贴花岗岩绝壁水面的木构船屋，提灯在墨蓝湖面上拖出碎金倒影，蜿蜒石阶伴着灯火直通城堡大门。',
    status: '可前往探索',
    deckCard: 'narrative',
    anchor: [-9.8, 2.5, 3.6],
    camPos: [-19.5, 7.8, 14.2],
    camTarget: [-9.5, 1.6, 3.2],
  },
  {
    id: 'greenhouses',
    name: '草药学温室',
    category: '城堡东翼 · 玻璃穹顶',
    desc: '三座维多利亚铸铁拱形玻璃温室依墙而建，透出温润的翠绿与暖金微光，曼德拉草与毒触手都在里面生长。',
    status: '可前往探索',
    deckCard: 'potions',
    anchor: [10.6, 7.0, -4.6],
    camPos: [21.5, 12.0, 5.5],
    camTarget: [10.2, 5.2, -4.6],
  },
  {
    id: 'hagrid_hut',
    name: '海格小屋',
    category: '南坡草坪 · 禁林边沿',
    desc: '连体双圆石屋与尖顶石板瓦，烟囱冒着淡淡青烟，院外干石墙边堆满浑圆的橙色大南瓜与稻草人。',
    status: '可前往探索',
    deckCard: 'forest',
    anchor: [13.5, 5.8, 8.2],
    camPos: [23.5, 10.8, 19.5],
    camTarget: [13.2, 3.6, 8.0],
  },
  {
    id: 'quidditch_pitch',
    name: '魁地奇球场',
    category: '西南草场 · 竞技场',
    desc: '十二座深木与铸铁维多利亚看台环绕下沉式绿茵草场，四学院暗金纹章长旗迎风轻拂，两端矗立着六枚鎏金圆环球门。',
    status: '可前往探索',
    deckCard: 'duel',
    anchor: [-18.5, 5.8, 19.2],
    camPos: [-31.0, 14.5, 32.5],
    camTarget: [-18.5, 2.5, 19.0],
  },
  {
    id: 'whomping_willow',
    name: '打人柳',
    category: '城堡南麓 · 独木空地',
    desc: '孤零零立在斜坡空地上的盘根古柳，扭曲嶙峋的粗枝与垂柳叶簇在暮风里不安地微微晃动，树根深处暗藏密道。',
    status: '可前往探索',
    deckCard: 'forest',
    anchor: [5.6, 5.4, 12.4],
    camPos: [14.0, 9.8, 23.0],
    camTarget: [5.4, 3.0, 12.2],
  },
  {
    id: 'forbidden_forest',
    name: '禁林边缘',
    category: '东北部山脊 · 禁区',
    desc: '数百棵三层高耸幽暗的苏格兰冷杉与云杉层层叠叠铺满山脊，林间终年浮动着一层清冷的银色薄雾。',
    status: '可前往探索',
    deckCard: 'forest',
    anchor: [23.2, 8.4, -2.5],
    camPos: [33.0, 16.5, 13.5],
    camTarget: [21.5, 5.5, -3.5],
  },
  {
    id: 'owlery',
    name: '猫头鹰棚屋',
    category: '西侧孤峰 · 塔楼',
    desc: '孤悬于西面花岗岩绝壁上的残顶圆石塔，暮色中仍有数只猫头鹰绕着塔檐盘旋起落，维系着魔法界的书信往来。',
    status: '可前往探索',
    deckCard: 'dorm',
    anchor: [-20.2, 10.8, -8.2],
    camPos: [-31.5, 15.2, 3.8],
    camTarget: [-20.2, 7.6, -8.2],
  },
  {
    id: 'hogsmeade',
    name: '霍格莫德村',
    category: '北谷小镇 · 列车高架',
    desc: '全英国唯一的纯巫师村落，歪斜的石砌木屋屋顶覆着微霜、窗格透出暖黄灯光，不远处拱形铁路高架正有蒸汽光点驶过。',
    status: '三年级解锁 · 可远眺',
    deckCard: 'narrative',
    anchor: [-16.2, 6.2, -24.2],
    camPos: [-29.0, 15.0, -10.5],
    camTarget: [-16.0, 3.6, -24.2],
  },
];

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

/** Sculpted Scottish Highland heightfield with terraced granite cliff strata and clean Quidditch meadow */
export function getTerrainY(x: number, z: number): number {
  let h = 1.85 + fbm(x * 0.044, z * 0.044, 4) * 2.0 + fbm(x * 0.12 + 4.3, z * 0.12 - 2.1, 3) * 0.48;

  // Layered distant Highland mountain perimeter ridges
  const northRidge = smoothstep(-20, -44, z) * 14.5;
  const eastRidge = smoothstep(22, 46, x) * 11.5;
  const farWestRidge = smoothstep(-27, -46, x) * 9.0;
  const ridgeDetail = 0.62 + 0.58 * Math.max(0, fbm(x * 0.055, z * 0.055, 3) + 0.5);
  h += (northRidge + eastRidge + farWestRidge) * ridgeDetail;

  // Carve Black Lake basin — kept strictly north of z = 11.5 on the west so Quidditch meadow is 100% dry land!
  const dLake1 = Math.hypot((x + 8.5) / 13.5, (z - 3.6) / 7.8);
  const dLake2 = Math.hypot((x + 1.0) / 10.5, (z - 6.8) / 5.4);
  const dLake3 = Math.hypot((x + 21.5) / 10.5, (z - 2.2) / 7.2);
  const lakeMask = Math.max(
    1 - smoothstep(0.54, 1.08, dLake1),
    1 - smoothstep(0.45, 1.02, dLake2),
    1 - smoothstep(0.5, 1.06, dLake3)
  );
  h = h * (1 - lakeMask) + -2.8 * lakeMask;

  // Hogwarts Castle rocky crag promontory with crisp terraced Scottish granite cliff strata
  const dCastle = Math.hypot((x - 1.2) / 9.8, (z + 6.8) / 7.2);
  const castlePlateau = 1 - smoothstep(0.62, 1.08, dCastle);
  // Subtle rock shelf strata around the cliff flank (0.65..1.18)
  const cragNoise = fbm(x * 0.24, z * 0.24, 3) * 0.65;
  const castleElevation = 5.15 + (castlePlateau < 0.92 ? cragNoise * (1 - castlePlateau) : 0);
  h = h * (1 - castlePlateau) + castleElevation * castlePlateau;

  // Clock Tower western cliff spur
  const dClockSpur = Math.hypot((x + 11.4) / 3.6, (z + 7.8) / 3.6);
  const clockMask = 1 - smoothstep(0.5, 1.05, dClockSpur);
  h = h * (1 - clockMask) + 4.9 * clockMask;

  // Herbology Greenhouse terrace on eastern castle shoulder
  const dGreen = Math.hypot((x - 10.4) / 4.2, (z + 4.6) / 3.8);
  const greenMask = 1 - smoothstep(0.56, 1.12, dGreen);
  h = h * (1 - greenMask) + 4.15 * greenMask;

  // Owlery isolated western granite outcrop
  const dOwl = Math.hypot((x + 20.2) / 4.2, (z + 8.2) / 4.2);
  const owlMask = 1 - smoothstep(0.48, 1.06, dOwl);
  h = h * (1 - owlMask) + 5.75 * owlMask;

  // Quidditch Pitch — flat terraced emerald meadow completely clear of Black Lake!
  const dQuidOuter = Math.hypot((x + 18.5) / 9.2, (z - 19.2) / 7.2);
  const quidMeadow = 1 - smoothstep(0.64, 1.08, dQuidOuter);
  h = h * (1 - quidMeadow) + 2.15 * quidMeadow;

  // Hagrid's Hut gentle mossy slope
  const dHagrid = Math.hypot((x - 13.5) / 5.6, (z - 8.2) / 5.2);
  const hagridMask = 1 - smoothstep(0.55, 1.14, dHagrid);
  h = h * (1 - hagridMask) + 2.55 * hagridMask;

  // Whomping Willow clearing
  const dWillow = Math.hypot((x - 5.6) / 3.8, (z - 12.4) / 3.8);
  const willowMask = 1 - smoothstep(0.55, 1.14, dWillow);
  h = h * (1 - willowMask) + 2.05 * willowMask;

  // Hogsmeade Village nestled in northern valley
  const dHogs = Math.hypot((x + 16.2) / 8.8, (z + 24.2) / 6.8);
  const hogsMask = 1 - smoothstep(0.55, 1.14, dHogs);
  h = h * (1 - hogsMask) + 2.45 * hogsMask;

  const distEdge = Math.hypot(x, z);
  if (distEdge > 44) {
    h -= smoothstep(44, 58, distEdge) * 4.0;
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
  const rng = mulberry32(19910901);

  // 1. Weathered Scottish Highland granite / ashlar masonry
  const stoneMap = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#6b655c';
    ctx.fillRect(0, 0, w, h);
    const rows = 20;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 7 + Math.floor(rng() * 3);
      let x = (r % 2) * -22;
      for (let c = 0; c <= cols + 1; c++) {
        const bw = (w / cols) * (0.82 + rng() * 0.34);
        const shade = 88 + Math.floor(rng() * 38);
        const warm = Math.floor(rng() * 14);
        ctx.fillStyle = `rgb(${shade + warm}, ${shade + Math.floor(warm * 0.55)}, ${shade - 6})`;
        ctx.fillRect(x + 1.5, r * rh + 1.5, bw - 3, rh - 3);
        if (rng() > 0.68) {
          ctx.fillStyle = 'rgba(38, 46, 36, 0.25)';
          ctx.fillRect(x + 2, r * rh + 1.5, bw - 4, rh * 0.42);
        }
        x += bw;
      }
      ctx.fillStyle = 'rgba(22, 20, 18, 0.48)';
      ctx.fillRect(0, r * rh, w, 1.6);
    }
    for (let i = 0; i < 1800; i++) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(255,248,236,0.06)' : 'rgba(14,12,10,0.09)';
      ctx.fillRect(rng() * w, rng() * h, 2, 2);
    }
  }, 2, 2, true);

  const stoneBump = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    const rows = 20;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      ctx.fillStyle = '#222222';
      ctx.fillRect(0, r * rh, w, 2);
      for (let c = 0; c < 8; c++) {
        ctx.fillStyle = rng() > 0.5 ? '#a2a2a2' : '#646464';
        ctx.fillRect(c * (w / 8) + 2, r * rh + 2, w / 8 - 4, rh - 4);
      }
    }
  }, 2, 2, false);

  // 2. Welsh dark blue-grey slate roof shingles
  const slateMap = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#1f2833';
    ctx.fillRect(0, 0, w, h);
    const rows = 26;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 14;
      const bw = w / cols;
      const off = (r % 2) * (bw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const v = 28 + Math.floor(rng() * 22);
        ctx.fillStyle = `rgb(${v}, ${v + 9}, ${v + 19})`;
        ctx.fillRect(c * bw + off + 1, r * rh + 1, bw - 2, rh - 2);
      }
      ctx.fillStyle = 'rgba(8, 12, 18, 0.58)';
      ctx.fillRect(0, r * rh, w, 1.4);
    }
  }, 2, 2, true);

  // 3. High-Res 512px Gothic Lancet Windows with Mullion Tracery & Rose Arch
  const drawGothicWindows = (ctx: CanvasRenderingContext2D, w: number, h: number, emissivePass: boolean) => {
    ctx.fillStyle = emissivePass ? '#000000' : '#585249';
    ctx.fillRect(0, 0, w, h);
    const cols = 5;
    const rows = 2;
    const cw = w / cols;
    const ch = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = c * cw + cw * 0.5;
        const topY = r * ch + 26;
        const winW = cw * 0.52;
        const winH = ch * 0.72;
        const archR = winW * 0.5;

        if (!emissivePass) {
          // Carved stone hood moulding
          ctx.fillStyle = '#312b24';
          ctx.beginPath();
          ctx.arc(cx, topY + archR, archR + 5, Math.PI, 0);
          ctx.lineTo(cx + archR + 5, topY + winH + 4);
          ctx.lineTo(cx - archR - 5, topY + winH + 4);
          ctx.closePath();
          ctx.fill();
        }

        // Warm amber stained-glass interior glow
        const grad = ctx.createLinearGradient(cx, topY, cx, topY + winH);
        grad.addColorStop(0, '#ffe3a3');
        grad.addColorStop(0.5, '#f5ae4b');
        grad.addColorStop(1, '#c46c22');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, topY + archR, archR - 2, Math.PI, 0);
        ctx.lineTo(cx + archR - 2, topY + winH - 2);
        ctx.lineTo(cx - archR + 2, topY + winH - 2);
        ctx.closePath();
        ctx.fill();

        // Dark stone Gothic mullion tracery + pointed sub-arches + rose trefoil
        ctx.strokeStyle = emissivePass ? '#140c05' : '#262019';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        // Central vertical mullion & 2 flanking sub-mullions
        ctx.moveTo(cx, topY + archR * 0.65);
        ctx.lineTo(cx, topY + winH);
        ctx.moveTo(cx - archR * 0.45, topY + archR);
        ctx.lineTo(cx - archR * 0.45, topY + winH);
        ctx.moveTo(cx + archR * 0.45, topY + archR);
        ctx.lineTo(cx + archR * 0.45, topY + winH);
        // Horizontal transoms
        ctx.moveTo(cx - archR, topY + winH * 0.46);
        ctx.lineTo(cx + archR, topY + winH * 0.46);
        ctx.moveTo(cx - archR, topY + winH * 0.74);
        ctx.lineTo(cx + archR, topY + winH * 0.74);
        ctx.stroke();

        // Rose tracery circle in the arch head
        ctx.beginPath();
        ctx.arc(cx, topY + archR * 0.58, archR * 0.34, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  };

  const windowMap = makeCanvasTex(512, 512, (ctx, w, h) => drawGothicWindows(ctx, w, h, false), 1, 1, true);
  const windowEmissive = makeCanvasTex(512, 512, (ctx, w, h) => drawGothicWindows(ctx, w, h, true), 1, 1, true);

  // 4. Antique Gothic Bronze & Carved-Stone Clock Face (512x512 with Roman Numerals & Filigree Hands)
  const drawClock = (ctx: CanvasRenderingContext2D, w: number, h: number, emissivePass: boolean) => {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const r = w * 0.46;
    ctx.fillStyle = emissivePass ? '#000000' : '#2a2520';
    ctx.fillRect(0, 0, w, h);

    // Warm backlit parchment/amber clock dial
    const dialGrad = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
    dialGrad.addColorStop(0, emissivePass ? '#ffcf78' : '#f2c87e');
    dialGrad.addColorStop(0.75, emissivePass ? '#c47b2c' : '#b87f3e');
    dialGrad.addColorStop(1, emissivePass ? '#3a220a' : '#4a3520');
    ctx.fillStyle = dialGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Outer bronze bezel & inner chapter ring
    ctx.strokeStyle = emissivePass ? '#1a1008' : '#3a2b1c';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    // Radial filigree spokes
    ctx.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r * 0.18, cy + Math.sin(a) * r * 0.18);
      ctx.lineTo(cx + Math.cos(a) * r * 0.72, cy + Math.sin(a) * r * 0.72);
      ctx.stroke();
    }

    // Roman numerals I..XII
    const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    ctx.fillStyle = '#1b140c';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const nx = cx + Math.cos(a) * r * 0.84;
      const ny = cy + Math.sin(a) * r * 0.84;
      ctx.fillText(numerals[i], nx, ny);
    }

    // Ornate Gothic clock hands (pointing to ~10:10)
    ctx.strokeStyle = '#18110a';
    ctx.lineCap = 'round';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - r * 0.44, cy - r * 0.25);
    ctx.stroke();
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + r * 0.56, cy - r * 0.36);
    ctx.stroke();
    ctx.fillStyle = '#2c2012';
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.fill();
  };
  const clockMap = makeCanvasTex(512, 512, (ctx, w, h) => drawClock(ctx, w, h, false), 1, 1, true);
  const clockEmissive = makeCanvasTex(512, 512, (ctx, w, h) => drawClock(ctx, w, h, true), 1, 1, true);

  // 5. Quidditch Pitch Emerald Turf with Mowed Stripes & Crisp Chalk Markings
  const pitchTex = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#2c5430';
    ctx.fillRect(0, 0, w, h);
    // Subtle mowed turf bands
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.045)';
      ctx.fillRect(i * (w / 16), 0, w / 16, h);
    }
    // Crisp chalk stadium oval, center circle, halfway line & scoring arcs
    ctx.strokeStyle = 'rgba(235, 230, 214, 0.72)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.5, w * 0.45, h * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.08);
    ctx.lineTo(w * 0.5, h * 0.92);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, w * 0.1, 0, Math.PI * 2);
    ctx.stroke();
    // Scoring arcs at both ends
    ctx.beginPath();
    ctx.arc(w * 0.09, h * 0.5, w * 0.14, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w * 0.91, h * 0.5, w * 0.14, Math.PI * 0.58, Math.PI * 1.42);
    ctx.stroke();
  }, 1, 1, true);

  // 6. Soft Radial-Gradient Mist Texture (zero hard card edges!)
  const mistTex = makeCanvasTex(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 4, w * 0.5, h * 0.5, w * 0.48);
    g.addColorStop(0, 'rgba(182, 204, 224, 0.36)');
    g.addColorStop(0.45, 'rgba(155, 180, 206, 0.18)');
    g.addColorStop(1, 'rgba(130, 158, 188, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, 1, 1, true);

  // 7. Water ripple bump & Terrain granite/moss bump
  const waterBump = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 180; i++) {
      const rx = rng() * w;
      const ry = rng() * h;
      const rw = 14 + rng() * 34;
      const rh = 3 + rng() * 5;
      const g = ctx.createRadialGradient(rx, ry, 1, rx, ry, rw * 0.5);
      g.addColorStop(0, rng() > 0.5 ? 'rgba(218,218,218,0.3)' : 'rgba(52,52,52,0.3)');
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
  }, 10, 10, false);

  const terrainBump = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 3800; i++) {
      const v = 86 + Math.floor(rng() * 88);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(rng() * w, rng() * h, 2 + rng() * 3, 2 + rng() * 3);
    }
  }, 18, 18, false);

  // 8. Muted Heraldic House Banner Textures (aged woven tapestry + gold trim)
  const makeBannerMat = (bgHex: string, trimHex: string) => {
    const tex = makeCanvasTex(128, 256, (ctx, w, h) => {
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, w, h);
      // Subtle woven fabric grain
      for (let i = 0; i < 500; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.04)';
        ctx.fillRect(rng() * w, rng() * h, 3, 2);
      }
      // Antique heraldic border & chevron stripe
      ctx.strokeStyle = trimHex;
      ctx.lineWidth = 6;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = trimHex;
      ctx.fillRect(10, h * 0.42, w - 20, 18);
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.2);
      ctx.lineTo(w * 0.68, h * 0.31);
      ctx.lineTo(w * 0.5, h * 0.38);
      ctx.lineTo(w * 0.32, h * 0.31);
      ctx.closePath();
      ctx.fill();
    }, 1, 1, true);
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, metalness: 0.08 });
  };

  return {
    stone: new THREE.MeshStandardMaterial({
      map: stoneMap,
      bumpMap: stoneBump,
      bumpScale: 0.16,
      roughness: 0.86,
      metalness: 0.04,
    }),
    stoneDark: new THREE.MeshStandardMaterial({
      map: stoneMap,
      bumpMap: stoneBump,
      bumpScale: 0.2,
      color: new THREE.Color('#777066'),
      roughness: 0.9,
      metalness: 0.05,
    }),
    slate: new THREE.MeshStandardMaterial({
      map: slateMap,
      bumpMap: stoneBump,
      bumpScale: 0.09,
      roughness: 0.52,
      metalness: 0.2,
    }),
    copperPatina: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#4a766b'),
      roughness: 0.48,
      metalness: 0.42,
    }),
    castleWindows: new THREE.MeshStandardMaterial({
      map: windowMap,
      emissiveMap: windowEmissive,
      emissive: new THREE.Color('#ffba59'),
      emissiveIntensity: 1.75,
      roughness: 0.78,
      metalness: 0.06,
    }),
    clockFace: new THREE.MeshStandardMaterial({
      map: clockMap,
      emissiveMap: clockEmissive,
      emissive: new THREE.Color('#ffc46b'),
      emissiveIntensity: 1.5,
      roughness: 0.55,
      metalness: 0.18,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#d9b468'),
      roughness: 0.26,
      metalness: 0.88,
    }),
    warmGlow: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ffe8b5'),
      emissive: new THREE.Color('#ffb84d'),
      emissiveIntensity: 2.35,
      roughness: 0.35,
    }),
    timber: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#3b2c20'),
      roughness: 0.9,
      metalness: 0.05,
    }),
    iron: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#22272e'),
      roughness: 0.5,
      metalness: 0.75,
    }),
    greenhouseGlass: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#86c4a8'),
      emissive: new THREE.Color('#3e8560'),
      emissiveIntensity: 0.68,
      roughness: 0.14,
      metalness: 0.08,
      transmission: 0.45,
      transparent: true,
      opacity: 0.84,
    }),
    water: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#133649'),
      bumpMap: waterBump,
      bumpScale: 0.14,
      roughness: 0.08,
      metalness: 0.36,
      envMapIntensity: 2.15,
    }),
    pitchMat: new THREE.MeshStandardMaterial({
      map: pitchTex,
      roughness: 0.92,
      metalness: 0.02,
    }),
    bannerMats: [
      makeBannerMat('#5e1b22', '#b8944a'), // Gryffindor deep burgundy & antique gold
      makeBannerMat('#174031', '#8f9c98'), // Slytherin dark emerald & pewter
      makeBannerMat('#193152', '#a8844c'), // Ravenclaw midnight navy & bronze
      makeBannerMat('#7a5f26', '#2b2824'), // Hufflepuff muted ochre & charcoal
    ],
    mistMat: new THREE.MeshBasicMaterial({
      map: mistTex,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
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
  scene.fog = new THREE.FogExp2(0x162133, 0.0086);

  const mats = createMaterialLibrary();
  const disposables: { dispose: () => void }[] = [];
  const rng = mulberry32(19910731);

  // ---------- 1. MOODY SCOTTISH HIGHLANDS TWILIGHT SKY DOME (Clouds + Crescent Moon + Stars) ----------
  const skyTex = makeCanvasTex(1024, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.0, '#070e1d');   // Deep midnight-indigo zenith
    g.addColorStop(0.32, '#132038');  // Slate-indigo upper sky
    g.addColorStop(0.52, '#28334d');  // Misty slate-violet mid-sky
    g.addColorStop(0.66, '#7a5a56');  // Soft dusty rose dusk transition
    g.addColorStop(0.75, '#b88560');  // Pale amber horizon glow
    g.addColorStop(0.84, '#2a3548');  // Below horizon mist
    g.addColorStop(1.0, '#0c1524');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle faint stars in upper twilight sky
    for (let i = 0; i < 190; i++) {
      const sx = rng() * w;
      const sy = rng() * h * 0.44;
      const a = 0.2 + rng() * 0.65;
      const sr = 0.6 + rng() * 1.1;
      ctx.fillStyle = `rgba(236, 240, 255, ${a})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle glowing crescent moon in upper-right twilight sky
    const mx = w * 0.76;
    const my = h * 0.24;
    const mr = 16;
    const moonHalo = ctx.createRadialGradient(mx, my, 4, mx, my, mr * 4.5);
    moonHalo.addColorStop(0, 'rgba(235, 228, 205, 0.34)');
    moonHalo.addColorStop(1, 'rgba(235, 228, 205, 0.0)');
    ctx.fillStyle = moonHalo;
    ctx.beginPath();
    ctx.arc(mx, my, mr * 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2ecd6';
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111d33';
    ctx.beginPath();
    ctx.arc(mx - 6, my - 3, mr * 0.92, 0, Math.PI * 2);
    ctx.fill();

    // Soft wispy painted twilight clouds across mid-horizon
    for (let c = 0; c < 34; c++) {
      const cx = rng() * w;
      const cy = h * (0.44 + rng() * 0.26);
      const cw = 70 + rng() * 150;
      const ch = 10 + rng() * 24;
      const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, cw * 0.5);
      const isWarm = cy > h * 0.58;
      cg.addColorStop(0, isWarm ? 'rgba(218, 165, 126, 0.16)' : 'rgba(130, 146, 178, 0.13)');
      cg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = cg;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ch / cw);
      ctx.beginPath();
      ctx.arc(0, 0, cw * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }, 1, 1, true);
  skyTex.wrapS = THREE.ClampToEdgeWrapping;
  skyTex.wrapT = THREE.ClampToEdgeWrapping;

  const skyGeo = new THREE.SphereGeometry(148, 36, 24);
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, depthWrite: false, fog: false });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyDome);

  // Bake PMREM twilight environment map directly from the painted sky dome
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(skyGeo, skyMat));
  const envRT = pmrem.fromScene(envScene, 0.04);
  scene.environment = envRT.texture;
  pmrem.dispose();
  disposables.push(envRT);

  // ---------- 2. LIGHTING (Low Golden-Hour Key Sun + Twilight Hemisphere + Practical Glows) ----------
  const hemi = new THREE.HemisphereLight(0x7c9ec9, 0x243328, 0.88);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffc58a, 2.35);
  sun.position.set(-38, 25, 22);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 6;
  sun.shadow.camera.far = 120;
  sun.shadow.camera.left = -46;
  sun.shadow.camera.right = 46;
  sun.shadow.camera.top = 46;
  sun.shadow.camera.bottom = -46;
  sun.shadow.bias = -0.00045;
  sun.shadow.normalBias = 0.08;
  scene.add(sun);

  const rimLight = new THREE.DirectionalLight(0x78a4de, 0.78);
  rimLight.position.set(34, 24, -28);
  scene.add(rimLight);

  const addPractical = (x: number, y: number, z: number, color: number, intensity: number, dist: number) => {
    const pt = new THREE.PointLight(color, intensity, dist, 2);
    pt.position.set(x, y, z);
    scene.add(pt);
  };
  addPractical(0.5, 9.6, -5.0, 0xffb357, 24, 22);
  addPractical(-9.8, 2.2, 3.6, 0xffb860, 14, 15);
  addPractical(13.5, 5.2, 8.2, 0xffa64a, 13, 14);
  addPractical(-16.2, 4.8, -24.2, 0xffb255, 18, 18);

  // ---------- 3. SCULPTED HIGHLAND TERRAIN (Terraced Granite Cliff Strata + Mossy Valley) ----------
  const tSize = 114;
  const tSegs = 152;
  const terrainGeo = new THREE.PlaneGeometry(tSize, tSize, tSegs, tSegs);
  terrainGeo.rotateX(-Math.PI / 2);
  const pos = terrainGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const cShore = new THREE.Color('#2c322f');
  const cMoss = new THREE.Color('#2c442d');
  const cLawn = new THREE.Color('#3d5a36');
  const cRock = new THREE.Color('#57534e');
  const cWetSlate = new THREE.Color('#3e434a');
  const cPeak = new THREE.Color('#6a6c75');
  const tmpCol = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, getTerrainY(x, z));
  }
  terrainGeo.computeVertexNormals();
  const norm = terrainGeo.attributes.normal;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const slope = 1 - norm.getY(i);

    if (y < 0.35) {
      tmpCol.copy(cShore);
    } else if (slope > 0.2) {
      const strataBand = 0.5 + 0.5 * Math.sin(y * 3.4 + fbm(x * 0.2, z * 0.2, 2) * 2.0);
      tmpCol.copy(cWetSlate).lerp(cRock, strataBand);
      if (y > 8) tmpCol.lerp(cPeak, smoothstep(8, 16, y) * 0.6);
    } else {
      const grassMix = 0.5 + 0.5 * fbm(x * 0.14, z * 0.14, 2);
      tmpCol.copy(cMoss).lerp(cLawn, grassMix);
      if (y > 7.8) tmpCol.lerp(cPeak, smoothstep(7.8, 15.5, y) * 0.72);
    }
    colors[i * 3] = tmpCol.r;
    colors[i * 3 + 1] = tmpCol.g;
    colors[i * 3 + 2] = tmpCol.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    bumpMap: mats.terrainBump,
    bumpScale: 0.18,
    roughness: 0.91,
    metalness: 0.03,
  });
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.receiveShadow = true;
  terrain.castShadow = true;
  scene.add(terrain);

  // ---------- 4. BLACK LAKE WATER PLANE ----------
  const waterGeo = new THREE.PlaneGeometry(106, 106, 1, 1);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMesh = new THREE.Mesh(waterGeo, mats.water);
  waterMesh.position.y = 0.02;
  waterMesh.receiveShadow = true;
  scene.add(waterMesh);

  // Helper: Architectural Gothic Tower with Corbelled Machicolations, Dormers, Slate Spire & Brass Finial
  function buildTower(
    radius: number,
    height: number,
    spireH: number,
    opts?: { windows?: boolean; dark?: boolean; dormers?: boolean; octagonal?: boolean; copperSpire?: boolean }
  ): THREE.Group {
    const g = new THREE.Group();
    const segs = opts?.octagonal ? 8 : 16;
    const baseMat = opts?.dark ? mats.stoneDark : mats.stone;

    // Tapered cylindrical or octagonal stone shaft
    const body = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.95, radius * 1.05, height, segs), baseMat);
    body.position.y = height * 0.5;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // Stone plinth molding at base
    const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.08, radius * 1.14, 0.55, segs), mats.stoneDark);
    baseRing.position.y = 0.28;
    g.add(baseRing);

    if (opts?.windows) {
      const winBand = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.985, radius * 0.985, Math.min(height * 0.52, 2.7), segs, 1, true),
        mats.castleWindows
      );
      winBand.position.y = height * 0.62;
      g.add(winBand);
    }

    // Corbelled stone machicolation gallery + crenellated parapet ring
    const corbel = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.14, radius * 0.96, 0.55, segs),
      mats.stoneDark
    );
    corbel.position.y = height + 0.14;
    corbel.castShadow = true;
    g.add(corbel);

    // Individual crenellation merlons around parapet
    const merlonCount = opts?.octagonal ? 8 : 10;
    for (let m = 0; m < merlonCount; m++) {
      const a = (m / merlonCount) * Math.PI * 2;
      const merlon = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.26, 0.34, 0.2), mats.stone);
      merlon.position.set(Math.cos(a) * radius * 1.05, height + 0.55, Math.sin(a) * radius * 1.05);
      merlon.rotation.y = -a + Math.PI / 2;
      g.add(merlon);
    }

    if (spireH > 0) {
      const spireMat = opts?.copperSpire ? mats.copperPatina : mats.slate;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(radius * 1.18, spireH, segs), spireMat);
      spire.position.y = height + 0.38 + spireH * 0.5;
      spire.castShadow = true;
      g.add(spire);

      // Tiny turret dormers on hero spires
      if (opts?.dormers && radius >= 1.1) {
        for (let d = 0; d < 3; d++) {
          const da = (d / 3) * Math.PI * 2 + 0.4;
          const dormer = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.58, 0.52), mats.stone);
          dormer.position.set(Math.cos(da) * radius * 0.85, height + 0.85, Math.sin(da) * radius * 0.85);
          dormer.rotation.y = -da + Math.PI / 2;
          g.add(dormer);
          const dCap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.55, 4), mats.slate);
          dCap.position.set(Math.cos(da) * radius * 0.85, height + 1.38, Math.sin(da) * radius * 0.85);
          g.add(dCap);
        }
      }

      const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.06, 0.95, 6), mats.brass);
      finial.position.y = height + 0.38 + spireH + 0.44;
      g.add(finial);
    }
    return g;
  }

  // ---------- 5. WARNER BROS. STUDIO TOUR HOGWARTS CASTLE COMPLEX ----------
  const castleGroup = new THREE.Group();
  const baseY = 5.05;

  // Carved ashlar stone retaining walls, buttressed foundation arches & crenellated cliff-edge parapets
  const retainingWall = new THREE.Mesh(new THREE.BoxGeometry(15.2, 4.4, 10.6), mats.stoneDark);
  retainingWall.position.set(1.2, baseY - 2.05, -6.8);
  retainingWall.castShadow = true;
  retainingWall.receiveShadow = true;
  castleGroup.add(retainingWall);

  // Tapered stone bastions & buttressed retaining arches hugging the cliff perimeter (ZERO potato boulders!)
  for (let i = 0; i < 6; i++) {
    const bx = -5.4 + i * 2.64;
    const bastion = new THREE.Mesh(new THREE.BoxGeometry(0.92, 4.9, 1.35), mats.stone);
    bastion.position.set(bx, baseY - 2.1, -1.35);
    bastion.castShadow = true;
    bastion.receiveShadow = true;
    castleGroup.add(bastion);

    // Parapet battlement cap along south cliff edge
    const merlon = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.45, 0.42), mats.stone);
    merlon.position.set(bx, baseY + 0.36, -1.65);
    castleGroup.add(merlon);
  }

  // 5A. GREAT HALL (大礼堂 — Mullioned Gothic Windows, Buttresses, Dormers, Ridge Cresting & Copper Flèche)
  const greatHallGroup = new THREE.Group();
  const ghLen = 8.6;
  const ghW = 3.7;
  const ghH = 3.9;
  const ghBody = new THREE.Mesh(new THREE.BoxGeometry(ghLen, ghH, ghW), mats.castleWindows);
  ghBody.position.set(0.2, baseY + ghH * 0.5, -5.0);
  ghBody.castShadow = true;
  ghBody.receiveShadow = true;
  greatHallGroup.add(ghBody);

  // Steep pitched Welsh slate roof
  const ghRoofShape = new THREE.Shape();
  ghRoofShape.moveTo(-ghW * 0.58, 0);
  ghRoofShape.lineTo(ghW * 0.58, 0);
  ghRoofShape.lineTo(0, 2.7);
  ghRoofShape.closePath();
  const ghRoofGeo = new THREE.ExtrudeGeometry(ghRoofShape, { depth: ghLen + 0.45, bevelEnabled: false });
  ghRoofGeo.rotateY(Math.PI / 2);
  const ghRoof = new THREE.Mesh(ghRoofGeo, mats.slate);
  ghRoof.position.set(0.2 - (ghLen + 0.45) * 0.5, baseY + ghH - 0.05, -5.0);
  ghRoof.castShadow = true;
  greatHallGroup.add(ghRoof);

  // Bronze Gothic ridge cresting along roof spine
  const ridgeBar = new THREE.Mesh(new THREE.BoxGeometry(ghLen + 0.2, 0.16, 0.12), mats.brass);
  ridgeBar.position.set(0.2, baseY + ghH + 2.68, -5.0);
  greatHallGroup.add(ridgeBar);

  // 4 Slate roof dormers along the front slope
  for (let d = 0; d < 4; d++) {
    const dx = -2.6 + d * 1.85;
    const dBox = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.62, 0.6), mats.stone);
    dBox.position.set(dx, baseY + ghH + 0.9, -5.0 + 1.15);
    greatHallGroup.add(dBox);
    const dSpire = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.65, 4), mats.slate);
    dSpire.position.set(dx, baseY + ghH + 1.5, -5.0 + 1.15);
    greatHallGroup.add(dSpire);
  }

  // 6 pairs of stepped gothic stone buttresses + pinnacles
  for (let i = 0; i < 6; i++) {
    const bx = -3.3 + i * 1.4;
    for (const side of [-1, 1]) {
      const but = new THREE.Mesh(new THREE.BoxGeometry(0.34, ghH + 0.35, 0.56), mats.stone);
      but.position.set(bx, baseY + ghH * 0.5, -5.0 + side * (ghW * 0.5 + 0.15));
      but.castShadow = true;
      greatHallGroup.add(but);

      const pinnacle = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.98, 4), mats.stoneDark);
      pinnacle.position.set(bx, baseY + ghH + 0.62, -5.0 + side * (ghW * 0.5 + 0.15));
      greatHallGroup.add(pinnacle);
    }
  }

  // Delicate Copper-Patina Gothic Bell Flèche Spire crowning the Great Hall
  const fleche = buildTower(0.44, 1.7, 2.55, { dark: true, copperSpire: true });
  fleche.position.set(0.2, baseY + ghH + 1.9, -5.0);
  greatHallGroup.add(fleche);

  // Entrance Courtyard terrace + flanking Twin Viaduct Entrance Towers
  const courtyard = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.72, 4.2), mats.stone);
  courtyard.position.set(-5.6, baseY + 0.22, -5.0);
  courtyard.receiveShadow = true;
  greatHallGroup.add(courtyard);

  const twinBellL = buildTower(0.75, 4.6, 2.6, { octagonal: true, windows: true });
  twinBellL.position.set(-4.3, baseY, -7.2);
  const twinBellR = buildTower(0.75, 4.6, 2.6, { octagonal: true, windows: true });
  twinBellR.position.set(-4.3, baseY, -2.9);
  greatHallGroup.add(twinBellL, twinBellR);

  tagLocation(greatHallGroup, 'great_hall');
  castleGroup.add(greatHallGroup);

  // 5B. GRAND STAIRCASE KEEP & MULTI-TIERED CLUSTER (8–10 Staggered Towers + Walkways!)
  const keep = buildTower(2.4, 7.9, 5.4, { windows: true, dormers: true });
  keep.position.set(0.8, baseY, -9.3);
  for (const ang of [0.55, 2.35, 4.2]) {
    const miniT = buildTower(0.66, 5.0, 2.75, { dark: true });
    miniT.position.set(Math.cos(ang) * 2.2, 3.2, Math.sin(ang) * 2.2);
    keep.add(miniT);
  }
  // Defence Against the Dark Arts Tower & Quad Wing
  const dadaTower = buildTower(1.25, 6.6, 3.8, { octagonal: true, windows: true, dormers: true });
  dadaTower.position.set(-2.9, baseY, -10.8);
  const quadWing = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.4, 2.6), mats.castleWindows);
  quadWing.position.set(-1.5, baseY + 1.7, -9.6);
  quadWing.castShadow = true;
  castleGroup.add(keep, dadaTower, quadWing);
  tagLocation(keep, 'great_hall');
  tagLocation(dadaTower, 'great_hall');

  // 5C. ASTRONOMY TOWER (Cantilevered Stone Observatory Balcony + Rotating Brass Armillary)
  const astroGroup = new THREE.Group();
  const astroTower = buildTower(1.48, 10.2, 3.4, { windows: true, dormers: true });
  astroTower.position.set(4.8, baseY, -9.0);
  astroGroup.add(astroTower);

  // Cantilevered stone observatory balcony ring with balustrade
  const balcony = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 1.55, 0.55, 16), mats.stone);
  balcony.position.set(4.8, baseY + 8.6, -9.0);
  balcony.castShadow = true;
  astroGroup.add(balcony);

  const subT1 = buildTower(1.08, 7.1, 3.7, { windows: true, dark: true });
  subT1.position.set(7.0, baseY, -7.2);
  const subT2 = buildTower(0.9, 6.2, 3.3, { dark: true, octagonal: true });
  subT2.position.set(3.4, baseY, -11.6);
  const cloister = new THREE.Mesh(new THREE.BoxGeometry(5.8, 3.3, 2.5), mats.castleWindows);
  cloister.position.set(4.9, baseY + 1.65, -6.2);
  cloister.castShadow = true;
  astroGroup.add(subT1, subT2, cloister);

  // Animated golden brass armillary astrolabe crowning the Astronomy Tower
  const astrolabe = new THREE.Group();
  astrolabe.position.set(4.8, baseY + 14.3, -9.0);
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.055, 8, 32), mats.brass);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.045, 8, 28), mats.brass);
  ring2.rotation.x = Math.PI * 0.35;
  const ring3 = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.04, 8, 24), mats.brass);
  ring3.rotation.y = Math.PI * 0.4;
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 12), mats.warmGlow);
  astrolabe.add(ring1, ring2, ring3, orb);
  astroGroup.add(astrolabe);
  tagLocation(astroGroup, 'astronomy_tower');
  castleGroup.add(astroGroup);

  // 5D. GRAND 6-ARCH STONE VIADUCT BRIDGE & GOTHIC CLOCK TOWER
  const viaductGroup = new THREE.Group();
  const vStart = new THREE.Vector3(-4.8, baseY + 0.15, -5.8);
  const vEnd = new THREE.Vector3(-11.4, baseY + 0.15, -7.8);
  const vVec = new THREE.Vector3().subVectors(vEnd, vStart);
  const vLen = vVec.length();
  const vMid = new THREE.Vector3().addVectors(vStart, vEnd).multiplyScalar(0.5);
  const vAngle = -Math.atan2(vVec.z, vVec.x);

  const bridgeBody = new THREE.Group();
  bridgeBody.position.copy(vMid);
  bridgeBody.rotation.y = vAngle;

  // Roadway deck + crenellated stone parapets on both sides
  const deck = new THREE.Mesh(new THREE.BoxGeometry(vLen, 0.48, 1.55), mats.stone);
  deck.castShadow = true;
  deck.receiveShadow = true;
  bridgeBody.add(deck);

  for (const side of [-0.72, 0.72]) {
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(vLen, 0.42, 0.16), mats.stoneDark);
    parapet.position.set(0, 0.42, side);
    bridgeBody.add(parapet);
  }

  // 6 Carved Stone Viaduct Arches & Tall Tapered Piers descending into ravine
  const archCount = 6;
  const span = vLen / archCount;
  for (let i = 0; i <= archCount; i++) {
    const px = -vLen * 0.5 + i * span;
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.38, 5.4, 1.38), mats.stoneDark);
    pier.position.set(px, -2.85, 0);
    pier.castShadow = true;
    bridgeBody.add(pier);

    if (i < archCount) {
      const archRing = new THREE.Mesh(
        new THREE.TorusGeometry(span * 0.42, 0.14, 6, 12, Math.PI),
        mats.stone
      );
      archRing.position.set(px + span * 0.5, -0.68, 0);
      archRing.scale.set(1, 0.9, 5.2);
      bridgeBody.add(archRing);
    }
  }
  viaductGroup.add(bridgeBody);

  // Gothic Clock Tower with High-Res Antique Bronze Roman-Numeral Clock Face & Belfry Arches
  const clockTower = new THREE.Mesh(new THREE.BoxGeometry(2.65, 6.8, 2.65), mats.stone);
  clockTower.position.set(-11.4, baseY + 2.8, -7.8);
  clockTower.castShadow = true;
  clockTower.receiveShadow = true;
  viaductGroup.add(clockTower);

  // Corner stone buttress strips on Clock Tower
  for (const cx of [-1.25, 1.25]) {
    for (const cz of [-1.25, 1.25]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.35, 7.0, 0.35), mats.stoneDark);
      strip.position.set(-11.4 + cx, baseY + 2.8, -7.8 + cz);
      viaductGroup.add(strip);
    }
  }

  const clockRoof = new THREE.Mesh(new THREE.ConeGeometry(2.15, 3.3, 4), mats.slate);
  clockRoof.rotation.y = Math.PI / 4;
  clockRoof.position.set(-11.4, baseY + 6.2 + 1.65, -7.8);
  clockRoof.castShadow = true;
  viaductGroup.add(clockRoof);

  const clockFinial = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.9, 6), mats.brass);
  clockFinial.position.set(-11.4, baseY + 9.9, -7.8);
  viaductGroup.add(clockFinial);

  // Antique Gothic Clock Face on front & side
  const clockFront = new THREE.Mesh(new THREE.CircleGeometry(0.92, 28), mats.clockFace);
  clockFront.position.set(-11.4, baseY + 4.35, -6.45);
  viaductGroup.add(clockFront);

  // Covered Wooden Bridge descending toward grounds
  const woodBridge = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.92, 1.12), mats.timber);
  woodBridge.position.set(-11.4, baseY - 0.55, -3.7);
  woodBridge.rotation.y = Math.PI / 2;
  woodBridge.rotation.z = -0.18;
  woodBridge.castShadow = true;
  viaductGroup.add(woodBridge);
  tagLocation(viaductGroup, 'great_hall');
  castleGroup.add(viaductGroup);

  scene.add(castleGroup);

  // ---------- 6. BOATHOUSE & WINDING LANTERN-LIT CLIFF STAIR (黑湖船屋) ----------
  const boathouseGroup = new THREE.Group();
  const bhX = -9.8;
  const bhZ = 3.6;
  const bhDeck = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.48, 4.4), mats.stoneDark);
  bhDeck.position.set(bhX, 0.24, bhZ);
  bhDeck.receiveShadow = true;
  boathouseGroup.add(bhDeck);

  const bhWalls = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.65, 3.3), mats.timber);
  bhWalls.position.set(bhX, 1.18, bhZ);
  bhWalls.castShadow = true;
  boathouseGroup.add(bhWalls);

  const bhRoof = new THREE.Mesh(new THREE.ConeGeometry(2.65, 1.65, 4), mats.slate);
  bhRoof.rotation.y = Math.PI / 4;
  bhRoof.position.set(bhX, 2.75, bhZ);
  bhRoof.castShadow = true;
  boathouseGroup.add(bhRoof);

  for (const sx of [-1.45, 1.45]) {
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), mats.warmGlow);
    lantern.position.set(bhX + sx, 1.28, bhZ + 1.95);
    boathouseGroup.add(lantern);
  }

  // Winding stone stair with glowing brass lanterns climbing the granite cliff to Castle Courtyard
  for (let s = 0; s < 14; s++) {
    const t = s / 13;
    const sx = THREE.MathUtils.lerp(bhX + 1.1, -5.1, t) + Math.sin(t * Math.PI * 1.5) * 0.85;
    const sz = THREE.MathUtils.lerp(bhZ - 1.3, -3.2, t);
    const sy = Math.max(0.32, getTerrainY(sx, sz)) + 0.14;
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.3, 0.72), mats.stone);
    step.position.set(sx, sy, sz);
    step.receiveShadow = true;
    boathouseGroup.add(step);

    if (s % 4 === 1) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.75, 6), mats.iron);
      post.position.set(sx + 0.55, sy + 0.45, sz);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), mats.warmGlow);
      lamp.position.set(sx + 0.55, sy + 0.86, sz);
      boathouseGroup.add(post, lamp);
    }
  }

  const boats: THREE.Mesh[] = [];
  for (let b = 0; b < 3; b++) {
    const boat = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.18, 1.15), mats.timber);
    boat.position.set(bhX - 2.3 - b * 0.9, 0.12, bhZ + 2.3 + (b % 2) * 0.75);
    boat.rotation.y = 0.4 + b * 0.35;
    boathouseGroup.add(boat);
    boats.push(boat);
  }
  tagLocation(boathouseGroup, 'boathouse');
  scene.add(boathouseGroup);

  // ---------- 7. HERBOLOGY GREENHOUSES (草药学温室) ----------
  const greenGroup = new THREE.Group();
  const gx = 10.4;
  const gz = -4.6;
  const gy = getTerrainY(gx, gz);
  const gBase = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.25, 4.6), mats.stone);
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

    const rib = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.1, 0.1), mats.iron);
    rib.position.set(domeX, gy + 2.25, gz);
    greenGroup.add(rib);
  }
  tagLocation(greenGroup, 'greenhouses');
  scene.add(greenGroup);

  // ---------- 8. HAGRID'S HUT & PUMPKIN PATCH (海格小屋与南瓜地) ----------
  const hagridGroup = new THREE.Group();
  const hx = 13.5;
  const hz = 8.2;
  const hy = getTerrainY(hx, hz);

  const hutMain = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.98, 2.35, 12), mats.stoneDark);
  hutMain.position.set(hx, hy + 1.0, hz);
  hutMain.castShadow = true;
  hutMain.receiveShadow = true;
  hagridGroup.add(hutMain);

  const hutRoof1 = new THREE.Mesh(new THREE.ConeGeometry(2.38, 2.15, 12), mats.slate);
  hutRoof1.position.set(hx, hy + 3.18, hz);
  hutRoof1.castShadow = true;
  hagridGroup.add(hutRoof1);

  const hutSub = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.28, 1.85, 10), mats.stone);
  hutSub.position.set(hx + 2.15, hy + 0.85, hz + 0.7);
  hutSub.castShadow = true;
  hagridGroup.add(hutSub);

  const hutRoof2 = new THREE.Mesh(new THREE.ConeGeometry(1.58, 1.55, 10), mats.slate);
  hutRoof2.position.set(hx + 2.15, hy + 2.52, hz + 0.7);
  hutRoof2.castShadow = true;
  hagridGroup.add(hutRoof2);

  const hutWin = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.14), mats.warmGlow);
  hutWin.position.set(hx - 1.55, hy + 1.2, hz + 1.05);
  hutWin.rotation.y = -0.85;
  hagridGroup.add(hutWin);

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.75, 0.45), mats.stoneDark);
  chimney.position.set(hx - 0.8, hy + 3.65, hz - 0.5);
  hagridGroup.add(chimney);

  const smokePuffs: { mesh: THREE.Mesh; phase: number; baseX: number; baseY: number; baseZ: number }[] = [];
  const smokeMat = new THREE.MeshBasicMaterial({
    map: mats.mistMat.map,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (let p = 0; p < 5; p++) {
    const puff = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), smokeMat);
    hagridGroup.add(puff);
    smokePuffs.push({ mesh: puff, phase: p / 5, baseX: hx - 0.8, baseY: hy + 4.5, baseZ: hz - 0.5 });
  }

  const pumpkinMat = new THREE.MeshStandardMaterial({ color: 0xc96222, roughness: 0.75 });
  for (let k = 0; k < 14; k++) {
    const px = hx - 2.6 + rng() * 4.4;
    const pz = hz + 2.1 + rng() * 2.5;
    const py = getTerrainY(px, pz);
    const pr = 0.22 + rng() * 0.16;
    const pump = new THREE.Mesh(new THREE.SphereGeometry(pr, 8, 6), pumpkinMat);
    pump.scale.set(1.15, 0.78, 1.15);
    pump.position.set(px, py + pr * 0.62, pz);
    pump.castShadow = true;
    hagridGroup.add(pump);
  }
  tagLocation(hagridGroup, 'hagrid_hut');
  scene.add(hagridGroup);

  // ---------- 9. QUIDDITCH PITCH (100% Dry Terraced Meadow + Victorian Timber Towers + Muted Heraldic Banners) ----------
  const quidGroup = new THREE.Group();
  const qx = -18.5;
  const qz = 19.2;
  const qy = getTerrainY(qx, qz);

  // Sunken stone stadium border + crisp chalk-marked emerald oval turf
  const stadiumBorder = new THREE.Mesh(new THREE.CylinderGeometry(6.45, 6.85, 0.55, 32), mats.stoneDark);
  stadiumBorder.scale.set(1.05, 1, 0.74);
  stadiumBorder.position.set(qx, qy + 0.15, qz);
  stadiumBorder.receiveShadow = true;
  quidGroup.add(stadiumBorder);

  const turfOval = new THREE.Mesh(new THREE.CircleGeometry(6.2, 32), mats.pitchMat);
  turfOval.rotation.x = -Math.PI / 2;
  turfOval.scale.set(1.04, 0.73, 1);
  turfOval.position.set(qx, qy + 0.44, qz);
  turfOval.receiveShadow = true;
  quidGroup.add(turfOval);

  // 12 Weathered Dark-Timber & Wrought-Iron Victorian Spectator Towers with Muted Heraldic Banners
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const tx = qx + Math.cos(ang) * 6.5;
    const tz = qz + Math.sin(ang) * 4.55;
    const ty = qy + 0.25;
    const bMat = mats.bannerMats[i % 4];

    const towerG = new THREE.Group();
    towerG.position.set(tx, ty, tz);
    towerG.lookAt(qx, ty, qz);

    // Dark-timber framed tower shaft
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.92, 2.8, 0.92), mats.timber);
    shaft.position.y = 1.4;
    shaft.castShadow = true;
    towerG.add(shaft);

    // Wrought-iron balcony railing
    const rail = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.18, 1.12), mats.iron);
    rail.position.y = 2.65;
    towerG.add(rail);

    // Slate pyramidal Victorian pavilion canopy + brass finial
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.82, 1.45, 4), mats.slate);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 3.55;
    roof.castShadow = true;
    towerG.add(roof);

    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.04, 0.45, 6), mats.brass);
    finial.position.y = 4.45;
    towerG.add(finial);

    // Muted richly textured heraldic House banner hanging toward the pitch
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 1.95), bMat);
    banner.position.set(0, 1.62, 0.5);
    towerG.add(banner);

    quidGroup.add(towerG);
  }

  // 6 Slender Gilded Brass Quidditch Goal Hoops
  for (const dir of [-1, 1]) {
    const heights = [2.35, 3.25, 2.55];
    const offsets = [-1.2, 0, 1.2];
    for (let g = 0; g < 3; g++) {
      const gxPos = qx + dir * 4.55;
      const gzPos = qz + offsets[g];
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, heights[g], 6), mats.brass);
      pole.position.set(gxPos, qy + 0.44 + heights[g] * 0.5, gzPos);
      quidGroup.add(pole);

      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.042, 8, 20), mats.brass);
      hoop.position.set(gxPos, qy + 0.44 + heights[g] + 0.36, gzPos);
      hoop.rotation.y = Math.PI / 2;
      quidGroup.add(hoop);
    }
  }
  tagLocation(quidGroup, 'quidditch_pitch');
  scene.add(quidGroup);

  // ---------- 10. WHOMPING WILLOW (Gnarled Twisted Trunk, Root Buttresses, Forked Limbs & Drooping Fronds) ----------
  const willowGroup = new THREE.Group();
  const wx = 5.6;
  const wz = 12.4;
  const wy = getTerrainY(wx, wz);
  willowGroup.position.set(wx, wy, wz);

  const barkMat = new THREE.MeshStandardMaterial({ color: 0x2c221a, roughness: 0.95 });
  const frondMat = new THREE.MeshStandardMaterial({ color: 0x253823, roughness: 0.88, side: THREE.DoubleSide });

  // Gnarled lower + slightly twisted upper trunk
  const trunkLow = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.88, 1.6, 8), barkMat);
  trunkLow.position.y = 0.78;
  trunkLow.rotation.z = 0.08;
  trunkLow.castShadow = true;
  willowGroup.add(trunkLow);

  const trunkUp = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.56, 1.45, 8), barkMat);
  trunkUp.position.set(-0.1, 2.05, 0.05);
  trunkUp.rotation.z = -0.12;
  trunkUp.castShadow = true;
  willowGroup.add(trunkUp);

  // 5 Flaring root buttresses gripping the earth
  for (let r = 0; r < 5; r++) {
    const ra = (r / 5) * Math.PI * 2 + 0.2;
    const root = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.34, 1.5, 6), barkMat);
    root.position.set(Math.cos(ra) * 0.65, 0.38, Math.sin(ra) * 0.65);
    root.rotation.y = -ra;
    root.rotation.z = -0.78;
    willowGroup.add(root);
  }

  // 7 Crooked multi-segment branches with layered drooping willow frond clusters (no cartoon spheres!)
  const willowBranches: { pivot: THREE.Group; phase: number }[] = [];
  for (let b = 0; b < 7; b++) {
    const ang = (b / 7) * Math.PI * 2 + 0.3;
    const pivot = new THREE.Group();
    pivot.position.set(Math.cos(ang) * 0.28, 2.45, Math.sin(ang) * 0.28);
    pivot.rotation.y = ang;

    const limb1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 1.75, 6), barkMat);
    limb1.position.set(0.55, 0.52, 0);
    limb1.rotation.z = -0.76;
    limb1.castShadow = true;
    pivot.add(limb1);

    const limb2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 1.55, 5), barkMat);
    limb2.position.set(1.55, 1.1, 0.12);
    limb2.rotation.z = -1.12;
    limb2.castShadow = true;
    pivot.add(limb2);

    // Drooping conical willow foliage fronds hanging from the branch elbow & tip
    for (let f = 0; f < 3; f++) {
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.45 - f * 0.08, 1.45, 6, 1, true), frondMat);
      frond.position.set(1.05 + f * 0.52, 0.55 + (f === 1 ? 0.32 : 0), (f - 1) * 0.22);
      frond.rotation.z = 0.12;
      pivot.add(frond);
    }

    willowGroup.add(pivot);
    willowBranches.push({ pivot, phase: b * 0.95 });
  }
  tagLocation(willowGroup, 'whomping_willow');
  scene.add(willowGroup);

  // ---------- 11. OWLERY + CIRCLING OWLS (猫头鹰棚屋) ----------
  const owleryGroup = new THREE.Group();
  const ox = -20.2;
  const oz = -8.2;
  const oy = getTerrainY(ox, oz);
  const owlTower = buildTower(1.45, 5.1, 1.9, { dark: true, windows: true });
  owlTower.position.set(ox, oy - 0.5, oz);
  owleryGroup.add(owlTower);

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
      height: oy + 5.9 + (i % 3) * 0.75,
    });
  }
  tagLocation(owleryGroup, 'owlery');
  scene.add(owleryGroup);

  // ---------- 12. FORBIDDEN FOREST (3-Tiered Jagged Highland Conifers via InstancedMesh + Soft Valley Mist) ----------
  const treeCount = 340;
  const trunkGeo = new THREE.CylinderGeometry(0.11, 0.22, 1.5, 5);
  const tier1Geo = new THREE.ConeGeometry(1.18, 1.9, 7);
  const tier2Geo = new THREE.ConeGeometry(0.9, 1.75, 7);
  const tier3Geo = new THREE.ConeGeometry(0.58, 1.55, 6);

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x291e16, roughness: 0.95 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.89 });

  const instTrunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const instT1 = new THREE.InstancedMesh(tier1Geo, canopyMat, treeCount);
  const instT2 = new THREE.InstancedMesh(tier2Geo, canopyMat, treeCount);
  const instT3 = new THREE.InstancedMesh(tier3Geo, canopyMat, treeCount);
  instT1.castShadow = true;
  instT2.castShadow = true;
  instT1.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const treePalette = [
    new THREE.Color('#152923'),
    new THREE.Color('#1b3329'),
    new THREE.Color('#172b2e'),
    new THREE.Color('#20382c'),
    new THREE.Color('#132420'),
  ];

  let placed = 0;
  let attempts = 0;
  while (placed < treeCount && attempts < 2600) {
    attempts++;
    const pickEast = rng() < 0.62;
    const tx = pickEast ? 16.5 + rng() * 23.0 : -10.0 + rng() * 44.0;
    const tz = pickEast ? -26.0 + rng() * 46.0 : -36.0 + rng() * 20.0;
    const ty = getTerrainY(tx, tz);

    if (ty < 0.9) continue;
    if (Math.hypot(tx - 1.2, tz + 6.8) < 12.0) continue;
    if (Math.hypot(tx - 13.5, tz - 8.2) < 5.6) continue;
    if (Math.hypot(tx - 10.4, tz + 4.6) < 4.6) continue;
    if (Math.hypot(tx + 16.2, tz + 24.2) < 8.4) continue;
    if (Math.hypot(tx + 18.5, tz - 19.2) < 10.0) continue;

    const sc = 0.72 + rng() * 0.95;
    const col = treePalette[Math.floor(rng() * treePalette.length)];
    const rotBase = rng() * Math.PI * 2;

    dummy.position.set(tx, ty + 0.55 * sc, tz);
    dummy.rotation.set(0, rotBase, 0);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    instTrunks.setMatrixAt(placed, dummy.matrix);

    // 3 staggered jagged needle whorls
    dummy.position.set(tx, ty + 1.55 * sc, tz);
    dummy.rotation.set(0, rotBase, 0);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    instT1.setMatrixAt(placed, dummy.matrix);
    instT1.setColorAt(placed, col);

    dummy.position.set(tx, ty + 2.55 * sc, tz);
    dummy.rotation.set(0, rotBase + 0.52, 0);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    instT2.setMatrixAt(placed, dummy.matrix);
    instT2.setColorAt(placed, col);

    dummy.position.set(tx, ty + 3.45 * sc, tz);
    dummy.rotation.set(0, rotBase + 1.15, 0);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    instT3.setMatrixAt(placed, dummy.matrix);
    instT3.setColorAt(placed, col);

    placed++;
  }
  for (const inst of [instTrunks, instT1, instT2, instT3]) {
    inst.count = placed;
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  }

  const forestGroup = new THREE.Group();
  forestGroup.add(instTrunks, instT1, instT2, instT3);

  // Soft radial-gradient drifting valley mist planes hovering over Black Lake cove & Forbidden Forest edge
  const mistBands: { mesh: THREE.Mesh; baseX: number; phase: number }[] = [];
  const mistSpots: [number, number, number, number][] = [
    [-6.0, 1.35, 5.5, 13.0],
    [-15.5, 1.25, 4.2, 12.0],
    [18.8, 4.6, -9.5, 14.0],
    [21.5, 4.4, -1.5, 14.0],
    [19.2, 3.8, 5.8, 12.5],
    [-9.0, 3.8, -18.5, 14.0],
  ];
  for (let m = 0; m < mistSpots.length; m++) {
    const [mx, my, mz, mw] = mistSpots[m];
    const mist = new THREE.Mesh(new THREE.PlaneGeometry(mw, mw * 0.42), mats.mistMat);
    mist.position.set(mx, my, mz);
    mist.rotation.x = -Math.PI * 0.36;
    forestGroup.add(mist);
    mistBands.push({ mesh: mist, baseX: mx, phase: m * 1.15 });
  }
  tagLocation(forestGroup, 'forbidden_forest');
  scene.add(forestGroup);

  // ---------- 13. HOGSMEADE VILLAGE & HOGWARTS EXPRESS VIADUCT (霍格莫德村) ----------
  const hogsGroup = new THREE.Group();
  const hgx = -16.2;
  const hgz = -24.2;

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
  const frostRoofMat = new THREE.MeshStandardMaterial({ color: 0x5c6978, roughness: 0.68 });

  for (const [dx, dz, rot] of cottageOffsets) {
    const cx = hgx + dx;
    const cz = hgz + dz;
    const cy = getTerrainY(cx, cz);
    const cot = new THREE.Group();
    cot.position.set(cx, cy, cz);
    cot.rotation.y = rot;

    const w = 1.4 + rng() * 0.58;
    const h = 1.2 + rng() * 0.55;
    const d = 1.2 + rng() * 0.45;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.stone);
    body.position.y = h * 0.5;
    body.castShadow = true;
    cot.add(body);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.85, 1.28, 4), frostRoofMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = h + 0.58;
    roof.castShadow = true;
    cot.add(roof);

    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.38), mats.warmGlow);
    win.position.set(0, h * 0.52, d * 0.51);
    cot.add(win);
    hogsGroup.add(cot);
  }

  const viaductPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const vx = -27.0 + t * 18.5;
    const vz = -28.8 + Math.sin(t * Math.PI) * 3.8;
    viaductPts.push(new THREE.Vector3(vx, 5.4, vz));
    if (i < 8) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.55, 4.6, 0.85), mats.stoneDark);
      pier.position.set(vx, 3.1, vz);
      hogsGroup.add(pier);
    }
  }
  const railCurve = new THREE.CatmullRomCurve3(viaductPts);
  const railDeck = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 24, 0.34, 6, false), mats.stone);
  hogsGroup.add(railDeck);

  const expressGroup = new THREE.Group();
  const expressBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.48, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x861d22, roughness: 0.45, metalness: 0.25 })
  );
  const expressLight = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), mats.warmGlow);
  expressLight.position.set(0.6, 0.05, 0);
  expressGroup.add(expressBody, expressLight);
  hogsGroup.add(expressGroup);

  tagLocation(hogsGroup, 'hogsmeade');
  scene.add(hogsGroup);

  // ---------- 14. FLOATING GOLDEN FIREFLIES / MAGIC MOTES ----------
  const moteCount = 95;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (rng() - 0.5) * 60;
    motePos[i * 3 + 1] = 2.2 + rng() * 14.5;
    motePos[i * 3 + 2] = (rng() - 0.5) * 56;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const moteMat = new THREE.PointsMaterial({
    color: 0xffd78a,
    size: 0.2,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  scene.add(motes);

  const update = (elapsed: number, dt: number) => {
    mats.waterBump.offset.x += dt * 0.018;
    mats.waterBump.offset.y += dt * 0.012;

    astrolabe.rotation.y = elapsed * 0.28;
    ring2.rotation.z = elapsed * 0.42;
    ring3.rotation.x = elapsed * 0.35;

    for (const o of owls) {
      const a = o.angle + elapsed * o.speed;
      o.mesh.position.set(ox + Math.cos(a) * o.radius, o.height + Math.sin(elapsed * 2.2 + o.angle) * 0.22, oz + Math.sin(a) * o.radius);
      o.mesh.rotation.y = -a;
    }

    for (const s of smokePuffs) {
      const t = (elapsed * 0.16 + s.phase) % 1;
      s.mesh.position.set(
        s.baseX + Math.sin(elapsed + s.phase * 6) * 0.24 + t * 0.7,
        s.baseY + t * 2.7,
        s.baseZ + t * 0.35
      );
      s.mesh.scale.setScalar(0.5 + t * 1.45);
    }

    for (const b of willowBranches) {
      b.pivot.rotation.z = Math.sin(elapsed * 1.35 + b.phase) * 0.14;
    }

    for (let i = 0; i < boats.length; i++) {
      boats[i].position.y = 0.11 + Math.sin(elapsed * 1.8 + i * 1.6) * 0.04;
      boats[i].rotation.z = Math.sin(elapsed * 1.3 + i) * 0.04;
    }

    for (const m of mistBands) {
      m.mesh.position.x = m.baseX + Math.sin(elapsed * 0.18 + m.phase) * 1.6;
    }

    const trainT = (elapsed * 0.035) % 1;
    const pNow = railCurve.getPointAt(trainT);
    const pNext = railCurve.getPointAt((trainT + 0.01) % 1);
    expressGroup.position.set(pNow.x, pNow.y + 0.42, pNow.z);
    expressGroup.lookAt(pNext.x, pNext.y + 0.42, pNext.z);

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

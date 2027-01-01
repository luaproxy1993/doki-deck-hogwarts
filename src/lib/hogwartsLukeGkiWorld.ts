import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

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

// Coordinates calibrated directly against LukeGki's normalized Hogwarts Grounds & Hogsmeade GLB
// (normalized X in [-33.65, 33.65], Y in [0, 15.02], Z in [-50, 50])
export const HOGWARTS_LOCATIONS: MapLocationDef[] = [
  {
    id: 'great_hall',
    name: '大礼堂',
    category: '城堡主群 · 中央高地',
    desc: '巍峨的苏格兰石砌城堡俯瞰黑湖绝壁，四学院长桌与施了魔法的星穹天花板就藏在这座哥特大礼堂之下。',
    status: '可前往探索',
    deckCard: 'narrative',
    anchor: [0.3, 10.6, 8.6],
    camPos: [14.5, 16.5, 22.0],
    camTarget: [0.3, 7.6, 8.6],
  },
  {
    id: 'astronomy_tower',
    name: '天文塔',
    category: '城堡主群 · 最高塔楼',
    desc: '霍格沃茨海拔最高的纤细尖塔，可俯瞰整片黑湖、禁林与远方霍格莫德的灯火，辛尼斯塔教授常在此开设午夜观星课。',
    status: '可前往探索',
    deckCard: 'dorm',
    anchor: [1.6, 12.2, 6.8],
    camPos: [12.5, 17.5, 17.5],
    camTarget: [1.4, 9.2, 6.8],
  },
  {
    id: 'clock_tower',
    name: '钟楼与高架桥',
    category: '城堡西翼 · 钟楼庭院',
    desc: '古铜罗马数字钟盘在暮色中透出琥珀微光，管理员费尔奇与洛丽丝夫人常在此巡逻，通往城堡外庭与湖畔石阶。',
    status: '可前往探索',
    deckCard: 'narrative',
    anchor: [-1.4, 10.4, 10.2],
    camPos: [-13.5, 15.5, 21.0],
    camTarget: [-1.2, 7.5, 10.0],
  },
  {
    id: 'boathouse',
    name: '黑湖船屋',
    category: '黑湖岸畔 · 新生登陆点',
    desc: '紧贴花岗岩绝壁水面的木构船屋，提灯在墨蓝湖面上拖出碎金倒影，一年级新生随海格乘船渡湖后由此登岸。',
    status: '可前往探索',
    deckCard: 'narrative',
    anchor: [-2.4, 7.4, 8.2],
    camPos: [-14.0, 13.0, 16.0],
    camTarget: [-2.4, 6.4, 8.2],
  },
  {
    id: 'greenhouses',
    name: '草药学温室',
    category: '城堡东南翼 · 玻璃穹顶',
    desc: '依城堡东南城墙而建的维多利亚玻璃温室，透出温润翠绿与暖金微光，斯普劳特教授在此照料曼德拉草与魔鬼网。',
    status: '可前往探索',
    deckCard: 'potions',
    anchor: [3.2, 7.8, 12.2],
    camPos: [14.0, 13.5, 22.0],
    camTarget: [3.2, 6.8, 12.2],
  },
  {
    id: 'hagrid_hut',
    name: '海格小屋',
    category: '南坡草坪 · 禁林边沿',
    desc: '背靠禁林边缘的圆石木屋，烟囱冒着淡淡青烟，院外干石墙边堆满浑圆大南瓜，猎犬牙牙常在门口摇尾迎客。',
    status: '可前往探索',
    deckCard: 'forest',
    anchor: [7.6, 7.6, 11.4],
    camPos: [18.0, 13.5, 22.0],
    camTarget: [7.6, 6.6, 11.4],
  },
  {
    id: 'quidditch_pitch',
    name: '魁地奇球场',
    category: '东岸草场 · 竞技场',
    desc: '环绕黑湖东岸的下沉式椭圆绿茵球场与高耸木构看台，四学院旗帜迎风轻拂，霍琦夫人常在此指导飞行课。',
    status: '可前往探索',
    deckCard: 'duel',
    anchor: [12.4, 8.2, 1.0],
    camPos: [25.0, 15.5, 13.0],
    camTarget: [12.4, 7.0, 1.0],
  },
  {
    id: 'whomping_willow',
    name: '打人柳',
    category: '城堡外坪 · 独木空地',
    desc: '孤零零立在湖岸斜坡空地上的盘根古柳，粗枝在苏格兰夜风中不安地微微晃动，树根深处暗藏通往尖叫棚屋的密道。',
    status: '可前往探索',
    deckCard: 'forest',
    anchor: [5.5, 7.8, 5.6],
    camPos: [16.5, 14.0, 16.0],
    camTarget: [5.5, 6.6, 5.6],
  },
  {
    id: 'forbidden_forest',
    name: '禁林边缘',
    category: '南麓林海 · 禁区',
    desc: '连绵无际的幽暗苏格兰冷杉铺满南坡山谷，蜿蜒林径深处浮动着清冷银雾，马人费伦泽与独角兽隐没在林影之中。',
    status: '可前往探索',
    deckCard: 'forest',
    anchor: [4.5, 8.0, 21.5],
    camPos: [18.5, 16.5, 34.0],
    camTarget: [4.5, 6.6, 21.5],
  },
  {
    id: 'owlery',
    name: '猫头鹰棚屋',
    category: '西侧孤峰 · 塔楼',
    desc: '孤悬于城堡西南角峭壁上的圆石塔，暮色中仍有猫头鹰绕着塔檐盘旋起落，维系着魔法界的书信往来。',
    status: '可前往探索',
    deckCard: 'dorm',
    anchor: [-1.8, 9.8, 12.0],
    camPos: [-13.5, 15.0, 23.0],
    camTarget: [-1.8, 7.4, 12.0],
  },
  {
    id: 'hogsmeade',
    name: '霍格莫德村',
    category: '北谷小镇 · 巫师村落',
    desc: '全英国唯一的纯巫师村落，覆盖微霜的石砌木屋沿山路排开，三把扫帚酒吧的窗格在夜色中透出暖黄灯光。',
    status: '三年级解锁 · 可远眺',
    deckCard: 'narrative',
    anchor: [11.0, 11.2, -31.0],
    camPos: [26.0, 20.5, -18.0],
    camTarget: [11.0, 9.8, -31.0],
  },
  {
    id: 'diagon_alley',
    name: '对角巷 · 伦敦特快',
    category: '霍格莫德车站 · 离境传送',
    desc: '从黑湖西岸的霍格莫德特快车站启程，经国王十字车站九又四分之三站台直达伦敦对角巷，购置魔杖、课本与法袍。',
    status: '离境采购',
    deckCard: 'narrative',
    anchor: [-14.0, 7.8, -6.5],
    camPos: [-25.0, 15.5, 4.5],
    camTarget: [-14.0, 6.2, -6.5],
  },
];

export interface HogwartsWorldHandle {
  scene: THREE.Scene;
  hitTargets: THREE.Object3D[];
  update: (elapsed: number, dt: number) => void;
  dispose: () => void;
}

function createSkyDome(): THREE.Mesh {
  const skyGeo = new THREE.SphereGeometry(185, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTop: { value: new THREE.Color(0x091120) },
      uMid: { value: new THREE.Color(0x182844) },
      uHorizon: { value: new THREE.Color(0x313e54) },
      uGlow: { value: new THREE.Color(0x52463a) },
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
        // Subtle warm twilight glow toward western horizon
        float sunHint = pow(max(0.0, dot(d, normalize(vec3(0.65, 0.14, 0.55)))), 5.0);
        col += uGlow * sunHint * 0.42;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(skyGeo, skyMat);
}

function createFireflies(): THREE.Points {
  const count = 140;
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const t = (i * 2654435761) >>> 0;
    const r1 = (t % 1000) / 1000;
    const r2 = (((t * 1664525 + 1013904223) >>> 0) % 1000) / 1000;
    const r3 = (((t * 22695477 + 1) >>> 0) % 1000) / 1000;
    positions[i * 3] = (r1 - 0.5) * 58;
    positions[i * 3 + 1] = 7.2 + r2 * 8.5;
    positions[i * 3 + 2] = (r3 - 0.5) * 76;
    seeds[i] = r1 * Math.PI * 2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  const mat = new THREE.PointsMaterial({
    color: 0xf7d894,
    size: 0.42,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  return new THREE.Points(geo, mat);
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
  scene.background = new THREE.Color(0x111c2e);
  scene.fog = new THREE.FogExp2(0x152236, 0.0076);

  // Twilight sky dome & PMREM environment for authentic Scottish loch reflections
  const skyDome = createSkyDome();
  scene.add(skyDome);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(createSkyDome());
  const envRT = pmrem.fromScene(envScene, 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.68;
  pmrem.dispose();

  // Balanced Scottish Highland twilight lighting
  const hemi = new THREE.HemisphereLight(0xa9c8f0, 0x2c2822, 1.15);
  scene.add(hemi);

  const moonKey = new THREE.DirectionalLight(0xffe6c4, 1.95);
  moonKey.position.set(42, 56, 30);
  moonKey.castShadow = true;
  moonKey.shadow.mapSize.set(2048, 2048);
  moonKey.shadow.camera.near = 10;
  moonKey.shadow.camera.far = 160;
  moonKey.shadow.camera.left = -48;
  moonKey.shadow.camera.right = 48;
  moonKey.shadow.camera.top = 56;
  moonKey.shadow.camera.bottom = -56;
  moonKey.shadow.bias = -0.0005;
  scene.add(moonKey);

  const highlandRim = new THREE.DirectionalLight(0x6d98d8, 0.8);
  highlandRim.position.set(-46, 32, -40);
  scene.add(highlandRim);

  // Warm golden candle/lantern point lights at key settlements
  const warmLights: THREE.PointLight[] = [];
  const warmSpots: Array<[number, number, number, number, number]> = [
    [0.5, 11.4, 8.8, 3.2, 26],     // Hogwarts Castle glow
    [4.5, 8.8, 12.0, 1.6, 16],     // Greenhouses & Hagrid's Hut
    [12.4, 9.2, 1.0, 1.8, 18],     // Quidditch Pitch lanterns
    [11.0, 12.2, -31.0, 2.4, 24],  // Hogsmeade Village warm windows
    [-14.0, 8.5, -6.5, 1.5, 15],   // Hogsmeade Station platform
  ];
  for (const [x, y, z, intensity, dist] of warmSpots) {
    const pt = new THREE.PointLight(0xffb454, intensity, dist, 1.6);
    pt.position.set(x, y, z);
    scene.add(pt);
    warmLights.push(pt);
  }

  // Subtle glowing 3D landmark hit spheres so clicking on the 3D scene also selects landmarks
  const hitTargets: THREE.Object3D[] = [];
  const orbGeo = new THREE.OctahedronGeometry(0.42, 0);
  const orbMat = new THREE.MeshStandardMaterial({
    color: 0xf4d28b,
    emissive: 0xe4ad4b,
    emissiveIntensity: 1.4,
    roughness: 0.25,
    metalness: 0.65,
    transparent: true,
    opacity: 0.88,
  });
  const orbMeshes: THREE.Mesh[] = [];
  for (const loc of HOGWARTS_LOCATIONS) {
    const orb = new THREE.Mesh(orbGeo, orbMat);
    orb.position.set(loc.anchor[0], loc.anchor[1] - 0.55, loc.anchor[2]);
    orb.userData.locationId = loc.id;
    scene.add(orb);
    hitTargets.push(orb);
    orbMeshes.push(orb);
  }

  // Atmospheric drifting golden motes
  const fireflies = createFireflies();
  scene.add(fireflies);

  // Extended dark loch / highland base skirt below the model edges so orbiting never reveals harsh void
  const skirtGeo = new THREE.CircleGeometry(150, 48);
  const skirtMat = new THREE.MeshStandardMaterial({
    color: 0x0d1726,
    roughness: 0.95,
    metalness: 0.05,
  });
  const skirt = new THREE.Mesh(skirtGeo, skirtMat);
  skirt.rotation.x = -Math.PI / 2;
  skirt.position.y = 0.05;
  scene.add(skirt);

  // Load LukeGki's compressed Draco + WebP GLB
  let disposed = false;
  let loadedModel: THREE.Group | null = null;
  let lakeMaterial: THREE.MeshStandardMaterial | null = null;

  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('/draco/');
  const gltfLoader = new GLTFLoader();
  gltfLoader.setDRACOLoader(dracoLoader);

  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  gltfLoader.load(
    '/assets/models/hogwarts_grounds_lukegki.glb',
    (gltf) => {
      if (disposed) return;
      const model = gltf.scene;

      // Normalize to centered X/Z, minY = 0, max horizontal span = 100 units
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

      let triangles = 0;
      let meshes = 0;

      model.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        meshes += 1;
        const geom = obj.geometry as THREE.BufferGeometry;
        triangles += geom.index
          ? Math.round(geom.index.count / 3)
          : Math.round((geom.attributes.position?.count || 0) / 3);

        const origMat = obj.material as THREE.MeshStandardMaterial | undefined;
        // Identify the 15-triangle untextured Great Lake water plane (Material.001 / no map)
        if (origMat && !origMat.map) {
          lakeMaterial = new THREE.MeshStandardMaterial({
            color: 0x0d2136,
            emissive: 0x06101c,
            emissiveIntensity: 0.35,
            roughness: 0.16,
            metalness: 0.48,
            envMapIntensity: 1.35,
            side: THREE.DoubleSide,
          });
          obj.material = lakeMaterial;
          obj.receiveShadow = true;
          origMat.dispose();
        } else if (origMat) {
          origMat.roughness = Math.max(origMat.roughness ?? 0.85, 0.9);
          origMat.metalness = 0.02;
          origMat.envMapIntensity = 0.42;
          if (origMat.map) {
            origMat.map.anisotropy = maxAniso;
            origMat.map.needsUpdate = true;
          }
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });

      loadedModel = model;
      scene.add(model);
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

  const update = (elapsed: number, _dt: number) => {
    // Gentle bobbing & rotation on 3D gold landmark gems
    for (let i = 0; i < orbMeshes.length; i++) {
      const m = orbMeshes[i];
      const base = HOGWARTS_LOCATIONS[i].anchor[1] - 0.55;
      m.position.y = base + Math.sin(elapsed * 2.0 + i * 0.7) * 0.14;
      m.rotation.y = elapsed * 0.9 + i * 0.5;
    }
    // Subtle candlelight flicker on settlement point lights
    for (let i = 0; i < warmLights.length; i++) {
      const baseInt = warmSpots[i][3];
      warmLights[i].intensity = baseInt * (0.94 + Math.sin(elapsed * 3.1 + i * 1.7) * 0.06);
    }
    // Slow ambient drift on fireflies
    fireflies.rotation.y = elapsed * 0.015;
    // Gentle twilight water shimmer
    if (lakeMaterial) {
      lakeMaterial.roughness = 0.15 + Math.sin(elapsed * 0.9) * 0.025;
    }
  };

  const dispose = () => {
    disposed = true;
    dracoLoader.dispose();
    envRT.dispose();
    skyDome.geometry.dispose();
    (skyDome.material as THREE.Material).dispose();
    orbGeo.dispose();
    orbMat.dispose();
    fireflies.geometry.dispose();
    (fireflies.material as THREE.Material).dispose();
    skirtGeo.dispose();
    skirtMat.dispose();
    if (loadedModel) {
      scene.remove(loadedModel);
      loadedModel.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry?.dispose();
          const mats = Array.isArray(child.material) ? child.material : [child.material];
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
    }
  };

  return { scene, hitTargets, update, dispose };
}

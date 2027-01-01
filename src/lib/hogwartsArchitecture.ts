import * as THREE from 'three';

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

export function createHighlandTerrainMaterial(lakeY: number): {
  material: THREE.MeshStandardMaterial;
  dispose: () => void;
} {
  const rng = mulberry32(19910731);

  // High-res micro-relief bump texture for crisp Scottish granite & highland turf close-ups
  const microBump = makeCanvasTex(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      // Rock strata & mossy grain
      for (let i = 0; i < 6500; i++) {
        const v = 76 + Math.floor(rng() * 104);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        const rw = 2 + rng() * 6;
        const rh = 1.5 + rng() * 3.5;
        ctx.fillRect(rng() * w, rng() * h, rw, rh);
      }
      // Subtle horizontal rock fissures
      for (let i = 0; i < 160; i++) {
        ctx.fillStyle = rng() > 0.5 ? 'rgba(30,30,30,0.38)' : 'rgba(220,220,220,0.22)';
        ctx.fillRect(rng() * w, rng() * h, 18 + rng() * 48, 1.5 + rng() * 2);
      }
    },
    22,
    22,
    false
  );

  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.94,
    metalness: 0.02,
    bumpMap: microBump,
    bumpScale: 0.36,
    envMapIntensity: 0.36,
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uLakeY = { value: lakeY };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vHighlandPos;
        varying vec3 vHighlandNorm;`
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vec4 hWp = modelMatrix * vec4(transformed, 1.0);
        vHighlandPos = hWp.xyz;
        vHighlandNorm = normalize(mat3(modelMatrix) * objectNormal);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uLakeY;
        varying vec3 vHighlandPos;
        varying vec3 vHighlandNorm;

        float hHash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        float hNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hHash(i + vec2(0.0, 0.0)), hHash(i + vec2(1.0, 0.0)), u.x),
            mix(hHash(i + vec2(0.0, 1.0)), hHash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }

        float hFbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
          for (int i = 0; i < 4; i++) {
            v += a * hNoise(p);
            p = rot * p * 2.03 + vec2(17.3, 9.1);
            a *= 0.5;
          }
          return v;
        }`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 wp = vHighlandPos;
        vec3 wn = normalize(vHighlandNorm);
        float ny = clamp(wn.y, 0.0, 1.0);

        float nMacro = hFbm(wp.xz * 0.065);
        float nMid = hFbm(wp.xz * 0.24 + vec2(4.2, -7.1));
        float nFine = hFbm(wp.xz * 0.95 + vec2(-3.1, 8.7));
        float strata = hFbm(vec2(wp.x * 0.28 + wp.z * 0.22, wp.y * 1.65));

        // 1. Base Scottish Highland meadow, peat & mossy turf (richer twilight contrast)
        float nDetail = hFbm(wp.xz * 2.4 + vec2(11.4, -5.2));
        vec3 grassDeep = vec3(0.078, 0.128, 0.082);
        vec3 grassMid  = vec3(0.128, 0.185, 0.105);
        vec3 heather   = vec3(0.175, 0.138, 0.112);
        vec3 peatDark  = vec3(0.105, 0.095, 0.082);
        vec3 turfCol = mix(grassDeep, grassMid, smoothstep(0.26, 0.74, nMacro));
        turfCol = mix(turfCol, heather, smoothstep(0.48, 0.78, nMid) * 0.56);
        turfCol = mix(turfCol, peatDark, smoothstep(0.62, 0.88, nFine) * 0.35);
        turfCol *= (0.76 + nDetail * 0.46);

        // 2. Forbidden Forest deep mossy pine-needle basin (south Z > 12.5)
        float forestMask = smoothstep(11.5, 16.5, wp.z) * (1.0 - smoothstep(12.0, 22.0, wp.x));
        vec3 forestFloor = vec3(0.052, 0.092, 0.058) * (0.78 + nDetail * 0.42);
        turfCol = mix(turfCol, forestFloor, forestMask * 0.82);

        // 3. Craggy Scottish dark granite & slate cliffs on steeper slopes
        vec3 graniteDark = vec3(0.105, 0.118, 0.138);
        vec3 graniteMid  = vec3(0.195, 0.212, 0.232);
        vec3 graniteLight = vec3(0.285, 0.292, 0.302);
        vec3 rockCol = mix(graniteDark, graniteMid, smoothstep(0.22, 0.78, strata));
        rockCol = mix(rockCol, graniteLight, smoothstep(0.58, 0.86, nDetail) * 0.52);

        float rockMask = 1.0 - smoothstep(0.66, 0.90, ny + (nMid - 0.5) * 0.18);
        vec3 terrainCol = mix(turfCol, rockCol, rockMask);

        // 4. Subtle groomed castle grounds & warm weathered gravel footpath
        float castleLawn = 1.0 - smoothstep(6.0, 14.5, length(wp.xz - vec2(4.2, 9.5)));
        terrainCol = mix(terrainCol, vec3(0.145, 0.215, 0.125) * (0.9 + nFine * 0.2), castleLawn * (1.0 - rockMask) * 0.35);

        // Footpath ribbon linking Castle -> Hagrid's Hut -> Quidditch Pitch
        float dPath1 = abs((wp.x - 4.2) * 0.26 + (wp.z - 10.6) * 0.96);
        float pathSeg1 = (1.0 - smoothstep(0.35, 1.05, dPath1)) * smoothstep(-1.0, 2.0, wp.x) * (1.0 - smoothstep(9.0, 11.5, wp.x));
        float dPath2 = abs((wp.x - 10.4) * 0.91 + (wp.z - 6.0) * 0.41);
        float pathSeg2 = (1.0 - smoothstep(0.38, 1.05, dPath2)) * smoothstep(-0.5, 2.0, wp.z) * (1.0 - smoothstep(10.5, 12.8, wp.z));
        float pathMask = clamp(max(pathSeg1, pathSeg2), 0.0, 1.0) * (1.0 - rockMask);
        vec3 gravelCol = vec3(0.275, 0.245, 0.195) * (0.86 + nFine * 0.28);
        terrainCol = mix(terrainCol, gravelCol, pathMask * 0.65);

        // 5. Wet dark shoreline pebbles near Black Lake level
        float shoreBand = 1.0 - smoothstep(uLakeY - 0.15, uLakeY + 0.62, wp.y);
        vec3 wetPebble = vec3(0.085, 0.105, 0.125) * (0.85 + nFine * 0.3);
        terrainCol = mix(terrainCol, wetPebble, shoreBand * 0.82);

        // 6. High Scottish alpine granite ridges + subtle patchy snow only on highest distant peaks
        float highElev = smoothstep(10.2, 13.8, wp.y + (nMacro - 0.5) * 1.6);
        terrainCol = mix(terrainCol, rockCol * 1.08, highElev * 0.62);
        float snowNoise = smoothstep(0.46, 0.76, nMid * 0.6 + nFine * 0.4);
        float snowMask = smoothstep(12.6, 14.6, wp.y + (nMacro - 0.5) * 1.2) * smoothstep(0.74, 0.92, ny) * snowNoise;
        vec3 snowCol = vec3(0.58, 0.64, 0.72);
        terrainCol = mix(terrainCol, snowCol, snowMask * 0.52);

        // 7. Gentle twilight darkening near outer polygonal map boundary so edges dissolve into mist
        float edgeDist = max(abs(wp.x) / 33.0, abs(wp.z) / 49.0);
        float edgeFade = smoothstep(0.78, 1.02, edgeDist);
        terrainCol = mix(terrainCol, vec3(0.06, 0.095, 0.145), edgeFade * 0.68);

        diffuseColor.rgb *= terrainCol;`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        float shoreWet = 1.0 - smoothstep(uLakeY - 0.1, uLakeY + 0.5, vHighlandPos.y);
        roughnessFactor = mix(roughnessFactor, 0.42, shoreWet * 0.75);`
      );
  };

  return {
    material,
    dispose: () => {
      microBump.dispose();
      material.dispose();
    },
  };
}

export function createBlackLakeMaterial(): {
  material: THREE.MeshStandardMaterial;
  waterBump: THREE.CanvasTexture;
  dispose: () => void;
} {
  const rng = mulberry32(19910902);
  const waterBump = makeCanvasTex(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 220; i++) {
        const rx = rng() * w;
        const ry = rng() * h;
        const rw = 16 + rng() * 38;
        const rh = 3 + rng() * 6;
        const g = ctx.createRadialGradient(rx, ry, 1, rx, ry, rw * 0.5);
        g.addColorStop(0, rng() > 0.5 ? 'rgba(218,218,218,0.34)' : 'rgba(46,46,46,0.34)');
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
    },
    14,
    14,
    false
  );

  const material = new THREE.MeshStandardMaterial({
    color: 0x0a1c30,
    emissive: 0x05101d,
    emissiveIntensity: 0.38,
    roughness: 0.52,
    metalness: 0.14,
    bumpMap: waterBump,
    bumpScale: 0.085,
    envMapIntensity: 0.72,
    side: THREE.DoubleSide,
  });

  return {
    material,
    waterBump,
    dispose: () => {
      waterBump.dispose();
      material.dispose();
    },
  };
}

function createMaterialLibrary() {
  const rng = mulberry32(19910901);

  // 1. Weathered Scottish Highland granite / ashlar masonry
  const stoneMap = makeCanvasTex(
    512,
    512,
    (ctx, w, h) => {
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
    },
    2,
    2,
    true
  );

  const stoneBump = makeCanvasTex(
    512,
    512,
    (ctx, w, h) => {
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
    },
    2,
    2,
    false
  );

  // 2. Welsh dark blue-grey slate roof shingles
  const slateMap = makeCanvasTex(
    512,
    512,
    (ctx, w, h) => {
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
    },
    2,
    2,
    true
  );

  // 3. High-Res 512px Gothic Lancet Windows with Mullion Tracery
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
          ctx.fillStyle = '#312b24';
          ctx.beginPath();
          ctx.arc(cx, topY + archR, archR + 5, Math.PI, 0);
          ctx.lineTo(cx + archR + 5, topY + winH + 4);
          ctx.lineTo(cx - archR - 5, topY + winH + 4);
          ctx.closePath();
          ctx.fill();
        }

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

        // Dark stone Gothic mullions & transoms
        ctx.strokeStyle = emissivePass ? '#000000' : '#2a241d';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx, topY + 6);
        ctx.lineTo(cx, topY + winH);
        ctx.moveTo(cx - archR + 2, topY + winH * 0.48);
        ctx.lineTo(cx + archR - 2, topY + winH * 0.48);
        ctx.moveTo(cx - archR + 2, topY + winH * 0.74);
        ctx.lineTo(cx + archR - 2, topY + winH * 0.74);
        ctx.stroke();
      }
    }
  };
  const winMap = makeCanvasTex(512, 512, (ctx, w, h) => drawGothicWindows(ctx, w, h, false), 2, 1, true);
  const winEmissive = makeCanvasTex(512, 512, (ctx, w, h) => drawGothicWindows(ctx, w, h, true), 2, 1, true);

  // 4. High-Res 512px Antique Bronze Gothic Clock Face
  const drawClock = (ctx: CanvasRenderingContext2D, w: number, h: number, emissivePass: boolean) => {
    ctx.fillStyle = emissivePass ? '#000000' : '#231e19';
    ctx.fillRect(0, 0, w, h);
    const cx = w * 0.5;
    const cy = h * 0.5;
    const r = w * 0.44;
    const grad = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
    grad.addColorStop(0, '#ffdfa0');
    grad.addColorStop(0.75, '#e8a84a');
    grad.addColorStop(1, '#8c541a');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = emissivePass ? '#110a04' : '#3a2d1d';
    ctx.lineWidth = 14;
    ctx.stroke();

    ctx.fillStyle = emissivePass ? '#140c04' : '#261d12';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(numerals[i], cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78);
    }
    ctx.strokeStyle = emissivePass ? '#120a03' : '#241a0f';
    ctx.lineWidth = 10;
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

  // 5. Quidditch Pitch Emerald Turf with Mowed Stripes & Chalk Markings
  const pitchTex = makeCanvasTex(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#264d2b';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 16; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.048)' : 'rgba(0,0,0,0.05)';
        ctx.fillRect(i * (w / 16), 0, w / 16, h);
      }
      ctx.strokeStyle = 'rgba(235, 230, 214, 0.76)';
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
      ctx.beginPath();
      ctx.arc(w * 0.09, h * 0.5, w * 0.14, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w * 0.91, h * 0.5, w * 0.14, Math.PI * 0.58, Math.PI * 1.42);
      ctx.stroke();
    },
    1,
    1,
    true
  );

  // 6. Soft Radial-Gradient Mist Texture
  const mistTex = makeCanvasTex(
    256,
    256,
    (ctx, w, h) => {
      const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 4, w * 0.5, h * 0.5, w * 0.48);
      g.addColorStop(0, 'rgba(182, 204, 224, 0.34)');
      g.addColorStop(0.45, 'rgba(155, 180, 206, 0.16)');
      g.addColorStop(1, 'rgba(130, 158, 188, 0.0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    },
    1,
    1,
    true
  );

  const makeBannerMat = (bgHex: string, trimHex: string) => {
    const tex = makeCanvasTex(
      128,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = bgHex;
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 400; i++) {
          ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.04)';
          ctx.fillRect(rng() * w, rng() * h, 3, 2);
        }
        ctx.strokeStyle = trimHex;
        ctx.lineWidth = 6;
        ctx.strokeRect(10, 10, w - 20, h - 20);
        ctx.fillStyle = trimHex;
        ctx.fillRect(10, h * 0.42, w - 20, 18);
      },
      1,
      1,
      true
    );
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, side: THREE.DoubleSide });
  };

  const textures = [stoneMap, stoneBump, slateMap, winMap, winEmissive, clockMap, clockEmissive, pitchTex, mistTex];

  const mats = {
    stone: new THREE.MeshStandardMaterial({
      map: stoneMap,
      bumpMap: stoneBump,
      bumpScale: 0.08,
      roughness: 0.88,
      metalness: 0.04,
      color: 0xd0c6b6,
    }),
    stoneDark: new THREE.MeshStandardMaterial({
      map: stoneMap,
      bumpMap: stoneBump,
      bumpScale: 0.1,
      roughness: 0.92,
      metalness: 0.04,
      color: 0x8f887d,
    }),
    slate: new THREE.MeshStandardMaterial({
      map: slateMap,
      roughness: 0.72,
      metalness: 0.12,
      color: 0x9aaec2,
    }),
    slateSnow: new THREE.MeshStandardMaterial({
      map: slateMap,
      roughness: 0.78,
      metalness: 0.06,
      color: 0xc2d0dc,
    }),
    copperPatina: new THREE.MeshStandardMaterial({
      color: 0x3b635a,
      roughness: 0.56,
      metalness: 0.35,
    }),
    castleWindows: new THREE.MeshStandardMaterial({
      map: winMap,
      emissiveMap: winEmissive,
      emissive: new THREE.Color(0xffb858),
      emissiveIntensity: 1.55,
      roughness: 0.72,
      metalness: 0.06,
    }),
    clockFace: new THREE.MeshStandardMaterial({
      map: clockMap,
      emissiveMap: clockEmissive,
      emissive: new THREE.Color(0xffbe62),
      emissiveIntensity: 1.35,
      roughness: 0.55,
    }),
    timber: new THREE.MeshStandardMaterial({
      color: 0x453122,
      roughness: 0.88,
      metalness: 0.03,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xc9a354,
      roughness: 0.32,
      metalness: 0.82,
    }),
    warmGlow: new THREE.MeshStandardMaterial({
      color: 0xffe4a8,
      emissive: 0xffb24c,
      emissiveIntensity: 1.85,
      roughness: 0.3,
    }),
    glasshouse: new THREE.MeshStandardMaterial({
      color: 0x345b46,
      emissive: 0x3d734a,
      emissiveIntensity: 0.42,
      roughness: 0.32,
      metalness: 0.28,
      transparent: true,
      opacity: 0.84,
    }),
    pitchMat: new THREE.MeshStandardMaterial({
      map: pitchTex,
      roughness: 0.9,
      metalness: 0.02,
    }),
    mistMat: new THREE.MeshBasicMaterial({
      map: mistTex,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    pineBark: new THREE.MeshStandardMaterial({ color: 0x2f2318, roughness: 0.94 }),
    pineNeedles: new THREE.MeshStandardMaterial({ color: 0x1e3523, roughness: 0.9 }),
    pineNeedlesDark: new THREE.MeshStandardMaterial({ color: 0x14261a, roughness: 0.92 }),
    willowBark: new THREE.MeshStandardMaterial({ color: 0x3b2c20, roughness: 0.92 }),
    willowLeaf: new THREE.MeshStandardMaterial({ color: 0x334b2a, roughness: 0.88 }),
    pumpkin: new THREE.MeshStandardMaterial({ color: 0xc96222, roughness: 0.75 }),
    expressRed: new THREE.MeshStandardMaterial({ color: 0x8e1e1e, roughness: 0.45, metalness: 0.25 }),
    expressBlack: new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.55, metalness: 0.35 }),
    banners: [
      makeBannerMat('#6a1b22', '#c89b3c'),
      makeBannerMat('#193f2b', '#b8c4c8'),
      makeBannerMat('#1c2d4a', '#b58d52'),
      makeBannerMat('#7a621c', '#201e1b'),
    ],
  };

  return {
    mats,
    dispose: () => {
      textures.forEach((t) => t.dispose());
      Object.values(mats).forEach((m) => {
        if (Array.isArray(m)) {
          m.forEach((bm) => {
            bm.map?.dispose();
            bm.dispose();
          });
        } else {
          m.dispose();
        }
      });
    },
  };
}

function tagLocation(obj: THREE.Object3D, locationId: string, hitTargets: THREE.Object3D[]) {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.userData.locationId = locationId;
      hitTargets.push(child);
    }
  });
}

export interface MountedArchitectureHandle {
  root: THREE.Group;
  update: (elapsed: number, dt: number) => void;
  dispose: () => void;
}

export function mountHogwartsLandmarks(
  scene: THREE.Scene,
  sampleY: (x: number, z: number) => number,
  lakeY: number,
  hitTargets: THREE.Object3D[]
): MountedArchitectureHandle {
  const root = new THREE.Group();
  const rng = mulberry32(19910901);
  const { mats, dispose: disposeMats } = createMaterialLibrary();

  function buildTower(
    radius: number,
    height: number,
    spireH: number,
    opts?: { windows?: boolean; dark?: boolean; dormers?: boolean; octagonal?: boolean; copperSpire?: boolean }
  ): THREE.Group {
    const g = new THREE.Group();
    const segs = opts?.octagonal ? 8 : 14;
    const baseMat = opts?.dark ? mats.stoneDark : mats.stone;

    const body = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.95, radius * 1.05, height, segs), baseMat);
    body.position.y = height * 0.5;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.08, radius * 1.15, 0.55, segs), mats.stoneDark);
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

    const corbel = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.14, radius * 0.96, 0.55, segs), mats.stoneDark);
    corbel.position.y = height + 0.14;
    corbel.castShadow = true;
    g.add(corbel);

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

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. HIGH-DETAIL STUDIO TOUR MINIATURE HOGWARTS CASTLE (Mounted on LukeGki Crag)
  // ═══════════════════════════════════════════════════════════════════════════
  const castleCluster = new THREE.Group();
  const castleX = 0.6;
  const castleZ = 9.0;
  const castleY = sampleY(castleX, castleZ) + 0.12;
  const castleScale = 0.46;
  castleCluster.position.set(castleX, castleY, castleZ);
  castleCluster.rotation.y = 0.34;
  castleCluster.scale.setScalar(castleScale);

  // Local origin offset so the grand castle centers neatly over LukeGki's promontory
  const castleInner = new THREE.Group();
  castleInner.position.set(2.2, 0, 6.8);
  castleCluster.add(castleInner);

  // Deep solid ashlar retaining walls & granite cliff plinth descending -6.8 local units so ZERO edge floats!
  const retainingWall = new THREE.Mesh(new THREE.BoxGeometry(16.0, 7.2, 11.4), mats.stoneDark);
  retainingWall.position.set(1.2, -3.55, -6.8);
  retainingWall.castShadow = true;
  retainingWall.receiveShadow = true;
  castleInner.add(retainingWall);

  // Secondary western cliff plinth under courtyard & viaduct approach
  const westPlinth = new THREE.Mesh(new THREE.BoxGeometry(6.8, 7.2, 6.2), mats.stoneDark);
  westPlinth.position.set(-6.0, -3.65, -5.6);
  westPlinth.receiveShadow = true;
  castleInner.add(westPlinth);

  for (let i = 0; i < 6; i++) {
    const bx = -5.4 + i * 2.64;
    const bastion = new THREE.Mesh(new THREE.BoxGeometry(0.92, 6.8, 1.35), mats.stone);
    bastion.position.set(bx, -3.25, -1.15);
    bastion.castShadow = true;
    bastion.receiveShadow = true;
    castleInner.add(bastion);

    const merlon = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.45, 0.42), mats.stone);
    merlon.position.set(bx, 0.36, -1.55);
    castleInner.add(merlon);
  }

  // 1A. GREAT HALL
  const greatHallGroup = new THREE.Group();
  const ghLen = 8.6;
  const ghW = 3.7;
  const ghH = 3.9;
  const ghBody = new THREE.Mesh(new THREE.BoxGeometry(ghLen, ghH, ghW), mats.castleWindows);
  ghBody.position.set(0.2, ghH * 0.5, -5.0);
  ghBody.castShadow = true;
  ghBody.receiveShadow = true;
  greatHallGroup.add(ghBody);

  const ghRoofShape = new THREE.Shape();
  ghRoofShape.moveTo(-ghW * 0.58, 0);
  ghRoofShape.lineTo(ghW * 0.58, 0);
  ghRoofShape.lineTo(0, 2.7);
  ghRoofShape.closePath();
  const ghRoofGeo = new THREE.ExtrudeGeometry(ghRoofShape, { depth: ghLen + 0.45, bevelEnabled: false });
  ghRoofGeo.rotateY(Math.PI / 2);
  const ghRoof = new THREE.Mesh(ghRoofGeo, mats.slate);
  ghRoof.position.set(0.2 - (ghLen + 0.45) * 0.5, ghH - 0.05, -5.0);
  ghRoof.castShadow = true;
  greatHallGroup.add(ghRoof);

  const ridgeBar = new THREE.Mesh(new THREE.BoxGeometry(ghLen + 0.2, 0.16, 0.12), mats.brass);
  ridgeBar.position.set(0.2, ghH + 2.68, -5.0);
  greatHallGroup.add(ridgeBar);

  for (let d = 0; d < 4; d++) {
    const dx = -2.6 + d * 1.85;
    const dBox = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.62, 0.6), mats.stone);
    dBox.position.set(dx, ghH + 0.9, -5.0 + 1.15);
    greatHallGroup.add(dBox);
    const dSpire = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.65, 4), mats.slate);
    dSpire.position.set(dx, ghH + 1.5, -5.0 + 1.15);
    greatHallGroup.add(dSpire);
  }

  for (let i = 0; i < 6; i++) {
    const bx = -3.3 + i * 1.4;
    for (const side of [-1, 1]) {
      const but = new THREE.Mesh(new THREE.BoxGeometry(0.34, ghH + 0.35, 0.56), mats.stone);
      but.position.set(bx, ghH * 0.5, -5.0 + side * (ghW * 0.5 + 0.15));
      but.castShadow = true;
      greatHallGroup.add(but);

      const pinnacle = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.98, 4), mats.stoneDark);
      pinnacle.position.set(bx, ghH + 0.62, -5.0 + side * (ghW * 0.5 + 0.15));
      greatHallGroup.add(pinnacle);
    }
  }

  const fleche = buildTower(0.44, 1.7, 2.55, { dark: true, copperSpire: true });
  fleche.position.set(0.2, ghH + 1.9, -5.0);
  greatHallGroup.add(fleche);

  const courtyard = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.72, 4.2), mats.stone);
  courtyard.position.set(-5.6, 0.22, -5.0);
  courtyard.receiveShadow = true;
  greatHallGroup.add(courtyard);

  const twinBellL = buildTower(0.75, 4.6, 2.6, { octagonal: true, windows: true });
  twinBellL.position.set(-4.3, 0, -7.2);
  const twinBellR = buildTower(0.75, 4.6, 2.6, { octagonal: true, windows: true });
  twinBellR.position.set(-4.3, 0, -2.9);
  greatHallGroup.add(twinBellL, twinBellR);

  // Grand Staircase Keep + 4 Corner Turrets + DADA Tower + Quad Wing
  const keep = buildTower(2.4, 7.9, 5.4, { windows: true, dormers: true });
  keep.position.set(0.8, 0, -9.3);
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const miniT = buildTower(0.62, 4.6, 2.5, { dark: true });
    miniT.position.set(Math.cos(ang) * 2.2, 3.2, Math.sin(ang) * 2.2);
    keep.add(miniT);
  }
  const dadaTower = buildTower(1.55, 6.2, 4.1, { octagonal: true, windows: true, dormers: true });
  dadaTower.position.set(-2.9, 0, -10.8);
  const quadWing = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.4, 2.8), mats.castleWindows);
  quadWing.position.set(-1.5, 1.7, -9.6);
  quadWing.castShadow = true;
  greatHallGroup.add(keep, dadaTower, quadWing);

  tagLocation(greatHallGroup, 'great_hall', hitTargets);
  castleInner.add(greatHallGroup);

  // 1B. ASTRONOMY TOWER (with rotating gilded brass astrolabe!)
  const astroGroup = new THREE.Group();
  const astroTower = buildTower(1.55, 10.6, 5.8, { windows: true, dormers: true, copperSpire: true });
  astroTower.position.set(4.8, 0, -9.0);
  astroGroup.add(astroTower);

  const balcony = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 1.72, 0.55, 14), mats.stoneDark);
  balcony.position.set(4.8, 8.6, -9.0);
  astroGroup.add(balcony);

  const subT1 = buildTower(0.95, 6.6, 3.6, { windows: true });
  subT1.position.set(7.0, 0, -7.2);
  const subT2 = buildTower(0.85, 5.8, 3.1, { dark: true, octagonal: true });
  subT2.position.set(3.4, 0, -11.6);
  const cloister = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.3, 2.6), mats.castleWindows);
  cloister.position.set(4.9, 1.65, -6.2);
  cloister.castShadow = true;
  astroGroup.add(subT1, subT2, cloister);

  const astrolabe = new THREE.Group();
  astrolabe.position.set(4.8, 14.3, -9.0);
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.055, 8, 24), mats.brass);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.045, 8, 24), mats.brass);
  ring2.rotation.x = Math.PI / 3;
  const ring3 = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.04, 8, 20), mats.brass);
  ring3.rotation.y = Math.PI / 2.5;
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), mats.warmGlow);
  astrolabe.add(ring1, ring2, ring3, orb);
  astroGroup.add(astrolabe);

  tagLocation(astroGroup, 'astronomy_tower', hitTargets);
  castleInner.add(astroGroup);

  // 1C. 6-ARCH STONE VIADUCT BRIDGE & GOTHIC CLOCK TOWER
  const viaductGroup = new THREE.Group();
  const vStart = new THREE.Vector3(-4.8, 0.15, -5.8);
  const vEnd = new THREE.Vector3(-11.4, 0.15, -7.8);
  const vVec = new THREE.Vector3().subVectors(vEnd, vStart);
  const vLen = vVec.length();
  const vMid = new THREE.Vector3().addVectors(vStart, vEnd).multiplyScalar(0.5);
  const vAngle = -Math.atan2(vVec.z, vVec.x);

  const bridgeBody = new THREE.Group();
  bridgeBody.position.copy(vMid);
  bridgeBody.rotation.y = vAngle;

  const deck = new THREE.Mesh(new THREE.BoxGeometry(vLen, 0.48, 1.55), mats.stone);
  deck.castShadow = true;
  deck.receiveShadow = true;
  bridgeBody.add(deck);

  for (const side of [-0.72, 0.72]) {
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(vLen, 0.42, 0.16), mats.stoneDark);
    parapet.position.set(0, 0.42, side);
    bridgeBody.add(parapet);
  }

  const archCount = 6;
  const span = vLen / archCount;
  for (let i = 0; i <= archCount; i++) {
    const px = -vLen * 0.5 + i * span;
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.38, 7.6, 1.38), mats.stoneDark);
    pier.position.set(px, -3.9, 0);
    pier.castShadow = true;
    bridgeBody.add(pier);

    if (i < archCount) {
      const archRing = new THREE.Mesh(new THREE.TorusGeometry(span * 0.42, 0.14, 6, 12, Math.PI), mats.stone);
      archRing.position.set(px + span * 0.5, -0.68, 0);
      archRing.scale.set(1, 0.9, 5.2);
      bridgeBody.add(archRing);
    }
  }
  viaductGroup.add(bridgeBody);

  // Clock Tower with deep stone plinth
  const clockBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 7.4, 3.2), mats.stoneDark);
  clockBase.position.set(-11.4, -3.6, -7.8);
  viaductGroup.add(clockBase);

  const clockTower = new THREE.Mesh(new THREE.BoxGeometry(2.65, 6.8, 2.65), mats.stone);
  clockTower.position.set(-11.4, 2.8, -7.8);
  clockTower.castShadow = true;
  clockTower.receiveShadow = true;
  viaductGroup.add(clockTower);

  for (const cx of [-1.25, 1.25]) {
    for (const cz of [-1.25, 1.25]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.35, 7.0, 0.35), mats.stoneDark);
      strip.position.set(-11.4 + cx, 2.8, -7.8 + cz);
      viaductGroup.add(strip);
    }
  }

  const clockRoof = new THREE.Mesh(new THREE.ConeGeometry(2.15, 3.3, 4), mats.slate);
  clockRoof.rotation.y = Math.PI / 4;
  clockRoof.position.set(-11.4, 6.2 + 1.65, -7.8);
  clockRoof.castShadow = true;
  viaductGroup.add(clockRoof);

  const clockFinial = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.9, 6), mats.brass);
  clockFinial.position.set(-11.4, 9.9, -7.8);
  viaductGroup.add(clockFinial);

  const clockFront = new THREE.Mesh(new THREE.CircleGeometry(0.92, 24), mats.clockFace);
  clockFront.position.set(-11.4, 4.35, -6.45);
  viaductGroup.add(clockFront);

  const clockBack = new THREE.Mesh(new THREE.CircleGeometry(0.92, 24), mats.clockFace);
  clockBack.position.set(-11.4, 4.35, -9.15);
  clockBack.rotation.y = Math.PI;
  viaductGroup.add(clockBack);

  const woodBridge = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.92, 1.12), mats.timber);
  woodBridge.position.set(-11.4, -0.55, -3.7);
  woodBridge.rotation.y = Math.PI / 2;
  woodBridge.rotation.z = -0.18;
  woodBridge.castShadow = true;
  viaductGroup.add(woodBridge);

  tagLocation(viaductGroup, 'clock_tower', hitTargets);
  castleInner.add(viaductGroup);
  root.add(castleCluster);

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. BLACK LAKE BOATHOUSE & BOBBING BOATS (Seated right at lakeY)
  // ═══════════════════════════════════════════════════════════════════════════
  const boathouseGroup = new THREE.Group();
  const bhX = -3.9;
  const bhZ = 4.9;
  const bhScale = 0.46;
  boathouseGroup.position.set(bhX, lakeY + 0.04, bhZ);
  boathouseGroup.rotation.y = -0.55;
  boathouseGroup.scale.setScalar(bhScale);

  const bhPlinth = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.2, 4.8), mats.stoneDark);
  bhPlinth.position.set(0, -1.4, 0);
  boathouseGroup.add(bhPlinth);

  const bhDeck = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.48, 4.4), mats.stone);
  bhDeck.position.set(0, 0.24, 0);
  bhDeck.receiveShadow = true;
  boathouseGroup.add(bhDeck);

  const bhWalls = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.65, 3.3), mats.timber);
  bhWalls.position.set(0, 1.18, 0);
  bhWalls.castShadow = true;
  boathouseGroup.add(bhWalls);

  const bhRoof = new THREE.Mesh(new THREE.ConeGeometry(2.65, 1.65, 4), mats.slate);
  bhRoof.rotation.y = Math.PI / 4;
  bhRoof.position.set(0, 2.75, 0);
  bhRoof.castShadow = true;
  boathouseGroup.add(bhRoof);

  for (const sx of [-1.45, 1.45]) {
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), mats.warmGlow);
    lantern.position.set(sx, 1.28, 1.95);
    boathouseGroup.add(lantern);
  }

  const boats: { mesh: THREE.Mesh; baseY: number; phase: number }[] = [];
  for (let b = 0; b < 3; b++) {
    const boat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 1.15), mats.timber);
    boat.position.set(-2.3 - b * 0.9, 0.14, 2.1 + (b % 2) * 0.7);
    boat.rotation.y = 0.25 + b * 0.35;
    boathouseGroup.add(boat);
    boats.push({ mesh: boat, baseY: 0.14, phase: b * 2.1 });
  }
  tagLocation(boathouseGroup, 'boathouse', hitTargets);
  root.add(boathouseGroup);

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. VICTORIAN HERBOLOGY GREENHOUSES (3 Glass Domes + Solid Plinth)
  // ═══════════════════════════════════════════════════════════════════════════
  const greenGroup = new THREE.Group();
  const gx = 4.6;
  const gz = 12.6;
  const gy = sampleY(gx, gz);
  greenGroup.position.set(gx, gy, gz);
  greenGroup.rotation.y = 0.28;
  greenGroup.scale.setScalar(0.48);

  const gPlinth = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.2, 4.4), mats.stoneDark);
  gPlinth.position.set(0, -1.5, 0);
  gPlinth.receiveShadow = true;
  greenGroup.add(gPlinth);

  const gBase = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.45, 4.0), mats.stone);
  gBase.position.set(0, 0.18, 0);
  gBase.receiveShadow = true;
  greenGroup.add(gBase);

  for (let i = -1; i <= 1; i++) {
    const domeX = i * 2.1;
    const glassBody = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.45, 3.3), mats.glasshouse);
    glassBody.position.set(domeX, 1.0, 0);
    greenGroup.add(glassBody);

    const vault = new THREE.Mesh(
      new THREE.CylinderGeometry(0.88, 0.88, 3.3, 12, 1, false, 0, Math.PI),
      mats.glasshouse
    );
    vault.rotation.z = Math.PI / 2;
    vault.rotation.y = Math.PI / 2;
    vault.position.set(domeX, 1.62, 0);
    greenGroup.add(vault);

    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 3.35), mats.brass);
    rib.position.set(domeX, 2.45, 0);
    greenGroup.add(rib);
  }
  tagLocation(greenGroup, 'greenhouses', hitTargets);
  root.add(greenGroup);

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. HAGRID'S HUT (Twin Stone Cottages + Chimney Smoke + Pumpkins)
  // ═══════════════════════════════════════════════════════════════════════════
  const hagridGroup = new THREE.Group();
  const hx = 8.5;
  const hz = 11.4;
  const hy = sampleY(hx, hz);
  hagridGroup.position.set(hx, hy, hz);
  hagridGroup.rotation.y = -0.35;
  hagridGroup.scale.setScalar(0.5);

  const hutPlinth = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 3.0, 12), mats.stoneDark);
  hutPlinth.position.set(0.6, -1.45, 0.2);
  hagridGroup.add(hutPlinth);

  const hutMain = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.85, 2.1, 8), mats.stone);
  hutMain.position.set(0, 1.05, 0);
  hutMain.castShadow = true;
  hutMain.receiveShadow = true;
  hagridGroup.add(hutMain);

  const hutRoof1 = new THREE.Mesh(new THREE.ConeGeometry(2.15, 2.25, 8), mats.slate);
  hutRoof1.position.set(0, 3.18, 0);
  hutRoof1.castShadow = true;
  hagridGroup.add(hutRoof1);

  const hutSub = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.32, 1.75, 8), mats.stoneDark);
  hutSub.position.set(2.15, 0.85, 0.7);
  hutSub.castShadow = true;
  hagridGroup.add(hutSub);

  const hutRoof2 = new THREE.Mesh(new THREE.ConeGeometry(1.52, 1.75, 8), mats.slate);
  hutRoof2.position.set(2.15, 2.52, 0.7);
  hutRoof2.castShadow = true;
  hagridGroup.add(hutRoof2);

  const hutWin = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.65, 0.16), mats.warmGlow);
  hutWin.position.set(-1.55, 1.2, 1.05);
  hutWin.rotation.y = -0.6;
  hagridGroup.add(hutWin);

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.85, 0.55), mats.stoneDark);
  chimney.position.set(-0.8, 3.65, -0.5);
  hagridGroup.add(chimney);

  const smokePuffs: { mesh: THREE.Mesh; phase: number }[] = [];
  const smokeMat = new THREE.MeshBasicMaterial({
    map: mats.mistMat.map,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (let p = 0; p < 5; p++) {
    const puff = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.05), smokeMat);
    hagridGroup.add(puff);
    smokePuffs.push({ mesh: puff, phase: p / 5 });
  }

  for (let k = 0; k < 12; k++) {
    const px = -2.3 + rng() * 4.2;
    const pz = 2.0 + rng() * 2.2;
    const pr = 0.24 + rng() * 0.16;
    const pump = new THREE.Mesh(new THREE.SphereGeometry(pr, 8, 6), mats.pumpkin);
    pump.scale.set(1.15, 0.78, 1.15);
    pump.position.set(px, pr * 0.65, pz);
    pump.castShadow = true;
    hagridGroup.add(pump);
  }
  tagLocation(hagridGroup, 'hagrid_hut', hitTargets);
  root.add(hagridGroup);

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. QUIDDITCH PITCH (Seated Flush on Flattened Stadium Plateau)
  // ═══════════════════════════════════════════════════════════════════════════
  const quidGroup = new THREE.Group();
  const qx = 12.4;
  const qz = 1.0;
  const qy = sampleY(qx, qz);
  quidGroup.position.set(qx, qy + 0.08, qz);
  quidGroup.rotation.y = 1.32;
  quidGroup.scale.setScalar(0.45);

  // Deep solid dark stone embankment skirt so no edge of the stadium floats on the slope
  const stadiumBase = new THREE.Mesh(new THREE.CylinderGeometry(6.75, 7.35, 3.6, 28), mats.stoneDark);
  stadiumBase.scale.set(1.06, 1, 0.74);
  stadiumBase.position.set(0, -1.55, 0);
  stadiumBase.receiveShadow = true;
  quidGroup.add(stadiumBase);

  const turfOval = new THREE.Mesh(new THREE.CircleGeometry(6.25, 28), mats.pitchMat);
  turfOval.rotation.x = -Math.PI / 2;
  turfOval.scale.set(1.04, 0.73, 1);
  turfOval.position.set(0, 0.28, 0);
  turfOval.receiveShadow = true;
  quidGroup.add(turfOval);

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const tx = Math.cos(a) * 6.55;
    const tz = Math.sin(a) * 4.75;
    const towerG = new THREE.Group();
    towerG.position.set(tx, 0.2, tz);
    towerG.rotation.y = -a + Math.PI / 2;

    const stand = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.55, 0.92), mats.timber);
    stand.position.y = 1.25;
    stand.castShadow = true;
    towerG.add(stand);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.12, 1.35, 4), mats.slate);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 3.15;
    roof.castShadow = true;
    towerG.add(roof);

    const banner = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 1.35), mats.banners[i % 4]);
    banner.position.set(0, 1.55, 0.5);
    towerG.add(banner);
    quidGroup.add(towerG);
  }

  for (const end of [-1, 1]) {
    const heights = [2.2, 3.0, 2.4];
    const offsets = [-1.1, 0, 1.1];
    for (let g = 0; g < 3; g++) {
      const gxPos = end * 4.9;
      const gzPos = offsets[g];
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, heights[g], 6), mats.brass);
      pole.position.set(gxPos, 0.28 + heights[g] * 0.5, gzPos);
      quidGroup.add(pole);

      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.055, 8, 16), mats.brass);
      hoop.position.set(gxPos, 0.28 + heights[g] + 0.36, gzPos);
      hoop.rotation.y = Math.PI / 2;
      quidGroup.add(hoop);
    }
  }
  tagLocation(quidGroup, 'quidditch_pitch', hitTargets);
  root.add(quidGroup);

  // ═══════════════════════════════════════════════════════════════════════════
  // 6. WHOMPING WILLOW (Gnarled Swaying Ancient Tree)
  // ═══════════════════════════════════════════════════════════════════════════
  const willowGroup = new THREE.Group();
  const wx = 5.5;
  const wz = 5.6;
  const wy = sampleY(wx, wz);
  willowGroup.position.set(wx, wy - 0.15, wz);
  willowGroup.scale.setScalar(0.55);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 2.5, 8), mats.willowBark);
  trunk.position.y = 1.2;
  trunk.castShadow = true;
  willowGroup.add(trunk);

  const willowBranches: { pivot: THREE.Group; phase: number; baseZ: number }[] = [];
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 + 0.2;
    const pivot = new THREE.Group();
    pivot.position.set(Math.cos(ang) * 0.28, 2.35, Math.sin(ang) * 0.28);
    pivot.rotation.y = -ang;

    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.24, 2.1, 6), mats.willowBark);
    limb.position.set(0.75, 0.55, 0);
    limb.rotation.z = -0.88;
    pivot.add(limb);

    for (let f = 0; f < 3; f++) {
      const frond = new THREE.Mesh(new THREE.SphereGeometry(0.46 + (f === 1 ? 0.12 : 0), 7, 6), mats.willowLeaf);
      frond.scale.set(1.2, 0.72, 0.9);
      frond.position.set(1.15 + f * 0.45, 0.52 + (f === 1 ? 0.25 : 0), (f - 1) * 0.2);
      pivot.add(frond);
    }
    willowGroup.add(pivot);
    willowBranches.push({ pivot, phase: i * 1.15, baseZ: 0 });
  }
  tagLocation(willowGroup, 'whomping_willow', hitTargets);
  root.add(willowGroup);

  // ═══════════════════════════════════════════════════════════════════════════
  // 7. OWLERY TOWER & CIRCLING OWLS (Southwest Crag)
  // ═══════════════════════════════════════════════════════════════════════════
  const owleryGroup = new THREE.Group();
  const ox = -3.8;
  const oz = 12.6;
  const oy = sampleY(ox, oz);
  owleryGroup.position.set(ox, oy, oz);
  owleryGroup.scale.setScalar(0.48);

  const owlPlinth = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.2, 3.6, 12), mats.stoneDark);
  owlPlinth.position.y = -1.7;
  owleryGroup.add(owlPlinth);

  const owlTower = buildTower(1.38, 5.4, 2.9, { dark: true, windows: true });
  owleryGroup.add(owlTower);

  const owls: { mesh: THREE.Mesh; radius: number; height: number; speed: number; angle: number }[] = [];
  const owlMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd2, roughness: 0.7 });
  const owlGeo = new THREE.ConeGeometry(0.18, 0.52, 4);
  for (let i = 0; i < 6; i++) {
    const oMesh = new THREE.Mesh(owlGeo, owlMat);
    oMesh.rotation.x = Math.PI / 2;
    owleryGroup.add(oMesh);
    owls.push({
      mesh: oMesh,
      radius: 2.3 + (i % 3) * 0.85,
      height: 5.5 + (i % 3) * 0.9,
      speed: 0.65 + (i % 2) * 0.25,
      angle: (i / 6) * Math.PI * 2,
    });
  }
  tagLocation(owleryGroup, 'owlery', hitTargets);
  root.add(owleryGroup);

  // ═══════════════════════════════════════════════════════════════════════════
  // 8. FORBIDDEN FOREST (380 Instanced 3-Tier Scottish Pines + Drifting Mist!)
  // ═══════════════════════════════════════════════════════════════════════════
  const forestGroup = new THREE.Group();
  const treePositions: Array<[number, number, number, number]> = [];
  let attempts = 0;
  while (treePositions.length < 380 && attempts < 2200) {
    attempts++;
    // Cover LukeGki's lush southern Forbidden Forest basin + scattered highland woodland groves
    const isMainForest = treePositions.length < 325;
    let tx: number;
    let tz: number;
    if (isMainForest) {
      tx = -19.5 + rng() * 35.5;
      tz = 14.2 + rng() * 27.5;
    } else {
      // Sparse highland pines around mountain shoulders & lake north/east slopes
      tx = -22 + rng() * 44;
      tz = -24 + rng() * 38;
    }
    const ty = sampleY(tx, tz);
    // Skip Black Lake water basin, shoreline, very high peaks, or landmark clearings
    if (ty <= lakeY + 0.65 || ty > 11.6) continue;
    // Explicit Black Lake exclusion zone so zero pines ever stand on water
    if (tx > -11.5 && tx < 15.5 && tz > -15.5 && tz < 6.5 && ty < lakeY + 1.35) continue;
    if (Math.hypot(tx - castleX, tz - castleZ) < 6.2) continue;
    if (Math.hypot(tx - qx, tz - qz) < 4.5) continue;
    if (Math.hypot(tx - hx, tz - hz) < 2.6) continue;
    if (Math.hypot(tx - gx, tz - gz) < 2.6) continue;
    if (Math.hypot(tx - wx, tz - wz) < 2.2) continue;
    if (Math.hypot(tx - 11.0, tz - -31.0) < 6.0) continue;
    if (Math.hypot(tx - -14.0, tz - -6.5) < 3.6) continue;
    // Keep narrow winding forest trail clear
    if (isMainForest && Math.abs((tx + 2.0) * 0.45 + (tz - 25.0) * 0.89) < 1.1) continue;

    const sc = 0.44 + rng() * 0.46;
    treePositions.push([tx, ty - 0.16, tz, sc]);
  }

  const count = treePositions.length;
  const trunkInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.11, 0.18, 1.1, 5), mats.pineBark, count);
  const tier1Inst = new THREE.InstancedMesh(new THREE.ConeGeometry(0.95, 1.75, 6), mats.pineNeedlesDark, count);
  const tier2Inst = new THREE.InstancedMesh(new THREE.ConeGeometry(0.74, 1.55, 6), mats.pineNeedles, count);
  const tier3Inst = new THREE.InstancedMesh(new THREE.ConeGeometry(0.5, 1.3, 6), mats.pineNeedles, count);
  tier1Inst.castShadow = true;
  tier2Inst.castShadow = true;

  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const [tx, ty, tz, sc] = treePositions[i];
    const ry = rng() * Math.PI * 2;
    dummy.rotation.set(0, ry, 0);
    dummy.scale.setScalar(sc);

    dummy.position.set(tx, ty + 0.55 * sc, tz);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, ty + 1.45 * sc, tz);
    dummy.updateMatrix();
    tier1Inst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, ty + 2.35 * sc, tz);
    dummy.updateMatrix();
    tier2Inst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, ty + 3.15 * sc, tz);
    dummy.updateMatrix();
    tier3Inst.setMatrixAt(i, dummy.matrix);
  }
  trunkInst.instanceMatrix.needsUpdate = true;
  tier1Inst.instanceMatrix.needsUpdate = true;
  tier2Inst.instanceMatrix.needsUpdate = true;
  tier3Inst.instanceMatrix.needsUpdate = true;
  forestGroup.add(trunkInst, tier1Inst, tier2Inst, tier3Inst);

  // Drifting silver-blue Forbidden Forest valley mist
  const mistPuffs: { mesh: THREE.Mesh; baseX: number; phase: number }[] = [];
  for (let m = 0; m < 14; m++) {
    const mx = -12 + rng() * 24;
    const mz = 16 + rng() * 20;
    const my = sampleY(mx, mz) + 1.2 + rng() * 0.9;
    const mist = new THREE.Mesh(new THREE.PlaneGeometry(7.5 + rng() * 4.5, 4.2 + rng() * 2.5), mats.mistMat);
    mist.position.set(mx, my, mz);
    mist.rotation.x = -Math.PI / 2;
    forestGroup.add(mist);
    mistPuffs.push({ mesh: mist, baseX: mx, phase: rng() * Math.PI * 2 });
  }
  tagLocation(forestGroup, 'forbidden_forest', hitTargets);
  root.add(forestGroup);

  // ═══════════════════════════════════════════════════════════════════════════
  // 9. HOGSMEADE VILLAGE (24 Instanced Snow-Dusted Cottages on North Hillside)
  // ═══════════════════════════════════════════════════════════════════════════
  const hogsGroup = new THREE.Group();
  const cottageCount = 24;
  const cotWallInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.15, 1.45, 0.95), mats.stone, cottageCount);
  const cotRoofInst = new THREE.InstancedMesh(new THREE.ConeGeometry(0.95, 0.95, 4), mats.slateSnow, cottageCount);
  const cotWinInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.36, 0.34, 0.08), mats.warmGlow, cottageCount);
  cotWallInst.castShadow = true;
  cotRoofInst.castShadow = true;

  for (let i = 0; i < cottageCount; i++) {
    const row = Math.floor(i / 6);
    const col = i % 6;
    const cx = 7.4 + col * 1.45 + (rng() - 0.5) * 0.85;
    const cz = -34.2 + row * 2.05 + (rng() - 0.5) * 0.9;
    const cy = sampleY(cx, cz);
    const sc = 0.72 + rng() * 0.42;
    const ry = (rng() - 0.5) * 0.8;

    // Wall box extends downward slightly into hillside so zero cottages float
    dummy.position.set(cx, cy + 0.12 * sc, cz);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.set(sc, sc * 1.15, sc);
    dummy.updateMatrix();
    cotWallInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(cx, cy + 1.32 * sc, cz);
    dummy.rotation.set(0, ry + Math.PI / 4, 0);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    cotRoofInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(cx + Math.sin(ry) * 0.48 * sc, cy + 0.48 * sc, cz + Math.cos(ry) * 0.48 * sc);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    cotWinInst.setMatrixAt(i, dummy.matrix);
  }
  cotWallInst.instanceMatrix.needsUpdate = true;
  cotRoofInst.instanceMatrix.needsUpdate = true;
  cotWinInst.instanceMatrix.needsUpdate = true;
  hogsGroup.add(cotWallInst, cotRoofInst, cotWinInst);
  tagLocation(hogsGroup, 'hogsmeade', hitTargets);
  root.add(hogsGroup);

  // ═══════════════════════════════════════════════════════════════════════════
  // 10. HOGSMEADE STATION & SCARLET HOGWARTS EXPRESS (West Shore · Diagon Alley)
  // ═══════════════════════════════════════════════════════════════════════════
  const stationGroup = new THREE.Group();
  const sx = -14.0;
  const sz = -6.5;
  const sy = sampleY(sx, sz);
  stationGroup.position.set(sx, sy, sz);
  stationGroup.rotation.y = 0.28;
  stationGroup.scale.setScalar(0.55);

  const platform = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.2, 2.4), mats.stoneDark);
  platform.position.set(0, -0.9, 0);
  platform.receiveShadow = true;
  stationGroup.add(platform);

  const stationHouse = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.5, 1.5), mats.stone);
  stationHouse.position.set(-1.5, 0.9, -0.35);
  stationHouse.castShadow = true;
  stationGroup.add(stationHouse);

  const stationRoof = new THREE.Mesh(new THREE.ConeGeometry(2.1, 1.15, 4), mats.slate);
  stationRoof.rotation.y = Math.PI / 4;
  stationRoof.position.set(-1.5, 2.2, -0.35);
  stationGroup.add(stationRoof);

  // Hogwarts Express Locomotive + 2 Scarlet Coaches
  const loco = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.95, 0.72), mats.expressRed);
  loco.position.set(1.6, 0.68, 0.72);
  loco.castShadow = true;
  stationGroup.add(loco);

  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.55, 8), mats.expressBlack);
  stack.position.set(2.2, 1.32, 0.72);
  stationGroup.add(stack);

  const headlamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), mats.warmGlow);
  headlamp.position.set(2.6, 0.72, 0.72);
  stationGroup.add(headlamp);

  for (let c = 0; c < 2; c++) {
    const coach = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.85, 0.68), mats.expressRed);
    coach.position.set(-0.45 - c * 1.95, 0.64, 0.72);
    coach.castShadow = true;
    stationGroup.add(coach);
  }
  tagLocation(stationGroup, 'diagon_alley', hitTargets);
  root.add(stationGroup);

  scene.add(root);

  const update = (elapsed: number, dt: number) => {
    // Rotating gilded brass astrolabe atop Astronomy Tower
    astrolabe.rotation.y += dt * 0.42;
    ring2.rotation.z = elapsed * 0.3;

    // Bobbing wooden boats at Black Lake Boathouse
    for (const b of boats) {
      b.mesh.position.y = b.baseY + Math.sin(elapsed * 1.9 + b.phase) * 0.04;
      b.mesh.rotation.z = Math.sin(elapsed * 1.5 + b.phase) * 0.05;
    }

    // Rising chimney smoke from Hagrid's Hut
    for (const s of smokePuffs) {
      const t = (elapsed * 0.24 + s.phase) % 1;
      s.mesh.position.set(-0.8 + Math.sin(t * 5) * 0.24 + t * 0.55, 4.5 + t * 2.8, -0.5 + t * 0.35);
      const sc = 0.65 + t * 1.35;
      s.mesh.scale.set(sc, sc, 1);
    }

    // Swaying Whomping Willow limbs
    for (const wb of willowBranches) {
      wb.pivot.rotation.z = wb.baseZ + Math.sin(elapsed * 1.35 + wb.phase) * 0.14;
    }

    // Circling owls around Owlery
    for (const o of owls) {
      const a = o.angle + elapsed * o.speed;
      o.mesh.position.set(
        Math.cos(a) * o.radius,
        o.height + Math.sin(elapsed * 2.2 + o.angle) * 0.24,
        Math.sin(a) * o.radius
      );
      o.mesh.rotation.y = -a;
    }

    // Gently drifting Forbidden Forest mist
    for (const m of mistPuffs) {
      m.mesh.position.x = m.baseX + Math.sin(elapsed * 0.16 + m.phase) * 1.8;
    }
  };

  const dispose = () => {
    scene.remove(root);
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose();
      }
    });
    smokeMat.dispose();
    owlMat.dispose();
    disposeMats();
  };

  return { root, update, dispose };
}

import {
  GIRL_WIDTH,
  GIRL_HEIGHT,
  GIRL_PALETTE,
  GIRL_FRAMES,
  CHOREOGRAPHY,
} from "./pixelGirl.js";

const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

function hash(x, y) {
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function noise(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);

  const a = hash(ix, iy);
  const b = hash(ix + 1, iy);
  const c = hash(ix, iy + 1);
  const d = hash(ix + 1, iy + 1);

  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

function fbm(x, y) {
  return (
    noise(x, y) * 0.56 +
    noise(x * 2.07 + 13.1, y * 2.07 + 7.4) * 0.29 +
    noise(x * 4.19 + 31.7, y * 4.19 + 19.3) * 0.15
  );
}

function segmentDistance(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy || 1;
  const t = clamp(((px - x1) * dx + (py - y1) * dy) / lenSq);
  return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
}

function quadBezierDistance(px, py, x0, y0, x1, y1, x2, y2) {
  let minD = 1e9;
  let prevX = x0;
  let prevY = y0;

  for (let i = 1; i <= 6; i++) {
    const t = i / 6;
    const mt = 1 - t;
    const cx = mt * mt * x0 + 2 * mt * t * x1 + t * t * x2;
    const cy = mt * mt * y0 + 2 * mt * t * y1 + t * t * y2;
    const d = segmentDistance(px, py, prevX, prevY, cx, cy);
    if (d < minD) minD = d;
    prevX = cx;
    prevY = cy;
  }
  return minD;
}

// Module-level scratch RGB to avoid per-pixel array allocations.
let cr = 0;
let cg = 0;
let cb = 0;

function setRgb(r, g, b) {
  cr = r;
  cg = g;
  cb = b;
}

function mixRgb(r1, g1, b1, r2, g2, b2, t) {
  cr = r1 + (r2 - r1) * t;
  cg = g1 + (g2 - g1) * t;
  cb = b1 + (b2 - b1) * t;
}

function blendToward(tr, tg, tb, t) {
  cr += (tr - cr) * t;
  cg += (tg - cg) * t;
  cb += (tb - cb) * t;
}

function addRgb(ar, ag, ab) {
  cr = Math.min(255, cr + ar);
  cg = Math.min(255, cg + ag);
  cb = Math.min(255, cb + ab);
}

// Upper canopy lobes framing the sunny sky arch while keeping the trunk-to-branch bend open
// [cx, cy, rx, ry, sunBias]
const CANOPY_LOBES = [
  [0.05, 0.04, 0.22, 0.14, 0.55],
  [0.24, 0.03, 0.20, 0.12, 0.65],
  [0.42, 0.03, 0.16, 0.10, 0.45],
  [0.58, 0.05, 0.17, 0.11, 0.44],
  [0.74, 0.06, 0.17, 0.12, 0.48],
  [0.89, 0.08, 0.18, 0.14, 0.40],
  [0.97, 0.17, 0.09, 0.14, 0.34],
  [0.04, 0.18, 0.14, 0.15, 0.85],
  [0.34, 0.12, 0.12, 0.11, 0.82],
  [0.79, 0.17, 0.12, 0.08, 0.74],
  [0.64, 0.11, 0.09, 0.065, 0.68],
];

// Graceful weeping-willow strands on the left + light tendrils on the right
// [u, topV, bottomV, thickness, sunAmount, phase]
const VINES = [
  [0.030, 0.12, 0.58, 0.011, 0.72, 0.4],
  [0.068, 0.14, 0.52, 0.010, 0.82, 1.7],
  [0.105, 0.12, 0.64, 0.011, 0.84, 2.9],
  [0.142, 0.15, 0.72, 0.011, 0.86, 4.1],
  [0.182, 0.14, 0.62, 0.010, 0.88, 5.2],
  [0.222, 0.16, 0.76, 0.011, 0.92, 0.9],
  [0.262, 0.14, 0.66, 0.010, 0.90, 2.3],
  [0.305, 0.13, 0.57, 0.010, 0.88, 3.8],
  [0.348, 0.12, 0.46, 0.009, 0.84, 5.7],
  [0.398, 0.10, 0.44, 0.009, 0.82, 1.4],
  // Subtle leaf tendrils tucked under the right canopy edge
  [0.730, 0.14, 0.23, 0.006, 0.68, 2.7],
  [0.805, 0.17, 0.26, 0.007, 0.66, 4.4],
  [0.955, 0.20, 0.34, 0.008, 0.52, 0.8],
];

export function createScene(options = {}) {
  const showGirl = options.showGirl !== false;
  return {
    angle: showGirl ? 0.28 : 0.06,
    velocity: 0,
    showGirl,
    girlLeftSwing: false,
    particles: Array.from({ length: 40 }, () => ({
      x: Math.random() * 0.84,
      y: 0.14 + Math.random() * 0.76,
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 0.7,
    })),
  };
}

export function nudgeSwing(scene, amount) {
  scene.velocity = clamp(scene.velocity + clamp(amount, -25, 25) * 0.004, -2, 2);
}

function sampleLeafColor(light) {
  const t = clamp(light);
  if (t < 0.26) {
    mixRgb(10, 42, 16, 42, 110, 30, t / 0.26);
  } else if (t < 0.58) {
    mixRgb(42, 110, 30, 134, 192, 46, (t - 0.26) / 0.32);
  } else if (t < 0.84) {
    mixRgb(134, 192, 46, 224, 244, 96, (t - 0.58) / 0.26);
  } else {
    mixRgb(224, 244, 96, 255, 254, 196, (t - 0.84) / 0.16);
  }
}

function stampGirl(scene, width, height, time, swing, out) {
  if (!scene.showGirl) return;

  const { swingDuration, hopOffEnd, walkCenterEnd, groundV } = CHOREOGRAPHY;

  // Hand off cleanly to the 60fps #girl-stage overlay once she reaches center
  if (time > walkCenterEnd) return;

  let centerX = width * 0.5;
  let footY = groundV * height;
  let frameName = "idle";
  let shadowAlpha = 0;
  let flipX = false;

  if (time <= swingDuration) {
    centerX = (swing.leftEnd + swing.rightEnd) * 0.5;
    footY = swing.seatY + 1.2;
    frameName = "sit";
    flipX = true;
  } else if (time <= hopOffEnd) {
    const p = (time - swingDuration) / (hopOffEnd - swingDuration);
    const startX = width * 0.715;
    const landX = width * 0.61;
    centerX = lerp(startX, landX, p);
    footY =
      lerp(swing.seatY + 1.2, groundV * height, p) -
      Math.sin(p * Math.PI) * (height * 0.085);
    frameName = p < 0.72 ? "jump" : "crouch";
    shadowAlpha = 0.25 * p;
  } else {
    const p = (time - hopOffEnd) / (walkCenterEnd - hopOffEnd);
    centerX = lerp(width * 0.61, width * 0.5, p);
    footY = groundV * height;
    frameName = Math.floor(time * 7) % 2 === 0 ? "walk1" : "walk2";
    flipX = true;
    shadowAlpha = 0.36;
  }

  // Soft pixel ground shadow on the meadow beneath the girl
  if (shadowAlpha > 0.04) {
    const sy = Math.round(groundV * height);
    const sxCenter = Math.round(centerX);
    if (sy >= 0 && sy < height) {
      for (let dx = -4; dx <= 3; dx++) {
        const sx = sxCenter + dx;
        if (sx < 0 || sx >= width) continue;
        const falloff = 1 - Math.abs(dx + 0.5) / 4.5;
        const idx = sy * width + sx;
        const darken = 1 - shadowAlpha * falloff;
        out.r[idx] *= darken;
        out.g[idx] *= darken;
        out.b[idx] *= darken;
      }
    }
  }

  const rows = GIRL_FRAMES[frameName] || GIRL_FRAMES.idle;
  const startX = Math.round(centerX - GIRL_WIDTH / 2);
  const startY = Math.round(footY - 14);

  for (let py = 0; py < GIRL_HEIGHT; py++) {
    const gy = startY + py;
    if (gy < 0 || gy >= height) continue;
    const row = rows[py];
    const rowOffset = gy * width;
    for (let px = 0; px < GIRL_WIDTH; px++) {
      const gx = startX + px;
      if (gx < 0 || gx >= width) continue;
      const rgb = GIRL_PALETTE[row[flipX ? GIRL_WIDTH - 1 - px : px]];
      if (!rgb) continue;
      const idx = rowOffset + gx;
      out.r[idx] = rgb[0];
      out.g[idx] = rgb[1];
      out.b[idx] = rgb[2];
    }
  }
}

function trunkLeftEdge(v, sy) {
  // Slim, grounded trunk rising smoothly into the upper branch fork
  const upperLean = 0.025 * (1 - smoothstep(0.22, 0.46, v));
  const curve = 0.916 - upperLean - 0.016 * smoothstep(0.24, 0.68, v);
  const baseFlare = 0.044 * Math.pow(smoothstep(0.72, 1.0, v), 1.55);
  const wobble = (noise(sy * 0.26, 2.7) - 0.5) * 0.014;
  return curve - baseFlare + wobble;
}

function computeCanopyField(u, v, sx, sy) {
  let maxLobe = 0;
  let weightedSun = 0;
  let weightSum = 0;

  for (let i = 0; i < CANOPY_LOBES.length; i++) {
    const [cx, cy, rx, ry, sunBias] = CANOPY_LOBES[i];
    const dx = (u - cx) / rx;
    const dy = (v - cy) / ry;
    const d2 = dx * dx + dy * dy;
    if (d2 < 1.35) {
      const f = clamp(1 - d2 * 0.74);
      if (f > maxLobe) maxLobe = f;
      weightedSun += f * sunBias;
      weightSum += f;
    }
  }

  if (maxLobe <= 0.04) return { density: 0, sunBias: 0 };

  // Crisp bright sunburst opening + sky gap under canopy + tiny leaf-gap peek above branch
  const sunHole = Math.exp(-(((u - 0.21) / 0.048) ** 2 + ((v - 0.14) / 0.048) ** 2));
  const skyHole = Math.exp(-(((u - 0.52) / 0.115) ** 2 + ((v - 0.16) / 0.085) ** 2));
  const branchPeek = Math.exp(-(((u - 0.635) / 0.030) ** 2 + ((v - 0.115) / 0.025) ** 2));

  const clump = fbm(sx * 0.22 + 2.3, sy * 0.22 + 5.1);
  const rosette =
    Math.sin(sx * 0.85 + clump * 4.5) * Math.sin(sy * 0.85 + clump * 4.5) * 0.5 + 0.5;
  const fineEdge = noise(sx * 0.65 + 7.1, sy * 0.65 + 3.4);

  const density =
    maxLobe * 0.84 +
    clump * 0.30 +
    rosette * 0.12 +
    fineEdge * 0.14 -
    (sunHole * 0.68 + skyHole * 0.48 + branchPeek * 0.36);

  return {
    density,
    sunBias: weightSum > 0 ? weightedSun / weightSum : 0,
  };
}

function computeSunRays(u, v, time) {
  // Radial golden sunbeams fanning down-right from upper-left sunburst at (0.21, 0.14)
  const ox = 0.21;
  const oy = 0.14;
  const dx = u - ox;
  const dy = v - oy;
  const dist = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx);

  // Diagonal beam cone aiming toward the sunlit water (u ~ 0.36..0.52)
  const dirMask = smoothstep(0.32, 0.58, angle) * (1 - smoothstep(1.02, 1.32, angle));
  const rangeMask = smoothstep(0.01, 0.06, dist) * (1 - smoothstep(0.34, 0.68, dist));

  const r1 = Math.sin(angle * 22.0 + 0.6 + Math.sin(time * 0.25) * 0.12) * 0.5 + 0.5;
  const r2 = Math.sin(angle * 37.0 - 1.0) * 0.5 + 0.5;
  const rayBands = smoothstep(0.30, 0.90, r1 * 0.66 + r2 * 0.34);

  const coreGlow = Math.exp(-((dx / 0.065) ** 2 + (dy / 0.055) ** 2));
  return clamp(rayBands * dirMask * rangeMask * 0.92 + coreGlow * 1.0);
}

function renderPixel(x, y, w, h, texScale, time, s, scene, shoreY, farHillTop, midHillTop, bankY) {
  const u = (x + 0.5) / w;
  const v = (y + 0.5) / h;
  const sx = x * texScale;
  const sy = y * texScale;

  // 1. Bright sunny blue sky with warm soft cloud
  mixRgb(118, 214, 232, 184, 240, 242, smoothstep(0.05, 0.42, v));
  const cloudNoise = fbm(sx * 0.10 + 1.2, sy * 0.16 + 4.3);
  const cloudShape = Math.exp(-(((u - 0.53) / 0.14) ** 2 + ((v - 0.17) / 0.065) ** 2));
  const cloud = smoothstep(0.38, 0.64, cloudShape + (cloudNoise - 0.5) * 0.45);
  blendToward(248, 252, 234, cloud * 0.92);

  // Warm golden glow around the upper-left sun source
  const sunGlow = Math.exp(-(((u - 0.22) / 0.14) ** 2 + ((v - 0.14) / 0.11) ** 2));
  blendToward(255, 250, 178, sunGlow * 0.95);

  // 2. Layered lush green hills & distant lakeside forest (far misty -> mid -> shoreline)
  if (v > farHillTop && v < shoreY + 0.01) {
    const crownTex = fbm(sx * 0.17 + 3.1, sy * 0.22 + 0.8);
    const farMask = smoothstep(farHillTop, farHillTop + 0.025, v);
    const fr = lerp(82, 108, crownTex);
    const fg = lerp(172, 198, crownTex);
    const fb = lerp(124, 138, crownTex);
    cr = lerp(cr, fr, farMask);
    cg = lerp(cg, fg, farMask);
    cb = lerp(cb, fb, farMask);
  }

  if (v > midHillTop && v < shoreY + 0.01) {
    const treeTex = fbm(sx * 0.24 + 8.4, sy * 0.28 + 2.7);
    const midMask = smoothstep(midHillTop, midHillTop + 0.025, v);
    const depth = smoothstep(midHillTop, shoreY, v);

    // Sunlit crown highlights near top of rounded trees, deeper emerald near shoreline
    const crownLit = (1 - smoothstep(0.0, 0.26, v - midHillTop)) * 0.55;
    const rightShade = smoothstep(0.62, 0.90, u) * smoothstep(0.32, 0.56, v);
    let mr = lerp(34, 18, depth * 0.65 + rightShade * 0.35) + treeTex * 42 + crownLit * 38;
    let mg = lerp(124, 78, depth * 0.55 + rightShade * 0.35) + treeTex * 52 + crownLit * 42;
    let mb = lerp(74, 68, depth * 0.40 + rightShade * 0.25) + treeTex * 24 + crownLit * 16;

    cr = lerp(cr, mr, midMask);
    cg = lerp(cg, mg, midMask);
    cb = lerp(cb, mb, midMask);
  }

  // 3. Bright turquoise lake, reflections, golden sun column & twinkling sparkles
  if (v >= shoreY && v < bankY) {
    const wDepth = clamp((v - shoreY) / Math.max(0.01, bankY - shoreY));

    // Vibrant turquoise-aqua water
    mixRgb(44, 168, 188, 92, 206, 214, 1 - wDepth * 0.55);

    // Subtle green forest reflection in upper half of the lake
    const reflMask = (1 - smoothstep(0.08, 0.68, wDepth)) * smoothstep(0.24, 0.72, u);
    blendToward(36, 136, 124, reflMask * 0.42);

    // Subtle olive reflection under left willow vines
    blendToward(52, 148, 92, (1 - smoothstep(0.04, 0.26, u)) * 0.30);

    const ripple = fbm(sx * 0.14 - time * 0.16, sy * 0.78 + time * 0.18);
    const wave = Math.sin(sy * 1.48 + ripple * 4.2 - time * 1.45) * 0.5 + 0.5;
    const shimmer = ripple * 0.58 + wave * 0.42;
    blendToward(118, 222, 224, clamp((shimmer - 0.36) * 0.65));

    // Warm golden-white sun reflection column around u = 0.36 from shore to grass
    const sunEnv =
      Math.exp(-((u - 0.36) ** 2) / 0.014) *
      smoothstep(0.03, 0.18, wDepth) *
      (1 - smoothstep(0.90, 1.0, wDepth));
    const bandWave = Math.sin(sy * 1.15 - time * 0.9 + noise(sx * 0.18, sy * 0.18) * 2.6) * 0.5 + 0.5;
    const glintScore = shimmer * 0.40 + bandWave * 0.30 + sunEnv * 0.62;
    if (glintScore > 0.80) {
      const glintMix = smoothstep(0.80, 0.98, glintScore);
      blendToward(252, 250, 198, glintMix * 0.95);
    }

    // Crisp twinkling water sparkles across the lake
    const h = hash(x, y);
    const sparkleZone =
      smoothstep(0.06, 0.22, u) *
      (1 - smoothstep(0.78, 0.90, u)) *
      smoothstep(0.04, 0.18, wDepth);
    const twinkle = Math.sin(time * 2.5 + h * 53.0);
    if (sparkleZone > 0.2 && h > 0.90 - sunEnv * 0.05 && twinkle > 0.65) {
      const sp = smoothstep(0.65, 0.98, twinkle);
      blendToward(254, 254, 224, sp * 0.92);
    }
  }

  // 4. Sunlit foreground grass, dappled shade, mossy rocks & wildflowers
  if (v >= bankY) {
    const gv = clamp((v - bankY) / Math.max(0.01, 1 - bankY));
    const grassNoise = fbm(sx * 0.20, sy * 0.28);
    const bladeDetail = noise(sx * 0.55, sy * 0.85);

    // Bright sunny grass along the upper bank (u = 0.12..0.78) with warm dappled shadow below/right
    const sunBand =
      smoothstep(0.06, 0.22, u) *
      (1 - smoothstep(0.66, 0.84, u)) *
      (1 - smoothstep(0.28, 0.72, gv));
    const dapple = smoothstep(0.32, 0.68, fbm(sx * 0.13 + 2.1, sy * 0.15 + 5.7));
    const sunLevel = clamp(sunBand * 0.90 + dapple * (1 - gv * 0.75) * 0.45);

    // Rich emerald-moss shaded grass (not murky black)
    mixRgb(26, 76, 30, 74, 138, 42, clamp(grassNoise * 0.75 + bladeDetail * 0.25));
    const sr = cr;
    const sg = cg;
    const sb = cb;

    // Bright sunny golden-lime meadow
    const litTone = clamp(grassNoise * 0.70 + bladeDetail * 0.25);
    if (litTone < 0.5) {
      mixRgb(148, 204, 48, 206, 232, 78, litTone / 0.5);
    } else {
      mixRgb(206, 232, 78, 244, 250, 148, (litTone - 0.5) / 0.5);
    }

    cr = lerp(sr, cr, sunLevel);
    cg = lerp(sg, cg, sunLevel);
    cb = lerp(sb, cb, sunLevel);

    // Soft cast shadow beneath the swing
    const swingCenterU = ((s.leftEnd + s.rightEnd) * 0.5) / w;
    const sdx = (u - swingCenterU) / 0.085;
    const sdy = (v - (bankY + 0.052)) / 0.028;
    const sd2 = sdx * sdx + sdy * sdy;
    if (sd2 < 1.2) {
      blendToward(16, 48, 22, (1 - smoothstep(0.15, 1.15, sd2)) * 0.55);
    }

    // Small mossy stones on far left and far right with sunlit top & grounded base shadow
    const rWobble = (noise(sx * 0.35, sy * 0.35) - 0.5) * 0.22;
    const leftRock = ((u - 0.085) / 0.056) ** 2 + ((v - 0.908) / 0.044) ** 2 + rWobble;
    const rightRock = ((u - 0.955) / 0.042) ** 2 + ((v - 0.898) / 0.034) ** 2 + rWobble;
    if (leftRock < 1.0 || rightRock < 1.0) {
      const rockEdge = Math.min(leftRock, rightRock);
      const topLight = smoothstep(0.925, 0.865, v);
      const rTex = fbm(sx * 0.5, sy * 0.5);
      mixRgb(44, 48, 42, 176, 158, 122, clamp(topLight * 0.72 + rTex * 0.28));
      if (rockEdge > 0.72) {
        blendToward(16, 40, 20, smoothstep(0.72, 1.0, rockEdge) * 0.7);
      }
    }

    // Tiny cream & yellow wildflowers in the foreground grass
    const fh = hash(x + 17, y + 31);
    if ((u < 0.28 || u > 0.84) && gv > 0.35 && fh > 0.986) {
      setRgb(252, 248, 198);
    } else if (sunLevel > 0.65 && fh > 0.992) {
      setRgb(255, 252, 205);
    }
  }

  // 5. Radial golden sunbeams shining over the air, hills & willow curtain
  const sunRayStrength = computeSunRays(u, v, time);
  if (sunRayStrength > 0.01 && v < bankY + 0.02) {
    blendToward(255, 252, 178, sunRayStrength * 0.68);
  }

  // 6. Slimmer warm sunlit tree trunk (right), roots & curved swing-bearing bough
  const trunkLeft = trunkLeftEdge(v, sy);
  let onWood = false;

  // Sculpted curving roots anchoring the base onto the grass
  const root1D = quadBezierDistance(
    x,
    y,
    0.900 * w,
    0.80 * h,
    0.865 * w,
    0.86 * h,
    0.805 * w,
    0.905 * h
  );
  const root2D = quadBezierDistance(
    x,
    y,
    0.915 * w,
    0.85 * h,
    0.885 * w,
    0.91 * h,
    0.835 * w,
    0.955 * h
  );
  const root1W = lerp(0.004, 0.015, smoothstep(0.805, 0.905, u)) * Math.min(w, h);
  const root2W = lerp(0.004, 0.014, smoothstep(0.835, 0.92, u)) * Math.min(w, h);
  const onRoot = v >= bankY && (root1D < root1W || root2D < root2W);

  if (u >= trunkLeft || onRoot) {
    onWood = true;
    const edgeDist = u >= trunkLeft ? u - trunkLeft : 0.008;
    const barkGrain = fbm(sx * 0.95, sy * 0.11);
    const coarseBark = noise(sx * 0.36 + 4.0, sy * 0.08);
    const shade = clamp(barkGrain * 0.64 + coarseBark * 0.36);

    mixRgb(38, 20, 12, 102, 58, 28, shade);

    // Warm golden-amber sunlit highlights along the left side and upper root ridges
    const canopyCover = 1 - smoothstep(0.14, 0.28, v);
    const rim = Math.exp(-edgeDist / 0.024) * (1 - canopyCover * 0.42);
    const rootHighlight = onRoot ? 0.45 : 0;
    blendToward(226, 160, 76, clamp(rim * (0.55 + shade * 0.45) + rootHighlight * shade * 0.5));
  }

  // Main curved bough flowing continuously out of the upper trunk, tapering into the canopy
  const mainBranchD = quadBezierDistance(
    x,
    y,
    0.935 * w,
    0.34 * h,
    0.79 * w,
    0.19 * h,
    0.58 * w,
    0.105 * h
  );
  const branchWidth = lerp(0.006, 0.032, Math.pow(smoothstep(0.58, 0.935, u), 1.25)) * Math.min(w, h);
  const upperForkD = segmentDistance(x, y, 0.91 * w, 0.25 * h, 0.94 * w, 0.10 * h);
  const twigD = segmentDistance(x, y, 0.72 * w, 0.155 * h, 0.63 * w, 0.08 * h);
  const branchPixel =
    mainBranchD < branchWidth ||
    upperForkD < 0.015 * Math.min(w, h) ||
    twigD < 0.006 * Math.min(w, h);

  if (branchPixel) {
    onWood = true;
    const barkTex = fbm(sx * 0.45, sy * 0.45);
    mixRgb(48, 25, 14, 118, 68, 32, barkTex);
    if (barkTex > 0.46) {
      blendToward(204, 140, 66, (barkTex - 0.46) * 1.1);
    }
  }

  // 7. Canopy foliage (crisp leaf clusters overlapping behind/lightly over the boughs)
  const canopy = computeCanopyField(u, v, sx, sy);
  // Keep the main bough clear from the trunk up to the left rope, letting leaves cradle the tip
  const onMainBoughCore = mainBranchD < branchWidth * 0.95 && u > 0.625 && u < 0.94;
  const branchGap = onMainBoughCore ? (canopy.density > 0.82 ? 0.10 : 0.62) : 0;

  if (canopy.density - branchGap > 0.39) {
    const leafClump = fbm(sx * 0.26 + 6.4, sy * 0.26 + 2.1);
    const rosetteShade =
      Math.sin(sx * 0.78 + leafClump * 3.8) * Math.sin(sy * 0.78 + leafClump * 3.8) * 0.5 + 0.5;
    const fineLeaf = noise(sx * 0.72, sy * 0.72);

    const rimExposure = 1 - smoothstep(0.39, 0.92, canopy.density);
    const leftSun = 1 - smoothstep(0.04, 0.52, u);
    const lowerArchRim = smoothstep(0.06, 0.22, v) * smoothstep(0.46, 0.92, u);
    const sunburstRim = Math.exp(-(((u - 0.21) / 0.11) ** 2 + ((v - 0.14) / 0.09) ** 2));

    const light = clamp(
      leafClump * 0.34 +
        rosetteShade * 0.22 +
        fineLeaf * 0.12 +
        rimExposure * 0.28 +
        canopy.sunBias * 0.16 +
        leftSun * 0.14 +
        lowerArchRim * 0.20 +
        sunburstRim * 0.48 -
        0.06
    );

    sampleLeafColor(light);
  }

  // 8. Lush weeping-willow strands illuminated by the sun rays
  for (let i = 0; i < VINES.length; i++) {
    const [vx, topV, bottomV, thickness, sunAmt, phase] = VINES[i];
    if (v <= topV || v >= bottomV) continue;

    const progress = (v - topV) / (bottomV - topV);
    const sway = Math.sin(time * 0.85 + v * 6.5 + phase * 3.1) * 0.0065 * progress;
    const leafBead = 0.74 + 0.26 * Math.sin(sy * 1.15 + phase * 11.0);
    const widthHere = thickness * (1 - progress * 0.32) * leafBead;

    const dx = Math.abs(u - (vx + sway));
    if (dx < widthHere && hash(x + i * 7, y) > 0.06) {
      const edgeFade = 1 - dx / widthHere;
      const leafVal = clamp(
        0.24 +
          sunAmt * 0.46 +
          edgeFade * 0.22 +
          sunRayStrength * 0.26 +
          noise(sx * 0.65 + i, sy * 0.65) * 0.15 -
          progress * 0.08
      );
      sampleLeafColor(leafVal);
    }
  }

  // 9. Rope swing (warm golden ropes + sunlit wooden plank)
  const midCurveX1 = (s.leftStart + s.leftEnd) * 0.5 - scene.velocity * w * 0.012;
  const midCurveX2 = (s.rightStart + s.rightEnd) * 0.5 - scene.velocity * w * 0.012;
  const midCurveY1 = (s.leftTopY + s.seatY) * 0.5;
  const midCurveY2 = (s.rightTopY + s.seatY) * 0.5;

  const dRopeL = quadBezierDistance(
    x,
    y,
    s.leftStart,
    s.leftTopY,
    midCurveX1,
    midCurveY1,
    s.leftEnd,
    s.seatY
  );
  const dRopeR = quadBezierDistance(
    x,
    y,
    s.rightStart,
    s.rightTopY,
    midCurveX2,
    midCurveY2,
    s.rightEnd,
    s.seatY
  );

  const ropeRadius = 0.72;
  const dRope = Math.min(dRopeL, dRopeR);
  if (dRope < ropeRadius) {
    const shade = 1 - dRope / ropeRadius;
    blendToward(236, 200, 134, 0.60 + shade * 0.40);
  }

  const pad = Math.max(1.5, Math.min(w, h) * 0.015);
  const tiltY = Math.sin(scene.angle) * pad * 0.4;
  const sx1 = s.leftEnd - pad;
  const sy1 = s.seatY - tiltY;
  const sx2 = s.rightEnd + pad;
  const sy2 = s.seatY + tiltY;

  const dSeat = segmentDistance(x, y, sx1, sy1, sx2, sy2);
  if (dSeat < 1.55) {
    const tPlank = clamp((x - sx1) / (sx2 - sx1 || 1));
    const isTop = y < lerp(sy1, sy2, tPlank);
    if (isTop) {
      setRgb(226, 184, 114);
    } else if (dSeat < 0.8) {
      setRgb(154, 102, 52);
    } else {
      setRgb(72, 42, 22);
    }
  }
}

function branchYAtU(u) {
  // Matches the mainBranch quadratic Bezier (0.935,0.34) -> (0.79,0.19) -> (0.58,0.105)
  const t = clamp((0.935 - u) / (0.935 - 0.58));
  const mt = 1 - t;
  return mt * mt * 0.34 + 2 * mt * t * 0.19 + t * t * 0.105;
}

export function renderFrame(scene, width, height, time, delta, out) {
  delta = Math.min(delta, 0.1);

  if (scene.showGirl && time <= CHOREOGRAPHY.swingDuration) {
    // One full back-and-forth swing returning to center at swingDuration
    const phase = (time / CHOREOGRAPHY.swingDuration) * Math.PI * 1.5;
    scene.angle = 0.28 * Math.cos(phase) - 0.06 * Math.sin(phase);
    scene.velocity = 0.55;
  } else {
    if (scene.showGirl && !scene.girlLeftSwing) {
      scene.girlLeftSwing = true;
      scene.velocity = 0.48;
    }
    scene.velocity +=
      (-7.2 * scene.angle - 0.42 * scene.velocity + 0.52 * Math.sin(time * 0.75)) * delta;
    scene.angle = clamp(scene.angle + scene.velocity * delta, -0.45, 0.45);
  }

  const centerU = 0.715;
  const halfSpan = clamp(height * 0.115, width * 0.058, width * 0.095);
  const leftStartU = centerU - (halfSpan * 0.92) / width;
  const rightStartU = centerU + (halfSpan * 0.92) / width;
  const leftTopY = branchYAtU(leftStartU) * height;
  const rightTopY = branchYAtU(rightStartU) * height;
  const avgTopY = (leftTopY + rightTopY) * 0.5;
  const ropeLength = height * 0.75 - avgTopY;

  const swing = {
    leftTopY,
    rightTopY,
    leftStart: leftStartU * width,
    rightStart: rightStartU * width,
    leftEnd: width * centerU - halfSpan + ropeLength * Math.sin(scene.angle),
    rightEnd: width * centerU + halfSpan + ropeLength * Math.sin(scene.angle),
    seatY: avgTopY + ropeLength * Math.cos(scene.angle),
  };

  const texScale = 120 / Math.max(1, Math.min(width, height));

  const shoreArr = new Float32Array(width);
  const farHillArr = new Float32Array(width);
  const midHillArr = new Float32Array(width);
  const bankArr = new Float32Array(width);

  for (let x = 0; x < width; x++) {
    const u = (x + 0.5) / width;
    shoreArr[x] = 0.59 + (noise(u * 8.0, 4.1) - 0.5) * 0.012;
    farHillArr[x] =
      0.22 +
      (noise(u * 5.2 + 0.7, 1.3) - 0.5) * 0.08 +
      (noise(u * 14.0, 4.2) - 0.5) * 0.03;
    midHillArr[x] =
      0.32 +
      (noise(u * 8.5 + 3.4, 2.8) - 0.5) * 0.16 +
      (noise(u * 21.0, 6.7) - 0.5) * 0.05;
    bankArr[x] =
      0.79 +
      (noise(u * 6.0, 9.4) - 0.5) * 0.016 -
      smoothstep(0.78, 0.97, u) * 0.015;
  }

  for (let y = 0; y < height; y++) {
    const rowOffset = y * width;
    for (let x = 0; x < width; x++) {
      renderPixel(
        x,
        y,
        width,
        height,
        texScale,
        time,
        swing,
        scene,
        shoreArr[x],
        farHillArr[x],
        midHillArr[x],
        bankArr[x]
      );
      const i = rowOffset + x;
      out.r[i] = cr;
      out.g[i] = cg;
      out.b[i] = cb;
    }
  }

  // Drifting golden pollen / sunbeam motes
  for (let pIdx = 0; pIdx < scene.particles.length; pIdx++) {
    const p = scene.particles[pIdx];
    p.x = (p.x + Math.cos(time * 0.45 + p.phase) * 0.010 * delta + 0.84) % 0.84;
    p.y += Math.sin(time * 0.65 * p.speed + p.phase) * 0.007 * delta;

    if (p.y > 0.92) p.y = 0.16;
    if (p.y < 0.14) p.y = 0.90;

    const pulse = Math.sin(time * 2.8 + p.phase * 4.0);
    if (pulse > 0.42) {
      const px = clamp(Math.floor(p.x * width), 0, width - 1);
      const py = clamp(Math.floor(p.y * height), 0, height - 1);
      const i = py * width + px;
      const glow = smoothstep(0.42, 1.0, pulse) * 0.78;
      cr = out.r[i];
      cg = out.g[i];
      cb = out.b[i];
      addRgb(120 * glow, 125 * glow, 65 * glow);
      out.r[i] = cr;
      out.g[i] = cg;
      out.b[i] = cb;
    }
  }

  stampGirl(scene, width, height, time, swing, out);

  out.bg = [12, 30, 22];
}

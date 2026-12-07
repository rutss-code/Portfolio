import {
  createScene,
  renderFrame,
  nudgeSwing,
} from "./lakesideEngine.js";
import {
  CHOREOGRAPHY,
  drawGirlSprite,
} from "./pixelGirl.js";

const canvas = document.querySelector("#lakeside-canvas");
const context = canvas.getContext("2d");
const intro = document.querySelector("#hero-intro");
const aboutSection = document.querySelector("#about");
const girlStage = document.querySelector("#girl-stage");
const girlContext = girlStage.getContext("2d");

const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const scene = createScene({ showGirl: !reduceMotion });

/*
  Higher value = smaller / finer pixels.
  220 gives a crisp pixel-art grid across desktop and mobile viewports.
*/
const dots = 220;
const bgFps = 24;

let columns = 0;
let rows = 0;
let cellSize = 0;
let canvasWidth = 0;
let canvasHeight = 0;
let stageWidth = 0;
let stageHeight = 0;
let aboutTop = 0;
let aboutHeight = 0;
let output = null;

let prevFrameNow = 0;
let lastBgDraw = 0;
let clockTime = 0;

let heroGirlCleared = false;
let introShown = false;
let scrollActive = false;
let scrollDone = false;
let scrollCancelled = false;
let scrollStartTime = 0;
let scrollStartY = 0;
let scrollTargetY = 0;
let userHasScrolled = false;
let landedAt = null;
let lastClearedRect = null;

function cancelAutoScroll() {
  scrollCancelled = true;
  scrollActive = false;
}

window.addEventListener("wheel", cancelAutoScroll, { passive: true });
window.addEventListener("touchstart", cancelAutoScroll, { passive: true });
window.addEventListener("keydown", (event) => {
  if (
    event.key === "ArrowDown" ||
    event.key === "ArrowUp" ||
    event.key === "PageDown" ||
    event.key === "PageUp" ||
    event.key === " "
  ) {
    cancelAutoScroll();
  }
});

window.addEventListener(
  "scroll",
  () => {
    if (window.scrollY > 40 && !scrollActive && !scrollDone) {
      userHasScrolled = true;
    }
  },
  { passive: true }
);

function updateLayoutMetrics() {
  const aboutRect = aboutSection.getBoundingClientRect();
  aboutTop = aboutRect.top + window.scrollY;
  aboutHeight = aboutRect.height;
  stageWidth = document.documentElement.clientWidth;
  stageHeight = Math.ceil(aboutTop + aboutHeight);
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const devicePixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  canvasWidth = rect.width;
  canvasHeight = rect.height;

  canvas.width = Math.round(canvasWidth * devicePixelRatio);
  canvas.height = Math.round(canvasHeight * devicePixelRatio);
  context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);

  cellSize = Math.max(4, Math.min(7, canvasWidth / dots));
  columns = Math.ceil(canvasWidth / cellSize);
  rows = Math.ceil(canvasHeight / cellSize);

  output = {
    r: new Uint8ClampedArray(columns * rows),
    g: new Uint8ClampedArray(columns * rows),
    b: new Uint8ClampedArray(columns * rows),
    bg: [12, 30, 22],
  };

  updateLayoutMetrics();
  girlStage.style.width = `${stageWidth}px`;
  girlStage.style.height = `${stageHeight}px`;
  girlStage.width = Math.round(stageWidth * devicePixelRatio);
  girlStage.height = Math.round(stageHeight * devicePixelRatio);
  girlContext.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  lastClearedRect = null;
}

function drawLakeside(delta) {
  renderFrame(scene, columns, rows, clockTime, delta, output);

  context.fillStyle = `rgb(${output.bg[0]}, ${output.bg[1]}, ${output.bg[2]})`;
  context.fillRect(0, 0, canvasWidth, canvasHeight);

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      const index = y * columns + x;
      const red = output.r[index];
      const green = output.g[index];
      const blue = output.b[index];
      const brightness = (red * 0.299 + green * 0.587 + blue * 0.114) / 255;

      const size = cellSize * (0.82 + brightness * 0.14);
      const offset = (cellSize - size) * 0.5;

      context.fillStyle = `rgb(${red}, ${green}, ${blue})`;
      context.fillRect(
        x * cellSize + offset,
        y * cellSize + offset,
        size,
        size
      );
    }
  }
}

function drawGrassShadow(cx, cy, alpha) {
  if (alpha <= 0.03) return;
  girlContext.fillStyle = `rgba(22, 54, 24, ${alpha})`;
  for (let dx = -4; dx <= 3; dx++) {
    const falloff = 1 - Math.abs(dx + 0.5) / 4.5;
    if (falloff <= 0.2) continue;
    girlContext.fillRect(cx + dx * cellSize, cy - cellSize * 0.4, cellSize * 0.9, cellSize * 0.85);
  }
}

function drawAboutTuft(cx, cy, cell) {
  const s = Math.max(2, cell * 0.9);
  const pad = (cell - s) * 0.5;
  const blocks = [
    [-4, 0, "#0e2b26"], [-3, 0, "#10322c"], [-2, 0, "#10322c"], [-1, 0, "#0e2b26"],
    [0, 0, "#0e2b26"], [1, 0, "#10322c"], [2, 0, "#10322c"], [3, 0, "#0e2b26"],
    [-5, 0, "#4f8d49"], [-4, -1, "#80b954"], [3, -1, "#80b954"], [4, 0, "#4f8d49"],
  ];

  for (const [dx, dy, color] of blocks) {
    girlContext.fillStyle = color;
    girlContext.fillRect(cx + dx * cell + pad, cy + dy * cell + pad, s, s);
  }
}

function clearGirlRegion() {
  if (lastClearedRect) {
    girlContext.clearRect(
      lastClearedRect.x,
      lastClearedRect.y,
      lastClearedRect.w,
      lastClearedRect.h
    );
    lastClearedRect = null;
  }
}

function markGirlRegion(cx, footY) {
  const padX = cellSize * 12;
  const padTop = cellSize * 18;
  const padBottom = cellSize * 6;
  lastClearedRect = {
    x: Math.max(0, cx - padX),
    y: Math.max(0, footY - padTop),
    w: padX * 2,
    h: padTop + padBottom,
  };
}

function getAboutTarget() {
  const floorY =
    stageWidth > 760
      ? Math.max(190, aboutHeight * 0.78)
      : Math.max(220, aboutHeight - 48);
  const targetX =
    stageWidth > 760
      ? Math.min(stageWidth * 0.84, stageWidth - 84)
      : stageWidth * 0.78;
  return {
    landingFootY: aboutTop + floorY,
    targetX,
  };
}

function updateGirlStage(now) {
  if (reduceMotion) {
    clearGirlRegion();
    const { landingFootY, targetX } = getAboutTarget();
    drawAboutTuft(targetX, landingFootY, cellSize);
    drawGirlSprite(girlContext, "wave", targetX, landingFootY, cellSize, false);
    markGirlRegion(targetX, landingFootY);
    return;
  }

  if (clockTime <= CHOREOGRAPHY.walkCenterEnd) return;

  clearGirlRegion();

  const startX = Math.round(columns * 0.5) * cellSize;
  const startFootY = Math.round(CHOREOGRAPHY.groundV * rows) * cellSize;
  const { landingFootY, targetX } = getAboutTarget();

  // Phase A: Brief crouch anticipation in the center of the hero
  if (clockTime <= CHOREOGRAPHY.crouchEnd) {
    drawGrassShadow(startX, startFootY, 0.34);
    drawGirlSprite(girlContext, "crouch", startX, startFootY, cellSize, false);
    markGirlRegion(startX, startFootY);
    return;
  }

  // Phase B: Smooth 60fps parabolic jump & descent into About Me
  const dt = clockTime - CHOREOGRAPHY.crouchEnd;
  const peakRise = Math.max(110, canvasHeight * 0.2);
  const tPeak = CHOREOGRAPHY.jumpPeakDuration;
  const gravity = (2 * peakRise) / (tPeak * tPeak);
  const v0 = -gravity * tPeak;
  const currentFootY = startFootY + v0 * dt + 0.5 * gravity * dt * dt;

  // Trigger synchronized instant-stepped smooth scroll slightly before peak
  if (
    dt >= tPeak * 0.75 &&
    !scrollActive &&
    !scrollDone &&
    !scrollCancelled &&
    !userHasScrolled
  ) {
    updateLayoutMetrics();
    scrollActive = true;
    scrollStartTime = now;
    scrollStartY = window.scrollY;
    scrollTargetY = Math.max(0, aboutTop - 24);
  }

  if (scrollActive && !scrollCancelled) {
    const dropRemaining = Math.max(1, landingFootY - (startFootY - peakRise));
    const fallDuration = Math.sqrt((2 * dropRemaining) / gravity);
    const totalScrollDuration = (fallDuration + 0.16) * 1000;
    const sp = Math.min(1, (now - scrollStartTime) / totalScrollDuration);
    const eased = sp < 0.5 ? 4 * sp * sp * sp : 1 - Math.pow(-2 * sp + 2, 3) / 2;

    // Use instant behavior so CSS `scroll-behavior: smooth` never fights our 60fps curve
    window.scrollTo({
      top: scrollStartY + (scrollTargetY - scrollStartY) * eased,
      behavior: "instant",
    });

    if (sp >= 1) {
      scrollActive = false;
      scrollDone = true;
    }
  }

  if (landedAt === null && currentFootY >= landingFootY) {
    landedAt = clockTime;
  }

  if (landedAt === null) {
    if (currentFootY < startFootY + cellSize * 3) {
      const shadowAlpha = Math.max(0, 0.34 * (1 - (startFootY - currentFootY) / peakRise));
      drawGrassShadow(startX, startFootY, shadowAlpha);
    }
    const frame = dt < tPeak ? "jump" : "fall";
    drawGirlSprite(girlContext, frame, startX, currentFootY, cellSize, false);
    markGirlRegion(startX, currentFootY);
    return;
  }

  // Phase C: Landing bounce, dust puffs, and walking into About Me
  const sinceLand = clockTime - landedAt;
  const crouchHold = 0.15;
  const walkDuration = 1.2;

  if (sinceLand < 0.45) {
    const p = sinceLand / 0.45;
    const spread = (1 + p * 3.5) * cellSize;
    const lift = p * 1.8 * cellSize;
    girlContext.fillStyle = `rgba(218, 240, 148, ${1 - p})`;
    girlContext.fillRect(startX - spread, landingFootY - lift, cellSize * 0.9, cellSize * 0.9);
    girlContext.fillRect(
      startX + spread - cellSize,
      landingFootY - lift,
      cellSize * 0.9,
      cellSize * 0.9
    );
  }

  if (sinceLand < crouchHold) {
    drawAboutTuft(startX, landingFootY, cellSize);
    drawGirlSprite(girlContext, "crouch", startX, landingFootY, cellSize, false);
    markGirlRegion(startX, landingFootY);
    return;
  }

  const walkElapsed = sinceLand - crouchHold;
  if (walkElapsed < walkDuration) {
    const p = walkElapsed / walkDuration;
    const eased = p * (2 - p);
    const x = startX + (targetX - startX) * eased;
    const frame = Math.floor(clockTime * 7) % 2 === 0 ? "walk1" : "walk2";
    drawAboutTuft(x, landingFootY, cellSize);
    drawGirlSprite(girlContext, frame, x, landingFootY, cellSize, false);
    markGirlRegion(x, landingFootY);
    return;
  }

  const idleElapsed = walkElapsed - walkDuration;
  const isWaving = idleElapsed < 1.3 || idleElapsed % 5.5 > 3.6;
  drawAboutTuft(targetX, landingFootY, cellSize);
  drawGirlSprite(
    girlContext,
    isWaving ? "wave" : "idle",
    targetX,
    landingFootY,
    cellSize,
    false
  );
  markGirlRegion(targetX, landingFootY);
}

function animate(now) {
  requestAnimationFrame(animate);

  if (!prevFrameNow) {
    prevFrameNow = now;
  }

  const delta = Math.min((now - prevFrameNow) / 1000, 0.05);
  prevFrameNow = now;
  clockTime += delta;

  // Flush the hero canvas cleanly the moment the girl hands off to #girl-stage
  if (!heroGirlCleared && clockTime > CHOREOGRAPHY.walkCenterEnd) {
    heroGirlCleared = true;
    lastBgDraw = now;
    drawLakeside(delta);
  }

  if (!introShown && clockTime >= CHOREOGRAPHY.crouchEnd + 0.45) {
    introShown = true;
    intro.classList.add("is-visible");
  }

  // Keep lakeside canvas paused during the smooth scroll & when scrolled off-screen
  const heroVisible = window.scrollY < canvasHeight;
  if (!scrollActive && heroVisible && now - lastBgDraw >= 1000 / bgFps) {
    const bgDelta = Math.min((now - lastBgDraw) / 1000, 0.1);
    lastBgDraw = now;
    drawLakeside(bgDelta);
  }

  updateGirlStage(now);
}

canvas.addEventListener("pointermove", (event) => {
  if (!reduceMotion && clockTime > CHOREOGRAPHY.swingDuration) {
    nudgeSwing(scene, event.movementX);
  }
});

window.addEventListener("resize", resizeCanvas);

resizeCanvas();

if (reduceMotion) {
  clockTime = 8;
  drawLakeside(0);
  intro.classList.add("is-visible");
  updateGirlStage(performance.now());
} else {
  drawLakeside(0);
  prevFrameNow = performance.now();
  lastBgDraw = prevFrameNow;
  requestAnimationFrame(animate);
}

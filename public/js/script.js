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
const topSection = document.querySelector("#top") || intro;
const aboutSection = document.querySelector("#about");
const workSection = document.querySelector("#work");
const experienceSection = document.querySelector("#experience");
const contactSection = document.querySelector("#contact");
const girlStage = document.querySelector("#girl-stage");
const girlContext = girlStage.getContext("2d");

const jumpTargets = [
  topSection,
  aboutSection,
  workSection,
  experienceSection,
  contactSection,
].filter(Boolean);

const aboutIndex = Math.max(1, jumpTargets.indexOf(aboutSection));
const workIndex = workSection ? jumpTargets.indexOf(workSection) : -1;
const experienceIndex = experienceSection ? jumpTargets.indexOf(experienceSection) : -1;
const contactIndex = contactSection ? jumpTargets.indexOf(contactSection) : -1;

const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

// Keep hero scene girl visible only until she hands off to #girl-stage
const scene = createScene({ showGirl: !reduceMotion });
let heroEngineGirlHidden = false;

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
let landedAt = null;
let lastClearedRect = null;

// Section jump state
let currentSectionIdx = aboutIndex;
let hasEnteredSectionJumps = false;
let sectionJumpActive = false;
let sectionJumpFlip = false;
let sectionJumpStartTime = 0;
let sectionJumpFromX = 0;
let sectionJumpFromY = 0;
let sectionJumpToX = 0;
let sectionJumpToY = 0;
let lastSectionJumpTime = 0;

const SECTION_JUMP_DURATION_MS = 550;
const SECTION_JUMP_COOLDOWN_MS = 700;
const CROUCH_HOLD_SEC = 0.15;
const WALK_DURATION_SEC = 1.2;

const SECTION_LANDING_CONFIG = {
  default: {
    desktopBottomOffset: 44,
    mobileBottomOffset: 36,
    desktopXRatio: 0.88,
    mobileXRatio: 0.82,
    showTuft: true,
  },
  about: {
    desktopBottomOffset: 48,
    mobileBottomOffset: 40,
    desktopXRatio: 0.9,
    mobileXRatio: 0.84,
    showTuft: true,
  },
  experience: {
    desktopBottomOffset: 48,
    mobileBottomOffset: 36,
    desktopXRatio: 0.88,
    mobileXRatio: 0.82,
    showTuft: true,
  },
  contact: {
    desktopBottomOffset: 36,
    mobileBottomOffset: 28,
    desktopXRatio: 0.88,
    mobileXRatio: 0.82,
    showTuft: false,
  },
};

function getSectionLandingConfig(sectionEl) {
  if (sectionEl === aboutSection) {
    return { ...SECTION_LANDING_CONFIG.default, ...SECTION_LANDING_CONFIG.about };
  }
  if (sectionEl === experienceSection) {
    return { ...SECTION_LANDING_CONFIG.default, ...SECTION_LANDING_CONFIG.experience };
  }
  if (sectionEl === contactSection) {
    return { ...SECTION_LANDING_CONFIG.default, ...SECTION_LANDING_CONFIG.contact };
  }
  return SECTION_LANDING_CONFIG.default;
}

function shouldShowTuftForSection(sectionEl) {
  if (!sectionEl || sectionEl === topSection || sectionEl === intro) {
    return false;
  }
  return getSectionLandingConfig(sectionEl).showTuft !== false;
}

function hideHeroSceneGirlOnce() {
  if (heroEngineGirlHidden) return;
  heroEngineGirlHidden = true;
  if (scene && typeof scene === "object") {
    scene.showGirl = false;
  }
}

function cancelAutoScroll() {
  scrollCancelled = true;
  scrollActive = false;
}

function getHeroGroundTarget() {
  const startFootY = Math.round(CHOREOGRAPHY.groundV * rows) * cellSize;
  const targetX =
    stageWidth > 760
      ? Math.min(stageWidth * 0.78, stageWidth - 96)
      : stageWidth * 0.72;
  return {
    landingFootY: startFootY,
    targetX,
  };
}

function getSectionTarget(sectionEl) {
  if (!sectionEl || sectionEl === topSection || sectionEl === intro) {
    return getHeroGroundTarget();
  }

  const rect = sectionEl.getBoundingClientRect();
  const top = rect.top + window.scrollY;
  const height = rect.height;
  const isDesktop = stageWidth > 760;
  const cfg = getSectionLandingConfig(sectionEl);

  const bottomOffset = isDesktop ? cfg.desktopBottomOffset : cfg.mobileBottomOffset;
  const xRatio = isDesktop ? cfg.desktopXRatio : cfg.mobileXRatio;
  const edgePad = isDesktop ? 72 : 48;

  const landingFootY = top + Math.max(120, height - bottomOffset);
  const targetX = Math.min(stageWidth * xRatio, stageWidth - edgePad);

  return {
    landingFootY,
    targetX,
  };
}

function getTargetSectionFromScroll() {
  const y = window.scrollY;
  const heroCutoff = Math.max(120, canvasHeight * 0.35);
  const triggerLine = y + window.innerHeight * 0.45;

  if (y < heroCutoff) {
    return 0;
  }

  const atBottom =
    window.scrollY + window.innerHeight >=
    document.documentElement.scrollHeight - 20;

  if (atBottom && contactIndex !== -1) {
    return contactIndex;
  }

  let activeIdx = aboutIndex;

  const orderedSections = [
    { el: workSection, idx: workIndex },
    { el: experienceSection, idx: experienceIndex },
    { el: contactSection, idx: contactIndex },
  ];

  for (const { el, idx } of orderedSections) {
    if (!el || idx === -1) continue;
    const sectionTopAbs = el.getBoundingClientRect().top + y;
    if (triggerLine >= sectionTopAbs) {
      activeIdx = idx;
    }
  }

  return activeIdx;
}

function beginJumpTo(targetIdx, now = performance.now()) {
  if (reduceMotion || sectionJumpActive || scrollActive) return;
  if (now - lastSectionJumpTime < SECTION_JUMP_COOLDOWN_MS) return;
  if (targetIdx < 0 || targetIdx >= jumpTargets.length) return;
  if (targetIdx === currentSectionIdx) return;

  hideHeroSceneGirlOnce();
  heroGirlCleared = true;
  scrollActive = false;
  scrollDone = true;
  if (!introShown) {
    introShown = true;
    intro.classList.add("is-visible");
  }

  updateLayoutMetrics();
  const fromEl = jumpTargets[currentSectionIdx] || aboutSection;
  const toEl = jumpTargets[targetIdx];
  const fromPos = getSectionTarget(fromEl);
  const toPos = getSectionTarget(toEl);

  sectionJumpFlip = targetIdx < currentSectionIdx;
  currentSectionIdx = targetIdx;
  hasEnteredSectionJumps = true;
  sectionJumpActive = true;
  lastSectionJumpTime = now;
  sectionJumpStartTime = now;
  sectionJumpFromX = fromPos.targetX;
  sectionJumpFromY = fromPos.landingFootY;
  sectionJumpToX = toPos.targetX;
  sectionJumpToY = toPos.landingFootY;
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
    if (reduceMotion || sectionJumpActive || scrollActive) return;

    const heroDone = clockTime >= CHOREOGRAPHY.walkCenterEnd;
    const walkDone =
      landedAt === null ||
      clockTime - landedAt >= CROUCH_HOLD_SEC + WALK_DURATION_SEC;

    if (!hasEnteredSectionJumps && heroDone && walkDone) {
      hasEnteredSectionJumps = true;
      currentSectionIdx = getTargetSectionFromScroll();
      return;
    }

    if (hasEnteredSectionJumps) {
      const desiredIdx = getTargetSectionFromScroll();
      if (desiredIdx !== currentSectionIdx) {
        beginJumpTo(desiredIdx, performance.now());
      }
    }
  },
  { passive: true }
);

function updateLayoutMetrics() {
  const aboutRect = aboutSection.getBoundingClientRect();
  aboutTop = aboutRect.top + window.scrollY;
  aboutHeight = aboutRect.height;
  stageWidth = document.documentElement.clientWidth;

  const lastSection = jumpTargets[jumpTargets.length - 1] || aboutSection;
  const lastRect = lastSection.getBoundingClientRect();
  const bottomEdge = Math.max(
    aboutTop + aboutHeight,
    lastRect.top + window.scrollY + lastRect.height,
    canvasHeight
  );
  stageHeight = Math.ceil(bottomEdge);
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
  girlContext.clearRect(0, 0, stageWidth, stageHeight);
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
  const padX = cellSize * 16;
  const padTop = cellSize * 24;
  const padBottom = cellSize * 8;
  lastClearedRect = {
    x: Math.max(0, cx - padX),
    y: Math.max(0, footY - padTop),
    w: padX * 2,
    h: padTop + padBottom,
  };
}

function getAboutTarget() {
  updateLayoutMetrics();
  return getSectionTarget(aboutSection);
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

  // Jump animation across sections (does not hijack user scroll)
  if (sectionJumpActive) {
    clearGirlRegion();
    const rawT = Math.min(1, (now - sectionJumpStartTime) / SECTION_JUMP_DURATION_MS);
    const easedT = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

    const currentX = sectionJumpFromX + (sectionJumpToX - sectionJumpFromX) * easedT;
    const baseY = sectionJumpFromY + (sectionJumpToY - sectionJumpFromY) * easedT;
    const arcLift = 4 * rawT * (1 - rawT) * Math.max(105, canvasHeight * 0.18);
    const currentY = baseY - arcLift;

    const frame = rawT < 0.5 ? "jump" : "fall";
    const targetEl = jumpTargets[currentSectionIdx];
    if (shouldShowTuftForSection(targetEl)) {
      drawAboutTuft(sectionJumpToX, sectionJumpToY, cellSize);
    }
    drawGirlSprite(girlContext, frame, currentX, currentY, cellSize, sectionJumpFlip);
    markGirlRegion(currentX, currentY);

    if (rawT >= 1) {
      sectionJumpActive = false;
    }
    return;
  }

  // Keep her planted at the active section's landing point
  if (hasEnteredSectionJumps && jumpTargets[currentSectionIdx]) {
    clearGirlRegion();
    const activeEl = jumpTargets[currentSectionIdx];
    const { landingFootY, targetX } = getSectionTarget(activeEl);
    if (shouldShowTuftForSection(activeEl)) {
      drawAboutTuft(targetX, landingFootY, cellSize);
    }
    drawGirlSprite(girlContext, "idle", targetX, landingFootY, cellSize, false);
    markGirlRegion(targetX, landingFootY);
    return;
  }

  if (clockTime <= CHOREOGRAPHY.walkCenterEnd) return;

  hideHeroSceneGirlOnce();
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

  // Trigger synchronized scroll slightly before peak
  if (
    dt >= tPeak * 0.75 &&
    !scrollActive &&
    !scrollDone &&
    !scrollCancelled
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

    window.scrollTo({
      top: scrollStartY + (scrollTargetY - scrollStartY) * eased,
      behavior: "instant",
    });

    if (sp >= 1) {
      scrollActive = false;
      scrollDone = true;
      currentSectionIdx = aboutIndex;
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

  // Phase C: Landing bounce, dust puffs, and walking from centre to target in About Me
  const sinceLand = clockTime - landedAt;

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

  if (sinceLand < CROUCH_HOLD_SEC) {
    drawAboutTuft(startX, landingFootY, cellSize);
    drawGirlSprite(girlContext, "crouch", startX, landingFootY, cellSize, false);
    markGirlRegion(startX, landingFootY);
    return;
  }

  const walkElapsed = sinceLand - CROUCH_HOLD_SEC;
  if (walkElapsed < WALK_DURATION_SEC) {
    const p = walkElapsed / WALK_DURATION_SEC;
    const eased = p * (2 - p);
    const x = startX + (targetX - startX) * eased;
    const frame = Math.floor(clockTime * 7) % 2 === 0 ? "walk1" : "walk2";
    drawAboutTuft(x, landingFootY, cellSize);
    drawGirlSprite(girlContext, frame, x, landingFootY, cellSize, false);
    markGirlRegion(x, landingFootY);
    return;
  }

  hasEnteredSectionJumps = true;
  currentSectionIdx = aboutIndex;

  const idleElapsed = walkElapsed - WALK_DURATION_SEC;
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

  if (!heroGirlCleared && clockTime > CHOREOGRAPHY.walkCenterEnd) {
    heroGirlCleared = true;
    hideHeroSceneGirlOnce();
    lastBgDraw = now;
    drawLakeside(delta);
  }

  if (!introShown && clockTime >= CHOREOGRAPHY.hopOffEnd) {
    introShown = true;
    intro.classList.add("is-visible");
  }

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
  hideHeroSceneGirlOnce();
  drawLakeside(0);
  intro.classList.add("is-visible");
  updateGirlStage(performance.now());
} else {
  drawLakeside(0);
  prevFrameNow = performance.now();
  lastBgDraw = prevFrameNow;
  requestAnimationFrame(animate);
}

// About section animations: scroll reveal, count-up, card spotlight
(() => {
  document.documentElement.classList.add("js");

  if (!aboutSection) return;

  aboutSection
    .querySelectorAll(".ab-reveal")
    .forEach((el, i) => el.style.setProperty("--i", i % 6));

  const countUp = (el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    if (Number.isNaN(target)) return;
    if (reduceMotion) {
      el.textContent = target.toFixed(decimals);
      return;
    }
    const start = performance.now();
    const dur = 1400;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const reveal = (el) => {
    el.classList.add("is-in");
    el.querySelectorAll("[data-count]").forEach(countUp);
    requestAnimationFrame(updateLayoutMetrics);
  };

  if (!("IntersectionObserver" in window)) {
    aboutSection.querySelectorAll(".ab-reveal").forEach(reveal);
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          reveal(entry.target);
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.2 }
    );
    aboutSection.querySelectorAll(".ab-reveal").forEach((el) => io.observe(el));
  }

  aboutSection.querySelectorAll(".ab-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });
})();
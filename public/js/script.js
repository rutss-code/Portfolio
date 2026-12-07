import {
  createScene,
  renderFrame,
  nudgeSwing,
} from "./lakesideEngine.js";

const canvas = document.querySelector("#lakeside-canvas");
const context = canvas.getContext("2d");
const intro = document.querySelector("#hero-intro");

const scene = createScene();

/*
  Higher value = smaller / finer pixels.
  220 gives a crisp pixel-art grid across desktop and mobile viewports.
*/
const dots = 220;
const fps = 24;

const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

let columns = 0;
let rows = 0;
let cellSize = 0;
let canvasWidth = 0;
let canvasHeight = 0;
let output = null;
let lastTime = 0;
let sceneTime = 0;

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const devicePixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  canvasWidth = rect.width;
  canvasHeight = rect.height;

  canvas.width = Math.round(canvasWidth * devicePixelRatio);
  canvas.height = Math.round(canvasHeight * devicePixelRatio);

  context.setTransform(
    devicePixelRatio,
    0,
    0,
    devicePixelRatio,
    0,
    0
  );

  /*
    Keep pixels crisp across desktop and mobile viewports.
  */
  cellSize = Math.max(4, Math.min(7, canvasWidth / dots));

  columns = Math.ceil(canvasWidth / cellSize);
  rows = Math.ceil(canvasHeight / cellSize);

  output = {
    r: new Uint8ClampedArray(columns * rows),
    g: new Uint8ClampedArray(columns * rows),
    b: new Uint8ClampedArray(columns * rows),
    bg: [5, 17, 17],
  };
}

function drawFrame(delta) {
  renderFrame(scene, columns, rows, sceneTime, delta, output);

  context.fillStyle = `rgb(${output.bg[0]}, ${output.bg[1]}, ${output.bg[2]})`;
  context.fillRect(0, 0, canvasWidth, canvasHeight);

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      const index = y * columns + x;

      const red = output.r[index];
      const green = output.g[index];
      const blue = output.b[index];

      const brightness =
        (red * 0.299 + green * 0.587 + blue * 0.114) / 255;

      /*
        Render crisp square pixels with subtle brightness-based gap spacing
        for a sharp pixel-art texture instead of visible circles.
      */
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

function animate(now) {
  requestAnimationFrame(animate);

  if (now - lastTime < 1000 / fps) {
    return;
  }

  const delta = Math.min((now - lastTime) / 1000, 0.1);

  lastTime = now;
  sceneTime += delta;

  drawFrame(delta);
}

canvas.addEventListener("pointermove", (event) => {
  if (!reduceMotion) {
    nudgeSwing(scene, event.movementX);
  }
});

window.addEventListener("resize", resizeCanvas);

resizeCanvas();

if (reduceMotion) {
  sceneTime = 6;
  drawFrame(0);
  intro.classList.add("is-visible");
} else {
  requestAnimationFrame(animate);

  window.setTimeout(() => {
    intro.classList.add("is-visible");
  }, 8000);
}
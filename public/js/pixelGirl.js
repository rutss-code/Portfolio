export const GIRL_WIDTH = 12;
export const GIRL_HEIGHT = 16;

export const GIRL_PALETTE = {
  H: [56, 30, 20],
  h: [104, 58, 34],
  S: [246, 198, 152],
  E: [28, 22, 24],
  D: [238, 108, 104],
  d: [186, 68, 72],
  W: [254, 246, 210],
  B: [78, 50, 36],
};

export const GIRL_FRAMES = {
  sit: [
    "...HHHHh....",
    "..HHHHHHh...",
    "..HHSSSSH...",
    "..HHSEESH...",
    "...SSSSh....",
    "...HWW......",
    "..hDDDD.....",
    "..SDDDDS....",
    "..hDDDDd....",
    "...DDDDd....",
    "...dDDDD....",
    "....BBBB....",
    "....BB.BB...",
    "....B...B...",
    "............",
    "............",
  ],
  walk1: [
    "...HHHHh....",
    "..HHHHHHh...",
    "..HHSSSSH...",
    "..HHSESSH...",
    "...SSSSh....",
    "...HWW......",
    "..hDDDD.....",
    "..SDDDDS....",
    "...DDDDd....",
    "...DDDDDd...",
    "..dDDDDDd...",
    "....S..S....",
    "...BB..BB...",
    "..BB....BB..",
    "............",
    "............",
  ],
  walk2: [
    "............",
    "...HHHHh....",
    "..HHHHHHh...",
    "..HHSSSSH...",
    "..HHSESSH...",
    "...SSSSh....",
    "...HWW......",
    "..hDDDD.....",
    "...DDDDD....",
    "...DSDDD....",
    "...DDDDd....",
    "...dDDDD....",
    "....S.S.....",
    "....BBB.....",
    "...BB.BB....",
    "............",
  ],
  crouch: [
    "............",
    "............",
    "....HHHH....",
    "...hHHHHh...",
    "...HHSSHH...",
    "...HSESESH...",
    "....SSSS....",
    "....DWWd....",
    "...SDDDDS...",
    "...DDDDDd...",
    "..dDDDDDDd..",
    "..S.S..S.S..",
    "...BB..BB...",
    "..BB....BB..",
    "............",
    "............",
  ],
  jump: [
    "....HHHH....",
    "...hHHHHh...",
    "...HHSSHH...",
    "...HSEESH...",
    "....SSSS....",
    ".S..DWWd..S.",
    ".SSDDDDDDSS.",
    "...DDDDDd...",
    "...DDDDDd...",
    "..dDDDDDDd..",
    "....S..S....",
    "...BB..BB...",
    "...B....B...",
    "............",
    "............",
    "............",
  ],
  fall: [
    "...hHHHHh...",
    "..hHHHHHHh..",
    "...HHSSHH...",
    "...HSESESH...",
    "....SSSS....",
    "S...DWWd...S",
    ".SSDDDDDDSS.",
    "...DDDDDd...",
    "..dDDDDDDd..",
    "..dDDDDDDd..",
    "....S..S....",
    "....BB.BB...",
    "....B...B...",
    "............",
    "............",
    "............",
  ],
  idle: [
    "....HHHHH....",
    "...hHHHHHh...",
    "...HHSSSHH...",
    "...HSESESH...",
    "....SSSSS...",
    "....DWWd....",
    "...SDDDDS...",
    "...DDDDDd...",
    "...DDDDDd...",
    "..dDDDDDDd..",
    "....S..S....",
    "....S..S....",
    "....B..B....",
    "...BB..BB...",
    "............",
    "............",
  ],
  wave: [
    "....HHHH..S.",
    "...hHHHHh.S.",
    "...HHSSHH.S.",
    "...HSESESHD..",
    "....SSSSd...",
    "....DWWd....",
    "...SDDDD....",
    "...DDDDDd...",
    "...DDDDDd...",
    "..dDDDDDDd..",
    "....S..S....",
    "....S..S....",
    "....B..B....",
    "...BB..BB...",
    "............",
    "............",
  ],
};

// Shared timing constants (in seconds) across hero canvas & About Me section
export const CHOREOGRAPHY = {
  swingDuration: 2.1,
  hopOffEnd: 2.65,
  walkCenterEnd: 3.15,
  crouchEnd: 3.38,
  jumpPeakDuration: 0.42,
  groundV: 0.825,
};

export function drawGirlSprite(context, frameName, centerX, footY, cellSize, flipX = false) {
  const rows = GIRL_FRAMES[frameName] || GIRL_FRAMES.idle;
  const originX = centerX - (GIRL_WIDTH * cellSize) / 2;
  const originY = footY - 14 * cellSize;
  const size = Math.max(2, cellSize * 0.92);
  const pad = (cellSize - size) * 0.5;

  for (let py = 0; py < GIRL_HEIGHT; py++) {
    const row = rows[py];
    for (let px = 0; px < GIRL_WIDTH; px++) {
      const ch = row[flipX ? GIRL_WIDTH - 1 - px : px];
      const rgb = GIRL_PALETTE[ch];
      if (!rgb) continue;
      context.fillStyle = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
      context.fillRect(
        originX + px * cellSize + pad,
        originY + py * cellSize + pad,
        size,
        size
      );
    }
  }
}

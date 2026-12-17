(() => {
  'use strict';
  const img = new Image();
  img.onload = () => {
    const SRC_W = 1024, SRC_H = 576, COLS = 220, ROWS = 92;
    const OFFSET_X = 345;
    const canvas = document.createElement('canvas');
    canvas.width = SRC_W; canvas.height = SRC_H;
    const c = canvas.getContext('2d', { willReadFrequently: true });
    c.drawImage(img, OFFSET_X, 0, 679, 576);
    const pixels = c.getImageData(0, 0, SRC_W, SRC_H).data;
    const ramp = " .,:;-~=+*!?#%@08&$";
    const cells = [];
    const cw = SRC_W / COLS, ch = SRC_H / ROWS;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const x = Math.round((col + 0.5) * cw);
        const y = Math.round((row + 0.5) * ch);
        let total = 0, count = 0;
        for (let dy = -2; dy <= 2; dy += 2) {
          for (let dx = -2; dx <= 2; dx += 2) {
            const px = clamp(x + dx, 0, SRC_W - 1);
            const py = clamp(y + dy, 0, SRC_H - 1);
            const p = (py * SRC_W + px) * 4;
            total += 0.2126 * pixels[p] + 0.7152 * pixels[p + 1] + 0.0722 * pixels[p + 2];
            count++;
          }
        }
        let lum = Math.round(total / count);
        if (x < OFFSET_X || x >= SRC_W) lum = 0;
        const photoX = x - OFFSET_X;
        const face = ((photoX - 350) / 132) ** 2 + ((y - 270) / 174) ** 2 <= 1;
        const outerHead = ((photoX - 350) / 315) ** 2 + ((y - 268) / 286) ** 2 <= 1;
        const leftEye = ((photoX - 326) / 23) ** 2 + ((y - 205) / 15) ** 2 <= 1;
        const rightEye = ((photoX - 425) / 24) ** 2 + ((y - 222) / 15) ** 2 <= 1;
        let region = 7;
        if (leftEye) region = 3;
        else if (rightEye) region = 4;
        else if (face) region = 2;
        else if (outerHead && y < 505) region = 1;
        const idx = clamp(Math.round((255 - lum) / 14.2) + 1, 1, ramp.length - 1);
        const hairWeight = region === 1 ? clamp(Math.round((255 - lum) / 2.55), 0, 100) : 0;
        const hairStrand = region === 1 ? (col % 5) : 0;
        const hairZone = region === 1 ? (photoX < 350 ? 1 : 2) : 0;
        const edge = region === 1 && (col === 0 || row === 0 || col === COLS - 1 || row === ROWS - 1) ? 1 : 0;
        cells.push([col, row, idx, lum, region, hairWeight, hairStrand, hairZone, edge, 50]);
      }
    }
    window.PORTRAIT_DATA = {
      cols: COLS, rows: ROWS, srcW: SRC_W, srcH: SRC_H,
      ramp,
      faceCenter: [0.68, 0.47],
      eyes: {
        left: { cx: (OFFSET_X + 326) / SRC_W, cy: 205 / SRC_H },
        right: { cx: (OFFSET_X + 425) / SRC_W, cy: 222 / SRC_H }
      },
      cells
    };
    const script = document.createElement('script');
    script.src = 'wallpaper.js?v=2';
    document.body.appendChild(script);
  };
  img.onerror = () => console.error('Could not load the portrait image.');
  img.src = 'Screenshot_20261217-233303~2.jpg';
})();

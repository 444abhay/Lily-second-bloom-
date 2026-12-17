(() => {
  'use strict';
  const img = new Image();
  img.onload = () => {
    const SRC_W = 1024, SRC_H = 576, COLS = 260, ROWS = 146;
    const OFFSET_X = 345, PHOTO_W = 679, PHOTO_H = 576;
    const canvas = document.createElement('canvas');
    canvas.width = SRC_W; canvas.height = SRC_H;
    const c = canvas.getContext('2d', { willReadFrequently: true });
    c.drawImage(img, OFFSET_X, 0, PHOTO_W, PHOTO_H);
    const pixels = c.getImageData(0, 0, SRC_W, SRC_H).data;
    const ramp = " .,:;-~=+*!?#%@08&$";
    const cells = [];
    const cw = SRC_W / COLS, ch = SRC_H / ROWS;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const x = Math.round((col + 0.5) * cw);
        const y = Math.round((row + 0.5) * ch);
        const photoX = x - OFFSET_X;
        if (photoX < 0 || photoX >= PHOTO_W) {
          cells.push([col,row,0,0,0,0,0,0,0,50]);
          continue;
        }
        let total = 0, count = 0;
        for (let dy = -2; dy <= 2; dy += 2) {
          for (let dx = -2; dx <= 2; dx += 2) {
            const px = clamp(x + dx, 0, SRC_W - 1);
            const py = clamp(y + dy, 0, SRC_H - 1);
            const q = (py * SRC_W + px) * 4;
            total += 0.2126*pixels[q] + 0.7152*pixels[q+1] + 0.0722*pixels[q+2];
            count++;
          }
        }
        const raw = total / count;
        const face = ((photoX - 350) / 137) ** 2 + ((y - 270) / 178) ** 2 <= 1;
        const head = ((photoX - 350) / 315) ** 2 + ((y - 268) / 286) ** 2 <= 1;
        const leftEye = ((photoX - 326) / 24) ** 2 + ((y - 205) / 16) ** 2 <= 1;
        const rightEye = ((photoX - 425) / 24) ** 2 + ((y - 222) / 16) ** 2 <= 1;
        const clockCutout = photoX < 185 && y < 132;
        let region = 0;
        if (!clockCutout && head) region = face ? 2 : 1;
        if (y > 455 && photoX > 45 && photoX < 660) region = 7;
        if (leftEye) region = 3;
        if (rightEye) region = 4;
        if (region === 0) {
          cells.push([col,row,0,0,0,0,0,0,0,50]);
          continue;
        }
        const idx = clamp(Math.round((255 - raw) / 14.2) + 1, 1, ramp.length - 1);
        let lum;
        if (region === 2 || region === 3 || region === 4) {
          lum = clamp(88 + raw * 0.72, 145, 255);
        } else if (region === 1) {
          lum = clamp(78 + raw * 0.72, 92, 190);
        } else {
          lum = clamp(62 + raw * 0.70, 78, 205);
        }
        const hw = region === 1 ? clamp(Math.round((255 - raw) / 2.55), 0, 100) : 0;
        const hs = region === 1 ? (col % 5) : 0;
        const hz = region === 1 ? (photoX < 350 ? 1 : 2) : 0;
        const edge = region === 1 && (col === 0 || row === 0 || col === COLS-1 || row === ROWS-1) ? 1 : 0;
        cells.push([col,row,idx,Math.round(lum),region,hw,hs,hz,edge,50]);
      }
    }
    window.PORTRAIT_DATA = {
      cols:COLS, rows:ROWS, srcW:SRC_W, srcH:SRC_H, ramp,
      faceCenter:[0.68,0.47],
      eyes:{
        left:{cx:(OFFSET_X+326)/SRC_W,cy:205/SRC_H},
        right:{cx:(OFFSET_X+425)/SRC_W,cy:222/SRC_H}
      },
      cells
    };
    const script=document.createElement('script');
    script.src='wallpaper.js?v=3';
    document.body.appendChild(script);
  };
  img.onerror=()=>console.error('Could not load the portrait image.');
  img.src='Screenshot_20261217-233303~2.jpg?v=3';
})();
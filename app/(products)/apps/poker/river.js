// A fixed riverfront silhouette, reflected in broken horizontal strips.
export function drawRiver(canvas) {
  const scale = Math.min(2, window.devicePixelRatio || 1);
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx || !w || !h) return;
  canvas.width = w * scale;
  canvas.height = h * scale;
  ctx.scale(scale, scale);
  const water = Math.round(h * 0.55);
  let seed = 812;
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const rect = (x, y, a, b, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, a, b);
  };
  const line = (x, y, a, b, c, weight = 1) => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(a, b);
    ctx.strokeStyle = c;
    ctx.lineWidth = weight;
    ctx.stroke();
  };
  const sky = ctx.createLinearGradient(0, 0, 0, water);
  ["#080e1c", "#192137", "#45415b", "#af7371", "#e6a270"].forEach((color, i) =>
    sky.addColorStop([0, 0.43, 0.66, 0.86, 1][i], color),
  );
  rect(0, 0, w, h, sky);
  for (let i = 0; i < w / 3; i++)
    rect(w * rnd(), rnd() * water * 0.78, rnd() * 1.3 + 0.3, 1, `rgba(254,242,204,${rnd() * 0.55})`);
  for (let a = 0; a < 3; a++) {
    let v = 0;
    for (let x = 0; x < w; x++) {
      v = v * 0.97 + (rnd() - 0.5) * 3;
      const y = water * (0.715 + 0.04 * a + 0.045 * Math.sin(x * 0.021 + a) + 0.03 * Math.sin(0.051 * x)) + v;
      rect(x, y, 1, water - y, ["#3b3951", "#312f48", "#212638"][a]);
    }
  }
  for (let l = 0; l < 3; l++) {
    for (let x = -9; x < w; ) {
      const bw = Math.round(9 + rnd() * 22 + 5 * l),
        bh = water * (0.08 + rnd() * 0.28 + 0.03 * l);
      const c = ["#36344b", "#212538", "#101828"][l];
      const y = water - bh;
      rect(x, y, bw, bh, c);
      rect(x, y, bw * 0.23, bh, "#0507173f");
      if (rnd() < 0.32) {
        rect(x + 4, y - 4, bw - 8, 4, c);
        rect(x + bw / 2, y - 16, 1, 14, c);
        rect(x + bw / 2, y - 16, 1.5, 1.5, "#ff8c68");
      }
      for (let floor = y + 4; floor < water - 3; floor += 6)
        for (let xx = x + 3; xx < x + bw - 3; xx += 5) {
          if (rnd() > 0.46) continue;
          ctx.globalAlpha = rnd() * 0.58 + 0.12;
          rect(xx, floor, 2.5, 2, rnd() > 0.25 ? "#ffc078" : "#a2cbff");
        }
      ctx.globalAlpha = 1;
      x += bw + Math.floor(rnd() * 10);
    }
  }
  // Two illuminated suspension towers frame the table.
  for (const side of [0, 1]) {
    ctx.save();
    if (side) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    const tower = w * (side ? 0.078 : 0.061),
      y = water * (side ? 0.39 : 0.45),
      deck = water * 0.936;
    for (let offset of [0, 12]) {
      line(tower + offset, y, tower + offset, water, "#111728", 6);
      line(tower + offset - 2, y, tower + offset - 2, deck, "#bd7760", 1.6);
      rect(tower + offset - 2, y - 4, 3, 3, "#f67860");
    }
    for (let yy = y + 8; yy < deck; yy += 33) line(tower, yy, tower + 12, yy, "#101627", 5);
    let prev;
    for (let x = -3; x < w * 0.35; x++) {
      const d = (x - tower - 6) / Math.max(w * 0.22, 155);
      const cy = y + 4 + (deck - y - 20) * (1 - (1 - Math.abs(d)) ** 2);
      if (x % 7 === 0) line(x, cy, x, deck, "#bf97755e", 0.85);
      if (x % 4 === 0) rect(x - 1, cy - 1, 1.8, 1.8, "#ffde9d");
      if (prev) line(x - 1, prev, x, cy, "#f8ba7b", 1.4);
      prev = cy;
    }
    ctx.restore();
  }
  rect(0, water * 0.932, w, 7, "#0f1422");
  rect(0, water * 0.931, w, 1, "#efa872");
  for (let x = 0; x < w; x += 3)
    rect(x, water - 4 - rnd() * 5, 1 + rnd() * 3, 2, rnd() > 0.3 ? "#ffc382" : "#fcf8de");
  for (let y = water; y < h; y++) {
    const a = (y - water) / (h - water),
      dx = (rnd() - 0.5) * (6 + 35 * a);
    ctx.drawImage(
      canvas,
      0,
      Math.max(0, water - 1 - (y - water) * 0.76) * scale,
      canvas.width,
      scale,
      dx,
      y,
      w,
      1.1,
    );
    rect(0, y, w, 1, `rgba(7,16,27,${0.26 + a * 0.67})`);
    for (let k = 0; k < w / 17; k++)
      rect(w * rnd(), y, 2 + 24 * rnd(), 0.7, rnd() < 0.7 ? "#020b1836" : "#de967b19");
  }
  const shade = ctx.createLinearGradient(0, 0, 0, h);
  shade.addColorStop(0, "#02071180");
  shade.addColorStop(0.45, "#0b0b1635");
  shade.addColorStop(1, "#050f16c9");
  rect(0, 0, w, h, shade);
}

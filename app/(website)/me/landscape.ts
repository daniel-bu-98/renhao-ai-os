import { MathUtils, OrthographicCamera, Vector3 } from "three";
import { createMilestone } from "./milestones";

const { sin, cos, PI } = Math;
const { smoothstep } = MathUtils;
const day = { paper: "#fff", deep: "#0549b6", blue: "#1469e9", aqua: "#009ddc", leaf: "#04bfae", orange: "#ff5625" };
const night = { paper: "#1c1c1e", deep: "#d6edff", blue: "#66a7ff", aqua: "#42d6fc", leaf: "#5effd5", orange: "#ff7846" };

export function createLandscape(ctx: CanvasRenderingContext2D, width: number, height: number, dark: boolean) {
  const colors = dark ? night : day;
  const scale = Math.min(devicePixelRatio, 2);
  const compact = width < 700;
  const step = width * (compact ? .35 : .235);
  const size = Math.min(step * .73, height * .34);
  const relief = Math.min(height, width * .78);
  ctx.canvas.width = Math.round(width * scale);
  ctx.canvas.height = Math.round(height * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.lineCap = ctx.lineJoin = "round";

  // One world unit between seeds. Project the trail and dots through the same camera.
  const camera = new OrthographicCamera(-1, 1, 1, -1, .1, 12);
  camera.position.set(0, 4, 3);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  const point = new Vector3();
  function ground(x: number, z: number) {
    const elevation = .16 + .14 * cos(2.65 * x + 2.1 * z + 2) + .1 * cos(4.9 * x - 5 * z)
      + .052 * sin(7.8 * x + 6 * z) + .032 * sin(13 * x - 5 * z) + .012 * cos(21 * x + 9 * z);
    return height * .46 - relief * point.set(x, elevation, z * height / relief).project(camera).y;
  }
  const trail = (x: number) => ground(x, .35 + relief / height * (.075 * sin(x * 2.8 + 1.6) + .024 * cos(4.3 * x + 1.5)));
  const plantHeight = (y: number) => Math.min(size, y - .14 * height);

  // Paint each strip once. Small transparent gutters let the dots cross tile boundaries.
  function strip(index: number) {
    const tile = document.createElement("canvas");
    tile.width = Math.ceil((step + 6) * scale);
    tile.height = Math.ceil(height * 1.1 * scale);
    const dots = tile.getContext("2d")!;
    dots.scale(scale, scale);
    const rows = Math.min(128, Math.ceil(height / (compact ? 4.6 : 4.1)));
    for (let row = 0; row < rows * 1.16; row++) {
      const z = row / rows;
      const count = Math.ceil(step / ((compact ? 3.2 : 4.1) + z * 3.8));
      const radius = (compact ? .58 : .73) + .65 * z;
      dots.fillStyle = row % 7 === 0 ? colors.aqua : colors.blue;
      dots.beginPath();
      for (let i = 0; i < count; i++) {
        const t = (i + row % 2 * .5) / count;
        const x = index + t, y = ground(x, z);
        const slope = (ground(x + .01, z) - y) / height;
        dots.globalAlpha = (.36 + .24 * Math.tanh(190 * slope) + .14 * z) * Math.min(1, .39 + 3 * z);
        dots.fillRect(t * step + 3 - radius, y - radius, 2 * radius, 2 * radius);
        if (row % 8 === 0) dots.lineTo(t * step + 3, y);
      }
      if (row % 8 === 0) {
        dots.lineTo(step + 3, ground(index + 1, z));
        dots.strokeStyle = colors.blue;
        dots.globalAlpha = .13;
        dots.lineWidth = .7;
        dots.stroke();
      }
    }
    return { tile, plant: createMilestone(index) };
  }
  const strips = new Map<number, ReturnType<typeof strip>>();

  return function draw(seconds: number) {
    const time = .54 + seconds / 6.4;
    const seed = Math.floor(time), phase = time - seed;
    const head = seed + smoothstep(phase, .13, 1);
    const zoom = .93 + .07 * cos(seconds * PI / 12);
    const cameraX = time + .11 * sin((phase - .05) * 2 * PI);
    const origin = width * (compact ? .69 : .742);
    const left = Math.floor(cameraX - origin / (zoom * step) - .5);
    const right = Math.ceil(head + .21 * width / step);
    for (const index of strips.keys()) if (index < left || index > right) strips.delete(index);
    const screen = (x: number) => (x - cameraX) * step;
    const hx = screen(head), hy = trail(head);
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.translate(origin, height * .52 * (1 - zoom));
    ctx.scale(zoom, zoom);
    for (let i = left; i <= right; i++) {
      if (!strips.has(i)) strips.set(i, strip(i));
      const { tile } = strips.get(i)!;
      ctx.drawImage(tile, screen(i) - 3, 0, tile.width / scale, tile.height / scale);
    }

    // The unexplored edge fades into paper. New points settle onto the moving frontier.
    const edge = ctx.createLinearGradient(hx - .03 * width, 0, hx + .21 * width, -width * .015);
    edge.addColorStop(0, "#000");
    edge.addColorStop(1, "#0000");
    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = edge;
    ctx.fillRect(-width, 0, 2 * width, 1.1 * height);
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = colors.aqua;
    for (let i = 0; i < (compact ? 60 : 150); i++) {
      const t = (i * .618 + seconds * .38) % 1;
      const x = head + .19 * width / step * (1 - t);
      const y = ground(x, (i * .377) % .82) - (1 - t) * height * .21;
      ctx.globalAlpha = .7 * sin(PI * t);
      ctx.fillRect(screen(x), y, 1.6, 1.6);
    }

    // A brief thread carries a glint between two established crowns, behind the trail.
    for (let i = left + 1; i <= seed; i++) {
      const age = time - i;
      if (age < .9 || age > 2.3) continue;
      const x = screen(i - 1), a = trail(i - 1), b = trail(i);
      const from = a - .73 * plantHeight(a), to = b - .73 * plantHeight(b);
      const control = Math.max(height * .13, Math.min(from, to) - .32 * size);
      const t = (age - .9) / 1.4;
      ctx.globalAlpha = .38 * sin(t * PI);
      ctx.strokeStyle = colors.aqua;
      ctx.lineWidth = .85;
      ctx.beginPath();
      ctx.moveTo(x, from);
      ctx.quadraticCurveTo(x + step / 2, control, x + step, to);
      ctx.stroke();
      const y = (1 - t) ** 2 * from + 2 * t * (1 - t) * control + t ** 2 * to;
      ctx.globalAlpha = .9 * sin(t * PI);
      ctx.beginPath();
      ctx.arc(x + t * step, y, compact ? 1.35 : 2, 0, PI * 2);
      ctx.fill();
    }

    const path = new Path2D();
    for (let x = left; x < head; x += 1 / 80) path.lineTo(screen(x), trail(x));
    path.lineTo(hx, hy);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = colors.paper;
    ctx.lineWidth = compact ? 3.5 : 4.5;
    ctx.stroke(path);
    ctx.strokeStyle = colors.orange;
    ctx.lineWidth = compact ? 1.2 : 1.5;
    ctx.stroke(path);

    for (let i = left; i <= seed; i++) {
      const age = time - i;
      const x = screen(i), y = trail(i);
      const growth = .13 * smoothstep(age, 0, .2) + .87 * smoothstep(age, .02, 1.15);
      const unit = plantHeight(y) * growth / 100;
      if (unit <= 0) continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(unit, unit);
      ctx.globalAlpha = .33;
      ctx.strokeStyle = colors.aqua;
      ctx.lineWidth = .85;
      for (let j = -3; j <= 3; j++) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(j * 2, 7, j * 7, 5, j * 9, 18 - Math.abs(j) * 3);
        ctx.stroke();
      }
      strips.get(i)!.plant(ctx, age, seconds, colors);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(x, y, compact ? 2.6 : 3.6, 0, PI * 2);
      ctx.strokeStyle = colors.paper;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = colors.orange;
      ctx.fill();
    }

    const radius = compact ? 4.5 : 6;
    const pulse = (phase * 3) % 1;
    ctx.strokeStyle = colors.orange;
    ctx.globalAlpha = .6 * (1 - pulse);
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(hx, hy, radius * (1.4 + pulse * 2.6), 0, 2 * PI);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(hx, hy, radius, 0, 2 * PI);
    ctx.strokeStyle = colors.paper;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = colors.orange;
    ctx.fill();
    ctx.restore();
  };
}

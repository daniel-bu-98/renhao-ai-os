import { MathUtils, Vector3 } from "three";

type Context = CanvasRenderingContext2D;
type Colors = { deep: string; blue: string; aqua: string; leaf: string };
const { sin, cos, PI } = Math;
const { smoothstep } = MathUtils;

// Branches and leaf clusters are fixed to their seed. Only their growth changes.
function tree(seed: number) {
  const branches = Array.from({ length: 7 }, () => new Path2D());
  const leaves = Array.from({ length: 4 }, () => new Path2D());
  let state = seed + 37;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  function fork(x: number, y: number, angle: number, length: number, level: number) {
    const endX = x + length * sin(angle), endY = y - length * cos(angle);
    const branch = branches[level];
    branch.moveTo(x, y);
    branch.quadraticCurveTo((x + endX) / 2 + length * (random() - .5) * .3, (y + endY) / 2, endX, endY);
    if (level >= 5) {
      for (let i = 0; i < 16; i++) {
        const a = random() * PI * 2, radius = Math.sqrt(random()) * 8;
        const px = endX + radius * sin(a), py = endY + radius * cos(a) * .8;
        const layer = leaves[Math.floor(random() * 4)];
        layer.moveTo(px, py);
        layer.arc(px, py, .42 + random() * .85, 0, 2 * PI);
      }
    }
    if (level === 6) return;
    for (const side of [-1, 1]) {
      fork(endX, endY, angle * .83 + side * (.26 + random() * .54), length * (.61 + random() * .18), level + 1);
    }
    if (level === 1 || level === 3) fork(endX, endY, angle * .55, length * .84, level + 1);
  }
  fork(0, 0, .1 * sin(seed * 3), 30, 0);

  return (ctx: Context, age: number, seconds: number, colors: Colors) => {
    ctx.transform(1, 0, .024 * sin(seconds * .9 + seed), 1, 0, 0);
    ctx.strokeStyle = colors.deep;
    branches.forEach((branch, i) => {
      ctx.globalAlpha = .94 * smoothstep(age, i * .08, .18 + i * .08);
      ctx.lineWidth = 2.8 * .7 ** i;
      ctx.stroke(branch);
    });
    const inks = [colors.deep, colors.blue, colors.aqua, colors.leaf];
    leaves.forEach((layer, i) => {
      ctx.fillStyle = inks[i];
      ctx.globalAlpha = .8 * smoothstep(age, .48 + i * .14, 1 + i * .17);
      ctx.fill(layer);
    });
  };
}

function crystal(ctx: Context, age: number, seconds: number, colors: Colors) {
  const vertex = new Vector3();
  const inks = [colors.aqua, colors.blue, colors.deep, colors.leaf, colors.blue];
  for (const i of [-2, 2, 0, -1, 1]) {
    const height = (100 - Math.abs(i) * 24 - i * 4) * smoothstep(age, .1 * Math.abs(i), .68 + .34 * Math.abs(i));
    if (!height) continue;
    ctx.save();
    ctx.rotate(i * .32);
    for (let k = 0; k < 5; k++) {
      const a = k * 2 * PI / 5;
      vertex.set(13, 0, 0).applyAxisAngle(up, a + seconds * .23);
      const x = vertex.x, y = -height * (.74 + vertex.z * .007);
      vertex.applyAxisAngle(up, 2 * PI / 5);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(x, y);
      ctx.lineTo(0, -height);
      ctx.lineTo(vertex.x, -height * (.74 + vertex.z * .007));
      ctx.closePath();
      ctx.fillStyle = inks[k];
      ctx.globalAlpha = .26;
      ctx.fill();
      ctx.strokeStyle = colors.blue;
      ctx.globalAlpha = .65;
      ctx.lineWidth = .65;
      ctx.stroke();
    }
    ctx.restore();
  }
}
const up = new Vector3(0, 1, 0);

function bloom(ctx: Context, age: number, seconds: number, colors: Colors) {
  for (let i = 0; i < 28; i++) {
    const angle = i * 2 * PI / 28 + seconds * .15;
    const spread = smoothstep(age, .22, 1.6);
    const x = 46 * sin(angle) * spread, y = -82 + cos(angle) * 17 * spread;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(0, -30, x * 1.5, -40, x, y);
    ctx.bezierCurveTo(x * .6, -50, -x * .4, -54, 0, 0);
    ctx.strokeStyle = cos(angle) > 0 ? colors.blue : colors.aqua;
    ctx.lineWidth = .75;
    ctx.globalAlpha = .68;
    ctx.stroke();
    ctx.fillStyle = colors.aqua;
    ctx.globalAlpha = .045;
    ctx.fill();
    ctx.globalAlpha = .88;
    ctx.fillStyle = colors.deep;
    ctx.beginPath();
    ctx.arc(x, y, 1.2, 0, 2 * PI);
    ctx.fill();
  }
}

export function createMilestone(index: number) {
  if (index % 2) return tree(index);
  return index % 4 === 0 ? crystal : bloom;
}

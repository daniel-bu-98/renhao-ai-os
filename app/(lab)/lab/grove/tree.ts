type Pen = CanvasRenderingContext2D;
type Point = { x: number; y: number };
type Shoot = Point & { start: number; finish: number; thickness: number };
type Limb = { path: Point[]; base: Shoot; tip: Shoot };
type Leaf = Point & { angle: number; size: number; color: string; born: number; early: boolean };

export function ramp(a: number, b: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

// Model coordinates are rooted at the foot of the trunk, positive y upwards.
// Build the skeleton once: reversing the scroll revisits exactly the same branches.
export function makeTree() {
  let seed = 983;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const between = (lo: number, hi: number) => lo + (hi - lo) * random();
  const limbs: Limb[] = [];
  const leaves: Leaf[] = [];
  const root: Shoot = { x: 0, y: 0, thickness: 44, start: 0, finish: -.12 };

  function extend(base: Shoot, x: number, y: number, thickness: number, bend: number, duration: number) {
    const start = base.finish;
    const tip: Shoot = { x, y, thickness, start, finish: start + duration };
    const dx = x - base.x, dy = y - base.y;
    const count = Math.max(4, Math.ceil(Math.hypot(dx, dy) / 8));
    const path: Point[] = [];
    for (let k = 0; k <= count; k++) {
      const u = k / count;
      const side = Math.sin(u * Math.PI) * (bend + .024 * Math.sin(u * Math.PI * 2));
      path.push({ x: base.x + dx * u - dy * side, y: base.y + dy * u + dx * side });
    }
    limbs.push({ path, base, tip });
    return tip;
  }

  const sprout = extend(root, -6, 128, 26, .03, .245);
  const fork = extend(sprout, 21, 222, 18, -.06, .14);
  const heart = extend(fork, 9, 325, 12, -.08, .104);
  const leader = extend(heart, -45, 411, 7, .015, .082);
  const west = extend(sprout, -83, 209, 15, .09, .142);
  const low = extend(west, -203, 246, 9, .02, .102);
  const left = extend(west, -147, 324, 9, -.14, .112);
  const east = extend(fork, 127, 268, 12, -.035, .104);
  const right = extend(east, 209, 337, 8, -.1, .1);
  const reach = extend(east, 254, 273, 6, -.018, .099);

  function foliage(node: Shoot, angle: number, count: number, hue: number, early: boolean) {
    for (let i = 0; i < count; i++) {
      const a = angle + between(-1.42, 1.42);
      const light = between(28, 54) + (node.y - 370) * .037;
      leaves.push({ x: node.x, y: node.y, angle: a, size: between(10, 29), early,
        color: `hsl(${hue + between(-9, 9)} ${between(58, 82)}% ${light}%)`,
        born: node.finish + between(.002, .105) });
    }
  }

  function grow(base: Shoot, angle: number, length: number, depth: number, hue: number) {
    // Lift lateral shoots towards the light instead of folding back under the crown.
    const tilt = Math.max(-1.92, Math.min(1.92, angle));
    const lift = Math.max(0, Math.abs(tilt) - 1.12) * .37;
    const tip = extend(base, base.x + Math.sin(tilt) * length, base.y + (Math.cos(tilt) + lift) * length,
      .62 * 1.54 ** depth, between(-.14, .14), between(.026, .049) + depth * .008);
    if (depth <= 2) foliage(tip, angle, depth === 0 ? 7 : 3, hue, false);
    else foliage(tip, angle, 2, hue, true);
    if (depth === 0) return;
    const bias = depth > 2 ? .89 : 1;
    for (const side of [-1, 1]) {
      const next = bias * tilt + side * between(.22, .87);
      grow(tip, next, length * between(.58, .81), depth - 1, hue + between(-4, 4));
    }
    if (depth > 1 && random() < .45) grow(tip, angle * .79, length * .7, depth - 1, hue - 4);
  }

  // Stagger the major limbs to leave windows of sky between the masses of foliage.
  for (const [node, angle, length, hue] of [
    [low, -1.46, 78, 195], [low, -1.14, 90, 189], [low, -.52, 53, 181],
    [left, -1.22, 99, 188], [left, -.62, 83, 184], [left, -.08, 83, 180],
    [west, .03, 54, 192], [leader, -.94, 69, 177], [leader, -.24, 92, 174],
    [leader, .42, 79, 167], [heart, .35, 91, 179], [heart, 1.07, 52, 195],
    [east, .16, 74, 183], [right, .63, 81, 176], [right, 1.04, 83, 180],
    [reach, 1.22, 78, 191], [reach, 1.64, 62, 199], [reach, .64, 55, 174],
  ] as const) grow(node, angle, length, 5, hue);

  for (const { base, tip } of limbs) {
    if (tip.thickness > 6) {
      const angle = Math.atan2(tip.x - base.x, tip.y - base.y);
      for (const sign of [-1, 1]) {
        leaves.push({ x: tip.x, y: tip.y, angle: angle + sign * between(.55, 1.34),
          size: between(19, 33), color: sign > 0 ? "#15ac9e" : "#167db0", born: tip.finish, early: true });
      }
    }
  }
  leaves.sort((a, b) => a.born - b.born);
  return { limbs, leaves };
}

function wood(c: Pen, { path, base, tip }: Limb, age: number) {
  const extent = Math.min(1, (age - tip.start) / (tip.finish - tip.start));
  if (extent <= 0) return;
  const maturity = ramp(tip.start, tip.start + .66, age);
  const scale = .21 + .79 * maturity;
  const end = extent * (path.length - 1);
  const edge = (k: number, sign: number) => {
    const a = path[Math.min(Math.floor(k), path.length - 2)];
    const b = path[Math.min(Math.floor(k) + 1, path.length - 1)];
    const f = k - Math.min(Math.floor(k), path.length - 2);
    const dx = b.x - a.x, dy = b.y - a.y;
    const u = k / (path.length - 1);
    const w = (base.thickness * (1 - u) + tip.thickness * u) * scale;
    const radius = sign * .5 * Math.max(.65, w) / Math.hypot(dx, dy);
    c.lineTo(a.x + dx * f - dy * radius, a.y + dy * f + dx * radius);
  };
  c.beginPath();
  for (let k = 0; k < end; k++) edge(k, 1);
  edge(end, 1);
  edge(end, -1);
  for (let k = Math.floor(end); k >= 0; k--) edge(k, -1);
  c.closePath();
  c.fillStyle = tip.thickness > 5 ? "#154558" : "#207186";
  c.fill();
  if (tip.thickness > 4) {
    c.beginPath();
    for (let k = 0; k < end; k++) edge(k, .92);
    edge(end, .5);
    for (let k = Math.floor(end); k >= 0; k--) edge(k, .38);
    c.fillStyle = "#77b6bb80";
    c.fill();
  }
}

function leaf(c: Pen, x: number, y: number, angle: number, size: number, color: string) {
  if (size < .5) return;
  const dx = size * Math.sin(angle), dy = size * Math.cos(angle);
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(x + .68 * dx - .34 * dy, y + .68 * dy + .34 * dx, x + dx, y + dy);
  c.quadraticCurveTo(x + .44 * dx + .48 * dy, y + .44 * dy - .48 * dx, x, y);
  c.fillStyle = color;
  c.fill();
  if (size > 22) {
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + .44 * dx + .48 * dy, y + .44 * dy - .48 * dx, x + dx, y + dy);
    c.fillStyle = "#edffff30";
    c.fill();
  }
}

export function drawTree(ctx: Pen, tree: ReturnType<typeof makeTree>, time: number) {
  const age = time + .105 * Math.sin(time * Math.PI);
  const { width, height } = ctx.canvas;
  ctx.clearRect(0, 0, width, height);
  const sx = Math.min(width / 1120, height / 795);
  const sy = Math.min(sx * 1.48, height / 795);
  const focus = 1 - ramp(0, .46, time);
  const zoom = 1 + .58 * focus;
  ctx.save();
  ctx.translate(width / 2, (height + sy * 693) / 2 - height * .2 * focus);
  ctx.scale(sx * zoom, -sy * zoom);

  // Elliptic contact shadow keeps the same base point through every generation.
  ctx.save();
  ctx.scale(1, .056);
  const reach = 100 + age * 314;
  const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, reach);
  shade.addColorStop(0, "#113d518c");
  shade.addColorStop(.23, "#2c717c32");
  shade.addColorStop(1, "#3c8ba000");
  ctx.fillStyle = shade;
  ctx.fillRect(-reach, -reach, reach * 2, reach * 2);
  ctx.restore();

  for (const limb of tree.limbs) wood(ctx, limb, age);
  const first = 1 - ramp(.14, .36, age);
  leaf(ctx, -3, 58, -1.05, 98 * first, "#0e91ad");
  leaf(ctx, -3, 58, .83, 118 * first, "#20b99e");
  for (const item of tree.leaves) {
    if (item.born > age) break;
    const size = item.size * ramp(item.born, item.born + .087, age);
    const growth = item.early ? 1.8 * (1 - ramp(item.born + .12, item.born + .39, age)) : 1;
    leaf(ctx, item.x, item.y, item.angle, size * growth, item.color);
  }
  ctx.restore();
}

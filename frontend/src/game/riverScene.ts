import { lane, pearlTimes, reach } from "./river";

// Positions are relative to the navigable channel, independent of screen resolution.
export function launchBoat() {
  return {
    x: 0.5,
    aim: 0.5,
    bank: 0,
    time: 0,
    progress: 0,
    boost: 0,
    collected: 0,
    golden: false,
    sparks: [] as { x: number; age: number }[],
  };
}
export type Boat = ReturnType<typeof launchBoat>;

export function steer(boat: Boat, x: number) {
  boat.aim = Math.max(0.14, Math.min(0.86, x));
}

export function sail(b: Boat, dt: number, side: number | null) {
  b.time += dt;
  if (side !== null) {
    if (side >= 0) b.aim = lane(side);
    b.boost = Math.min(1, b.boost + dt * 2.5);
  }
  const velocity = (b.aim - b.x) * 12;
  b.bank += (Math.max(-1, Math.min(1, velocity)) - b.bank) * (1 - Math.exp(-dt * 11));
  b.x += (b.aim - b.x) * (1 - Math.exp(-dt * 12));
  for (const s of b.sparks) s.age += dt;
  while (b.sparks[0]?.age > 0.62) b.sparks.shift();
}

export function collect(b: Boat, path: number[], tier: number) {
  for (let i = 0; i < 3; i++) {
    const offset = b.progress - pearlTimes[i];
    if (
      !(b.collected & (1 << i)) &&
      offset >= -0.024 &&
      offset <= 0.035 &&
      Math.abs(path[i] - b.x) <= reach(tier) + (b.golden ? 0.09 : 0)
    ) {
      b.collected |= 1 << i;
      b.sparks.push({ x: path[i], age: 0 });
      return true;
    }
  }
  return false;
}

const palettes = [
  ["#337e9a", "#0d7797", "#053e64", "#ffd383"],
  ["#228b94", "#028892", "#073c57", "#a6ffdd"],
  ["#1747a0", "#1e4997", "#102556", "#d4c7ff"],
];

export function riverView(root: HTMLElement, route: number, menu: boolean) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = root.querySelector("canvas")!;
  const ctx = canvas.getContext("2d")!;
  const ship = root.querySelector<HTMLElement>(".r-boat")!;
  const track = root.querySelector<HTMLElement>(".r-track")!;
  const [far, near, dark, light] = palettes[route];
  let w = 0,
    h = 0,
    width = 0,
    size = 0,
    horizon = 0,
    deck = 0;
  let gradient: CanvasGradient;
  function measure() {
    w = canvas.clientWidth;
    h = root.clientHeight;
    const bottom = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(1.5, window.devicePixelRatio);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(bottom * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    width = track.clientWidth;
    size = menu
      ? Math.min(width * 0.43, Math.max(72, h * 0.39 - 42), 235)
      : Math.min(width * 0.28, h * 0.145, 138);
    horizon = h * (menu ? 0.56 : 0.324);
    deck = h * (menu ? 0.676 : 0.79);
    ship.style.width = size + "px";
    gradient = ctx.createLinearGradient(0, horizon, 0, bottom);
    gradient.addColorStop(0, far);
    gradient.addColorStop(0.45, near);
    gradient.addColorStop(1, dark);
  }
  measure();
  let current: Boat | undefined;
  let trail: number[] | undefined;
  const resize = new ResizeObserver(() => {
    measure();
    if (current) draw(current, trail);
  });
  resize.observe(canvas);
  resize.observe(track);

  function dot(x: number, y: number, r: number, color: string, sy = 1) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * sy, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  function pearl(x: number, y: number, r: number) {
    dot(x, y + r * 1.1, r * 0.95, "#001e483f", 0.26);
    dot(x, y, r * 1.75, "#ffdb5c2c");
    dot(x, y, r * 1.31, "#fffb9180");
    dot(x, y, r * 1.09, "#aa601c");
    dot(x, y, r, "#fff4a9");
    const g = ctx.createRadialGradient(x - r * 0.32, y - r * 0.38, r * 0.08, x, y, r * 0.85);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.35, "#ffef92");
    g.addColorStop(0.75, "#ffc129");
    g.addColorStop(1, "#ed7b0d");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 0.85 * r, 0, Math.PI * 2);
    ctx.fill();
    dot(x - r * 0.32, y - r * 0.38, r * 0.2, "#fff");
  }
  function draw(b: Boat, path?: number[]) {
    if (!w || !h) return;
    const t = reduced ? 0 : b.time;
    const span = canvas.height / (canvas.width / w) - horizon;
    const x = w * 0.5 + (b.x - 0.5) * width;
    const rush = reduced ? 0 : b.boost;
    const y = deck + Math.sin(t * 3.5) * size * 0.022 - rush * h * 0.217;
    ship.style.transform =
      "translate3d(" +
      x +
      "px," +
      y +
      "px,0) translate(-50%,-50%) rotate(" +
      (reduced ? 0 : 11 * b.bank + Math.sin(t * 2.8) * 1.5) +
      "deg) scale(" +
      (1 - rush * 0.32) +
      ")";
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, span + horizon + 4);
    // Moving bands of sunlight, with shorter wavelengths towards the horizon.
    for (let i = 0; i < 110; i++) {
      const p = ((i / 110 + t * 0.16) % 1) ** 1.75;
      const dx = Math.sin(19 * i + t * 2);
      ctx.globalAlpha = 0.1 + 0.34 * (1 - p);
      dot(
        w * 0.51 + dx * p * width * 0.13,
        horizon + p * span,
        width * (0.014 + 0.062 * p) * (1.1 + Math.cos(i * 5 + t * 4) * 0.7),
        light,
        0.048,
      );
    }
    for (let i = 0; i < 190; i++) {
      const d = (i * 0.618 + t * 0.27) % 1;
      const p = d * d;
      const dx = (((i * 31) % 193) / 193 - 0.5) * w * (0.55 + p);
      ctx.globalAlpha = 0.05 + 0.22 * Math.sin(i + t * 2) ** 2;
      dot(
        w * 0.5 + dx,
        horizon + span * p,
        2 + width * 0.039 * p * (1 + Math.cos(i + t * 1.8) * 0.7),
        i % 5 === 0 ? dark : "#bcffff",
        0.09,
      );
    }
    // The two banks widen in perspective. Lily pads pass the hull.
    for (let i = 0; i < 28; i++) {
      const p = ((i / 28 + t * 0.17) % 1) ** 1.7;
      const dx = (0.28 + 0.32 * p + 0.18 * Math.sin(i * 12) ** 2) * width;
      const px = w * 0.5 + dx * (i % 2 ? 1 : -1),
        py = horizon + span * p;
      const r = (0.12 + p) * width * 0.037;
      if (px < -r || px > w + r) continue;
      ctx.globalAlpha = 0.92;
      dot(px, py + r * 0.32, r * 1.21, "#b4fff561", 0.18);
      dot(px, py + r * 0.15, r, "#073c45", 0.41);
      dot(px, py, r, route === 2 ? "#358791" : "#44ac62", 0.41);
      dot(px - r * 0.14, py - r * 0.13, r * 0.67, route === 2 ? "#71cfd2" : "#bbdb5a", 0.24);
      if (i % 3) continue;
      for (let j = -1; j <= 1; j++)
        dot(px + r * 0.3 * j, py - r * (j ? 0.43 : 0.6), r * 0.25, j ? "#ffa3b2" : "#fff1dd", 1.7);
      dot(px, py - r * 0.36, r * 0.2, "#ffdc76");
    }
    // Curved twin wakes and foam. Their separation changes during a turn.
    const hull = size * (1 - rush * 0.32);
    ctx.globalAlpha = 1;
    dot(x, y + 0.43 * hull, 0.58 * hull, "#08293c6e", 0.3);
    const foam = b.golden ? ["#fff494", "#ffc524"] : ["#ebffff", "#79efff"];
    for (let i = 0; i < 130; i++) {
      const d = (i / 130 + t * 0.93) % 1;
      const px =
        x + ((i % 2 ? 1 : -1) * (0.41 + d * 0.57 + 0.09 * Math.cos(i * 7)) - 0.4 * b.bank * d) * hull;
      const py = y + hull * (0.2 + 1.1 * d);
      ctx.globalAlpha = 0.84 * (1 - d);
      dot(px, py, (0.018 + 0.049 * Math.sin(i * 4) ** 2) * hull, foam[i % 3 ? 0 : 1], 0.82);
    }
    ctx.globalAlpha = 1;
    if (b.golden) {
      for (let i = 0; i < 21; i++) {
        const a = i * 2.4 + t * 0.98;
        const spark = 1.7 + Math.sin(i + t * 7);
        const px = x + Math.cos(a) * hull * 0.64;
        const py = y + Math.sin(a) * hull * 0.65;
        dot(px, py, spark * 2.4, "#ffe84552");
        dot(px, py, spark, "#fff9aa");
      }
    }
    if (path)
      path.forEach((pos, i) => {
        const d = 1 + (b.progress - pearlTimes[i]) / 0.275;
        if (d < 0 || d > 1.31 || b.collected & (1 << i)) return;
        const px = w * 0.5 + (pos - 0.5) * width;
        const py = h * (0.525 + 0.265 * d ** 1.6);
        ctx.globalAlpha = Math.min(1, d * 6, (1.31 - d) * 4);
        pearl(px, py, Math.min(width * 0.046, 22) * (0.53 + d * 0.56));
        ctx.globalAlpha = 1;
      });
    for (const s of b.sparks) {
      const d = s.age / 0.62;
      const px = w * 0.5 + (s.x - 0.5) * width;
      ctx.globalAlpha = 1 - d;
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        dot(
          px + Math.cos(a) * size * (0.42 + d * 0.55),
          deck + Math.sin(a) * size * (0.42 + d * 0.55),
          3,
          i % 2 ? "#fff" : "#ffd02b",
        );
      }
      ctx.fillStyle = "#fff5a1";
      ctx.font = "1000 22px Nunito,sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("+25", px, deck - size * (0.66 + d * 0.65));
      ctx.globalAlpha = 1;
    }
  }
  return {
    draw: (boat: Boat, path?: number[]) => {
      current = boat;
      trail = path;
      draw(boat, path);
    },
    disconnect: () => resize.disconnect(),
  };
}

import Image from "next/image";
import { basePath } from "./paths";
import { useEffect, useRef } from "react";

const size = 314; // one frame in the photographic atlas
const paper = "#f8eeda";
const clamp = (x: number) => Math.max(0, Math.min(x, 1));
function ease(t: number, start: number, duration: number) {
  const x = clamp((t - start) / duration);
  return x * x * (3 - 2 * x);
}

// Time in seconds, pose, optional cutout that overlaps the torn lip.
const poses: [number, number, number?][] = [
  [0, 0],
  [1.15, 1],
  [1.21, 2],
  [1.29, 1],
  [1.34, 3],
  [1.48, 5, 16],
  [1.65, 6, 17],
  [1.75, 7],
  [1.86, 4],
  [1.97, 5, 16],
  [2.07, 6, 17],
  [2.16, 7],
  [2.24, 8],
  [2.32, 9, 18],
  [2.49, 10, 19],
  [2.58, 11],
  [2.67, 8],
  [2.74, 9, 18],
  [2.85, 10, 19],
  [2.95, 11],
  [3.01, 15],
  [4.29, 0],
  [4.36, 1],
  [4.41, 2],
  [4.48, 1],
  [4.53, 3],
  [4.64, 5, 16],
  [4.78, 6, 17],
  [4.88, 7],
  [4.99, 0],
];

// The muzzle, rim and loose fibres use the same points of contact.
const bites = [
  { time: 3.18, x: -23, y: 62, depth: 18 },
  { time: 3.56, x: 2, y: 66, depth: 25 },
  { time: 3.96, x: 24, y: 65, depth: 17 },
];
// The page begins to settle while the hamster ducks. The paper follows
// slightly later and slows down before reaching the corners.
const reveal = 4.99;
const duckAt = 4.82;
const retreat = 0.57;
const spreadAt = (t: number) => ease(t, duckAt + retreat, 1.42);

function pullAt(t: number) {
  return bites.reduce(
    (pull, { time }) =>
      pull + ease(t, time - 0.06, 0.1) - ease(t, time + 0.04, 0.13),
    0,
  );
}

// Remove fibres from the sheet itself before compositing the animal behind it.
// Each irregular cut stays in the edge until the last pull takes it offscreen.
function chewEdge(
  ctx: CanvasRenderingContext2D,
  t: number,
  unit: number,
  bottom: number,
  width: number,
) {
  // Keep the bite profile in the coordinate system of the lower sheet.
  // The bottom lip of the torn texture crosses 63% of its lower half.
  const rim = 65;
  ctx.save();
  ctx.translate(ctx.canvas.width / 2, ctx.canvas.height / 2);
  ctx.scale(width / 640, (0.63 * bottom) / rim);
  const edge = new Path2D();
  for (let i = 0; i <= 88; i++) {
    const x = i - 44;
    let depth = 0;
    for (const bite of bites) {
      const radius = 19 * ease(t, bite.time + 0.025, 0.13);
      if (Math.abs(x - bite.x) >= radius) continue;
      const arc = Math.sqrt(radius ** 2 - (x - bite.x) ** 2);
      depth = Math.max(depth, (arc * bite.depth) / 19);
    }
    const y = rim + depth + 1.2 * Math.sin(i * 1.47) + 0.9 * Math.sin(i * 4.24);
    if (i === 0) edge.moveTo(x, y - 12);
    edge.lineTo(x, y - Math.max(0, Math.abs(x) - 32) * 0.98);
  }
  edge.lineTo(44, rim - 32);
  edge.lineTo(-44, rim - 32);
  edge.closePath();
  ctx.globalCompositeOperation = "source-atop";
  ctx.strokeStyle = "#fffdf3";
  ctx.lineWidth = Math.min(3, (310 * unit) / bottom);
  ctx.shadowBlur = 3 * unit;
  ctx.shadowOffsetY = 2 * unit;
  ctx.shadowColor = "#79522d80";
  ctx.stroke(edge);
  ctx.globalCompositeOperation = "destination-out";
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "#000";
  ctx.fill(edge);
  ctx.restore();
}

// The four sides give way separately, keeping the opposite edge anchored
// during each pull. Coordinates are rounded in device pixels to avoid seams.
function drawPaper(
  ctx: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  t: number,
  unit: number,
) {
  const { width, height } = ctx.canvas;
  const split = ease(t, 0.32, 0.27);
  const peek = ease(t, 0.72, 0.38);
  const tug = (start: number) =>
    ease(t, start, 0.19) + 0.1 * Math.sin(Math.PI * ease(t, start, 0.32));
  const pull = ease(t, 4.75, 0.38);
  const spread = spreadAt(t);
  const midX = Math.round(width / 2);
  const midY = Math.round(height / 2 + unit * (16 - 16 * peek));
  const left =
    52 * split + 56 * peek + 46 * tug(1.62) + 43 * tug(2.04) + 53 * pull;
  const right =
    40 * split + 61 * peek + 54 * tug(2.45) + 47 * tug(2.82) + 20 * pull;
  const up =
    18 * split + 65 * peek + 32 * tug(1.65) + 47 * tug(2.46) + 27 * pull;
  const down =
    19 * split +
    34 * peek +
    6 * tug(2.04) +
    5 * tug(2.83) -
    5 * pullAt(t) +
    24 * pull;
  const x = [
    midX - Math.round(1.6 * left * unit + spread * width * 1.55),
    midX,
    midX + Math.round(1.6 * right * unit + spread * width * 1.4),
  ];
  const y = [
    midY - Math.round(1.6 * up * unit + spread * height * 1.32),
    midY,
    midY + Math.round(1.6 * down * unit + spread * height * 1.46),
  ];
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, width, y[0]);
  ctx.fillRect(0, y[2], width, height - y[2]);
  ctx.fillRect(0, y[0], x[0], y[2] - y[0]);
  ctx.fillRect(x[2], y[0], width - x[2], y[2] - y[0]);
  const half = sheet.naturalWidth / 2;
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++) {
      ctx.drawImage(
        sheet,
        half * i,
        half * j,
        half,
        half,
        x[i],
        y[j],
        x[i + 1] - x[i],
        y[j + 1] - y[j],
      );
    }
  if (t >= bites[0].time) chewEdge(ctx, t, unit, y[2] - midY, x[2] - x[0]);
}

function scraps(ctx: CanvasRenderingContext2D, t: number) {
  for (const [start, x, y, dir] of [
    [0.4, 0, 13, -1],
    [1.66, -98, 42, -1],
    [2.08, -117, 50, -1],
    [2.51, 95, 46, 1],
    [2.86, 125, 64, 1],
    ...bites.map(({ time, x, y }) => [time + 0.1, x, y, x < 0 ? -1 : 1]),
    [4.79, -131, 47, -1],
  ]) {
    for (let i = 0; i < 5; i++) {
      const p = (t - start - 0.025 * i) / 0.68;
      if (p < 0 || p >= 1) continue;
      ctx.save();
      ctx.translate(
        x + dir * p * (46 + 27 * i),
        y + p * (320 * p - 75 - 19 * (i % 3)),
      );
      ctx.rotate(dir * (i + p * 9));
      ctx.scale(Math.cos(p * 12 + i), 1);
      ctx.globalAlpha = 1 - ease(p, 0.52, 0.48);
      ctx.fillStyle = i % 2 ? "#d0b898" : "#fffdf5";
      ctx.beginPath();
      ctx.moveTo(-3, -1);
      ctx.lineTo(1, -3);
      ctx.lineTo(4 + i, 2);
      ctx.lineTo(-2, 1);
      ctx.fill();
      ctx.restore();
    }
  }
}

function draw(
  ctx: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  atlas: HTMLImageElement,
  t: number,
) {
  const { width: w, height: h } = ctx.canvas;
  const unit =
    Math.min(w * 0.64, h * 0.41, (365 * w) / ctx.canvas.clientWidth) / size;
  const center = () => {
    ctx.translate(w / 2, h / 2);
    ctx.scale(unit, unit);
  };
  ctx.clearRect(0, 0, w, h);
  const [, pose, front] = poses.findLast(([start]) => t >= start)!;
  const duck = ease(t, duckAt, retreat);
  const lean =
    ease(t, 1.36, 0.22) - ease(t, 2.1, 0.26) * 2 + ease(t, 2.86, 0.25);
  const recoil = [1.48, 1.97, 2.32, 2.74, 4.64].reduce(
    (dy, start) => dy + 9 * Math.sin(2 * Math.PI * clamp((t - start) / 0.34)),
    0,
  );
  let dx = -8 * lean;
  let dy = 4 * Math.sin(t * 6) + duck * 266 - recoil;
  let tilt = -0.05 * lean + 0.095 * ease(t, 4.15, 0.32) - 0.12 * duck;
  for (const { time, x, y, depth } of bites) {
    const grip = ease(t, time - 0.19, 0.17) - ease(t, time + 0.09, 0.2);
    dx += x * grip;
    const nip = Math.sin((t - time) * Math.PI * 18) * grip;
    dy +=
      (y - 54) * grip +
      2.1 * nip +
      depth * 0.76 * (ease(t, time + 0.035, 0.1) - ease(t, time + 0.135, 0.15));
    tilt += x * grip * 0.002;
  }
  dy -= 5 * pullAt(t);
  function hamster(frame: number) {
    ctx.save();
    center();
    ctx.translate(dx, dy);
    ctx.rotate(tilt);
    const scale =
      0.92 +
      0.08 * ease(t, 0.5, 0.64) +
      0.035 * ease(t, 4.15, 0.52) -
      duck * 0.21;
    ctx.scale(scale, scale);
    if (frame < 16) {
      ctx.globalCompositeOperation = "destination-over";
    } else {
      if (frame === 17 || frame === 19) ctx.translate(0, -16);
      ctx.shadowBlur = 5 * unit;
      ctx.shadowOffsetY = 3 * unit;
      ctx.shadowColor = "#512b1759";
    }
    ctx.drawImage(
      atlas,
      (frame % 4) * size,
      Math.floor(frame / 4) * size,
      size,
      size,
      -157,
      -157,
      size,
      size,
    );
    ctx.restore();
  }

  // Leave the opening transparent so the actual home page shows through.
  drawPaper(ctx, sheet, t, unit);
  if (duck < 1) hamster(pose);
  if (front !== undefined) hamster(front);
  ctx.save();
  center();
  // Brace both empty paws on the same rim while the head moves between bites.
  const brace = ease(t, 2.96, 0.15) - ease(t, 4.2, 0.14);
  if (brace > 0) {
    ctx.save();
    ctx.globalAlpha = brace;
    ctx.shadowColor = "#44291455";
    ctx.shadowOffsetY = 3 * unit;
    ctx.shadowBlur = 5 * unit;
    for (const side of [-1, 1]) {
      const x = side * (61 + 4 * pullAt(t));
      const y = 40 + 19 * brace - 4 * pullAt(t);
      const sourceX = side === -1 ? 119 : 185;
      ctx.drawImage(
        atlas,
        3 * size + sourceX - 34,
        5 * size + 223,
        68,
        70,
        x - 34,
        y - 35,
        68,
        70,
      );
    }
    ctx.restore();
  }
  if (t < 0.61) {
    // Pressure from behind, followed by three tiny claw slits.
    ctx.globalAlpha = 1 - ease(t, 0.32, 0.2);
    ctx.scale(1.3, 0.95);
    const dent = ctx.createRadialGradient(-10, -2, 0, 0, 16, 68);
    dent.addColorStop(0, "#fffefa");
    dent.addColorStop(0.55, "#ddc7a664");
    dent.addColorStop(1, "#ddc7a600");
    ctx.fillStyle = dent;
    ctx.fillRect(-72, -58, 144, 146);
    for (let i = 0; i < 3; i++) {
      const length = (39 - i * 4) * ease(t, 0.02 + i * 0.07, 0.16);
      ctx.translate(9, 1);
      ctx.beginPath();
      ctx.moveTo(-13, -5);
      ctx.quadraticCurveTo(-18, length * 0.6, -13 - length * 0.35, length - 5);
      ctx.lineTo(-13 - length * 0.1, length * 0.5 - 5);
      ctx.fillStyle = "#71523d";
      ctx.strokeStyle = "#fffcef";
      ctx.lineWidth = 1.7;
      ctx.stroke();
      ctx.fill();
    }
  }
  scraps(ctx, t);
  ctx.restore();
}

export function Prologue({ finish }: { finish: (done: boolean) => void }) {
  const surface = useRef<HTMLCanvasElement>(null);
  const sheet = useRef<HTMLImageElement>(null);
  const atlas = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const canvas = surface.current!;
    const ctx = canvas.getContext("2d");
    const texture = sheet.current!;
    const poses = atlas.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (!ctx || reduced.matches || !canvas.getClientRects().length) {
      finish(true);
      return;
    }
    let frame = 0,
      disposed = false;
    const resize = () => {
      const ratio = Math.min(
        devicePixelRatio,
        1.75,
        1920 / Math.max(innerWidth, innerHeight),
      );
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
    };
    const dismiss = () => finish(true);
    const loadingTimeout = window.setTimeout(dismiss, 4000);
    reduced.addEventListener("change", dismiss);
    Promise.all([texture.decode(), poses.decode()])
      .then(() => {
        if (disposed) return;
        window.clearTimeout(loadingTimeout);
        resize();
        window.addEventListener("resize", resize);
        let start: number | undefined;
        function tick(now: number) {
          if (start === undefined) {
            start = now;
            canvas.classList.add("ready");
          }
          const t = (now - start) / 1000;
          if (t >= reveal + 1.86) return dismiss();
          if (t >= reveal && !canvas.classList.contains("unveil"))
            canvas.classList.add("unveil");
          draw(ctx!, texture, poses, t);
          frame = requestAnimationFrame(tick);
        }
        frame = requestAnimationFrame(tick);
      })
      .catch(dismiss);
    return () => {
      disposed = true;
      window.clearTimeout(loadingTimeout);
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      reduced.removeEventListener("change", dismiss);
    };
  }, [finish]);
  return (
    <div aria-hidden="true" className="scene">
      <Image
        hidden
        ref={sheet}
        alt=""
        src={basePath + "/ivory-tear.webp"}
        width={1024}
        height={1024}
        preload
      />
      <Image
        hidden
        ref={atlas}
        alt=""
        src={basePath + "/peek.webp"}
        width={1256}
        height={1884}
        preload
      />
      <canvas ref={surface} />
    </div>
  );
}

"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";

// The neutral state always shows the supplied headshot. Gaze and blinks only
// replace the eye area. The last two expressions also involve the mouth.
export function LivingPhoto({ src }: { src: string }) {
  const surface = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const box = surface.current!,
      button = trigger.current!;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const plate = box.querySelector<HTMLElement>(".expression")!;
    const head = box.querySelector<HTMLElement>(".faceLayer")!;
    const canvas = box.querySelector("canvas")!;
    const photo = box.querySelector("img")!;
    const ctx = canvas.getContext("2d");
    let playing = false,
      gaze = 4,
      reaction = 4,
      cycle = 0,
      timer = 0,
      blink = 0,
      frame = 0;
    let grab: { x: number; y: number; id: number } | undefined;
    let x = 0,
      y = 0,
      dx = 0,
      dy = 0,
      vx = 0,
      vy = 0,
      last = 0;
    function show() {
      const pose = reaction === 4 ? gaze : reaction;
      plate.style.backgroundPosition =
        (pose % 3) * 50 + "% " + Math.floor(pose / 3) * 50 + "%";
      plate.dataset.pose = String(pose);
    }
    function emote(n: number, ms: number) {
      if (!playing) return;
      clearTimeout(timer);
      reaction = n;
      show();
      timer = window.setTimeout(() => {
        reaction = 4;
        show();
      }, ms);
    }
    function planBlink() {
      clearTimeout(blink);
      blink = window.setTimeout(
        () => {
          if (!playing) return;
          if (!grab && reaction === 4) emote(3, 125);
          planBlink();
        },
        3400 + Math.random() * 2900,
      );
    }
    function look(clientX: number, clientY: number) {
      const r = box.getBoundingClientRect();
      const u = (clientX - r.left) / r.width - 0.5,
        v = (clientY - r.top) / r.height - 0.38;
      gaze =
        Math.hypot(u, v) < 0.092
          ? 4
          : Math.abs(u) > Math.abs(v)
            ? u > 0
              ? 2
              : 0
            : v > 0
              ? 5
              : 1;
      head.style.setProperty(
        "--gaze-x",
        String(Math.max(-1, Math.min(1, u * 1.7))),
      );
      head.style.setProperty(
        "--gaze-y",
        String(Math.max(-1, Math.min(1, v * 1.7))),
      );
      show();
    }
    function center() {
      gaze = 4;
      head.style.removeProperty("--gaze-x");
      head.style.removeProperty("--gaze-y");
      show();
    }
    // Remap a small patch of the original photograph around the cheek.
    // A smooth radial falloff leaves the hairline, eyes and jacket fixed.
    const patch = 176;
    let pixels: ImageData | undefined;
    const result = ctx?.createImageData(patch, patch);
    function paint() {
      if (!ctx || !pixels || !result) return;
      const src = pixels.data,
        out = result.data;
      for (let j = 0; j < patch; j++)
        for (let i = 0; i < patch; i++) {
          const d = ((i - 88) ** 2 + (j - 88) ** 2) / 7744;
          const gain = Math.max(0, 1 - d) ** 2;
          const u = i - x * gain,
            v = j - y * gain;
          const a = Math.floor(u),
            b = Math.floor(v),
            fx = u - a,
            fy = v - b;
          const k = (j * patch + i) * 4,
            p = (b * patch + a) * 4;
          for (let c = 0; c < 3; c++) {
            const top = src[p + c] + fx * (src[p + c + 4] - src[p + c]);
            const q = p + patch * 4;
            const bottom = src[q + c] + fx * (src[q + c + 4] - src[q + c]);
            out[k + c] = gain ? top + (bottom - top) * fy : src[k + c];
          }
          out[k + 3] = 255 * Math.min(1, gain * 20);
        }
      ctx.putImageData(result, 0, 0);
    }
    function settle(now: number) {
      const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
      last = now;
      const drag = grab ? 26 : 14;
      vx += (dx - x) * 440 * dt;
      vy += (dy - y) * 440 * dt;
      vx *= Math.exp(-drag * dt);
      vy *= Math.exp(-drag * dt);
      x += vx * dt;
      y += vy * dt;
      head.style.setProperty("--tug", x * 0.11 + "deg");
      paint();
      if (
        Math.abs(x - dx) + Math.abs(y - dy) + Math.abs(vx) + Math.abs(vy) >
        0.1
      ) {
        frame = requestAnimationFrame(settle);
      } else {
        frame = 0;
        if (!grab) {
          canvas.hidden = true;
          head.style.removeProperty("--tug");
        }
      }
    }
    function aim(u: number, v: number) {
      dx = u;
      dy = v;
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(settle);
      }
    }
    function move(e: PointerEvent) {
      if (!playing) return;
      if (grab) {
        if (e.pointerId !== grab.id) return;
        const w = box.clientWidth;
        const u = (e.clientX - grab.x) / w,
          v = (e.clientY - grab.y) / w;
        if (Math.hypot(u, v) > 0.024) {
          canvas.hidden = false;
          aim(35 * Math.tanh(u * 6), 25 * Math.tanh(v * 6));
          look(e.clientX, e.clientY);
        }
      } else if (e.pointerType === "mouse") look(e.clientX, e.clientY);
    }
    function down(e: PointerEvent) {
      if (!playing || grab || e.button !== 0) return;
      const side =
        e.clientX < box.getBoundingClientRect().left + box.clientWidth / 2
          ? -1
          : 1;
      grab = { x: e.clientX, y: e.clientY, id: e.pointerId };
      button.setPointerCapture(e.pointerId);
      const left = 430 + side * 102 - 88,
        top = 395 - 88;
      canvas.hidden = true;
      canvas.style.left = left / 8.6 + "%";
      canvas.style.top = top / 8.6 + "%";
      if (ctx && photo.naturalWidth) {
        const scale = photo.naturalWidth / 860;
        ctx.drawImage(
          photo,
          left * scale,
          top * scale,
          patch * scale,
          patch * scale,
          0,
          0,
          patch,
          patch,
        );
        pixels = ctx.getImageData(0, 0, patch, patch);
        ctx.clearRect(0, 0, patch, patch);
      }
      clearTimeout(timer);
      reaction = 4;
      show();
    }
    function release(e: PointerEvent) {
      if (e.pointerId !== grab?.id) return;
      const pulled = !canvas.hidden;
      grab = undefined;
      aim(0, 0);
      center();
      if (pulled) emote(8, 610);
      else if (e.type === "pointerup") emote([7, 6, 8][cycle++ % 3], 820);
    }
    function key(e: KeyboardEvent) {
      const direction = [
        "ArrowLeft",
        "ArrowUp",
        "ArrowRight",
        "",
        "",
        "ArrowDown",
      ].indexOf(e.key);
      if (direction < 0) return;
      e.preventDefault();
      emote(direction, 850);
    }
    function click(e: MouseEvent) {
      if (!e.detail) emote([7, 6, 8][cycle++ % 3], 820);
    }
    function leave() {
      if (!grab) center();
    }
    function stop() {
      playing = false;
      grab = undefined;
      reaction = 4;
      center();
      clearTimeout(timer);
      clearTimeout(blink);
      cancelAnimationFrame(frame);
      frame = x = y = vx = vy = dx = dy = 0;
      canvas.hidden = true;
      head.style.removeProperty("--tug");
      window.removeEventListener("pointermove", move);
    }
    let visible = false;
    function sync() {
      stop();
      if (!visible || preference.matches || document.hidden) return;
      playing = true;
      window.addEventListener("pointermove", move, { passive: true });
      planBlink();
    }
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([item]) => {
            visible = item.isIntersecting;
            sync();
          });
    if (observer) observer.observe(box);
    else {
      visible = true;
      sync();
    }
    preference.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    button.addEventListener("pointerdown", down);
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("keydown", key);
    button.addEventListener("click", click);
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    return () => {
      stop();
      observer?.disconnect();
      preference.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      button.removeEventListener("pointerdown", down);
      button.removeEventListener("pointerup", release);
      button.removeEventListener("pointercancel", release);
      button.removeEventListener("keydown", key);
      button.removeEventListener("click", click);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
    };
  }, []);
  return (
    <div ref={surface} className="livingPhoto">
      <div className="faceLayer">
        <Image
          src={src}
          alt="Marie Belle D. Lariba in a black blazer"
          fill
          draggable={false}
        />
        <canvas hidden width={176} height={176} aria-hidden="true" />
        <span className="expression" data-pose="4" aria-hidden="true" />
      </div>
      <button
        ref={trigger}
        className="reactButton"
        aria-label="Animate portrait. Use arrow keys to look around, or press to change expression."
      />
    </div>
  );
}

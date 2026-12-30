"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function Motion() {
  const path = usePathname();
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const active = new Set<Animation>();
    let observer: IntersectionObserver | undefined;
    let frame = 0;
    const portrait = document.querySelector<HTMLElement>(".portrait img");
    const print = document.querySelector<HTMLElement>(".formal");
    const layers = document.querySelectorAll<HTMLElement>(
      ".hero .border,.stack .volume,.formal,.personal .frame,.instant,.exhibit,.toolkit details",
    );
    function track(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      const element = e.currentTarget as HTMLElement;
      const bounds = element.getBoundingClientRect();
      element.style.setProperty(
        "--mx",
        String((e.clientX - bounds.left) / bounds.width - 0.5),
      );
      element.style.setProperty(
        "--my",
        String((e.clientY - bounds.top) / bounds.height - 0.5),
      );
    }
    function center(e: Event) {
      const element = e.currentTarget as HTMLElement;
      element.style.removeProperty("--mx");
      element.style.removeProperty("--my");
    }
    function parallax() {
      if (!frame && (portrait || print))
        frame = requestAnimationFrame(() => {
          frame = 0;
          if (print) {
            const { top, height } = print.getBoundingClientRect();
            const progress =
              (innerHeight - 2 * top - height) / (innerHeight + height);
            print.style.setProperty(
              "--travel",
              String(Math.min(1, Math.max(-1, progress))),
            );
          }
          if (portrait)
            portrait.style.translate =
              "0 " + Math.min(scrollY * 0.16, innerHeight * 0.14) + "px";
        });
    }
    function reset() {
      layers.forEach((el) => {
        el.removeEventListener("pointermove", track);
        el.removeEventListener("pointerleave", center);
        el.style.removeProperty("--mx");
        el.style.removeProperty("--my");
      });
      observer?.disconnect();
      active.forEach((a) => a.cancel());
      active.clear();
      window.removeEventListener("scroll", parallax);
      window.removeEventListener("resize", parallax);
      cancelAnimationFrame(frame);
      frame = 0;
      portrait?.style.removeProperty("translate");
      print?.style.removeProperty("--travel");
    }
    function start() {
      reset();
      if (preference.matches) return;
      layers.forEach((el) => {
        el.addEventListener("pointermove", track);
        el.addEventListener("pointerleave", center);
      });
      if (portrait || print) {
        parallax();
        window.addEventListener("scroll", parallax, { passive: true });
        window.addEventListener("resize", parallax);
      }
      if (!("IntersectionObserver" in window)) return;
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const el = entry.target;
            el.classList.add("revealed");
            observer?.unobserve(el);
            if (el.matches(".exhibit,.timeline,.farewell")) continue;
            const title = el.matches("h2,.honorTitle,.end,.degree");
            const word = el.matches("blockquote>span span");

            const cover = el.matches(".volume");
            const panel = el.matches(
              ".volume,.thumbs button,figure div,details,.certificateGroup",
            );
            const delay =
              panel || word
                ? Array.from(el.parentElement!.children).indexOf(el) * 75
                : 0;
            const from = word
              ? {
                  transform: "translateY(55px) rotate(5deg)",
                  opacity: 0,
                  clipPath: "inset(0 0 100% 0)",
                }
              : cover && innerWidth > 760
                ? {
                    transform: "translateX(-38vw) scale(.86)",
                    clipPath: "inset(0 0 0 55%)",
                    opacity: 0.4,
                  }
                : title
                  ? {
                      clipPath: "inset(0 0 100% 0)",
                      transform: "translateY(42px) scale(.97)",
                    }
                  : panel
                    ? {
                        transform: "translateX(55px) rotate(2deg) scale(.94)",
                        opacity: 0.22,
                      }
                    : { transform: "translateY(26px)", opacity: 0.25 };
            const a = el.animate(
              [
                from,
                { transform: "none", clipPath: "inset(-15%)", opacity: 1 },
              ],
              {
                duration: title || cover || word ? 1050 : 780,
                delay,
                fill: "backwards",
                easing: "cubic-bezier(.17,.82,.22,1)",
              },
            );
            active.add(a);
            a.onfinish = () => active.delete(a);
          }
        },
        { rootMargin: "0px 0px -5% 0px" },
      );
      document
        .querySelectorAll(
          ".exhibit,.timeline,.farewell,section h2,section>small,.split p,.volume,.thumbs button,details,.row,figure div,.honorTitle,.certificateGroup,.degree,blockquote,blockquote>span span,footer h2,footer .line,.end",
        )
        .forEach((el) => observer!.observe(el));
    }
    start();
    preference.addEventListener("change", start);
    return () => {
      reset();
      preference.removeEventListener("change", start);
    };
  }, [path]);
  return null;
}

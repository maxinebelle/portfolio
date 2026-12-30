"use client";

import { LivingPhoto } from "./LivingPhoto";
import { RotateCcw } from "lucide-react";
import { useEffect, useRef } from "react";

export function AboutPortrait({ src }: { src: string }) {
  const print = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const card = print.current!;
    if (!("IntersectionObserver" in window)) {
      card.classList.add("develop");
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) card.classList.remove("develop");
        else if (entry.intersectionRatio >= 0.22) card.classList.add("develop");
      },
      { threshold: [0, 0.22] },
    );
    card.classList.add("observed");
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  function replay() {
    const card = print.current!;
    card.classList.add("develop");
    for (const animation of card.getAnimations({ subtree: true })) {
      if (animation instanceof CSSAnimation) {
        animation.currentTime = 0;
        animation.play();
      }
    }
  }

  return (
    <div className="formal" ref={print}>
      <div className="casement">
        <div className="windowRecess">
          <LivingPhoto src={src} />
        </div>
        <div className="sashes" aria-hidden="true">
          {["left", "right"].map((edge) => (
            <div className={"sash " + edge} key={edge}>
              <div className="shellPanes">
                {Array.from({ length: 32 }, (_, i) => (
                  <span key={i} />
                ))}
              </div>
              <span className="hardware" />
            </div>
          ))}
        </div>
        <div className="sill" aria-hidden="true" />
      </div>
      <div className="reactionHint">
        <small>Move, tap or drag my cheek</small>
        <button
          type="button"
          aria-label="Replay portrait animation"
          title="Open the shutters again"
          onClick={replay}
        >
          <RotateCcw size={17} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

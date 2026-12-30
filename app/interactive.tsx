"use client";
import { Prologue } from "./Prologue";
import { basePath, projectPath } from "./paths";
import { Feather, BookOpen, Moon, Clapperboard, RotateCcw } from "lucide-react";
import {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  useEffectEvent,
  type PointerEvent,
} from "react";
import Image from "next/image";
import { person, projects, notes, type Slide } from "./content";

export function Opening() {
  const [done, finish] = useState(false);
  const opening = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (
      location.hash ||
      scrollY > 0 ||
      performance
        .getEntriesByType("navigation")
        .some((e) => (e as PerformanceNavigationTiming).type === "back_forward")
    ) {
      opening.current?.setAttribute("hidden", "");
    }
  }, []);
  useEffect(() => {
    const dismiss = () => finish(true);
    const key = (e: KeyboardEvent) => {
      if (["Tab", "Escape", "PageDown", "ArrowDown", " "].includes(e.key))
        dismiss();
    };
    window.addEventListener("keydown", key);
    window.addEventListener("scroll", dismiss, { once: true });
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("scroll", dismiss);
    };
  }, []);
  if (done) return null;
  return (
    <div className="opening" ref={opening}>
      <Prologue finish={finish} />
      <a href="#main" onClick={() => finish(true)}>
        Skip intro ↗
      </a>
    </div>
  );
}

const links = ["About", "Work", "Skills", "Contact"];
export function Header() {
  const menu = useRef<HTMLDialogElement>(null);
  const [current, set] = useState("");
  useEffect(() => {
    const update = () =>
      set(
        links
          .filter(
            (x) =>
              (document.getElementById(x.toLowerCase())?.getBoundingClientRect()
                .top ?? Infinity) <
              innerHeight * 0.45,
          )
          .pop() || "",
      );
    update();
    window.addEventListener("scroll", update, { passive: true });
    const resize = () => {
      if (innerWidth > 760) menu.current?.close();
    };
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", resize);
    };
  }, []);
  const nav = (
    <nav>
      {links.map((x) => (
        <a
          key={x}
          aria-current={current === x ? "location" : undefined}
          onClick={() => menu.current?.close()}
          href={basePath + "/#" + x.toLowerCase()}
        >
          {x}
          {x === "Contact" ? " ↗" : ""}
        </a>
      ))}
    </nav>
  );
  return (
    <header>
      <a
        className="logo"
        href={basePath + "/#top"}
        aria-label="Marie Belle home"
      >
        M<span>B</span>
      </a>
      {nav}
      <button
        className="menu"
        aria-haspopup="dialog"
        onClick={() => menu.current?.showModal()}
      >
        Menu ☰
      </button>
      <dialog ref={menu} aria-label="Menu">
        <button onClick={() => menu.current?.close()}>Close ×</button>
        {nav}
      </dialog>
    </header>
  );
}
export function Strip() {
  const [paused, set] = useState(false);
  return (
    <div className="strip">
      <div style={{ animationPlayState: paused ? "paused" : "running" }}>
        {[0, 1].map((n) => (
          <div key={n} aria-hidden={!!n}>
            {person.interests.map((x) => (
              <span key={x}>{x}　✳　</span>
            ))}
          </div>
        ))}
      </div>
      <button
        aria-label={paused ? "Play interests" : "Pause interests"}
        onClick={() => set(!paused)}
      >
        {paused ? "▶" : "Ⅱ"}
      </button>
    </div>
  );
}
const marks: Record<string, string> = {
  safetrack: "/safetrack-mark.svg",
  queuefree: "/queuefree-mark.webp",
  hotel: "/hotel-mark.svg",
  design: "/roomar-mark.svg",
};

export function Stack() {
  const [index, set] = useState(0);
  const hover = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(hover.current), []);
  const ref = useRef<HTMLDivElement>(null);
  function move(d: number) {
    const i = (index + d + projects.length) % projects.length;
    set(i);
    ref.current?.children[i].scrollIntoView({
      inline: "start",
      block: "nearest",
    });
  }
  return (
    <>
      <div
        ref={ref}
        className="stack library"
        onScroll={(e) => {
          const el = e.currentTarget;
          if (el.scrollWidth > el.clientWidth)
            set(
              Math.round(
                (el.scrollLeft / (el.scrollWidth - el.clientWidth)) *
                  (projects.length - 1),
              ),
            );
        }}
      >
        {projects.map((p, i) => (
          <div
            key={p.slug}
            className={"volume " + p.slug}
            data-active={i === index}
          >
            <button
              aria-label={"Select " + p.title}
              aria-expanded={i === index}
              onClick={() => set(i)}
              onPointerEnter={(e) => {
                if (
                  e.pointerType === "mouse" &&
                  !ref.current?.querySelector("a:focus-visible")
                ) {
                  clearTimeout(hover.current);
                  hover.current = setTimeout(() => set(i), 180);
                }
              }}
              onPointerLeave={() => clearTimeout(hover.current)}
            >
              <small>0{i + 1}</small>
              {p.title}
              <span aria-hidden="true">✧</span>
            </button>
            <div className="binding">
              <a
                className="jacket"
                aria-label={"View " + p.title}
                href={projectPath(p.slug)}
                tabIndex={index === i ? 0 : -1}
              >
                <small>Vol. 0{i + 1}</small>
                <h3>{p.title}</h3>
                <Image
                  src={basePath + marks[p.slug]}
                  width={86}
                  height={86}
                  alt={p.slug === "design" ? "RoomAR" : ""}
                />
                <small>Marie Belle Lariba</small>
              </a>
              <div className="leaf">
                <div className="pageTurn" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <small>{p.category}</small>
                <p>{p.summary}</p>
                <a
                  className="inkLink"
                  tabIndex={index === i ? 0 : -1}
                  href={projectPath(p.slug)}
                >
                  View project ↗
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mobile">
        <button aria-label="Previous project" onClick={() => move(-1)}>
          ←
        </button>{" "}
        0{index + 1} / 0{projects.length}{" "}
        <button aria-label="Next project" onClick={() => move(1)}>
          →
        </button>
      </div>
    </>
  );
}
export function Gallery({ slides, mode }: { slides: Slide[]; mode: string }) {
  const [zoom, setZoom] = useState(false);
  const [spread, setSpread] = useState(false);
  const folio = useRef<HTMLDivElement>(null);
  const spreadToggle = useRef<HTMLButtonElement>(null);
  function toggleSpread() {
    setSpread(!spread);
    requestAnimationFrame(() => {
      const target = spread ? spreadToggle.current : folio.current;
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({
        block: "center",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    });
  }
  const [i, set] = useState(mode === "personal" ? 1 : 0),
    modal = useRef<HTMLDialogElement>(null),
    start = useRef(0);
  const move = (d: number) =>
    set((x) => (x + d + slides.length) % slides.length);
  const origin = useRef<HTMLButtonElement>(null);
  const pile = mode === "personal";
  const device = mode === "mosaic";
  const [fan, setFan] = useState(false);
  const drag = useRef<{ x: number; id: number } | null>(null);
  const pressedRank = useRef(0);
  const swiped = useRef(false);
  const pileNode = useRef<HTMLDivElement>(null);
  const camera = useRef<HTMLButtonElement>(null);
  function interruptPrint() {
    pileNode.current?.classList.remove("dealing", "printing", "landed");
  }
  // Bring the subject of a tap back into view on short screens.
  function showPrints() {
    const stack = origin.current;
    if (!stack) return;
    const bounds = stack.getBoundingClientRect();
    if (bounds.top < 85 || bounds.bottom > innerHeight) {
      stack.scrollIntoView({
        block: "center",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    }
  }
  function print(next: boolean) {
    const album = pileNode.current;
    const paper = origin.current;
    if (!album || !paper || !camera.current) return;
    interruptPrint();
    setFan(false);
    if (next) move(1);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Register the moving paper with the slot even when the camera
    // moves above the album at phone widths.
    const lens = camera.current.getBoundingClientRect();
    const stack = paper.getBoundingClientRect();
    const scale = (lens.width * 0.69) / stack.width;
    const style = paper.style;
    style.setProperty(
      "--source-x",
      lens.left + lens.width / 2 - stack.left - stack.width / 2 + "px",
    );
    style.setProperty(
      "--source-y",
      lens.top + lens.height * 0.87 - stack.top - stack.height / 2 + "px",
    );
    style.setProperty("--print-scale", String(scale));
    style.setProperty("--half-print", (stack.height * scale) / 2 + "px");
    album.classList.add(next ? "printing" : "dealing");
  }
  const startAlbum = useEffectEvent(() => print(false));
  useEffect(() => {
    const album = pileNode.current;
    const frame = origin.current;
    if (!pile || !album || !frame || !("IntersectionObserver" in window))
      return;
    album.classList.add("awaitingPrints");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.18) return;
        album.classList.remove("awaitingPrints");
        startAlbum();
        observer.disconnect();
      },
      { threshold: 0.18 },
    );
    observer.observe(frame);
    return () => {
      observer.disconnect();
      album.classList.remove("awaitingPrints", "dealing", "printing");
    };
  }, [pile]);
  function press(e: PointerEvent<HTMLButtonElement>) {
    if (!pile || !e.isPrimary || e.button !== 0) return;
    interruptPrint();
    drag.current = { x: e.clientX, id: e.pointerId };
    pressedRank.current = Number(
      (e.target as HTMLElement).closest<HTMLElement>("[data-rank]")?.dataset
        .rank ?? 0,
    );
    swiped.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function pull(e: PointerEvent<HTMLButtonElement>) {
    if (!drag.current || drag.current.id !== e.pointerId) return;
    const dx = e.clientX - drag.current.x;
    if (Math.abs(dx) < 5 && !swiped.current) return;
    swiped.current = true;
    const card = e.currentTarget;
    card.dataset.pulling = "true";
    card.style.setProperty(
      "--pull",
      String(Math.max(-1, Math.min(1, dx / card.clientWidth))),
    );
  }
  function release(e: PointerEvent<HTMLButtonElement>) {
    if (!drag.current || drag.current.id !== e.pointerId) return;
    const dx = e.clientX - drag.current.x;
    const card = e.currentTarget;
    drag.current = null;
    card.removeAttribute("data-pulling");
    card.style.removeProperty("--pull");
    if (
      e.type === "pointerup" &&
      Math.abs(dx) > Math.min(62, card.clientWidth * 0.18)
    )
      move(dx < 0 ? 1 : -1);
  }
  function expand(source?: HTMLElement) {
    const dialog = modal.current;
    if (!dialog || !origin.current) return;
    const a = (
      source ?? origin.current.querySelector(".slide[aria-hidden=false]")!
    ).getBoundingClientRect();
    dialog.showModal();
    const b = dialog.querySelector(".full")!.getBoundingClientRect();
    dialog.style.setProperty(
      "--x",
      a.left + a.width / 2 - b.left - b.width / 2 + "px",
    );
    dialog.style.setProperty(
      "--y",
      a.top + a.height / 2 - b.top - b.height / 2 + "px",
    );
    const img =
      source instanceof HTMLImageElement
        ? source
        : origin.current.querySelector<HTMLImageElement>(
            ".slide[aria-hidden=false] img",
          )!;
    const ratio = img.naturalWidth / img.naturalHeight || 1;
    const scale =
      Math.min(a.height, a.width / ratio) / Math.min(b.height, b.width / ratio);
    dialog.style.setProperty("--ratio", String(scale));
    if (!matchMedia("(prefers-reduced-motion:reduce)").matches) {
      const viewport = dialog.querySelector(".viewport")!;
      viewport.animate(
        [
          { transform: "translate(var(--x),var(--y)) scale(var(--ratio))" },
          { transform: "none" },
        ],
        { duration: 560, easing: "cubic-bezier(.2,.75,.24,1)" },
      );
    }
  }
  const frame = slides.map(([file, label], n) => {
    const offset = n - i;
    return (
      <span
        key={file}
        aria-hidden={n !== i}
        className="slide"
        style={{
          transform:
            "translate3d(" +
            offset * 100 +
            "%,0,0) scale(" +
            (offset ? 0.84 : 1) +
            ")",
          opacity: Math.abs(offset) > 1 ? 0 : offset ? 0.35 : 1,
        }}
      >
        <Image
          src={basePath + "/" + file + ".webp"}
          alt={label}
          fill
          data-art={file}
        />
      </span>
    );
  });
  const Doodle = [Feather, BookOpen, Moon, Clapperboard][i] ?? Feather;
  const display = (
    <button
      ref={origin}
      className="frame"
      onAnimationEnd={(e) => {
        if (e.animationName === "ejectPrint")
          pileNode.current?.classList.add("landed");
      }}
      onPointerDown={press}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerMove={(e) => {
        if (pile) return pull(e);
        if (!zoom || !device) return;
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty(
          "--focus",
          ((e.clientX - r.x) / r.width) * 100 +
            "% " +
            ((e.clientY - r.y) / r.height) * 100 +
            "%",
        );
      }}
      aria-label={"Enlarge image, " + slides[i][1]}
      onClick={(e) => {
        if (pile && e.detail && swiped.current) return;
        if (pile && e.detail && pressedRank.current) {
          if (fan)
            expand(
              origin.current?.querySelector<HTMLElement>(
                `[data-rank="${pressedRank.current}"] img`,
              ) ?? undefined,
            );
          set((i + pressedRank.current) % slides.length);
        } else expand();
      }}
    >
      {pile
        ? slides.map(([file, label], n) => {
            const rank = (n - i + slides.length) % slides.length;
            return (
              <span
                key={file}
                className="slide"
                data-rank={rank}
                aria-hidden={n !== i}
              >
                <Image
                  draggable={false}
                  src={basePath + "/" + file + ".webp"}
                  alt={label}
                  fill
                />
                <small>{notes[n]?.[0] ?? label}</small>
              </span>
            );
          })
        : frame}
    </button>
  );
  const controls = (
    <div className="controls">
      <button aria-label="Previous image" onClick={() => move(-1)}>
        ←
      </button>
      <span aria-live="polite">
        {i + 1} / {slides.length}　{slides[i][1]}
      </span>
      <button aria-label="Next image" onClick={() => move(1)}>
        →
      </button>
    </div>
  );
  return (
    <div
      ref={pileNode}
      className={"gallery " + mode}
      data-zoom={zoom}
      data-fan={fan}
      onKeyDown={(e) => {
        if (pile) interruptPrint();
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
      }}
      onTouchStart={(e) => (start.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (pile && !modal.current?.open) return;
        const d = start.current - e.changedTouches[0].clientX;
        if (Math.abs(d) > 60) move(Math.sign(d));
      }}
    >
      {pile && (
        <button
          ref={camera}
          className="instant"
          aria-label="Press the shutter to print the next photo"
          onClick={() => print(true)}
        >
          <Image
            src={basePath + "/instant-camera.webp"}
            width={1050}
            height={700}
            alt=""
            draggable={false}
          />
          <span className="flash" aria-hidden="true" />
          <span className="lens" aria-hidden="true">
            <span
              className="reflection"
              style={{
                backgroundImage: `url("${basePath}/${slides[(i + 1) % slides.length][0]}.webp")`,
              }}
            />
          </span>
          <span className="shutterNote" aria-hidden="true">
            Press the shutter
            <svg
              viewBox="0 0 152 47"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            >
              <path d="M148 4C106 38 57 33 66 14C74 -3 97 32 12 40M30 30L10 40L29 44" />
            </svg>
          </span>
        </button>
      )}
      {device ? (
        <div className="exhibit">
          <div className="laptop">
            {display}
            <div className="keyboard" aria-hidden="true">
              <span />
            </div>
          </div>
          <small>RoomAR　/　Figma</small>
        </div>
      ) : (
        display
      )}
      <div className="galleryIndex" onPointerDown={interruptPrint}>
        {mode === "personal" && notes[i] && (
          <div className="journal" key={i} aria-live="polite">
            <Doodle aria-hidden="true" strokeWidth={1.25} />
            <small>Journal　/　0{i + 1}</small>
            <h3>{notes[i][0]}</h3>
            <p>{notes[i][1]}</p>
          </div>
        )}
        {controls}
        {pile && (
          <div className="printTools">
            <button
              className="fanSwitch"
              aria-pressed={fan}
              onClick={() => {
                showPrints();
                setFan(!fan);
              }}
            >
              {fan ? "Stack prints" : "Spread prints"}
              <span aria-hidden="true">{fan ? "−" : "+"}</span>
            </button>
            <button
              className="dealSwitch"
              aria-label="Replay photo stacking"
              title="Replay photo stacking"
              onClick={() => {
                showPrints();
                print(false);
              }}
            >
              <RotateCcw size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        )}
        {mode === "mosaic" && (
          <button
            className="zoomControl"
            aria-pressed={zoom}
            onClick={() => setZoom(!zoom)}
          >
            {zoom ? "Fit to screen −" : "Inspect details +"}
          </button>
        )}
        {mode === "mosaic" && (
          <button
            className="layoutToggle"
            ref={spreadToggle}
            aria-expanded={spread}
            onClick={toggleSpread}
          >
            {spread ? "Close spread −" : "Open design spread +"}
          </button>
        )}
        <div className="thumbs">
          {slides.map(([file, label], n) => (
            <button
              key={file}
              aria-label={label}
              aria-pressed={n === i}
              onClick={() => {
                set(n);
                setFan(false);
              }}
            >
              <Image
                src={basePath + "/" + file + ".webp"}
                alt=""
                fill
                data-art={file}
              />
              {device && <span>{label}</span>}
            </button>
          ))}
        </div>
      </div>
      {mode === "mosaic" && spread && (
        <div
          className="folio"
          ref={folio}
          tabIndex={-1}
          role="group"
          aria-label="RoomAR design spreads"
        >
          <div className="book">
            {[i, (i + 1) % slides.length].map((item, side) => (
              <button
                key={side}
                onClick={(e) => {
                  set(item);
                  expand(e.currentTarget.querySelector("img")!);
                }}
                aria-label={"Enlarge " + slides[item][1]}
              >
                <small>
                  0{item + 1}　/　{slides[item][1]}
                </small>
                <span className="pageArt" key={item}>
                  <Image
                    alt=""
                    data-art={slides[item][0]}
                    src={basePath + "/" + slides[item][0] + ".webp"}
                    fill
                  />
                </span>
              </button>
            ))}
          </div>
          <div className="folioNav">
            <button aria-label="Previous spread" onClick={() => move(-2)}>
              ←
            </button>
            <button onClick={toggleSpread}>Close spread ×</button>
            <button aria-label="Next spread" onClick={() => move(2)}>
              →
            </button>
          </div>
        </div>
      )}
      <dialog ref={modal} aria-label="Image viewer">
        <button onClick={() => modal.current?.close()}>Close ×</button>
        <div className="full">
          <div className="viewport">{frame}</div>
        </div>
        {controls}
      </dialog>
    </div>
  );
}
export function CopyEmail() {
  const [status, set] = useState("Copy email");
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(person.email);
          set("Copied");
        } catch {
          set("Select and copy " + person.email);
        }
      }}
      aria-live="polite"
    >
      {status}
    </button>
  );
}

import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import { CpuCircuit } from "../components/CpuCircuit";
import { EntranceItem } from "../components/Entrance";
import { MarkerText } from "../components/MarkerText";
import { profile } from "../data/profile";
import { playPaperStick } from "../utils/paperSound";
import { playMetalClink } from "../utils/soundManager";

const StickyNote3D = lazy(() =>
  import("../components/StickyNote3D").then((m) => ({
    default: m.StickyNote3D,
  })),
);

const PAPER_GRAIN =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 120 120' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\")";

const TILTS = [
  "-rotate-[1.6deg]",
  "rotate-[1.4deg]",
  "-rotate-[1.1deg]",
  "rotate-[1.7deg]",
  "-rotate-[1.3deg]",
];

const GRAB_SPRING = {
  type: "spring" as const,
  stiffness: 220,
  damping: 20,
  mass: 0.9,
};

interface Segment {
  d: string;
}

interface Knot {
  x: number;
  y: number;
}

interface LooseEnd {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface BoardGeometry {
  width: number;
  height: number;
  mainSegments: Segment[];
  ties: Segment[];
  knots: Knot[];
  looseEnd: LooseEnd | null;
}

type GrabbedItem =
  | { kind: "card"; index: number; layoutId: string; tilt: number }
  | { kind: "logo"; stepIndex: number; layoutId: string; tilt: number };

function MetalPin({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute z-20 h-4 w-4 rounded-full shadow-[0_3px_6px_rgba(0,0,0,0.48),inset_0_1px_1px_rgba(255,255,255,0.85)] ${className}`}
      style={{
        background:
          "radial-gradient(circle at 35% 30%, #f8fafc 0%, #9ca3af 38%, #4b5563 78%, #1f2937 100%)",
      }}
    />
  );
}

function circuitPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  horizontalFirst = true,
): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (Math.abs(dx) < 2 || Math.abs(dy) < 2) {
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }

  const chamfer = Math.min(12, Math.abs(dx) * 0.3, Math.abs(dy) * 0.3);
  const sx = dx >= 0 ? 1 : -1;
  const sy = dy >= 0 ? 1 : -1;

  if (horizontalFirst) {
    const midX = x1 + dx * 0.5;
    return [
      `M ${x1.toFixed(1)} ${y1.toFixed(1)}`,
      `L ${(midX - sx * chamfer).toFixed(1)} ${y1.toFixed(1)}`,
      `L ${midX.toFixed(1)} ${(y1 + sy * chamfer).toFixed(1)}`,
      `L ${midX.toFixed(1)} ${(y2 - sy * chamfer).toFixed(1)}`,
      `L ${(midX + sx * chamfer).toFixed(1)} ${y2.toFixed(1)}`,
      `L ${x2.toFixed(1)} ${y2.toFixed(1)}`,
    ].join(" ");
  }

  const midY = y1 + dy * 0.5;
  return [
    `M ${x1.toFixed(1)} ${y1.toFixed(1)}`,
    `L ${x1.toFixed(1)} ${(midY - sy * chamfer).toFixed(1)}`,
    `L ${(x1 + sx * chamfer).toFixed(1)} ${midY.toFixed(1)}`,
    `L ${(x2 - sx * chamfer).toFixed(1)} ${midY.toFixed(1)}`,
    `L ${x2.toFixed(1)} ${(midY + sy * chamfer).toFixed(1)}`,
    `L ${x2.toFixed(1)} ${y2.toFixed(1)}`,
  ].join(" ");
}

function RedString({
  d,
  strokeWidth = 3,
  delay = 0,
}: {
  d: string;
  strokeWidth?: number;
  delay?: number;
}) {
  return (
    <g>
      {/* Etched outer PCB trace channel */}
      <path
        d={d}
        fill="none"
        stroke="var(--cpu-color)"
        strokeOpacity={0.2}
        strokeWidth={strokeWidth + 4}
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* Base copper/gold circuit trace */}
      <path
        d={d}
        fill="none"
        stroke="var(--cpu-color)"
        strokeOpacity={0.62}
        strokeWidth={strokeWidth}
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* Travelling energy transfer pulse */}
      <path
        d={d}
        fill="none"
        pathLength={100}
        stroke="var(--cpu-color)"
        strokeWidth={Math.max(2, strokeWidth * 0.95)}
        strokeDasharray="18 82"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="wire-electric-pulse"
        style={{ animationDelay: `${delay.toFixed(2)}s` }}
      />
      {/* Bright inner core spark */}
      <path
        d={d}
        fill="none"
        pathLength={100}
        stroke="#fef9c3"
        strokeOpacity={0.95}
        strokeWidth={Math.max(1.2, strokeWidth * 0.42)}
        strokeDasharray="7 93"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="wire-electric-pulse"
        style={{ animationDelay: `${delay.toFixed(2)}s` }}
      />
    </g>
  );
}

function computeTiltFromEvent(
  event: ReactMouseEvent<HTMLElement> | ReactKeyboardEvent<HTMLElement>,
): number {
  if ("clientX" in event && event.clientX !== 0) {
    const rect = event.currentTarget.getBoundingClientRect();
    const rel = (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    return Number((rel * 6).toFixed(2));
  }
  return -1.5;
}

export function WorkPage() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const boardRef = useRef<HTMLDivElement | null>(null);
  const mobileRef = useRef<HTMLDivElement | null>(null);

  const bubbleRefs = useRef<Array<HTMLDivElement | null>>([]);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const photoRefs = useRef<Array<HTMLDivElement | null>>([]);
  const sharedYouCodeRef = useRef<HTMLDivElement | null>(null);

  const mBubbleRefs = useRef<Array<HTMLDivElement | null>>([]);
  const mCardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const mPhotoRefs = useRef<Array<HTMLDivElement | null>>([]);

  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const [nextRevealed, setNextRevealed] = useState(false);
  const [grabbed, setGrabbed] = useState<GrabbedItem | null>(null);
  const [isDarkTheme, setIsDarkTheme] = useState(
    () =>
      typeof document !== "undefined" &&
      document.documentElement.dataset.theme !== "light",
  );
  const [desktopGeom, setDesktopGeom] = useState<BoardGeometry>({
    width: 0,
    height: 0,
    mainSegments: [],
    ties: [],
    knots: [],
    looseEnd: null,
  });
  const [mobileGeom, setMobileGeom] = useState<BoardGeometry>({
    width: 0,
    height: 0,
    mainSegments: [],
    ties: [],
    knots: [],
    looseEnd: null,
  });

  useEffect(() => {
    document.title = `${profile.name} — ${profile.sections.work}`;
  }, []);

  useEffect(() => {
    const sync = () =>
      setIsDarkTheme(document.documentElement.dataset.theme !== "light");
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  const closeGrabbed = useCallback(() => {
    playPaperStick();
    setGrabbed(null);
    const trigger = lastTriggerRef.current;
    if (trigger) {
      window.setTimeout(() => trigger.focus(), 40);
    }
  }, []);

  useEffect(() => {
    if (!grabbed) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeGrabbed();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [grabbed, closeGrabbed]);

  const openCard = (
    index: number,
    layoutId: string,
    event: ReactMouseEvent<HTMLElement> | ReactKeyboardEvent<HTMLElement>,
  ) => {
    playMetalClink();
    lastTriggerRef.current = event.currentTarget;
    setGrabbed({
      kind: "card",
      index,
      layoutId,
      tilt: computeTiltFromEvent(event),
    });
  };

  const openLogo = (
    stepIndex: number,
    layoutId: string,
    event: ReactMouseEvent<HTMLElement> | ReactKeyboardEvent<HTMLElement>,
  ) => {
    playMetalClink();
    lastTriggerRef.current = event.currentTarget;
    setGrabbed({
      kind: "logo",
      stepIndex,
      layoutId,
      tilt: computeTiltFromEvent(event),
    });
  };

  const measureDesktop = useCallback(() => {
    const board = boardRef.current;
    if (!board || board.offsetParent === null) return;
    const bRect = board.getBoundingClientRect();
    const mainSegments: Segment[] = [];
    const ties: Segment[] = [];
    const knots: Knot[] = [];
    let looseEnd: LooseEnd | null = null;

    const bubbles = profile.timeline.map(
      (_, i) => bubbleRefs.current[i]?.getBoundingClientRect() ?? null,
    );

    for (let i = 0; i < bubbles.length - 1; i++) {
      const a = bubbles[i];
      const b = bubbles[i + 1];
      if (!a || !b) continue;
      const x1 = a.right - bRect.left;
      const y1 = a.top - bRect.top + a.height / 2;
      const x2 = b.left - bRect.left;
      const y2 = b.top - bRect.top + b.height / 2;
      const offsetY = i % 2 === 0 ? 12 : -12;
      const mid1 = x1 + (x2 - x1) * 0.28;
      const mid2 = x1 + (x2 - x1) * 0.72;
      mainSegments.push({
        d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${mid1.toFixed(1)} ${y1.toFixed(1)} L ${(mid1 + 10).toFixed(1)} ${(y1 + offsetY).toFixed(1)} L ${(mid2 - 10).toFixed(1)} ${(y1 + offsetY).toFixed(1)} L ${mid2.toFixed(1)} ${y2.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`,
      });
      knots.push({ x: mid1 + 10, y: y1 + offsetY });
      knots.push({ x: mid2 - 10, y: y1 + offsetY });
    }

    profile.timeline.forEach((step, i) => {
      const bub = bubbles[i];
      const card = cardRefs.current[i]?.getBoundingClientRect() ?? null;
      if (!bub || !card) return;
      const isTop = i % 2 === 0;
      const bx = bub.left - bRect.left + bub.width / 2;

      if (isTop) {
        const y1 = bub.top - bRect.top;
        const x2 = card.left - bRect.left + card.width / 2;
        const y2 = card.bottom - bRect.top - 4;
        if (step.isNext && !nextRevealed) {
          looseEnd = {
            x1: bx,
            y1,
            x2: bx,
            y2: y1 - Math.max(20, (y1 - y2) * 0.56),
          };
          knots.push({ x: bx, y: y1 });
        } else {
          ties.push({
            d: circuitPath(bx, y1, x2, y2, false),
          });
          knots.push({ x: bx, y: y1 });
        }
      } else {
        const y1 = bub.bottom - bRect.top;
        const x2 = card.left - bRect.left + card.width / 2;
        const y2 = card.top - bRect.top + 4;
        ties.push({
          d: circuitPath(bx, y1, x2, y2, false),
        });
        knots.push({ x: bx, y: y1 });
      }

      if (step.logo && step.place !== "YouCode") {
        const photo = photoRefs.current[i]?.getBoundingClientRect() ?? null;
        if (photo) {
          const cStartX = card.right - bRect.left - 2;
          const cStartY = card.top - bRect.top + 36;
          const pEndX = photo.left - bRect.left + photo.width / 2;
          const pEndY = photo.top - bRect.top + 2;
          ties.push({
            d: circuitPath(cStartX, cStartY, pEndX, pEndY, true),
          });
          knots.push({ x: cStartX, y: cStartY });
          knots.push({ x: pEndX, y: pEndY });
        }
      }
    });

    const sharedYC = sharedYouCodeRef.current?.getBoundingClientRect() ?? null;
    if (sharedYC) {
      const ycIndices = profile.timeline
        .map((s, idx) => (s.place === "YouCode" && s.logo ? idx : -1))
        .filter((idx) => idx !== -1);

      ycIndices.forEach((ycIdx) => {
        const card = cardRefs.current[ycIdx]?.getBoundingClientRect() ?? null;
        if (!card) return;
        const cardCenterX = card.left - bRect.left + card.width / 2;
        const logoCenterX = sharedYC.left - bRect.left + sharedYC.width / 2;
        const fromLeft = cardCenterX < logoCenterX;

        const cStartX = fromLeft
          ? card.right - bRect.left - 4
          : card.left - bRect.left + 4;
        const cStartY = card.top - bRect.top + card.height * 0.55;
        const pEndX = fromLeft
          ? sharedYC.left - bRect.left + 4
          : sharedYC.right - bRect.left - 4;
        const pEndY = sharedYC.top - bRect.top + sharedYC.height / 2;

        ties.push({
          d: circuitPath(cStartX, cStartY, pEndX, pEndY, true),
        });
        knots.push({ x: cStartX, y: cStartY });
      });
    }

    setDesktopGeom({
      width: bRect.width,
      height: bRect.height,
      mainSegments,
      ties,
      knots,
      looseEnd,
    });
  }, [nextRevealed]);

  const measureMobile = useCallback(() => {
    const board = mobileRef.current;
    if (!board || board.offsetParent === null) return;
    const bRect = board.getBoundingClientRect();
    const mainSegments: Segment[] = [];
    const ties: Segment[] = [];
    const knots: Knot[] = [];

    const bubbles = profile.timeline.map(
      (_, i) => mBubbleRefs.current[i]?.getBoundingClientRect() ?? null,
    );

    for (let i = 0; i < bubbles.length - 1; i++) {
      const a = bubbles[i];
      const b = bubbles[i + 1];
      if (!a || !b) continue;
      const x1 = a.left - bRect.left + a.width / 2;
      const y1 = a.bottom - bRect.top;
      const x2 = b.left - bRect.left + b.width / 2;
      const y2 = b.top - bRect.top;
      mainSegments.push({
        d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`,
      });
    }

    profile.timeline.forEach((step, i) => {
      const bub = bubbles[i];
      const card = mCardRefs.current[i]?.getBoundingClientRect() ?? null;
      if (!bub || !card) return;
      const x1 = bub.right - bRect.left;
      const y1 = bub.top - bRect.top + bub.height / 2;
      const x2 = card.left - bRect.left + 2;
      const y2 = card.top - bRect.top + 24;
      ties.push({
        d: circuitPath(x1, y1, x2, y2, true),
      });
      knots.push({ x: x1, y: y1 });

      if (step.logo) {
        const photo = mPhotoRefs.current[i]?.getBoundingClientRect() ?? null;
        if (photo) {
          const cx = card.left - bRect.left + 36;
          const cy = card.bottom - bRect.top - 2;
          const px = photo.left - bRect.left + photo.width / 2;
          const py = photo.top - bRect.top + 4;
          ties.push({
            d: circuitPath(cx, cy, px, py, false),
          });
          knots.push({ x: cx, y: cy });
        }
      }
    });

    setMobileGeom({
      width: bRect.width,
      height: bRect.height,
      mainSegments,
      ties,
      knots,
      looseEnd: null,
    });
  }, []);

  useLayoutEffect(() => {
    const run = () => {
      measureDesktop();
      measureMobile();
    };
    run();
    const ro =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(run) : null;
    if (boardRef.current) ro?.observe(boardRef.current);
    if (mobileRef.current) ro?.observe(mobileRef.current);
    window.addEventListener("resize", run);
    const t = window.setTimeout(run, 120);
    return () => {
      window.clearTimeout(t);
      ro?.disconnect();
      window.removeEventListener("resize", run);
    };
  }, [measureDesktop, measureMobile, nextRevealed]);

  const renderCard = (
    step: (typeof profile.timeline)[number],
    index: number,
    scope: "desktop" | "mobile",
  ) => {
    const tilt = TILTS[index % TILTS.length];
    const layoutId = `work-card-${scope}-${index}`;
    const isGrabbed = grabbed?.kind === "card" && grabbed.layoutId === layoutId;

    if (step.isNext) {
      return (
        <div className="next-flip-scene relative mx-auto min-h-[152px] w-full max-w-[270px]">
          <div
            className="next-flip-inner min-h-[152px] w-full"
            data-flipped={nextRevealed ? "true" : "false"}
          >
            <button
              type="button"
              onClick={() => setNextRevealed(true)}
              aria-hidden={nextRevealed}
              tabIndex={nextRevealed ? -1 : 0}
              className={[
                "next-flip-face absolute inset-0 flex w-full cursor-pointer flex-col items-center justify-center gap-2.5 rounded-sm border border-black/10 bg-[#cfe0f0] p-4 text-center text-[#1b2733] shadow-[0_14px_30px_rgba(0,0,0,0.24)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
                tilt,
              ].join(" ")}
            >
              <MetalPin className="-top-2 left-1/2 -translate-x-1/2" />
              <p className="font-display text-[clamp(17px,1.25vw,21px)] font-medium leading-snug">
                2027: I join{" "}
                <span className="blank-blink inline-block min-w-[54px] border-b-2 border-[#1b2733] align-baseline">
                  &nbsp;
                </span>
              </p>
              <span className="text-xs font-medium text-[#1b2733]/85">
                Is it your team? Pull the string
              </span>
            </button>

            <div
              aria-hidden={!nextRevealed}
              className="next-flip-face next-flip-back relative flex min-h-[152px] w-full rotate-[1deg] flex-col items-center justify-center gap-3 rounded-sm border border-black/10 bg-[#cfe0f0] p-4 text-center text-[#1b2733] shadow-[0_14px_30px_rgba(0,0,0,0.24)]"
            >
              <MetalPin className="-top-2 left-1/2 -translate-x-1/2" />
              <p className="font-display text-[clamp(17px,1.25vw,21px)] font-medium leading-snug">
                2027: I join{" "}
                <span className="underline decoration-[#b3202a] decoration-2 underline-offset-4">
                  your team?
                </span>
              </p>
              <Link
                to="/contact"
                tabIndex={nextRevealed ? 0 : -1}
                className="inline-flex w-full items-center justify-center rounded-lg bg-[#15181D] px-3.5 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-[#cfe0f0]"
              >
                Hire me and start a new experience
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="relative mx-auto min-h-[152px] w-full max-w-[270px]">
        {/* Pushpin stays fixed on the board even when the card is grabbed */}
        <MetalPin className="-top-2 left-1/2 -translate-x-1/2" />

        {!isGrabbed && (
          <motion.button
            type="button"
            layoutId={prefersReducedMotion ? undefined : layoutId}
            transition={GRAB_SPRING}
            onClick={(event) => openCard(index, layoutId, event)}
            aria-label={`Inspect ${step.title} at ${step.place}`}
            className={[
              "group relative block min-h-[152px] w-full cursor-grab overflow-visible rounded-sm border border-black/15 bg-[#f4f2ec] p-4 text-left text-[#1c1c1f] shadow-[0_14px_30px_rgba(0,0,0,0.24)] transition-transform duration-200 hover:rotate-0 active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg motion-reduce:transition-none dark:border-white/14 dark:bg-[#25262a] dark:text-[#f2f3f5]",
              tilt,
            ].join(" ")}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.15] mix-blend-overlay"
              style={{ backgroundImage: PAPER_GRAIN }}
            />
            <CpuCircuit variant={index} />
            <div className="relative z-10">
              <h3 className="font-display text-[clamp(18px,1.4vw,22px)] font-medium leading-snug">
                {step.title}
              </h3>
              <p className="mt-0.5 text-xs font-medium text-[#5a6270] dark:text-[#a6adb8]">
                {step.place}
              </p>
              <div className="mt-2 space-y-1 text-[clamp(13px,1vw,16px)] leading-snug opacity-95">
                {step.lines.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
            </div>
          </motion.button>
        )}
      </div>
    );
  };

  const renderPhoto = (
    step: (typeof profile.timeline)[number],
    stepIndex: number,
    scope: "desktop" | "mobile",
  ) => {
    if (!step.logo) return null;
    const layoutId = `work-logo-${scope}-${stepIndex}`;
    const isGrabbed = grabbed?.kind === "logo" && grabbed.layoutId === layoutId;

    return (
      <div className="relative inline-flex min-h-[70px] min-w-[100px] items-center justify-center">
        {/* Pushpin stays fixed on the board */}
        <MetalPin className="-top-2 left-1/2 -translate-x-1/2" />

        {!isGrabbed && (
          <motion.button
            type="button"
            layoutId={prefersReducedMotion ? undefined : layoutId}
            transition={GRAB_SPRING}
            onClick={(event) => openLogo(stepIndex, layoutId, event)}
            aria-label={`Inspect ${step.place} logo`}
            className={[
              "relative inline-flex rotate-[3deg] cursor-grab flex-col items-center rounded-sm border p-2.5 pb-3 shadow-[0_10px_20px_rgba(0,0,0,0.25)] transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg motion-reduce:transition-none",
              step.logoDarkBg
                ? "border-white/15 bg-[#15181D]"
                : "border-black/10 bg-[#f6f4ef]",
            ].join(" ")}
          >
            <img
              src={step.logo}
              alt={step.place}
              className="h-12 w-auto max-w-[164px] object-contain"
            />
          </motion.button>
        )}
      </div>
    );
  };

  const grabbedStep =
    grabbed?.kind === "card"
      ? profile.timeline[grabbed.index]
      : grabbed?.kind === "logo"
        ? profile.timeline[grabbed.stepIndex]
        : null;

  return (
    <section
      aria-labelledby="work-heading"
      className="space-y-3 min-[900px]:flex min-[900px]:flex-col min-[900px]:justify-center"
    >
      <EntranceItem
        as="h2"
        id="work-heading"
        index={0}
        total={2}
        className="text-3xl font-bold text-fg sm:text-4xl"
      >
        <MarkerText color="#f97316" delay={0.28} tilt="down">
          {profile.sections.work}
        </MarkerText>
      </EntranceItem>

      {/* HORIZONTAL BOARD (>= 900px) */}
      <div
        ref={boardRef}
        className={[
          "relative hidden transition-[filter,opacity] duration-300 min-[900px]:grid min-[900px]:grid-cols-5 min-[900px]:items-center min-[900px]:gap-x-6 min-[900px]:gap-y-9 min-[900px]:py-3 motion-reduce:transition-none",
          grabbed ? "opacity-70 blur-[2px]" : "",
        ].join(" ")}
      >
        {desktopGeom.width > 0 && desktopGeom.height > 0 && (
          <svg
            aria-hidden="true"
            width={desktopGeom.width}
            height={desktopGeom.height}
            viewBox={`0 0 ${desktopGeom.width} ${desktopGeom.height}`}
            className="pointer-events-none absolute inset-0 z-0 overflow-visible"
          >
            <defs>
              <filter
                id="red-string-shadow"
                x="-10%"
                y="-10%"
                width="120%"
                height="120%"
              >
                <feDropShadow
                  dx="0"
                  dy="3"
                  stdDeviation="2.5"
                  floodColor="#000000"
                  floodOpacity="0.4"
                />
              </filter>
            </defs>
            {desktopGeom.mainSegments.map((seg, i) => (
              <RedString
                key={`dm-${i}`}
                d={seg.d}
                strokeWidth={4}
                delay={i * 0.32}
              />
            ))}
            {desktopGeom.ties.map((seg, i) => (
              <RedString
                key={`dt-${i}`}
                d={seg.d}
                strokeWidth={2.8}
                delay={i * 0.22 + 0.15}
              />
            ))}
            {desktopGeom.knots.map((k, i) => (
              <circle
                key={`dk-${i}`}
                cx={k.x}
                cy={k.y}
                r={4.8}
                fill="var(--cpu-color)"
                stroke="#fef9c3"
                strokeWidth={1}
              />
            ))}
            {desktopGeom.looseEnd && !nextRevealed && (
              <g
                className="loose-string-sway pointer-events-auto cursor-pointer"
                style={{
                  transformOrigin: `${desktopGeom.looseEnd.x1}px ${desktopGeom.looseEnd.y1}px`,
                }}
                onClick={() => setNextRevealed(true)}
                role="button"
                tabIndex={0}
                aria-label="Pull the string to reveal next step"
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setNextRevealed(true);
                  }
                }}
              >
                <RedString
                  d={`M ${desktopGeom.looseEnd.x1.toFixed(1)} ${desktopGeom.looseEnd.y1.toFixed(1)} L ${desktopGeom.looseEnd.x2.toFixed(1)} ${desktopGeom.looseEnd.y2.toFixed(1)}`}
                  strokeWidth={3}
                  delay={1.2}
                />
                <circle
                  cx={desktopGeom.looseEnd.x2}
                  cy={desktopGeom.looseEnd.y2}
                  r={7.5}
                  fill="var(--cpu-color)"
                  stroke="#fef9c3"
                  strokeWidth={1.3}
                  className="loose-knot-pulse"
                />
              </g>
            )}
          </svg>
        )}

        {/* Row 1 */}
        {profile.timeline.map((step, i) => {
          const isTop = i % 2 === 0;
          const prevStep = i > 0 ? profile.timeline[i - 1] : null;
          const showPrevLogoRight = Boolean(
            prevStep &&
            prevStep.logo &&
            prevStep.place !== "YouCode" &&
            i % 2 === 1,
          );

          return (
            <div
              key={`top-${i}`}
              className="relative z-10 flex min-h-[126px] flex-col items-center justify-end"
            >
              {isTop && (
                <div
                  ref={(el) => {
                    cardRefs.current[i] = el;
                  }}
                  className="w-full"
                >
                  {renderCard(step, i, "desktop")}
                </div>
              )}
              {showPrevLogoRight && prevStep && (
                <div
                  ref={(el) => {
                    photoRefs.current[i - 1] = el;
                  }}
                  className="mb-6 self-start pl-5"
                >
                  {renderPhoto(prevStep, i - 1, "desktop")}
                </div>
              )}
            </div>
          );
        })}

        {/* Row 2: Year oval bubbles */}
        {profile.timeline.map((step, i) => (
          <div key={`bub-${i}`} className="relative z-10 flex justify-center">
            <div
              ref={(el) => {
                bubbleRefs.current[i] = el;
              }}
              className="relative inline-flex min-w-[104px] items-center justify-center rounded-full border border-[var(--cpu-color)]/75 bg-card px-4 py-2 text-center text-sm font-semibold text-fg shadow-[0_6px_14px_rgba(0,0,0,0.2)]"
            >
              {step.year}
            </div>
          </div>
        ))}

        {/* Row 3 */}
        {profile.timeline.map((step, i) => {
          const isTop = i % 2 === 0;
          const isSharedYouCodeSlot = i === 2;
          const youCodeIndex = profile.timeline.findIndex(
            (s) => s.place === "YouCode" && s.logo,
          );
          const youCodeStep =
            youCodeIndex !== -1 ? profile.timeline[youCodeIndex] : null;

          return (
            <div
              key={`bot-${i}`}
              className="relative z-10 flex min-h-[126px] flex-col items-center justify-start gap-4"
            >
              {!isTop && (
                <div
                  ref={(el) => {
                    cardRefs.current[i] = el;
                  }}
                  className="w-full"
                >
                  {renderCard(step, i, "desktop")}
                </div>
              )}
              {isSharedYouCodeSlot && youCodeStep && (
                <div ref={sharedYouCodeRef} className="mt-8">
                  {renderPhoto(youCodeStep, youCodeIndex, "desktop")}
                </div>
              )}
              {!isTop && step.logo && step.place !== "YouCode" && (
                <div
                  ref={(el) => {
                    photoRefs.current[i] = el;
                  }}
                >
                  {renderPhoto(step, i, "desktop")}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* VERTICAL BOARD (< 900px) */}
      <div
        ref={mobileRef}
        className={[
          "relative space-y-8 transition-[filter,opacity] duration-300 min-[900px]:hidden motion-reduce:transition-none",
          grabbed ? "opacity-70 blur-[2px]" : "",
        ].join(" ")}
      >
        {mobileGeom.width > 0 && mobileGeom.height > 0 && (
          <svg
            aria-hidden="true"
            width={mobileGeom.width}
            height={mobileGeom.height}
            viewBox={`0 0 ${mobileGeom.width} ${mobileGeom.height}`}
            className="pointer-events-none absolute inset-0 z-0 overflow-visible"
          >
            {mobileGeom.mainSegments.map((seg, i) => (
              <RedString
                key={`mm-${i}`}
                d={seg.d}
                strokeWidth={3}
                delay={i * 0.3}
              />
            ))}
            {mobileGeom.ties.map((seg, i) => (
              <RedString
                key={`mt-${i}`}
                d={seg.d}
                strokeWidth={2.2}
                delay={i * 0.2 + 0.15}
              />
            ))}
            {mobileGeom.knots.map((k, i) => (
              <circle
                key={`mk-${i}`}
                cx={k.x}
                cy={k.y}
                r={3.6}
                fill="var(--cpu-color)"
                stroke="#fef9c3"
                strokeWidth={0.9}
              />
            ))}
          </svg>
        )}

        {profile.timeline.map((step, i) => (
          <div
            key={`m-${i}`}
            className="relative z-10 grid grid-cols-[76px_1fr] items-start gap-4"
          >
            <div className="flex justify-center pt-2">
              <div
                ref={(el) => {
                  mBubbleRefs.current[i] = el;
                }}
                className="inline-flex min-w-[68px] items-center justify-center rounded-full border border-[var(--cpu-color)]/75 bg-card px-2.5 py-1 text-center text-[11px] font-semibold text-fg shadow-[0_4px_10px_rgba(0,0,0,0.18)]"
              >
                {step.year}
              </div>
            </div>

            <div className="space-y-4">
              <div
                ref={(el) => {
                  mCardRefs.current[i] = el;
                }}
              >
                {renderCard(step, i, "mobile")}
              </div>
              {step.logo && (
                <div
                  ref={(el) => {
                    mPhotoRefs.current[i] = el;
                  }}
                  className="pl-2"
                >
                  {renderPhoto(step, i, "mobile")}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Grabbed hand-held overlay rendered in portal so it escapes OnePage transform */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {grabbed && grabbedStep && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center p-6"
                role="dialog"
                aria-modal="true"
                aria-label={grabbedStep.title}
              >
                <motion.button
                  type="button"
                  aria-label="Put back on board"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: prefersReducedMotion ? 0.14 : 0.22 }}
                  onClick={closeGrabbed}
                  className="fixed inset-0 cursor-pointer bg-black/50 backdrop-blur-[5px]"
                />

                {grabbed.kind === "card" ? (
                  <motion.div
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : {
                            opacity: 0,
                            scale: 0.9,
                            y: 18,
                            rotate: grabbed.tilt * 1.4,
                          }
                    }
                    animate={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : {
                            opacity: 1,
                            scale: 1,
                            y: 0,
                            rotate: grabbed.tilt * 0.45,
                          }
                    }
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.92, y: 12 }
                    }
                    transition={
                      prefersReducedMotion ? { duration: 0.15 } : GRAB_SPRING
                    }
                    onClick={closeGrabbed}
                    className="relative z-10 w-full max-w-[min(520px,92vw)] cursor-pointer"
                  >
                    <Suspense
                      fallback={
                        <div className="flex h-[340px] w-full max-w-[min(520px,92vw)] items-center justify-center rounded-sm border border-[var(--cpu-color)]/60 bg-card p-6 text-sm text-fg/70 sm:h-[390px]">
                          {grabbedStep.title}
                        </div>
                      }
                    >
                      <StickyNote3D
                        year={grabbedStep.year}
                        title={grabbedStep.title}
                        place={grabbedStep.place}
                        lines={grabbedStep.lines}
                        isDark={isDarkTheme}
                        variant={grabbed.index}
                      />
                    </Suspense>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : {
                            opacity: 0,
                            scale: 0.9,
                            y: 16,
                            rotate: grabbed.tilt * 1.8,
                          }
                    }
                    animate={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : {
                            opacity: 1,
                            scale: 1,
                            y: 0,
                            rotate: grabbed.tilt * 0.55,
                          }
                    }
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.92, y: 10 }
                    }
                    transition={
                      prefersReducedMotion ? { duration: 0.15 } : GRAB_SPRING
                    }
                    onClick={closeGrabbed}
                    className={[
                      "relative z-10 flex cursor-pointer flex-col items-center gap-4 rounded-md border p-7 shadow-[0_32px_80px_rgba(0,0,0,0.5)] sm:p-9",
                      grabbedStep.logoDarkBg
                        ? "border-white/15 bg-[#15181D] text-white"
                        : "border-black/15 bg-[#f6f4ef] text-[#1c1c1f]",
                    ].join(" ")}
                  >
                    <img
                      src={grabbedStep.logo}
                      alt={grabbedStep.place}
                      className="h-24 w-auto max-w-[min(320px,78vw)] object-contain sm:h-28"
                    />
                    {grabbedStep.logoDescription && (
                      <p
                        className={[
                          "max-w-[300px] text-center text-sm leading-relaxed",
                          grabbedStep.logoDarkBg
                            ? "text-white/80"
                            : "text-[#4a5260]",
                        ].join(" ")}
                      >
                        {grabbedStep.logoDescription}
                      </p>
                    )}
                    {grabbedStep.logoUrl && (
                      <a
                        href={grabbedStep.logoUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className={[
                          "rounded-lg px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2",
                          grabbedStep.logoDarkBg
                            ? "bg-white text-[#15181D]"
                            : "bg-[#15181D] text-white",
                        ].join(" ")}
                      >
                        Visit {grabbedStep.place}
                      </a>
                    )}
                  </motion.div>
                )}
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
}

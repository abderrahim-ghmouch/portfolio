import { useEffect, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { Link } from "react-router-dom";
import { EntranceItem, getEntranceDelay } from "../components/Entrance";
import { Mark } from "../components/Mark";
import { profile } from "../data/profile";
import { playPaperPeel, playPaperStick } from "../utils/paperSound";

const HOME_MARK_COLOR = "#8A5A36";

const PAPER_GRAIN =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 120 120' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\")";

const JS_INSIDER_LINES = [
  'typeof null === "object"',
  "0.1 + 0.2 !== 0.3",
  '[] + {} // "[object Object]"',
  'typeof NaN === "number"',
  "null >= 0 // true",
  '"" == false // true',
  "[10, 2].sort() // [10, 2]",
  "undefined + 1 // NaN",
  'console.log("here 2")',
  "Promise.resolve()",
  "!![] // true",
  'Boolean("false") // true',
];

const STICKY_NOTES = [
  {
    label: "React",
    bg: "bg-[#cfe0f0]",
    pos: "md:top-6 md:-left-6",
    tilt: "-rotate-[6deg]",
  },
  {
    label: "NestJS",
    bg: "bg-[#f3e1c8]",
    pos: "md:bottom-20 md:-left-8",
    tilt: "rotate-[5deg]",
  },
  {
    label: "YouCode",
    bg: "bg-[#f4f2ec]",
    pos: "md:top-20 md:-right-6",
    tilt: "rotate-[4deg]",
  },
];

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

function useCanDrag() {
  const [canDrag, setCanDrag] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px) and (pointer: fine)");
    setCanDrag(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setCanDrag(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return canDrag;
}

export function HomePage() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const canDrag = useCanDrag() && !prefersReducedMotion;

  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const smoothX = useSpring(dragX, { stiffness: 220, damping: 18 });
  const swingRotate = useTransform(smoothX, [-180, 0, 180], [-14, -2, 12]);

  useEffect(() => {
    document.title = `${profile.name} — ${profile.title}`;
  }, []);

  const total = 3;
  const headlineDelay = getEntranceDelay(0, total) + 0.5;

  return (
    <section className="grid w-full grid-cols-1 items-center gap-12 pt-2 md:grid-cols-[1.2fr_1fr] md:gap-16">
      {/* Left column: big headline + buttons */}
      <div className="flex flex-col items-center text-center md:items-start md:text-left">
        <EntranceItem
          as="h2"
          index={0}
          total={total}
          className="font-display text-5xl font-medium tracking-tight text-fg sm:text-6xl md:text-[72px] lg:text-[86px] xl:text-[96px] md:leading-[1.03]"
        >
          I build{" "}
          <Mark
            variant="underline"
            color={HOME_MARK_COLOR}
            appearDelay={headlineDelay}
          >
            web apps
          </Mark>{" "}
          that{" "}
          <Mark
            variant="highlight"
            color={HOME_MARK_COLOR}
            appearDelay={headlineDelay}
          >
            feel alive
          </Mark>
          .
        </EntranceItem>

        <EntranceItem
          index={1}
          total={total}
          className="mt-8 flex flex-wrap items-center justify-center gap-3 md:justify-start"
        >
          <Link
            to="/projects"
            className="neon-flash-btn relative inline-flex items-center justify-center rounded-lg border border-transparent bg-fg px-8 py-4 text-lg font-semibold text-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            See my projects
          </Link>
          <Link
            to="/contact"
            className="neon-flash-btn relative inline-flex items-center justify-center rounded-lg border border-border bg-transparent px-8 py-4 text-lg font-semibold text-fg hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            Hire me
          </Link>
        </EntranceItem>
      </div>

      {/* Right column: hanging polaroid + 3 draggable sticky notes */}
      <EntranceItem
        index={2}
        total={total}
        className="relative mx-auto flex w-full max-w-[520px] flex-col items-center justify-center pt-2"
      >
        {/* Red hanging string from top anchor */}
        <svg
          aria-hidden="true"
          viewBox="0 0 120 56"
          className="pointer-events-none -mb-2 h-14 w-28 overflow-visible"
        >
          <path
            d="M 60 0 Q 64 28 60 54"
            fill="none"
            stroke="#b3202a"
            strokeWidth={3.5}
            strokeLinecap="round"
          />
          <path
            d="M 60 0 Q 64 28 60 54"
            fill="none"
            stroke="#e3646d"
            strokeWidth={1.2}
            strokeDasharray="4 4"
            strokeLinecap="round"
            strokeOpacity={0.8}
          />
        </svg>

        <div className="relative flex w-full flex-col items-center">
          {/* Polaroid photo */}
          <motion.div
            drag={canDrag}
            dragSnapToOrigin
            dragElastic={0.45}
            dragTransition={{ bounceStiffness: 190, bounceDamping: 12 }}
            style={
              canDrag
                ? { x: dragX, y: dragY, rotate: swingRotate }
                : { rotate: -2 }
            }
            whileDrag={
              canDrag ? { scale: 1.03, cursor: "grabbing" } : undefined
            }
            className={[
              "relative z-10 w-[320px] rounded-sm border border-black/15 bg-[#f4f2ec] p-4 pb-6 text-[#1c1c1f] shadow-[0_20px_42px_rgba(0,0,0,0.3)] sm:w-[400px] lg:w-[450px]",
              canDrag ? "cursor-grab select-none" : "",
            ].join(" ")}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.12] mix-blend-overlay"
              style={{ backgroundImage: PAPER_GRAIN }}
            />
            <MetalPin className="-top-2 left-1/2 -translate-x-1/2" />
            <div className="relative overflow-hidden rounded-[2px] bg-[#dfe4ea]">
              {/* Subtle moving JS-only insider backdrop behind the cutout portrait */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0 overflow-hidden font-mono text-[10px] leading-6 text-[#1b2733]/25 select-none"
              >
                <div className="js-insider-stream flex flex-col gap-2 px-2.5 pt-2 whitespace-nowrap">
                  {[...JS_INSIDER_LINES, ...JS_INSIDER_LINES].map((line, i) => (
                    <span
                      key={`a-${i}`}
                      className={i % 2 === 0 ? "text-left" : "text-right"}
                    >
                      {line}
                    </span>
                  ))}
                </div>
              </div>
              <img
                src={profile.home.avatar ?? "/avatar.png"}
                alt={profile.name}
                draggable={false}
                className="relative z-10 h-auto w-full object-contain"
              />
            </div>
            <p
              className="mt-3 flex items-center justify-center gap-2 text-center text-2xl font-medium text-[#1c1c1f]"
              style={{ fontFamily: '"Caveat", cursive' }}
            >
              <span aria-hidden="true" className="vulcan-emoji">
                🖖
              </span>
              Hi, drag me
            </p>
          </motion.div>

          {/* 3 draggable sticky notes around the polaroid */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 md:mt-0">
            {STICKY_NOTES.map((note) => (
              <motion.div
                key={note.label}
                drag={canDrag}
                dragMomentum={false}
                onDragStart={() => playPaperPeel()}
                onDragEnd={() => playPaperStick()}
                whileDrag={
                  canDrag
                    ? { scale: 1.06, cursor: "grabbing", zIndex: 40 }
                    : undefined
                }
                className={[
                  "relative z-20 rounded-sm border border-black/12 px-5 py-3 text-[#1b2733] shadow-[0_10px_22px_rgba(0,0,0,0.22)] md:absolute",
                  note.bg,
                  note.pos,
                  note.tilt,
                  canDrag ? "cursor-grab select-none" : "",
                ].join(" ")}
                style={{ fontFamily: '"Caveat", cursive' }}
              >
                <MetalPin className="-top-2 left-1/2 h-3 w-3 -translate-x-1/2" />
                <span className="text-3xl leading-none font-semibold">
                  {note.label}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </EntranceItem>
    </section>
  );
}

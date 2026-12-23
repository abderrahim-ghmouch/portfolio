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
    <section className="grid w-full grid-cols-1 items-center gap-10 pt-0 md:grid-cols-[1.05fr_1.15fr] md:gap-12">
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

      {/* Right column: uploaded energy portrait inside a live motherboard PCB border */}
      <EntranceItem
        index={2}
        total={total}
        className="relative mx-auto flex w-full max-w-[760px] flex-col items-center justify-center p-2 sm:p-4"
      >
        <div className="motherboard-frame relative w-fit max-w-full p-3.5 sm:p-5">
          {/* Corner PCB mounting screws */}
          <span aria-hidden="true" className="mb-screw top-2 left-2" />
          <span aria-hidden="true" className="mb-screw top-2 right-2" />
          <span aria-hidden="true" className="mb-screw bottom-2 left-2" />
          <span aria-hidden="true" className="mb-screw bottom-2 right-2" />

          {/* Gold edge-connector pins along all 4 sides */}
          <div aria-hidden="true" className="mb-pins-x top-0 left-10 right-10" />
          <div aria-hidden="true" className="mb-pins-x bottom-0 left-10 right-10" />
          <div aria-hidden="true" className="mb-pins-y left-0 top-10 bottom-10" />
          <div aria-hidden="true" className="mb-pins-y right-0 top-10 bottom-10" />

          {/* Animated inner perimeter circuit trace */}
          <svg
            aria-hidden="true"
            viewBox="0 0 100 108"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-[6px] h-[calc(100%-12px)] w-[calc(100%-12px)]"
            fill="none"
          >
            <rect
              x="0.5"
              y="0.5"
              width="99"
              height="107"
              stroke="rgba(250,204,21,0.38)"
              strokeWidth="0.45"
              vectorEffect="non-scaling-stroke"
            />
            <rect
              x="0.5"
              y="0.5"
              width="99"
              height="107"
              pathLength={100}
              className="mb-trace-pulse"
              vectorEffect="non-scaling-stroke"
            />
            <rect
              x="0.5"
              y="0.5"
              width="99"
              height="107"
              pathLength={100}
              className="mb-trace-pulse mb-trace-pulse-cyan"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {/* Subtle PCB silkscreen labels */}
          <span
            aria-hidden="true"
            className="mb-silkscreen top-[11px] left-10"
          >
            CORE // REV 2.4
          </span>
          <span
            aria-hidden="true"
            className="mb-silkscreen bottom-[11px] right-10"
          >
            VCC 5V · GND
          </span>

          <div
            className="energy-portrait-stage relative h-[min(68dvh,640px)] max-w-full"
            style={{ aspectRatio: "1854 / 2000" }}
          >
          {/* Ambient breathing electric halo behind portrait */}
          <div
            aria-hidden="true"
            className="energy-portrait-aura pointer-events-none absolute inset-[6%] -z-10 rounded-full"
          />

          {/* Masked portrait image + subtle scanline shimmer */}
          <div
            className="relative h-full w-full overflow-hidden drop-shadow-[0_0_24px_rgba(250,204,21,0.34)]"
            style={{
              WebkitMaskImage:
                "radial-gradient(ellipse 96% 96% at 50% 50%, #000 80%, transparent 100%)",
              maskImage:
                "radial-gradient(ellipse 96% 96% at 50% 50%, #000 80%, transparent 100%)",
            }}
          >
            <img
              src="/energy-portrait-heart.png"
              alt={profile.name}
              draggable={false}
              className="energy-portrait-img pointer-events-none h-full w-full object-contain"
            />
          </div>

          {/* Live SVG electricity pulses ONLY from the chest/heart CPU chip */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1854 2000"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            fill="none"
          >
            <defs>
              <filter id="ep-glow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="8" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="ep-chip-blur" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="16" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Glowing chest/heart CPU chip core */}
            <rect
              x="894"
              y="1680"
              width="66"
              height="66"
              rx="10"
              fill="#facc15"
              filter="url(#ep-chip-blur)"
              className="ep-chip-core"
            />
            <rect
              x="868"
              y="1615"
              width="118"
              height="194"
              rx="18"
              stroke="#facc15"
              strokeWidth="4"
              filter="url(#ep-glow)"
              className="ep-chip-frame"
            />

            {/* Travelling electric current pulses originating from the heart CPU chip */}
            <g filter="url(#ep-glow)" strokeLinecap="round" strokeLinejoin="round">
              {/* Upward traces to neck/chin */}
              <path d="M 906 1615 L 906 1528 L 856 1474 L 856 1396" pathLength={100} className="ep-pulse ep-d4" />
              <path d="M 948 1615 L 948 1482 L 1002 1426 L 1002 1336" pathLength={100} className="ep-pulse ep-pulse-cyan ep-d1" />

              {/* Side traces out to shoulders */}
              <path d="M 868 1656 L 690 1656 L 610 1572 L 610 1522 L 473 1522" pathLength={100} className="ep-pulse ep-d6" />
              <path d="M 986 1656 L 1164 1656 L 1244 1572 L 1244 1522 L 1390 1522" pathLength={100} className="ep-pulse ep-pulse-cyan ep-d2" />

              {/* Lower traces down */}
              <path d="M 868 1712 L 622 1712 L 526 1814 L 526 2000" pathLength={100} className="ep-pulse ep-pulse-cyan ep-d3" />
              <path d="M 868 1768 L 748 1768 L 698 1822 L 698 2000" pathLength={100} className="ep-pulse ep-d5" />
              <path d="M 986 1712 L 1230 1712 L 1328 1814 L 1328 2000" pathLength={100} className="ep-pulse ep-pulse-cyan ep-d4" />
              <path d="M 986 1768 L 1106 1768 L 1154 1822 L 1154 2000" pathLength={100} className="ep-pulse ep-d1" />

              {/* Glowing energy nodes at the heart-chip shoulder endpoints */}
              <circle cx="473" cy="1522" r="9" className="ep-node ep-n1" />
              <circle cx="1390" cy="1522" r="9" className="ep-node ep-n4" />
            </g>

            {/* Subtle crackling micro-arcs at the heart CPU chip corners */}
            <g
              filter="url(#ep-glow)"
              stroke="#fffbe0"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path
                d="M 868 1640 L 826 1602 L 848 1564 L 802 1528"
                className="ep-arc ep-arc-3"
              />
              <path
                d="M 986 1640 L 1028 1602 L 1006 1564 L 1052 1528"
                className="ep-arc ep-arc-4"
              />
            </g>
          </svg>
          </div>
        </div>

        {/* Hidden current polaroid avatar */}
        <div className="hidden" aria-hidden="true">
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
            <div className="avatar-transfer-wrap relative overflow-hidden rounded-[2px] bg-[#dfe4ea]">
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
                className="avatar-transfer-img relative z-10 h-auto w-full object-contain"
              />

              {/* Hover-only data-transfer schema overlay */}
              <div
                aria-hidden="true"
                className="avatar-transfer-overlay pointer-events-none absolute inset-0 z-20"
              >
                <svg
                  viewBox="0 0 320 380"
                  preserveAspectRatio="xMidYMid slice"
                  className="h-full w-full"
                  fill="none"
                >
                  {/* Data bus traces */}
                  <g strokeLinecap="round" strokeLinejoin="round">
                    <path d="M 0 66 H 74 L 96 88 H 148" className="av-tr-line" />
                    <path d="M 0 66 H 74 L 96 88 H 148" pathLength={100} className="av-tr-pulse av-p1" />

                    <path d="M 320 82 H 238 L 216 104 H 176" className="av-tr-line" />
                    <path d="M 320 82 H 238 L 216 104 H 176" pathLength={100} className="av-tr-pulse av-p2" />

                    <path d="M 0 198 H 62 L 84 176 V 132" className="av-tr-line" />
                    <path d="M 0 198 H 62 L 84 176 V 132" pathLength={100} className="av-tr-pulse av-p3" />

                    <path d="M 320 226 H 254 L 232 204 V 154" className="av-tr-line" />
                    <path d="M 320 226 H 254 L 232 204 V 154" pathLength={100} className="av-tr-pulse av-p1" />

                    <path d="M 36 380 V 302 L 68 270 H 124" className="av-tr-line" />
                    <path d="M 36 380 V 302 L 68 270 H 124" pathLength={100} className="av-tr-pulse av-p2" />

                    <path d="M 284 380 V 312 L 254 282 H 196" className="av-tr-line" />
                    <path d="M 284 380 V 312 L 254 282 H 196" pathLength={100} className="av-tr-pulse av-p3" />

                    <path d="M 160 0 V 46" className="av-tr-line" />
                    <path d="M 160 0 V 46" pathLength={100} className="av-tr-pulse av-p2" />
                  </g>

                  {/* Tiny terminal nodes & packet squares */}
                  <g className="av-tr-nodes">
                    <circle cx="148" cy="88" r="3.5" />
                    <circle cx="176" cy="104" r="3.5" />
                    <circle cx="84" cy="132" r="3.5" />
                    <circle cx="232" cy="154" r="3.5" />
                    <circle cx="124" cy="270" r="3.5" />
                    <circle cx="196" cy="282" r="3.5" />
                    <circle cx="160" cy="46" r="3.5" />
                    <rect x="64" y="61" width="9" height="9" rx="1" />
                    <rect x="242" y="221" width="9" height="9" rx="1" />
                  </g>

                  {/* Tiny schema tags */}
                  <g className="av-tr-label">
                    <text x="14" y="58">TX: JSON</text>
                    <text x="244" y="74">API → UI</text>
                    <text x="12" y="190">SYNC</text>
                    <text x="248" y="218">STREAM</text>
                    <text x="44" y="362">0x7F</text>
                    <text x="220" y="362">200 OK</text>
                  </g>
                </svg>

                {/* Sweeping scan line */}
                <span className="av-tr-scan" />
              </div>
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
        </div>
      </EntranceItem>
    </section>
  );
}

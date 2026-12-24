import { useEffect } from "react";
import { Link } from "react-router-dom";
import { EntranceItem, getEntranceDelay } from "../components/Entrance";
import { Mark } from "../components/Mark";
import { profile } from "../data/profile";

const HOME_MARK_COLOR = "#8A5A36";

export function HomePage() {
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

            {/* Masked portrait image (WebP with PNG fallback) */}
            <div
              className="relative h-full w-full overflow-hidden drop-shadow-[0_0_24px_rgba(250,204,21,0.34)]"
              style={{
                WebkitMaskImage:
                  "radial-gradient(ellipse 96% 96% at 50% 50%, #000 80%, transparent 100%)",
                maskImage:
                  "radial-gradient(ellipse 96% 96% at 50% 50%, #000 80%, transparent 100%)",
              }}
            >
              <picture>
                <source srcSet="/energy-portrait-heart.webp" type="image/webp" />
                <img
                  src="/energy-portrait-heart.png"
                  alt={profile.name}
                  width={1854}
                  height={2000}
                  decoding="async"
                  fetchPriority="high"
                  draggable={false}
                  className="energy-portrait-img pointer-events-none h-full w-full object-contain"
                />
              </picture>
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
      </EntranceItem>
    </section>
  );
}

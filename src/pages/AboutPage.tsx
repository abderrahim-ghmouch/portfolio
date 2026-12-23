import { Fragment, useEffect, useRef, useState, type MouseEvent } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { CpuCircuit } from '../components/CpuCircuit';
import { EntranceItem, getEntranceDelay } from '../components/Entrance';
import { Mark } from '../components/Mark';
import { QuillSignature } from '../components/QuillSignature';
import { TechTag } from '../components/TechTag';
import { profile } from '../data/profile';

const BROWN_MARK = '#8A5A36';

const PAPER_GRAIN =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 120 120' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\")";

const MARK_TOKEN_REGEX = /(\*\*[^*]+\*\*|==[^=]+==)/g;

function BrownRichText({
  text,
  appearDelay,
}: {
  text: string;
  appearDelay: number;
}) {
  const parts = text.split(MARK_TOKEN_REGEX);
  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return (
            <Mark
              key={idx}
              variant="underline"
              color={BROWN_MARK}
              appearDelay={appearDelay}
            >
              {part.slice(2, -2)}
            </Mark>
          );
        }
        if (part.startsWith('==') && part.endsWith('==') && part.length > 4) {
          return (
            <Mark
              key={idx}
              variant="highlight"
              color={BROWN_MARK}
              appearDelay={appearDelay}
            >
              {part.slice(2, -2)}
            </Mark>
          );
        }
        return <Fragment key={idx}>{part}</Fragment>;
      })}
    </>
  );
}

export function AboutPage() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const noteRef = useRef<HTMLElement | null>(null);
  const shineRef = useRef<HTMLSpanElement | null>(null);
  const [canHover, setCanHover] = useState(false);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawRotateZ = useMotionValue(2);
  const rawScale = useMotionValue(1);
  const rotateX = useSpring(rawRotateX, { stiffness: 240, damping: 22 });
  const rotateY = useSpring(rawRotateY, { stiffness: 240, damping: 22 });
  const rotateZ = useSpring(rawRotateZ, { stiffness: 240, damping: 22 });
  const scale = useSpring(rawScale, { stiffness: 260, damping: 24 });

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    setCanHover(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setCanHover(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    document.title = `${profile.name} — ${profile.sections.about}`;
  }, []);

  const handleNoteEnter = () => {
    if (!canHover || prefersReducedMotion) return;
    rawScale.set(1.02);
    rawRotateZ.set(0.4);
    if (shineRef.current) shineRef.current.style.opacity = '1';
  };

  const handleNoteMove = (event: MouseEvent<HTMLElement>) => {
    if (!canHover || prefersReducedMotion || !noteRef.current) return;
    const rect = noteRef.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / Math.max(1, rect.width);
    const py = (event.clientY - rect.top) / Math.max(1, rect.height);
    rawRotateX.set((0.5 - py) * 9);
    rawRotateY.set((px - 0.5) * 10);
    if (shineRef.current) {
      shineRef.current.style.background = `radial-gradient(circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(255, 255, 255, 0.72) 0%, rgba(254, 240, 138, 0.28) 32%, transparent 62%)`;
    }
  };

  const handleNoteLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawRotateZ.set(2);
    rawScale.set(1);
    if (shineRef.current) shineRef.current.style.opacity = '0';
  };

  const totalItems = 1 + profile.about.length + 1 + 1 + profile.stack.length;
  const specsCardIdx = 1 + profile.about.length;
  const stackHeadingIdx = specsCardIdx + 1;

  return (
    <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-[1.35fr_1fr] md:gap-14">
      {/* Left column: About Me + compact Tech Stack rows so everything fits 100dvh */}
      <div className="space-y-5">
        <section aria-labelledby="about-heading" className="space-y-3">
          <EntranceItem
            as="h2"
            id="about-heading"
            index={0}
            total={totalItems}
            className="text-3xl font-bold text-fg sm:text-4xl"
          >
            {profile.sections.about}
          </EntranceItem>
          <div className="space-y-3.5 text-lg leading-relaxed text-fg/90 sm:text-xl lg:text-[22px]">
            {profile.about.map((paragraph, index) => {
              const itemIndex = 1 + index;
              return (
                <EntranceItem
                  key={index}
                  as="p"
                  index={itemIndex}
                  total={totalItems}
                >
                  <BrownRichText
                    text={paragraph}
                    appearDelay={getEntranceDelay(itemIndex, totalItems) + 0.52}
                  />
                </EntranceItem>
              );
            })}
          </div>
        </section>

        {/* Compact Tech Stack rows */}
        <section aria-labelledby="stack-heading" className="space-y-3">
          <EntranceItem
            as="h2"
            id="stack-heading"
            index={stackHeadingIdx}
            total={totalItems}
            className="text-2xl font-bold text-fg sm:text-3xl"
          >
            {profile.sections.stack}
          </EntranceItem>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {profile.stack.map((group, index) => {
              const nonEmptyItems = group.items.filter((i) => i.trim().length > 0);
              const itemIndex = stackHeadingIdx + 1 + index;

              return (
                <EntranceItem
                  key={group.category}
                  index={itemIndex}
                  total={totalItems}
                  className="space-y-1.5"
                >
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-fg-muted">
                    {group.category}
                  </h3>
                  <ul className="flex flex-wrap gap-1.5">
                    {nonEmptyItems.map((item, idx) => (
                      <TechTag key={`${item}-${idx}`} label={item} />
                    ))}
                  </ul>
                </EntranceItem>
              );
            })}
          </div>
        </section>
      </div>

      {/* Right column: bolted golden metal circuit plaque + red-string-tied Casablanca card */}
      <EntranceItem index={specsCardIdx} total={totalItems} className="flex flex-col items-center md:items-end">
        <div className="relative w-full max-w-[540px]">
            {/* Heavy steel mounting clamps fixing the plaque to the wall */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-3.5 left-10 z-30 flex h-7 w-12 items-center justify-center rounded-t-sm border border-[#1f2937]/80 shadow-[0_6px_12px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.65)]"
              style={{
                background:
                  'linear-gradient(180deg, #e2e8f0 0%, #94a3b8 38%, #475569 78%, #1e293b 100%)',
              }}
            >
              <span className="h-3 w-3 rounded-full border border-[#0f172a]/80 bg-[#334155] shadow-[inset_0_1px_2px_rgba(0,0,0,0.85),0_1px_0_rgba(255,255,255,0.5)]" />
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-3.5 right-10 z-30 flex h-7 w-12 items-center justify-center rounded-t-sm border border-[#1f2937]/80 shadow-[0_6px_12px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.65)]"
              style={{
                background:
                  'linear-gradient(180deg, #e2e8f0 0%, #94a3b8 38%, #475569 78%, #1e293b 100%)',
              }}
            >
              <span className="h-3 w-3 rounded-full border border-[#0f172a]/80 bg-[#334155] shadow-[inset_0_1px_2px_rgba(0,0,0,0.85),0_1px_0_rgba(255,255,255,0.5)]" />
            </span>
            {/* Left & right side steel locking bars */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 -left-2.5 z-30 h-16 w-4 -translate-y-1/2 rounded-l-sm border border-[#1f2937]/80 shadow-[-2px_4px_10px_rgba(0,0,0,0.42),inset_1px_0_1px_rgba(255,255,255,0.5)]"
              style={{
                background:
                  'linear-gradient(90deg, #cbd5e1 0%, #64748b 55%, #1e293b 100%)',
              }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 -right-2.5 z-30 h-16 w-4 -translate-y-1/2 rounded-r-sm border border-[#1f2937]/80 shadow-[2px_4px_10px_rgba(0,0,0,0.42),inset_-1px_0_1px_rgba(255,255,255,0.5)]"
              style={{
                background:
                  'linear-gradient(270deg, #cbd5e1 0%, #64748b 55%, #1e293b 100%)',
              }}
            />

            {/* Brushed golden metal plaque with CPU circuit */}
            <motion.aside
              ref={noteRef}
              aria-labelledby="specs-heading"
              onMouseEnter={handleNoteEnter}
              onMouseMove={handleNoteMove}
              onMouseLeave={handleNoteLeave}
              className="gold-metal-plaque group relative rounded-xl p-8 pt-10 text-[#231a04] sm:p-10 sm:pt-11"
              style={{
                ['--quill-color' as string]: '#5c3c00',
                ['--cpu-color' as string]: '#4a3200',
                ['--spark-color' as string]: '#fef9c3',
                ...(canHover && !prefersReducedMotion
                  ? {
                      rotateX,
                      rotateY,
                      rotate: rotateZ,
                      scale,
                      transformPerspective: 900,
                    }
                  : undefined),
              }}
            >
              {/* Animated CPU circuit traces & travelling electric border pulse */}
              <CpuCircuit variant={1} />

              {/* Mouse-following metallic specular sheen */}
              <span
                ref={shineRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 rounded-xl opacity-0 transition-opacity duration-200"
              />
              {/* Subtle metallic micro-grain */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-overlay"
                style={{ backgroundImage: PAPER_GRAIN }}
              />

              {/* Four corner machined gold hex rivets */}
              <span aria-hidden="true" className="gold-rivet pointer-events-none absolute top-3.5 left-3.5 z-20 h-3.5 w-3.5 rounded-full" />
              <span aria-hidden="true" className="gold-rivet pointer-events-none absolute top-3.5 right-3.5 z-20 h-3.5 w-3.5 rounded-full" />
              <span aria-hidden="true" className="gold-rivet pointer-events-none absolute bottom-3.5 left-3.5 z-20 h-3.5 w-3.5 rounded-full" />
              <span aria-hidden="true" className="gold-rivet pointer-events-none absolute bottom-3.5 right-3.5 z-20 h-3.5 w-3.5 rounded-full" />

              {/* Small hand-drawn "JS" engraved badge in top-right corner */}
              <svg
                aria-hidden="true"
                viewBox="0 0 48 32"
                className="pointer-events-none absolute top-6 right-9 h-9 w-14 rotate-[4deg] overflow-visible"
              >
                <rect
                  x="3"
                  y="3"
                  width="42"
                  height="26"
                  rx="3"
                  fill="#facc15"
                  stroke="#3b2f00"
                  strokeWidth="1.6"
                  strokeDasharray="6 2"
                />
                <text
                  x="24"
                  y="22"
                  textAnchor="middle"
                  fill="#3b2f00"
                  fontSize="14"
                  fontWeight="700"
                  style={{ fontFamily: '"Caveat", cursive' }}
                >
                  JS
                </text>
              </svg>

              <div className="relative z-10 space-y-5">
                <h2
                  id="specs-heading"
                  className="font-display text-3xl font-medium text-[#1f1d14] sm:text-[34px]"
                >
                  {profile.sections.specs}
                </h2>

                <dl className="space-y-5 text-lg sm:text-[19px]">
                  {profile.specs.map((spec) => {
                    const isLanguages = spec.label.toLowerCase() === 'languages';
                    const isEducation = spec.label.toLowerCase() === 'education';

                    return (
                      <div key={spec.label} className="space-y-1">
                        <dt className="text-xs font-semibold text-[#5a4f25]">
                          {spec.label}
                        </dt>
                        <dd className="font-medium text-[#1f1d14]">
                          {isLanguages ? (
                            <span className="inline-flex flex-wrap items-center gap-x-2">
                              <span>Arabic (native)</span>
                              <span className="relative inline-flex items-center">
                                {/* Hand-drawn yellow doodle loop with dark outline around JavaScript */}
                                <svg
                                  aria-hidden="true"
                                  viewBox="0 0 186 52"
                                  className="pointer-events-none absolute -inset-x-1.5 -inset-y-1 h-[calc(100%+8px)] w-[calc(100%+12px)] overflow-visible"
                                >
                                  <motion.path
                                    d="M12 28 C8 8, 52 3, 96 6 C148 9, 178 14, 175 29 C172 44, 132 48, 86 46 C42 44, 6 40, 18 22"
                                    fill="none"
                                    stroke="#3b2f00"
                                    strokeWidth={3.2}
                                    strokeLinecap="round"
                                    initial={
                                      prefersReducedMotion
                                        ? { pathLength: 1 }
                                        : { pathLength: 0 }
                                    }
                                    whileInView={{ pathLength: 1 }}
                                    viewport={{ once: true, amount: 0.5 }}
                                    transition={{
                                      duration: prefersReducedMotion ? 0 : 0.85,
                                      delay: prefersReducedMotion ? 0 : 1.75,
                                      ease: [0.23, 1, 0.32, 1],
                                    }}
                                  />
                                  <motion.path
                                    d="M12 28 C8 8, 52 3, 96 6 C148 9, 178 14, 175 29 C172 44, 132 48, 86 46 C42 44, 6 40, 18 22"
                                    fill="none"
                                    stroke="#facc15"
                                    strokeWidth={1.7}
                                    strokeLinecap="round"
                                    initial={
                                      prefersReducedMotion
                                        ? { pathLength: 1 }
                                        : { pathLength: 0 }
                                    }
                                    whileInView={{ pathLength: 1 }}
                                    viewport={{ once: true, amount: 0.5 }}
                                    transition={{
                                      duration: prefersReducedMotion ? 0 : 0.85,
                                      delay: prefersReducedMotion ? 0 : 1.75,
                                      ease: [0.23, 1, 0.32, 1],
                                    }}
                                  />
                                </svg>
                                <QuillSignature />
                              </span>
                            </span>
                          ) : isEducation ? (
                            <span className="inline-flex items-center gap-2.5">
                              <span>{spec.value}</span>
                              <span className="inline-flex items-center rounded-sm border border-black/15 bg-[#15181D] px-2 py-1 shadow-sm">
                                <img
                                  src="/logos/youcode.png"
                                  alt="YouCode"
                                  className="h-4 w-auto object-contain"
                                />
                              </span>
                            </span>
                          ) : (
                            spec.value
                          )}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </div>
            </motion.aside>
          </div>
        </EntranceItem>
    </div>
  );
}

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { EntranceItem } from '../components/Entrance';
import { profile } from '../data/profile';

const PAPER_GRAIN =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 120 120' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\")";

const TILTS = [
  '-rotate-[1.6deg]',
  'rotate-[1.4deg]',
  '-rotate-[1.1deg]',
  'rotate-[1.7deg]',
  '-rotate-[1.3deg]',
];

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

function MetalPin({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute z-20 h-4 w-4 rounded-full shadow-[0_3px_6px_rgba(0,0,0,0.48),inset_0_1px_1px_rgba(255,255,255,0.85)] ${className}`}
      style={{
        background:
          'radial-gradient(circle at 35% 30%, #f8fafc 0%, #9ca3af 38%, #4b5563 78%, #1f2937 100%)',
      }}
    />
  );
}

function RedString({
  d,
  strokeWidth = 3,
}: {
  d: string;
  strokeWidth?: number;
}) {
  return (
    <g filter="url(#red-string-shadow)">
      {/* Base red cord */}
      <path
        d={d}
        fill="none"
        stroke="#b3202a"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Twisted fiber highlight */}
      <path
        d={d}
        fill="none"
        stroke="#e3646d"
        strokeWidth={Math.max(1, strokeWidth * 0.36)}
        strokeDasharray="4 4"
        strokeLinecap="round"
        strokeOpacity={0.78}
      />
    </g>
  );
}

export function WorkPage() {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const mobileRef = useRef<HTMLDivElement | null>(null);

  const bubbleRefs = useRef<Array<HTMLDivElement | null>>([]);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const photoRefs = useRef<Array<HTMLDivElement | null>>([]);
  const sharedYouCodeRef = useRef<HTMLDivElement | null>(null);

  const mBubbleRefs = useRef<Array<HTMLDivElement | null>>([]);
  const mCardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const mPhotoRefs = useRef<Array<HTMLDivElement | null>>([]);

  const [nextRevealed, setNextRevealed] = useState(false);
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

  const measureDesktop = useCallback(() => {
    const board = boardRef.current;
    if (!board || board.offsetParent === null) return;
    const bRect = board.getBoundingClientRect();
    const mainSegments: Segment[] = [];
    const ties: Segment[] = [];
    const knots: Knot[] = [];
    let looseEnd: LooseEnd | null = null;

    const bubbles = profile.timeline.map((_, i) =>
      bubbleRefs.current[i]?.getBoundingClientRect() ?? null,
    );

    // Main horizontal sagging red string between year bubbles
    for (let i = 0; i < bubbles.length - 1; i++) {
      const a = bubbles[i];
      const b = bubbles[i + 1];
      if (!a || !b) continue;
      const x1 = a.right - bRect.left;
      const y1 = a.top - bRect.top + a.height / 2;
      const x2 = b.left - bRect.left;
      const y2 = b.top - bRect.top + b.height / 2;
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2 + 16; // natural sag
      mainSegments.push({
        d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
      });
    }

    // Individual vertical/slanted red strings tying each card (and pinned photo) to its bubble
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
          // Stop short of the Next card with a swaying loose end & pulsing knot
          looseEnd = { x1: bx, y1, x2: bx, y2: y1 - Math.max(20, (y1 - y2) * 0.56) };
          knots.push({ x: bx, y: y1 });
        } else {
          ties.push({
            d: `M ${bx.toFixed(1)} ${y1.toFixed(1)} Q ${((bx + x2) / 2 + 4).toFixed(1)} ${((y1 + y2) / 2).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
          });
          knots.push({ x: bx, y: y1 });
        }
      } else {
        const y1 = bub.bottom - bRect.top;
        const x2 = card.left - bRect.left + card.width / 2;
        const y2 = card.top - bRect.top + 4;
        ties.push({
          d: `M ${bx.toFixed(1)} ${y1.toFixed(1)} Q ${((bx + x2) / 2 - 4).toFixed(1)} ${((y1 + y2) / 2).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
        });
        knots.push({ x: bx, y: y1 });
      }

      if (step.logo && step.place !== 'YouCode') {
        const photo = photoRefs.current[i]?.getBoundingClientRect() ?? null;
        if (photo) {
          // Tie Internship card pin directly to the exact top-center pushpin of the GrandeCharte logo
          const cStartX = card.right - bRect.left - 2;
          const cStartY = card.top - bRect.top + 36;
          const pEndX = photo.left - bRect.left + photo.width / 2;
          const pEndY = photo.top - bRect.top + 2;
          const mx = (cStartX + pEndX) * 0.5;
          const my = Math.min(cStartY, pEndY) + 18;
          ties.push({
            d: `M ${cStartX.toFixed(1)} ${cStartY.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${pEndX.toFixed(1)} ${pEndY.toFixed(1)}`,
          });
          knots.push({ x: cStartX, y: cStartY });
          knots.push({ x: pEndX, y: pEndY });
        }
      }
    });

    // Shared YouCode logo in the middle (column 3 bottom) tied to BOTH YouCode cards
    const sharedYC = sharedYouCodeRef.current?.getBoundingClientRect() ?? null;
    if (sharedYC) {
      const ycIndices = profile.timeline
        .map((s, idx) => (s.place === 'YouCode' && s.logo ? idx : -1))
        .filter((idx) => idx !== -1);

      ycIndices.forEach((ycIdx) => {
        const card = cardRefs.current[ycIdx]?.getBoundingClientRect() ?? null;
        if (!card) return;
        const cardCenterX = card.left - bRect.left + card.width / 2;
        const logoCenterX = sharedYC.left - bRect.left + sharedYC.width / 2;
        const fromLeft = cardCenterX < logoCenterX;

        const cStartX = fromLeft ? card.right - bRect.left - 4 : card.left - bRect.left + 4;
        const cStartY = card.top - bRect.top + card.height * 0.55;
        const pEndX = fromLeft ? sharedYC.left - bRect.left + 4 : sharedYC.right - bRect.left - 4;
        const pEndY = sharedYC.top - bRect.top + sharedYC.height / 2;
        const mx = (cStartX + pEndX) * 0.5;
        const my = Math.max(cStartY, pEndY) + 14;

        ties.push({
          d: `M ${cStartX.toFixed(1)} ${cStartY.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${pEndX.toFixed(1)} ${pEndY.toFixed(1)}`,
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
    let looseEnd: LooseEnd | null = null;

    const bubbles = profile.timeline.map((_, i) =>
      mBubbleRefs.current[i]?.getBoundingClientRect() ?? null,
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
        d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${((x1 + x2) / 2).toFixed(1)} ${((y1 + y2) / 2 + 4).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
      });
      knots.push({ x: x1, y: y1 });

      if (step.logo) {
        const photo = mPhotoRefs.current[i]?.getBoundingClientRect() ?? null;
        if (photo) {
          // Tie logo directly to the bottom edge of the Internship card
          const cx = card.left - bRect.left + 36;
          const cy = card.bottom - bRect.top - 2;
          const px = photo.left - bRect.left + photo.width / 2;
          const py = photo.top - bRect.top + 4;
          ties.push({
            d: `M ${cx.toFixed(1)} ${cy.toFixed(1)} Q ${((cx + px) / 2 + 6).toFixed(1)} ${((cy + py) / 2).toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`,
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
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(run) : null;
    if (boardRef.current) ro?.observe(boardRef.current);
    if (mobileRef.current) ro?.observe(mobileRef.current);
    window.addEventListener('resize', run);
    const t = window.setTimeout(run, 120);
    return () => {
      window.clearTimeout(t);
      ro?.disconnect();
      window.removeEventListener('resize', run);
    };
  }, [measureDesktop, measureMobile, nextRevealed]);

  const renderCard = (step: (typeof profile.timeline)[number], index: number) => {
    const tilt = TILTS[index % TILTS.length];

    if (step.isNext) {
      return (
        <div className="next-flip-scene relative mx-auto min-h-[152px] w-full max-w-[270px]">
          <div
            className="next-flip-inner min-h-[152px] w-full"
            data-flipped={nextRevealed ? 'true' : 'false'}
          >
            {/* Front face: sharp prompt with blinking blank */}
            <button
              type="button"
              onClick={() => setNextRevealed(true)}
              aria-hidden={nextRevealed}
              tabIndex={nextRevealed ? -1 : 0}
              className={[
                'next-flip-face absolute inset-0 flex w-full cursor-pointer flex-col items-center justify-center gap-2.5 rounded-sm border border-black/10 bg-[#cfe0f0] p-4 text-center text-[#1b2733] shadow-[0_14px_30px_rgba(0,0,0,0.24)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
                tilt,
              ].join(' ')}
            >
              <MetalPin className="-top-2 left-1/2 -translate-x-1/2" />
              <p className="font-display text-[clamp(17px,1.25vw,21px)] font-medium leading-snug">
                2027: I join{' '}
                <span className="blank-blink inline-block min-w-[54px] border-b-2 border-[#1b2733] align-baseline">
                  &nbsp;
                </span>
              </p>
              <span className="text-xs font-medium text-[#1b2733]/85">
                Is it your team? Pull the string
              </span>
            </button>

            {/* Back face: filled blank + button to Contact */}
            <div
              aria-hidden={!nextRevealed}
              className="next-flip-face next-flip-back relative flex min-h-[152px] w-full rotate-[1deg] flex-col items-center justify-center gap-3 rounded-sm border border-black/10 bg-[#cfe0f0] p-4 text-center text-[#1b2733] shadow-[0_14px_30px_rgba(0,0,0,0.24)]"
            >
              <MetalPin className="-top-2 left-1/2 -translate-x-1/2" />
              <p className="font-display text-[clamp(17px,1.25vw,21px)] font-medium leading-snug">
                2027: I join{' '}
                <span className="underline decoration-[#b3202a] decoration-2 underline-offset-4">
                  your team?
                </span>
              </p>
              <Link
                to="/contact"
                tabIndex={nextRevealed ? 0 : -1}
                className="inline-flex w-full items-center justify-center rounded-lg bg-[#15181D] px-3.5 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6F9F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#cfe0f0]"
              >
                Hire me and start a new experience
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return (
      <article
        className={[
          'relative mx-auto min-h-[152px] w-full max-w-[270px] overflow-visible rounded-sm border border-black/15 bg-[#f4f2ec] p-4 text-[#1c1c1f] shadow-[0_14px_30px_rgba(0,0,0,0.24)] transition-transform duration-200 hover:rotate-0 motion-reduce:transition-none dark:border-white/14 dark:bg-[#25262a] dark:text-[#f2f3f5]',
          tilt,
        ].join(' ')}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.15] mix-blend-overlay"
          style={{ backgroundImage: PAPER_GRAIN }}
        />
        <MetalPin className="-top-2 left-1/2 -translate-x-1/2" />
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
      </article>
    );
  };

  const renderPhoto = (step: (typeof profile.timeline)[number]) => {
    if (!step.logo) return null;
    const inner = (
      <>
        <MetalPin className="-top-2 left-1/2 -translate-x-1/2" />
        <img
          src={step.logo}
          alt={step.place}
          className="h-12 w-auto max-w-[164px] object-contain"
        />
      </>
    );

    const frameClasses = [
      'relative inline-flex rotate-[3deg] flex-col items-center rounded-sm border p-2.5 pb-3 shadow-[0_10px_20px_rgba(0,0,0,0.25)] transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
      step.logoDarkBg
        ? 'border-white/15 bg-[#15181D]'
        : 'border-black/10 bg-[#f6f4ef]',
    ].join(' ');

    if (step.logoUrl) {
      return (
        <a
          href={step.logoUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`Visit ${step.place}`}
          className={frameClasses}
        >
          {inner}
        </a>
      );
    }

    return <div className={frameClasses}>{inner}</div>;
  };

  return (
    <section
      aria-labelledby="work-heading"
      className="space-y-4 min-[900px]:flex min-[900px]:min-h-[calc(100vh-190px)] min-[900px]:flex-col min-[900px]:justify-center"
    >
      <EntranceItem
        as="h2"
        id="work-heading"
        index={0}
        total={2}
        className="text-xl font-bold text-fg"
      >
        {profile.sections.work}
      </EntranceItem>

      {/* HORIZONTAL BOARD (>= 900px) */}
      <div
        ref={boardRef}
        className="relative hidden min-[900px]:grid min-[900px]:grid-cols-5 min-[900px]:items-center min-[900px]:gap-x-6 min-[900px]:gap-y-9 min-[900px]:py-3"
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
              <filter id="red-string-shadow" x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#000000" floodOpacity="0.4" />
              </filter>
            </defs>
            {desktopGeom.mainSegments.map((seg, i) => (
              <RedString key={`dm-${i}`} d={seg.d} strokeWidth={4} />
            ))}
            {desktopGeom.ties.map((seg, i) => (
              <RedString key={`dt-${i}`} d={seg.d} strokeWidth={2.8} />
            ))}
            {desktopGeom.knots.map((k, i) => (
              <circle
                key={`dk-${i}`}
                cx={k.x}
                cy={k.y}
                r={4.8}
                fill="#961922"
                stroke="#e3646d"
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
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setNextRevealed(true);
                  }
                }}
              >
                <RedString
                  d={`M ${desktopGeom.looseEnd.x1.toFixed(1)} ${desktopGeom.looseEnd.y1.toFixed(1)} L ${desktopGeom.looseEnd.x2.toFixed(1)} ${desktopGeom.looseEnd.y2.toFixed(1)}`}
                  strokeWidth={3}
                />
                <circle
                  cx={desktopGeom.looseEnd.x2}
                  cy={desktopGeom.looseEnd.y2}
                  r={7.5}
                  fill="#b3202a"
                  stroke="#f4a0a6"
                  strokeWidth={1.3}
                  className="loose-knot-pulse"
                />
              </g>
            )}
          </svg>
        )}

        {/* Row 1: Top cards (indices 0, 2, 4) + GrandeCharte logo to the right of Internship card (col 4) */}
        {profile.timeline.map((step, i) => {
          const isTop = i % 2 === 0;
          const prevStep = i > 0 ? profile.timeline[i - 1] : null;
          const showPrevLogoRight = Boolean(prevStep && prevStep.logo && prevStep.place !== 'YouCode' && i % 2 === 1);

          return (
            <div key={`top-${i}`} className="relative z-10 flex min-h-[126px] flex-col items-center justify-end">
              {isTop && (
                <div
                  ref={(el) => {
                    cardRefs.current[i] = el;
                  }}
                  className="w-full"
                >
                  {renderCard(step, i)}
                </div>
              )}
              {showPrevLogoRight && prevStep && (
                <div
                  ref={(el) => {
                    photoRefs.current[i - 1] = el;
                  }}
                  className="mb-6 self-start pl-5"
                >
                  {renderPhoto(prevStep)}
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
              className="relative inline-flex min-w-[104px] items-center justify-center rounded-full border border-[#b3202a]/70 bg-card px-4 py-2 text-center text-sm font-semibold text-fg shadow-[0_6px_14px_rgba(0,0,0,0.2)]"
            >
              {step.year}
            </div>
          </div>
        ))}

        {/* Row 3: Bottom cards (indices 1, 3) + shared YouCode logo centered in column 3 */}
        {profile.timeline.map((step, i) => {
          const isTop = i % 2 === 0;
          const isSharedYouCodeSlot = i === 2;
          const youCodeStep = profile.timeline.find((s) => s.place === 'YouCode' && s.logo);

          return (
            <div key={`bot-${i}`} className="relative z-10 flex min-h-[126px] flex-col items-center justify-start gap-4">
              {!isTop && (
                <div
                  ref={(el) => {
                    cardRefs.current[i] = el;
                  }}
                  className="w-full"
                >
                  {renderCard(step, i)}
                </div>
              )}
              {isSharedYouCodeSlot && youCodeStep && (
                <div
                  ref={sharedYouCodeRef}
                  className="mt-8"
                >
                  {renderPhoto(youCodeStep)}
                </div>
              )}
              {!isTop && step.logo && step.place !== 'YouCode' && (
                <div
                  ref={(el) => {
                    photoRefs.current[i] = el;
                  }}
                >
                  {renderPhoto(step)}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* VERTICAL BOARD (< 900px) */}
      <div ref={mobileRef} className="relative space-y-8 min-[900px]:hidden">
        {mobileGeom.width > 0 && mobileGeom.height > 0 && (
          <svg
            aria-hidden="true"
            width={mobileGeom.width}
            height={mobileGeom.height}
            viewBox={`0 0 ${mobileGeom.width} ${mobileGeom.height}`}
            className="pointer-events-none absolute inset-0 z-0 overflow-visible"
          >
            {mobileGeom.mainSegments.map((seg, i) => (
              <RedString key={`mm-${i}`} d={seg.d} strokeWidth={3} />
            ))}
            {mobileGeom.ties.map((seg, i) => (
              <RedString key={`mt-${i}`} d={seg.d} strokeWidth={2.2} />
            ))}
            {mobileGeom.knots.map((k, i) => (
              <circle
                key={`mk-${i}`}
                cx={k.x}
                cy={k.y}
                r={3.6}
                fill="#961922"
                stroke="#e3646d"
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
                className="inline-flex min-w-[68px] items-center justify-center rounded-full border border-[#b3202a]/70 bg-card px-2.5 py-1 text-center text-[11px] font-semibold text-fg shadow-[0_4px_10px_rgba(0,0,0,0.18)]"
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
                {renderCard(step, i)}
              </div>
              {step.logo && (
                <div
                  ref={(el) => {
                    mPhotoRefs.current[i] = el;
                  }}
                  className="pl-2"
                >
                  {renderPhoto(step)}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

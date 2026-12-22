import { useEffect, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { Link } from 'react-router-dom';
import { EntranceItem, getEntranceDelay } from '../components/Entrance';
import { Mark } from '../components/Mark';
import { profile } from '../data/profile';

const HOME_MARK_COLOR = '#8A5A36';

const PAPER_GRAIN =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 120 120' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\")";

const STICKY_NOTES = [
  {
    label: 'React',
    bg: 'bg-[#cfe0f0]',
    pos: 'md:top-6 md:-left-6',
    tilt: '-rotate-[6deg]',
  },
  {
    label: 'NestJS',
    bg: 'bg-[#f3e1c8]',
    pos: 'md:bottom-20 md:-left-8',
    tilt: 'rotate-[5deg]',
  },
  {
    label: 'YouCode',
    bg: 'bg-[#f4f2ec]',
    pos: 'md:top-20 md:-right-6',
    tilt: 'rotate-[4deg]',
  },
];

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

function useCanDrag() {
  const [canDrag, setCanDrag] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px) and (pointer: fine)');
    setCanDrag(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setCanDrag(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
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
    <section className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-12 pt-2 md:grid-cols-[1.15fr_1fr] md:gap-10">
      {/* Left column: big headline + buttons */}
      <div className="flex flex-col items-center text-center md:items-start md:text-left">
        <EntranceItem
          as="h2"
          index={0}
          total={total}
          className="font-display text-4xl font-medium tracking-tight text-fg sm:text-5xl md:text-[56px] md:leading-[1.08]"
        >
          I build{' '}
          <Mark variant="underline" color={HOME_MARK_COLOR} appearDelay={headlineDelay}>
            web apps
          </Mark>{' '}
          that{' '}
          <Mark variant="highlight" color={HOME_MARK_COLOR} appearDelay={headlineDelay}>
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
            className="inline-flex items-center justify-center rounded-lg bg-fg px-6 py-3 text-sm font-semibold text-bg transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            See my projects
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center justify-center rounded-lg border border-border bg-transparent px-6 py-3 text-sm font-semibold text-fg transition-colors hover:border-fg/40 hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            Hire me
          </Link>
        </EntranceItem>
      </div>

      {/* Right column: hanging polaroid + 3 draggable sticky notes */}
      <EntranceItem
        index={2}
        total={total}
        className="relative mx-auto flex w-full max-w-[360px] flex-col items-center justify-center pt-6"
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
            whileDrag={canDrag ? { scale: 1.03, cursor: 'grabbing' } : undefined}
            className={[
              'relative z-10 w-[290px] rounded-sm border border-black/15 bg-[#f4f2ec] p-3.5 pb-5 text-[#1c1c1f] shadow-[0_20px_42px_rgba(0,0,0,0.3)] sm:w-[340px]',
              canDrag ? 'cursor-grab select-none' : '',
            ].join(' ')}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.12] mix-blend-overlay"
              style={{ backgroundImage: PAPER_GRAIN }}
            />
            <MetalPin className="-top-2 left-1/2 -translate-x-1/2" />
            <div className="relative overflow-hidden rounded-[2px] bg-[#dfe4ea]">
              <img
                src={profile.home.avatar ?? '/avatar.png'}
                alt={profile.name}
                draggable={false}
                className="h-auto w-full object-contain"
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
                whileDrag={canDrag ? { scale: 1.06, cursor: 'grabbing', zIndex: 40 } : undefined}
                className={[
                  'relative z-20 rounded-sm border border-black/12 px-3.5 py-2 text-[#1b2733] shadow-[0_10px_22px_rgba(0,0,0,0.22)] md:absolute',
                  note.bg,
                  note.pos,
                  note.tilt,
                  canDrag ? 'cursor-grab select-none' : '',
                ].join(' ')}
                style={{ fontFamily: '"Caveat", cursive' }}
              >
                <MetalPin className="-top-2 left-1/2 h-3 w-3 -translate-x-1/2" />
                <span className="text-xl leading-none font-semibold">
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

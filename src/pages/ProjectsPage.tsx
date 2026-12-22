import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { ArrowUpRight, Layers, Plus, Rocket, Sparkles } from 'lucide-react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { Link } from 'react-router-dom';
import {
  ENTRANCE_DURATION,
  ENTRANCE_EASE,
  EntranceItem,
  getEntranceDelay,
} from '../components/Entrance';
import { profile, type ProjectIcon, type ProjectItem } from '../data/profile';

const iconMap: Record<ProjectIcon, typeof Rocket> = {
  rocket: Rocket,
  layers: Layers,
  sparkles: Sparkles,
};

const grainBackground =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const NEW_PROJECT_GRADIENT =
  'linear-gradient(135deg, #1c1c1c 0%, #383838 55%, #111111 100%)';

const MAX_TILT = 5;

const cardClasses =
  'group relative block overflow-hidden rounded-2xl border border-border p-5 transition-colors hover:border-fg/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:p-6';

function useCanHover() {
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    setCanHover(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setCanHover(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return canHover;
}

interface CardContentProps {
  project: ProjectItem;
  isHovered?: boolean;
  darkenOpacity?: MotionValue<number>;
}

function CardContent({
  project,
  isHovered = false,
  darkenOpacity,
}: CardContentProps) {
  const Icon = iconMap[project.icon] ?? Sparkles;

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.14] mix-blend-overlay"
        style={{ backgroundImage: grainBackground }}
      />
      {darkenOpacity && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-black"
          style={{ opacity: darkenOpacity }}
        />
      )}
      <div className="relative z-10 flex items-start gap-4 sm:items-center sm:gap-6">
        <motion.div
          animate={{ scale: isHovered ? 1.12 : 1, rotate: isHovered ? -3 : 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 22 }}
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-black/25 text-white sm:h-16 sm:w-16"
        >
          <Icon className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.75} />
        </motion.div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-xl font-medium text-white sm:text-2xl">
              {project.title}
            </h3>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-white/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
              strokeWidth={1.75}
            />
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-white/85 sm:text-[15px]">
            {project.description}
          </p>
        </div>
      </div>
    </>
  );
}

interface NewProjectContentProps {
  isHovered?: boolean;
}

function NewProjectContent({ isHovered = false }: NewProjectContentProps) {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.14] mix-blend-overlay"
        style={{ backgroundImage: grainBackground }}
      />
      <div className="relative z-10 flex items-start gap-4 sm:items-center sm:gap-6">
        <motion.div
          animate={{ scale: isHovered ? 1.12 : 1, rotate: isHovered ? 6 : 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 22 }}
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white/80 sm:h-16 sm:w-16"
        >
          <Plus className="h-7 w-7 sm:h-8 sm:w-8" strokeWidth={1.75} />
        </motion.div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-xl font-medium text-white sm:text-2xl">
              New Project
            </h3>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-white/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
              strokeWidth={1.75}
            />
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-white/85 sm:text-[15px]">
            I&apos;m always exploring new ideas.
          </p>
          <p className="mt-1 text-xs font-medium text-white/70">
            Let&apos;s connect
          </p>
        </div>
      </div>
    </>
  );
}

interface StackingSlotProps {
  to: string;
  gradient: string;
  index: number;
  total: number;
  entranceIndex: number;
  totalEntranceItems: number;
  progress: MotionValue<number>;
  canHover: boolean;
  children: (state: {
    isHovered: boolean;
    darkenOpacity: MotionValue<number>;
  }) => ReactNode;
}

function StackingSlot({
  to,
  gradient,
  index,
  total,
  entranceIndex,
  totalEntranceItems,
  progress,
  canHover,
  children,
}: StackingSlotProps) {
  const isLast = index === total - 1;
  const rangeStart = total > 1 ? index / total : 0;
  const rangeEnd = total > 1 ? (index + 1) / total : 1;

  const scrollScale = useTransform(
    progress,
    [rangeStart, rangeEnd],
    isLast ? [1, 1] : [1, 0.92],
  );
  const darkenOpacity = useTransform(
    progress,
    [rangeStart, rangeEnd],
    isLast ? [0, 0] : [0, 0.42],
  );

  const [isHovered, setIsHovered] = useState(false);
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawHoverScale = useMotionValue(1);

  const rotateX = useSpring(rawRotateX, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(rawRotateY, { stiffness: 260, damping: 24 });
  const hoverScale = useSpring(rawHoverScale, { stiffness: 280, damping: 24 });

  const handleMouseEnter = () => {
    if (!canHover) return;
    setIsHovered(true);
    rawHoverScale.set(1.03);
  };

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!canHover) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    rawRotateX.set(-y * MAX_TILT * 2);
    rawRotateY.set(x * MAX_TILT * 2);
  };

  const handleMouseLeave = () => {
    if (!canHover) return;
    setIsHovered(false);
    rawHoverScale.set(1);
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  const entranceDelay = getEntranceDelay(entranceIndex, totalEntranceItems);

  // Sticky wrapper carries NO transforms
  return (
    <div
      className="sticky"
      style={{
        top: `${140 + index * 16}px`,
        zIndex: index + 1,
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }}
        animate={{
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          transitionEnd: { filter: 'none' },
        }}
        transition={{
          duration: ENTRANCE_DURATION,
          delay: entranceDelay,
          ease: ENTRANCE_EASE,
        }}
      >
        <motion.div style={{ scale: scrollScale, transformOrigin: 'center top' }}>
          <motion.div
            onMouseEnter={handleMouseEnter}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={
              canHover
                ? {
                    scale: hoverScale,
                    rotateX,
                    rotateY,
                    transformPerspective: 900,
                  }
                : undefined
            }
          >
            <Link to={to} className={cardClasses} style={{ background: gradient }}>
              {children({ isHovered, darkenOpacity })}
            </Link>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}

export function ProjectsPage() {
  const prefersReducedMotion = useReducedMotion();
  const canHover = useCanHover();
  const stackRef = useRef<HTMLDivElement | null>(null);
  const totalCards = profile.projects.length + 1;
  const totalEntranceItems = 1 + totalCards;

  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: ['start 140px', 'end end'],
  });

  useEffect(() => {
    document.title = `${profile.name} — ${profile.sections.projects}`;
  }, []);

  if (prefersReducedMotion) {
    return (
      <section aria-labelledby="projects-heading" className="space-y-6">
        <h2 id="projects-heading" className="text-xl font-bold text-fg">
          {profile.sections.projects}
        </h2>
        <div className="flex flex-col gap-5">
          {profile.projects.map((project) => (
            <Link
              key={project.slug}
              to={`/projects/${project.slug}`}
              className={cardClasses}
              style={{ background: project.gradient }}
            >
              <CardContent project={project} />
            </Link>
          ))}
          <Link
            to="/contact"
            className={cardClasses}
            style={{ background: NEW_PROJECT_GRADIENT }}
          >
            <NewProjectContent />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="projects-heading" className="space-y-6">
      <EntranceItem
        as="h2"
        id="projects-heading"
        index={0}
        total={totalEntranceItems}
        className="text-xl font-bold text-fg"
      >
        {profile.sections.projects}
      </EntranceItem>

      <div ref={stackRef} className="flex flex-col gap-20 pb-[42vh]">
        {profile.projects.map((project, index) => {
          const entranceIndex = index + 1;
          return (
            <StackingSlot
              key={project.slug}
              to={`/projects/${project.slug}`}
              gradient={project.gradient}
              index={index}
              total={totalCards}
              entranceIndex={entranceIndex}
              totalEntranceItems={totalEntranceItems}
              progress={scrollYProgress}
              canHover={canHover}
            >
              {({ isHovered, darkenOpacity }) => (
                <CardContent
                  project={project}
                  isHovered={isHovered}
                  darkenOpacity={darkenOpacity}
                />
              )}
            </StackingSlot>
          );
        })}

        <StackingSlot
          to="/contact"
          gradient={NEW_PROJECT_GRADIENT}
          index={profile.projects.length}
          total={totalCards}
          entranceIndex={profile.projects.length + 1}
          totalEntranceItems={totalEntranceItems}
          progress={scrollYProgress}
          canHover={canHover}
        >
          {({ isHovered }) => <NewProjectContent isHovered={isHovered} />}
        </StackingSlot>
      </div>
    </section>
  );
}

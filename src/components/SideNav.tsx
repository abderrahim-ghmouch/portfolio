import { useEffect, useRef, useState } from 'react';
import { Briefcase, CircleUserRound, Folder, Home, Send } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { NavLink, useLocation } from 'react-router-dom';
import { ENTRANCE_DURATION, ENTRANCE_EASE } from './Entrance';

const navItems = [
  { to: '/projects', label: 'Projects', icon: Folder },
  { to: '/about', label: 'About', icon: CircleUserRound },
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/work', label: 'Work', icon: Briefcase },
  { to: '/contact', label: 'Contact', icon: Send },
];

const SLOT_STEP = 48; // 40px button + 8px gap
const DOCK_SPRING = { stiffness: 200, damping: 22, mass: 0.6 };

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

function isRouteActive(pathname: string, to: string, end?: boolean) {
  if (end) return pathname === to;
  return pathname === to || pathname.startsWith(`${to}/`);
}

interface DockItemProps {
  to: string;
  label: string;
  icon: typeof Home;
  mouseY: MotionValue<number>;
  enableDock: boolean;
  canHover: boolean;
  prefersReducedMotion: boolean;
  isHighlighted: boolean;
  isHovered: boolean;
  onHover: (to: string) => void;
}

function DockItem({
  to,
  label,
  icon: Icon,
  mouseY,
  enableDock,
  canHover,
  prefersReducedMotion,
  isHighlighted,
  isHovered,
  onHover,
}: DockItemProps) {
  const itemRef = useRef<HTMLDivElement | null>(null);

  const distance = useTransform(mouseY, (val) => {
    if (!enableDock || !Number.isFinite(val)) return Infinity;
    const rect = itemRef.current?.getBoundingClientRect();
    if (!rect) return Infinity;
    return Math.abs(val - (rect.top + rect.height / 2));
  });

  const targetScale = useTransform(
    distance,
    [0, SLOT_STEP, SLOT_STEP * 2, SLOT_STEP * 3],
    [1.35, 1.18, 1.06, 1],
  );

  const scale = useSpring(targetScale, DOCK_SPRING);

  const highlightTransition = prefersReducedMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 380, damping: 32, mass: 0.7 };

  return (
    <div ref={itemRef} className="relative flex items-center justify-center">
      <motion.div
        style={
          enableDock
            ? {
                scale,
                transformOrigin: 'center center',
                zIndex: isHovered ? 30 : isHighlighted ? 20 : 10,
              }
            : undefined
        }
        className="relative"
      >
        <NavLink
          to={to}
          end={to === '/'}
          aria-label={label}
          onMouseEnter={() => canHover && onHover(to)}
          onFocus={() => onHover(to)}
          className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          {isHighlighted && (
            <motion.span
              layoutId={prefersReducedMotion ? undefined : 'side-nav-highlight'}
              transition={highlightTransition}
              className="absolute inset-0 rounded-full border border-black/15 bg-[#f4f4f5] transition-[background-color,color,border-color] duration-200 ease-out dark:border-transparent dark:bg-white"
            />
          )}

          <span
            className={[
              'relative z-10 flex items-center justify-center transition-[color,background-color] duration-200 ease-out',
              isHighlighted ? 'text-[#111111]' : 'text-fg/80',
            ].join(' ')}
          >
            <Icon className="h-[19px] w-[19px]" strokeWidth={1.75} />
          </span>

          <AnimatePresence>
            {canHover && isHovered && (
              <motion.span
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: -4 }
                }
                animate={{ opacity: 1, x: 0 }}
                exit={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -4 }
                }
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { duration: 0.16, ease: 'easeOut' }
                }
                className="pointer-events-none absolute left-full ml-3 hidden whitespace-nowrap rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-medium text-fg md:block"
              >
                {label}
              </motion.span>
            )}
          </AnimatePresence>
        </NavLink>
      </motion.div>
    </div>
  );
}

export function SideNav() {
  const { pathname } = useLocation();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const canHover = useCanHover();
  const [isDesktop, setIsDesktop] = useState(false);
  const [activeHover, setActiveHover] = useState<string | null>(null);
  const mouseY = useMotionValue(Infinity);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    setIsDesktop(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setIsDesktop(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const enableDock = canHover && isDesktop && !prefersReducedMotion;

  const highlightedTo =
    activeHover ??
    navItems.find((item) => isRouteActive(pathname, item.to, item.end))?.to ??
    null;

  return (
    <div className="fixed bottom-5 left-1/2 z-20 -translate-x-1/2 md:bottom-auto md:left-6 md:top-1/2 md:translate-x-0 md:-translate-y-1/2">
      <motion.nav
        aria-label="Primary"
        initial={
          prefersReducedMotion
            ? false
            : { opacity: 0, y: 16, filter: 'blur(6px)' }
        }
        animate={{
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          transitionEnd: { filter: 'none' },
        }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { duration: ENTRANCE_DURATION, delay: 0.08, ease: ENTRANCE_EASE }
        }
        onMouseMove={(event) => {
          if (enableDock) mouseY.set(event.clientY);
        }}
        onMouseLeave={() => {
          mouseY.set(Infinity);
          setActiveHover(null);
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            mouseY.set(Infinity);
            setActiveHover(null);
          }
        }}
        className="relative flex flex-row items-center gap-1.5 rounded-2xl border border-border bg-surface/90 p-2 backdrop-blur-sm md:flex-col md:gap-2 md:rounded-2xl md:p-2.5"
      >
        {navItems.map(({ to, label, icon }) => (
          <DockItem
            key={to}
            to={to}
            label={label}
            icon={icon}
            mouseY={mouseY}
            enableDock={enableDock}
            canHover={canHover}
            prefersReducedMotion={prefersReducedMotion}
            isHighlighted={highlightedTo === to}
            isHovered={activeHover === to}
            onHover={setActiveHover}
          />
        ))}
      </motion.nav>
    </div>
  );
}

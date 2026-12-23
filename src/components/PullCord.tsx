import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { playThunder } from '../utils/soundManager';

type Theme = 'light' | 'dark';

const SIZE = 112;
const MARGIN = 8;
const DRAG_CLICK_THRESHOLD = 8;
const FRICTION = 0.965;
const BOUNCE = 0.72;

const Mjolnir3D = lazy(() =>
  import('./Mjolnir3D').then((m) => ({ default: m.Mjolnir3D })),
);

function getCurrentTheme(): Theme {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

function applyTheme(next: Theme) {
  document.documentElement.dataset.theme = next;
  document.documentElement.classList.toggle('dark', next === 'dark');
  document.documentElement.style.colorScheme = next;
  try {
    localStorage.setItem('theme', next);
  } catch {
    // Ignore storage errors
  }
}

function getInitialPos() {
  if (typeof window === 'undefined') return { x: 0, y: MARGIN };
  return {
    x: Math.max(MARGIN, window.innerWidth - SIZE - 16),
    y: MARGIN,
  };
}

export function PullCord() {
  const [theme, setTheme] = useState<Theme>(getCurrentTheme);
  const [striking, setStriking] = useState(false);

  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const strikeTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  const posRef = useRef(getInitialPos());
  const velRef = useRef({ vx: 0, vy: 0 });
  const dragRef = useRef({
    active: false,
    pointerId: -1,
    offsetX: 0,
    offsetY: 0,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    moved: false,
  });

  const applyPos = useCallback((x: number, y: number) => {
    const el = buttonRef.current;
    if (!el) return;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  }, []);

  const triggerStrikeFlash = useCallback((duration = 540, soundIntensity = 1) => {
    playThunder(soundIntensity);
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) return;

    setStriking(true);
    if (strikeTimerRef.current !== null) {
      window.clearTimeout(strikeTimerRef.current);
    }
    strikeTimerRef.current = window.setTimeout(() => {
      setStriking(false);
      strikeTimerRef.current = null;
    }, duration);
  }, []);

  const stopPhysics = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startPhysics = useCallback(() => {
    stopPhysics();
    let lastFrame = performance.now();

    const step = (now: number) => {
      if (dragRef.current.active) {
        rafRef.current = null;
        return;
      }

      const dt = Math.min(32, Math.max(8, now - lastFrame)) / 16.67;
      lastFrame = now;

      let { x, y } = posRef.current;
      let { vx, vy } = velRef.current;

      x += vx * dt;
      y += vy * dt;

      const maxX = Math.max(MARGIN, window.innerWidth - SIZE - MARGIN);
      const maxY = Math.max(MARGIN, window.innerHeight - SIZE - MARGIN);

      let bouncedSpeed = 0;
      if (x < MARGIN) {
        x = MARGIN;
        bouncedSpeed = Math.max(bouncedSpeed, Math.abs(vx));
        vx = -vx * BOUNCE;
      } else if (x > maxX) {
        x = maxX;
        bouncedSpeed = Math.max(bouncedSpeed, Math.abs(vx));
        vx = -vx * BOUNCE;
      }

      if (y < MARGIN) {
        y = MARGIN;
        bouncedSpeed = Math.max(bouncedSpeed, Math.abs(vy));
        vy = -vy * BOUNCE;
      } else if (y > maxY) {
        y = maxY;
        bouncedSpeed = Math.max(bouncedSpeed, Math.abs(vy));
        vy = -vy * BOUNCE;
      }

      if (bouncedSpeed > 5.5) {
        triggerStrikeFlash(420, Math.min(1, bouncedSpeed / 22));
      }

      const damping = Math.pow(FRICTION, dt);
      vx *= damping;
      vy *= damping;

      posRef.current = { x, y };
      velRef.current = { vx, vy };
      applyPos(x, y);

      if (Math.hypot(vx, vy) > 0.15) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        velRef.current = { vx: 0, vy: 0 };
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [applyPos, stopPhysics, triggerStrikeFlash]);

  useEffect(() => {
    applyPos(posRef.current.x, posRef.current.y);

    const onResize = () => {
      const maxX = Math.max(MARGIN, window.innerWidth - SIZE - MARGIN);
      const maxY = Math.max(MARGIN, window.innerHeight - SIZE - MARGIN);
      posRef.current = {
        x: Math.min(Math.max(MARGIN, posRef.current.x), maxX),
        y: Math.min(Math.max(MARGIN, posRef.current.y), maxY),
      };
      applyPos(posRef.current.x, posRef.current.y);
    };

    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      stopPhysics();
      if (strikeTimerRef.current !== null) {
        window.clearTimeout(strikeTimerRef.current);
      }
    };
  }, [applyPos, stopPhysics]);

  const toggleTheme = (clientX: number, clientY: number) => {
    const next: Theme = getCurrentTheme() === 'dark' ? 'light' : 'dark';
    const endRadius = Math.hypot(
      Math.max(clientX, window.innerWidth - clientX),
      Math.max(clientY, window.innerHeight - clientY),
    );
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    triggerStrikeFlash(540, 1);

    const supportsViewTransition =
      typeof document.startViewTransition === 'function';

    if (!supportsViewTransition || prefersReducedMotion) {
      applyTheme(next);
      setTheme(next);
      return;
    }

    const transition = document.startViewTransition(() => {
      applyTheme(next);
      setTheme(next);
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${clientX}px ${clientY}px)`,
              `circle(${endRadius}px at ${clientX}px ${clientY}px)`,
            ],
          },
          {
            duration: 520,
            easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
            pseudoElement: '::view-transition-new(root)',
          },
        );
      })
      .catch(() => {
        // Ignore aborted view transitions
      });
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    stopPhysics();
    velRef.current = { vx: 0, vy: 0 };

    const { x, y } = posRef.current;
    dragRef.current = {
      active: true,
      pointerId: event.pointerId,
      offsetX: event.clientX - x,
      offsetY: event.clientY - y,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      lastTime: performance.now(),
      moved: false,
    };

    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Ignore capture errors
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== event.pointerId) return;

    const totalDist = Math.hypot(
      event.clientX - d.startX,
      event.clientY - d.startY,
    );
    if (totalDist > DRAG_CLICK_THRESHOLD) {
      d.moved = true;
    }

    const now = performance.now();
    const dt = Math.max(8, now - d.lastTime);
    const instVx = ((event.clientX - d.lastX) / dt) * 16.67;
    const instVy = ((event.clientY - d.lastY) / dt) * 16.67;

    // Smooth throw velocity
    velRef.current.vx = velRef.current.vx * 0.4 + instVx * 0.6;
    velRef.current.vy = velRef.current.vy * 0.4 + instVy * 0.6;

    d.lastX = event.clientX;
    d.lastY = event.clientY;
    d.lastTime = now;

    const maxX = Math.max(MARGIN, window.innerWidth - SIZE - MARGIN);
    const maxY = Math.max(MARGIN, window.innerHeight - SIZE - MARGIN);
    const nx = Math.min(Math.max(MARGIN, event.clientX - d.offsetX), maxX);
    const ny = Math.min(Math.max(MARGIN, event.clientY - d.offsetY), maxY);

    posRef.current = { x: nx, y: ny };
    applyPos(nx, ny);
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== event.pointerId) return;
    d.active = false;

    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore release errors
    }

    if (!d.moved) {
      const x = event.clientX || posRef.current.x + SIZE / 2;
      const y = event.clientY || posRef.current.y + SIZE / 2;
      toggleTheme(x, y);
      return;
    }

    const speed = Math.hypot(velRef.current.vx, velRef.current.vy);
    if (speed > 28) {
      const scale = 28 / speed;
      velRef.current.vx *= scale;
      velRef.current.vy *= scale;
    }

    if (speed > 1.2) {
      if (speed > 9) {
        triggerStrikeFlash(380, Math.min(0.85, speed / 26));
      }
      startPhysics();
    }
  };

  const isDark = theme === 'dark';

  return (
    <button
      ref={buttonRef}
      type="button"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleTheme(posRef.current.x + SIZE / 2, posRef.current.y + SIZE / 2);
        }
      }}
      data-striking={striking ? 'true' : 'false'}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={
        isDark
          ? 'Click Mjölnir for light mode — or drag & throw it'
          : 'Click Mjölnir for dark mode — or drag & throw it'
      }
      className="mjolnir-3d-trigger fixed top-0 left-0 z-40 flex h-[112px] w-[112px] cursor-grab touch-none select-none items-center justify-center rounded-full bg-transparent active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
      style={{ willChange: 'transform' }}
    >
      {/* Yellow electric arcs flashing around the 3D hammer on strike or throw bounce */}
      <svg
        aria-hidden="true"
        viewBox="0 0 112 112"
        className="mjolnir-arcs pointer-events-none absolute -inset-2 h-[calc(100%+16px)] w-[calc(100%+16px)] overflow-visible"
        fill="none"
      >
        <path
          d="M56 4 L49 20 L61 22 L51 37"
          stroke={isDark ? '#fef08a' : '#ca8a04'}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M8 42 L25 46 L21 56 L36 58"
          stroke={isDark ? '#facc15' : '#ca8a04'}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M104 38 L86 44 L90 54 L76 57"
          stroke={isDark ? '#facc15' : '#ca8a04'}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24 94 L35 79 L29 74 L41 66"
          stroke={isDark ? '#fef08a' : '#eab308'}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M88 94 L77 79 L83 74 L71 67"
          stroke={isDark ? '#fef08a' : '#eab308'}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <Suspense fallback={null}>
        <Mjolnir3D isDark={isDark} striking={striking} />
      </Suspense>
    </button>
  );
}

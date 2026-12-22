import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

type Theme = 'light' | 'dark';

const POINT_COUNT = 14;
const SEGMENT_LENGTH = 10.5;
const GRAVITY = 0.08;
const DAMPING = 0.89;
const CONSTRAINT_ITERS = 3;
const CONSTRAINT_STIFFNESS = 0.62;
const PULL_THRESHOLD = 30;
const CLICK_MOVE_TOLERANCE = 6;
const KNOB_RADIUS = 10.5;
const BEAD_RADIUS = 3.6;
const CANVAS_WIDTH = 280;
const CANVAS_HEIGHT = 340;
const ANCHOR_X = CANVAS_WIDTH - 48;
const ANCHOR_Y = 0;

interface VerletPoint {
  x: number;
  y: number;
  px: number;
  py: number;
  mass: number;
  pinned?: boolean;
}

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

function createPoints(): VerletPoint[] {
  return Array.from({ length: POINT_COUNT }, (_, i) => {
    const x = ANCHOR_X;
    const y = ANCHOR_Y + i * SEGMENT_LENGTH;
    return {
      x,
      y,
      px: x,
      py: y,
      mass: i === POINT_COUNT - 1 ? 3.2 : 1,
      pinned: i === 0,
    };
  });
}

export function PullCord() {
  const [theme, setTheme] = useState<Theme>(getCurrentTheme);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const pointsRef = useRef<VerletPoint[]>(createPoints());

  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startClientX: number;
    startClientY: number;
    startKnobY: number;
    toggled: boolean;
    moved: boolean;
  }>({
    active: false,
    pointerId: null,
    startClientX: 0,
    startClientY: 0,
    startKnobY: 0,
    toggled: false,
    moved: false,
  });

  const themeRef = useRef<Theme>(theme);
  themeRef.current = theme;

  const toggleThemeFromKnob = (clientX: number, clientY: number) => {
    const next: Theme = getCurrentTheme() === 'dark' ? 'light' : 'dark';
    const endRadius = Math.hypot(
      Math.max(clientX, window.innerWidth - clientX),
      Math.max(clientY, window.innerHeight - clientY),
    );
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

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
            duration: 450,
            easing: 'ease-in-out',
            pseudoElement: '::view-transition-new(root)',
          },
        );
      })
      .catch(() => {});
  };

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setTheme(getCurrentTheme());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = CANVAS_WIDTH * dpr;
    canvas.height = CANVAS_HEIGHT * dpr;
    canvas.style.width = `${CANVAS_WIDTH}px`;
    canvas.style.height = `${CANVAS_HEIGHT}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const positionButton = (knob: VerletPoint) => {
      const btn = buttonRef.current;
      if (!btn) return;
      btn.style.transform = `translate3d(${knob.x - 22}px, ${knob.y - 22}px, 0)`;
    };

    const draw = () => {
      const pts = pointsRef.current;
      const isDark = themeRef.current === 'dark';
      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Draw cord line subtly connecting beads
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.strokeStyle = isDark
        ? 'rgba(138, 106, 80, 0.45)'
        : 'rgba(26, 23, 22, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Draw beads along the chain
      for (let i = 1; i < pts.length - 1; i++) {
        const p = pts[i];
        ctx.beginPath();
        ctx.arc(p.x, p.y, BEAD_RADIUS, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? '#8A6A50' : '#1A1716';
        ctx.fill();
      }

      // Draw brown knob with small lighter highlight
      const knob = pts[pts.length - 1];
      ctx.save();
      ctx.shadowColor = isDark
        ? 'rgba(0, 0, 0, 0.45)'
        : 'rgba(26, 23, 22, 0.25)';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(knob.x, knob.y, KNOB_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = '#7A4E2D';
      ctx.fill();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(
        knob.x - KNOB_RADIUS * 0.3,
        knob.y - KNOB_RADIUS * 0.32,
        KNOB_RADIUS * 0.24,
        0,
        Math.PI * 2,
      );
      ctx.fillStyle = 'rgba(235, 200, 168, 0.48)';
      ctx.fill();

      positionButton(knob);
    };

    if (prefersReducedMotion) {
      pointsRef.current = createPoints();
      draw();
      return;
    }

    let rafId: number | null = null;
    let isHidden = document.hidden;

    const step = () => {
      if (isHidden) {
        rafId = null;
        return;
      }

      const pts = pointsRef.current;

      for (let i = 1; i < pts.length; i++) {
        const p = pts[i];
        if (dragRef.current.active && i === pts.length - 1) continue;

        const vx = (p.x - p.px) * DAMPING;
        const vy = (p.y - p.py) * DAMPING;
        p.px = p.x;
        p.py = p.y;
        p.x += vx;
        p.y += vy + GRAVITY;
      }

      // Distance constraints
      for (let iter = 0; iter < CONSTRAINT_ITERS; iter++) {
        pts[0].x = ANCHOR_X;
        pts[0].y = ANCHOR_Y;

        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i];
          const b = pts[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.0001;
          const diff = ((dist - SEGMENT_LENGTH) / dist) * CONSTRAINT_STIFFNESS;

          const aFixed = Boolean(a.pinned);
          const bFixed = dragRef.current.active && i + 1 === pts.length - 1;

          if (aFixed && !bFixed) {
            b.x -= dx * diff;
            b.y -= dy * diff;
          } else if (!aFixed && bFixed) {
            a.x += dx * diff;
            a.y += dy * diff;
          } else if (!aFixed && !bFixed) {
            const totalMass = a.mass + b.mass;
            const ratioA = b.mass / totalMass;
            const ratioB = a.mass / totalMass;
            a.x += dx * diff * ratioA;
            a.y += dy * diff * ratioA;
            b.x -= dx * diff * ratioB;
            b.y -= dy * diff * ratioB;
          }
        }
      }

      draw();
      rafId = requestAnimationFrame(step);
    };

    const startLoop = () => {
      if (!isHidden && rafId === null) {
        rafId = requestAnimationFrame(step);
      }
    };

    const handleVisibility = () => {
      isHidden = document.hidden;
      if (isHidden && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else {
        startLoop();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    startLoop();

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    const pts = pointsRef.current;
    const knob = pts[pts.length - 1];
    dragRef.current = {
      active: true,
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startKnobY: knob.y,
      toggled: false,
      moved: false,
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const pts = pointsRef.current;
    const knob = pts[pts.length - 1];

    const moveDist = Math.hypot(
      event.clientX - drag.startClientX,
      event.clientY - drag.startClientY,
    );
    if (moveDist > CLICK_MOVE_TOLERANCE) {
      drag.moved = true;
    }

    const nx = Math.max(16, Math.min(CANVAS_WIDTH - 16, event.clientX - rect.left));
    const ny = Math.max(16, Math.min(CANVAS_HEIGHT - 16, event.clientY - rect.top));
    knob.px = knob.x;
    knob.py = knob.y;
    knob.x = nx;
    knob.y = ny;

    const pullDistance = event.clientY - drag.startClientY;
    if (!drag.toggled && pullDistance > PULL_THRESHOLD) {
      drag.toggled = true;
      toggleThemeFromKnob(event.clientX, event.clientY);
    }
  };

  const endDrag = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    drag.active = false;
    drag.pointerId = null;
  };

  const handleClick = () => {
    const drag = dragRef.current;
    if (drag.toggled || drag.moved) {
      drag.toggled = false;
      drag.moved = false;
      return;
    }
    const btn = buttonRef.current;
    const rect = btn?.getBoundingClientRect();
    const cx = rect ? rect.left + rect.width / 2 : window.innerWidth - 36;
    const cy = rect ? rect.top + rect.height / 2 : 100;
    toggleThemeFromKnob(cx, cy);
  };

  return (
    <div
      className="pointer-events-none fixed top-0 right-0 z-30"
      style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none block"
      />
      <button
        ref={buttonRef}
        type="button"
        onClick={handleClick}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        aria-label={
          theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
        }
        title={theme === 'dark' ? 'Pull or click for light mode' : 'Pull or click for dark mode'}
        className="pointer-events-auto absolute top-0 left-0 h-11 w-11 cursor-grab touch-none rounded-full bg-transparent opacity-0 active:cursor-grabbing focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
      />
    </div>
  );
}

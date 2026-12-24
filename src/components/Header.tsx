import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { startElectricVibration, stopElectricVibration } from '../utils/soundManager';
import { EntranceItem } from './Entrance';

interface HeaderProps {
  name: string;
  title: string;
  flashKey?: string | number;
}

interface Point {
  x: number;
  y: number;
}

interface Bolt {
  segments: Point[][];
  alpha: number;
  nextRegen: number;
}

const PAD_X = 64;
const PAD_Y = 44;
const BOLT_COUNT = 7;

function midpointDisplace(
  a: Point,
  b: Point,
  depth: number,
  displacement: number,
): Point[] {
  if (depth === 0) return [a, b];
  const mx = (a.x + b.x) * 0.5;
  const my = (a.y + b.y) * 0.5;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const offset = (Math.random() - 0.5) * 2 * displacement;
  const mid: Point = {
    x: mx + (-dy / len) * offset,
    y: my + (dx / len) * offset,
  };
  const left = midpointDisplace(a, mid, depth - 1, displacement * 0.58);
  const right = midpointDisplace(mid, b, depth - 1, displacement * 0.58);
  return left.slice(0, -1).concat(right);
}

function buildCircuitBolt(w: number, h: number): Bolt {
  const innerX = PAD_X;
  const innerY = PAD_Y;
  const innerW = Math.max(40, w - PAD_X * 2);
  const innerH = Math.max(24, h - PAD_Y * 2);

  // Start on the text edge and arc outward like electricity escaping a circuit
  const side = Math.random();
  let start: Point;
  let end: Point;

  if (side < 0.42) {
    // Top edge upward arcs
    const sx = innerX + Math.random() * innerW;
    start = { x: sx, y: innerY + 6 + Math.random() * 10 };
    end = {
      x: sx + (Math.random() - 0.5) * 58,
      y: Math.max(6, start.y - (20 + Math.random() * 24)),
    };
  } else if (side < 0.78) {
    // Bottom edge downward arcs
    const sx = innerX + Math.random() * innerW;
    start = { x: sx, y: innerY + innerH - 6 - Math.random() * 10 };
    end = {
      x: sx + (Math.random() - 0.5) * 58,
      y: Math.min(h - 6, start.y + (18 + Math.random() * 22)),
    };
  } else if (side < 0.89) {
    // Left edge arc
    const sy = innerY + Math.random() * innerH;
    start = { x: innerX + 6, y: sy };
    end = {
      x: Math.max(6, start.x - (26 + Math.random() * 32)),
      y: sy + (Math.random() - 0.5) * 32,
    };
  } else {
    // Right edge arc
    const sy = innerY + Math.random() * innerH;
    start = { x: innerX + innerW - 6, y: sy };
    end = {
      x: Math.min(w - 6, start.x + (26 + Math.random() * 32)),
      y: sy + (Math.random() - 0.5) * 32,
    };
  }

  const main = midpointDisplace(start, end, 3, 8.5);
  const segments: Point[][] = [main];

  // Occasional small fork jumping off the main arc
  if (Math.random() > 0.35 && main.length > 4) {
    const forkIdx = 2 + Math.floor(Math.random() * (main.length - 3));
    const origin = main[forkIdx];
    const forkEnd: Point = {
      x: origin.x + (Math.random() - 0.5) * 34,
      y: origin.y + (Math.random() - 0.5) * 28,
    };
    segments.push(midpointDisplace(origin, forkEnd, 2, 5.5));
  }

  return {
    segments,
    alpha: 0.7 + Math.random() * 0.3,
    nextRegen: performance.now() + 75 + Math.random() * 65,
  };
}

function drawPolyline(ctx: CanvasRenderingContext2D, pts: Point[]) {
  if (pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.stroke();
}

function renderSegmentedName(name: string) {
  const parts: Array<{ text: string; className?: string }> = [];
  const tokens: Array<{ match: string; className: string }> = [
    { match: 'rr', className: 'fluorescent-group fluorescent-rr' },
    { match: 'Ghmouch', className: 'fluorescent-group fluorescent-ghmouch' },
  ];

  let remaining = name;
  while (remaining.length > 0) {
    let earliestIdx = -1;
    let earliestToken: (typeof tokens)[number] | null = null;

    for (const token of tokens) {
      const idx = remaining.indexOf(token.match);
      if (idx !== -1 && (earliestIdx === -1 || idx < earliestIdx)) {
        earliestIdx = idx;
        earliestToken = token;
      }
    }

    if (earliestIdx === -1 || !earliestToken) {
      parts.push({ text: remaining });
      break;
    }

    if (earliestIdx > 0) {
      parts.push({ text: remaining.slice(0, earliestIdx) });
    }
    parts.push({
      text: earliestToken.match,
      className: earliestToken.className,
    });
    remaining = remaining.slice(earliestIdx + earliestToken.match.length);
  }

  let charCursor = 0;
  const startDelay = 0.5;
  const perCharStep = 0.085;

  return parts.map((part, idx) => {
    const chars = Array.from(part.text).map((char, cIdx) => {
      const delay = startDelay + charCursor * perCharStep;
      charCursor += 1;
      if (char === ' ') {
        return (
          <span key={`sp-${idx}-${cIdx}`} className="inline-block w-[0.28em]">
            &nbsp;
          </span>
        );
      }
      return (
        <span
          key={`ch-${idx}-${cIdx}`}
          className="name-letter-reveal"
          style={{ animationDelay: `${delay.toFixed(3)}s` }}
        >
          {char}
        </span>
      );
    });

    return part.className ? (
      <span key={idx} className={part.className}>
        {chars}
      </span>
    ) : (
      <span key={idx}>{chars}</span>
    );
  });
}

export function Header({ name, title, flashKey }: HeaderProps) {
  const isWork = false;
  void isWork;
  const wrapRef = useRef<HTMLAnchorElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const litRef = useRef(false);
  const opacityRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const boltsRef = useRef<Bolt[]>([]);
  const lastFrameRef = useRef(0);

  const [lit, setLit] = useState(false);
  const [burstCount, setBurstCount] = useState(0);
  const isFirstFlashRef = useRef(true);
  litRef.current = lit;

  // Opening yellow lightning flash on mount, and re-flash whenever page changes (name stays rendered)
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReduced) return;

    if (isFirstFlashRef.current) {
      isFirstFlashRef.current = false;
    } else {
      setBurstCount((c) => c + 1);
    }

    // Regenerate fresh lightning bolts and flash immediately
    boltsRef.current = [];
    opacityRef.current = 1;
    setLit(true);
    const timer = window.setTimeout(() => {
      setLit(false);
    }, 820);
    return () => window.clearTimeout(timer);
  }, [flashKey]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReduced) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      opacityRef.current = 0;
      return;
    }

    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cachedW = 0;
    let cachedH = 0;

    const sizeCanvas = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = rect.width + PAD_X * 2;
      const ch = rect.height + PAD_Y * 2;
      cachedW = cw;
      cachedH = ch;
      canvas.width = Math.max(1, Math.round(cw * dpr));
      canvas.height = Math.max(1, Math.round(ch * dpr));
      canvas.style.width = `${cw}px`;
      canvas.style.height = `${ch}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { cw, ch };
    };

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => sizeCanvas())
        : null;
    ro?.observe(wrap);

    const renderFrame = (now: number) => {
      const dt = Math.min(64, Math.max(0, now - (lastFrameRef.current || now)));
      lastFrameRef.current = now;

      const target = litRef.current ? 1 : 0;
      if (target > opacityRef.current) {
        opacityRef.current = Math.min(1, opacityRef.current + dt / 100);
      } else if (target < opacityRef.current) {
        opacityRef.current = Math.max(0, opacityRef.current - dt / 260);
      }

      const cw = cachedW;
      const ch = cachedH;

      ctx.clearRect(0, 0, cw, ch);

      const globalAlpha = opacityRef.current;
      if (globalAlpha > 0.01 && !document.hidden) {
        if (boltsRef.current.length !== BOLT_COUNT) {
          boltsRef.current = Array.from({ length: BOLT_COUNT }, (_, i) => {
            const b = buildCircuitBolt(cw, ch);
            b.nextRegen = now + (i * 95) / BOLT_COUNT;
            return b;
          });
        }

        for (let i = 0; i < boltsRef.current.length; i++) {
          if (now >= boltsRef.current[i].nextRegen) {
            boltsRef.current[i] = buildCircuitBolt(cw, ch);
          }
        }

        const isDark = document.documentElement.dataset.theme !== 'light';
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (const bolt of boltsRef.current) {
          const a = bolt.alpha * globalAlpha;

          // Subtle outer electric glow
          ctx.shadowColor = isDark ? '#facc15' : '#ca8a04';
          ctx.shadowBlur = isDark ? 14 : 9;
          ctx.strokeStyle = isDark
            ? `rgba(234, 179, 8, ${(a * 0.65).toFixed(3)})`
            : `rgba(202, 138, 4, ${(a * 0.6).toFixed(3)})`;
          ctx.lineWidth = 3;
          for (const seg of bolt.segments) drawPolyline(ctx, seg);

          // Inner bright arc
          ctx.shadowBlur = 6;
          ctx.strokeStyle = isDark
            ? `rgba(254, 240, 138, ${(a * 0.92).toFixed(3)})`
            : `rgba(234, 179, 8, ${(a * 0.88).toFixed(3)})`;
          ctx.lineWidth = 1.5;
          for (const seg of bolt.segments) drawPolyline(ctx, seg);

          // Hot white-yellow core
          ctx.shadowBlur = 0;
          ctx.strokeStyle = isDark
            ? `rgba(255, 255, 235, ${(a * 0.98).toFixed(3)})`
            : `rgba(254, 249, 195, ${(a * 0.94).toFixed(3)})`;
          ctx.lineWidth = 0.85;
          for (const seg of bolt.segments) drawPolyline(ctx, seg);
        }

        ctx.restore();
        rafRef.current = requestAnimationFrame(renderFrame);
      } else {
        opacityRef.current = 0;
        boltsRef.current = [];
        lastFrameRef.current = 0;
        rafRef.current = null;
      }
    };

    if (lit || opacityRef.current > 0.01) {
      sizeCanvas();
      if (rafRef.current === null) {
        lastFrameRef.current = performance.now();
        rafRef.current = requestAnimationFrame(renderFrame);
      }
    }

    return () => {
      ro?.disconnect();
    };
  }, [lit, burstCount]);

  useEffect(() => {
    return () => {
      stopElectricVibration();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const handleEnter = () => {
    setLit(true);
    startElectricVibration();
  };

  const handleLeave = () => {
    setLit(false);
    stopElectricVibration();
  };

  const handleTouchStart = () => {
    setLit(true);
    startElectricVibration();
    window.setTimeout(() => {
      setLit(false);
      stopElectricVibration();
    }, 950);
  };

  return (
    <header className="mb-2 shrink-0 pt-3 text-center sm:mb-3 sm:pt-4">
      <Link
        ref={wrapRef}
        to="/"
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        onFocus={handleEnter}
        onBlur={handleLeave}
        onTouchStart={handleTouchStart}
        data-lit={lit ? 'true' : 'false'}
        className="neon-header-link group relative inline-block rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-bg"
      >
        <span key={burstCount} aria-hidden="true" className="header-lightning-burst" />
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-[64px] -inset-y-[44px] z-0"
        />
        <h1 className="fluorescent-name relative z-10 font-display text-[clamp(36px,4.8vw,60px)] font-medium leading-[1.06] tracking-tight">
          <span className="sr-only">{name}</span>
          <span aria-hidden="true">{renderSegmentedName(name)}</span>
        </h1>
        <EntranceItem
          as="p"
          index={1}
          total={2}
          className="relative z-10 mt-1 text-base font-normal tracking-wide text-fg/90 sm:text-lg"
        >
          {title}
        </EntranceItem>
      </Link>
    </header>
  );
}

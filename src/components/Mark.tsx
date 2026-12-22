import {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { useLocation } from 'react-router-dom';
import { ENTRANCE_EASE } from './Entrance';

export type MarkVariant = 'underline' | 'highlight' | 'circle';

const VARIANT_COLORS: Record<MarkVariant, { stroke: string; cap: string }> = {
  underline: { stroke: '#e5484d', cap: '#ff8a8e' }, // red
  highlight: { stroke: '#eab308', cap: '#fde047' }, // yellow
  circle: { stroke: '#22c55e', cap: '#86efac' }, // green
};

// Persist already-drawn marks across route switches within the session
const completedMarks = new Set<string>();

type DrawTask = (signal: AbortSignal) => Promise<void>;

interface MarkQueueContextValue {
  enqueue: (task: DrawTask) => void;
}

const MarkQueueContext = createContext<MarkQueueContextValue | null>(null);

export function MarkQueueProvider({ children }: { children: ReactNode }) {
  const queueRef = useRef<DrawTask[]>([]);
  const runningRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    abortRef.current = controller;
    return () => {
      controller.abort();
      queueRef.current = [];
      runningRef.current = false;
    };
  }, []);

  const drain = useCallback(async () => {
    if (runningRef.current) return;
    runningRef.current = true;
    const signal = abortRef.current?.signal;

    while (queueRef.current.length > 0 && signal && !signal.aborted) {
      const next = queueRef.current.shift();
      if (!next) break;
      try {
        await next(signal);
      } catch {
        // Ignore cancelled animation errors
      }
    }

    runningRef.current = false;
  }, []);

  const enqueue = useCallback(
    (task: DrawTask) => {
      if (abortRef.current?.signal.aborted) return;
      queueRef.current.push(task);
      void drain();
    },
    [drain],
  );

  const value = useMemo(() => ({ enqueue }), [enqueue]);

  return (
    <MarkQueueContext.Provider value={value}>
      {children}
    </MarkQueueContext.Provider>
  );
}

interface Point {
  x: number;
  y: number;
}

interface LineBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface GeneratedStroke {
  d: string;
  secondaryD?: string;
  fillD?: string;
  points: Point[];
  strokeWidth: number;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pointsToSmoothPath(pts: Point[]): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  if (pts.length === 2) {
    return `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)} L ${pts[1].x.toFixed(2)} ${pts[1].y.toFixed(2)}`;
  }

  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const midX = (pts[i].x + pts[i + 1].x) * 0.5;
    const midY = (pts[i].y + pts[i + 1].y) * 0.5;
    d += ` Q ${pts[i].x.toFixed(2)} ${pts[i].y.toFixed(2)}, ${midX.toFixed(2)} ${midY.toFixed(2)}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last.x.toFixed(2)} ${last.y.toFixed(2)}`;
  return d;
}

function buildHandStroke(
  box: LineBox,
  variant: MarkVariant,
  seedKey: string,
): GeneratedStroke {
  const rng = mulberry32(hashSeed(seedKey));

  if (variant === 'underline') {
    // Two rough overlapping strokes whose ends overshoot the word
    const overshootLeft = 5 + rng() * 5;
    const overshootRight = 6 + rng() * 6;
    const startX = box.x - overshootLeft;
    const endX = box.x + box.width + overshootRight;
    const baseY = box.y + box.height - 0.5;
    const count = Math.max(6, Math.min(13, Math.round(box.width / 14) + 3));
    const arch1 = 1.2 + rng() * 1.4;
    const slant1 = (rng() - 0.5) * 2.4;
    const points: Point[] = [];
    const secondPoints: Point[] = [];

    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const x1 = startX + (endX - startX) * t;
      const bow1 = -Math.sin(t * Math.PI) * arch1;
      const jitter1 = (rng() - 0.5) * 2.1;
      const y1 = baseY + bow1 + slant1 * (t - 0.5) + jitter1;
      points.push({ x: x1, y: y1 });

      // Second stroke slightly offset and slightly shorter/longer for authentic double-pass look
      const s2Start = startX + (rng() * 3 - 1);
      const s2End = endX + (rng() * 3 - 2);
      const x2 = s2Start + (s2End - s2Start) * t;
      const bow2 = Math.sin(t * Math.PI * 1.15) * (0.9 + rng() * 1.1);
      const jitter2 = (rng() - 0.5) * 2.4;
      const y2 = baseY + 1.4 + bow2 - slant1 * 0.4 * (t - 0.5) + jitter2;
      secondPoints.push({ x: x2, y: y2 });
    }

    return {
      d: pointsToSmoothPath(points),
      secondaryD: pointsToSmoothPath(secondPoints),
      points,
      strokeWidth: 2.3,
    };
  }

  if (variant === 'circle') {
    // Loose hand-drawn oval loop around the word where ends intentionally don't meet
    const cx = box.x + box.width * 0.5;
    const cy = box.y + box.height * 0.52;
    const rx = box.width * 0.5 + 8 + rng() * 3;
    const ry = box.height * 0.5 + 5 + rng() * 2.5;
    const startAngle = -Math.PI * 0.65 + (rng() - 0.5) * 0.35;
    const sweep = Math.PI * (1.82 + rng() * 0.08); // leaves a visible gap
    const steps = 18;
    const points: Point[] = [];
    const secondPoints: Point[] = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = startAngle + sweep * t;
      const wobbleR = 1 + (rng() - 0.5) * 0.14;
      const spiralDrift = t * 1.8 - 0.9;
      points.push({
        x: cx + Math.cos(angle) * (rx * wobbleR + spiralDrift),
        y: cy + Math.sin(angle) * (ry * wobbleR - spiralDrift * 0.6),
      });

      const angle2 = angle + 0.08;
      secondPoints.push({
        x: cx + Math.cos(angle2) * (rx * (1 + (rng() - 0.5) * 0.1)),
        y: cy + Math.sin(angle2) * (ry * (1 + (rng() - 0.5) * 0.1)),
      });
    }

    return {
      d: pointsToSmoothPath(points),
      secondaryD: pointsToSmoothPath(secondPoints.slice(0, -3)),
      points,
      strokeWidth: 2.1,
    };
  }

  // Highlight: thick tilted marker swipe behind text with uneven edges
  const startX = box.x - 4 - rng() * 3;
  const endX = box.x + box.width + 5 + rng() * 4;
  const baseY = box.y + box.height * 0.54;
  const strokeWidth = Math.max(16, box.height * 0.92);
  const tilt = (rng() - 0.5) * 3.8;
  const count = Math.max(6, Math.min(10, Math.round(box.width / 20) + 3));
  const points: Point[] = [];
  const topEdge: Point[] = [];
  const bottomEdge: Point[] = [];

  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const x = startX + (endX - startX) * t;
    const centerY = baseY + tilt * (t - 0.5) + (rng() - 0.5) * 1.6;
    points.push({ x, y: centerY });
    const halfH = strokeWidth * 0.5;
    topEdge.push({
      x: x + (i === 0 ? 2 : i === count - 1 ? 1.5 : 0),
      y: centerY - halfH + (rng() - 0.5) * 3.2,
    });
    bottomEdge.push({
      x: x + (i === 0 ? -1.5 : i === count - 1 ? -2 : 0),
      y: centerY + halfH + (rng() - 0.5) * 3.2,
    });
  }

  const fillD =
    pointsToSmoothPath(topEdge) +
    ' ' +
    pointsToSmoothPath(bottomEdge.slice().reverse()).replace(/^M/, 'L') +
    ' Z';

  return {
    d: pointsToSmoothPath(points),
    fillD,
    points,
    strokeWidth,
  };
}

function samplePoints(pts: Point[], t: number): Point {
  if (pts.length === 0) return { x: 0, y: 0 };
  if (pts.length === 1 || t <= 0) return pts[0];
  if (t >= 1) return pts[pts.length - 1];

  const scaled = t * (pts.length - 1);
  const idx = Math.min(pts.length - 2, Math.floor(scaled));
  const frac = scaled - idx;
  return {
    x: pts[idx].x + (pts[idx + 1].x - pts[idx].x) * frac,
    y: pts[idx].y + (pts[idx + 1].y - pts[idx].y) * frac,
  };
}

interface StrokeLineProps {
  stroke: GeneratedStroke;
  variant: MarkVariant;
  lineIndex: number;
  totalLines: number;
  progress: MotionValue<number>;
  colorOverride?: string;
}

function StrokeLine({
  stroke,
  variant,
  lineIndex,
  totalLines,
  progress,
  colorOverride,
}: StrokeLineProps) {
  const color = colorOverride ?? VARIANT_COLORS[variant].stroke;
  const start = lineIndex / totalLines;
  const end = (lineIndex + 1) / totalLines;
  const lineProgress = useTransform(progress, [start, end], [0, 1]);
  const lineVisible = useTransform(progress, (v) => (v > start ? 1 : 0));

  if (variant === 'highlight') {
    const clipRight = useTransform(lineProgress, (p) => `${(1 - p) * 100}%`);
    return (
      <g style={{ opacity: 1 }}>
        <motion.path
          d={stroke.fillD ?? stroke.d}
          fill={color}
          stroke="none"
          style={{
            opacity: lineVisible,
            clipPath: useTransform(clipRight, (r) => `inset(-20px ${r} -20px -20px)`),
          }}
          className="[fill-opacity:var(--mark-highlight-opacity)]"
        />
        <motion.path
          d={stroke.d}
          fill="none"
          stroke={color}
          strokeWidth={stroke.strokeWidth * 0.72}
          strokeLinecap="butt"
          strokeLinejoin="round"
          style={{
            pathLength: lineProgress,
            opacity: lineVisible,
          }}
          className="[stroke-opacity:calc(var(--mark-highlight-opacity)*0.65)]"
        />
      </g>
    );
  }

  return (
    <g>
      <motion.path
        d={stroke.d}
        fill="none"
        stroke={color}
        strokeWidth={stroke.strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          pathLength: lineProgress,
          opacity: lineVisible,
        }}
      />
      {stroke.secondaryD && (
        <motion.path
          d={stroke.secondaryD}
          fill="none"
          stroke={color}
          strokeOpacity={variant === 'circle' ? 0.45 : 0.65}
          strokeWidth={variant === 'circle' ? 1.15 : 1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            pathLength: lineProgress,
            opacity: lineVisible,
          }}
        />
      )}
    </g>
  );
}

function StaticStroke({
  stroke,
  variant,
  colorOverride,
}: {
  stroke: GeneratedStroke;
  variant: MarkVariant;
  colorOverride?: string;
}) {
  const color = colorOverride ?? VARIANT_COLORS[variant].stroke;

  if (variant === 'highlight') {
    return (
      <g>
        <path
          d={stroke.fillD ?? stroke.d}
          fill={color}
          stroke="none"
          className="[fill-opacity:var(--mark-highlight-opacity)]"
        />
        <path
          d={stroke.d}
          fill="none"
          stroke={color}
          strokeWidth={stroke.strokeWidth * 0.72}
          strokeLinecap="butt"
          strokeLinejoin="round"
          className="[stroke-opacity:calc(var(--mark-highlight-opacity)*0.65)]"
        />
      </g>
    );
  }

  return (
    <g>
      <path
        d={stroke.d}
        fill="none"
        stroke={color}
        strokeWidth={stroke.strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {stroke.secondaryD && (
        <path
          d={stroke.secondaryD}
          fill="none"
          stroke={color}
          strokeOpacity={variant === 'circle' ? 0.45 : 0.65}
          strokeWidth={variant === 'circle' ? 1.15 : 1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </g>
  );
}

function extractText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractText).join('');
  return '';
}

export interface MarkProps {
  variant?: MarkVariant;
  appearDelay?: number;
  color?: string;
  children: ReactNode;
}

export function Mark({
  variant = 'underline',
  appearDelay = 0.55,
  color,
  children,
}: MarkProps) {
  const { pathname } = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const queue = useContext(MarkQueueContext);

  const seedText = useMemo(() => extractText(children) || 'mark', [children]);
  const markId = `${pathname}::${variant}::${seedText}`;
  const alreadyCompleted = completedMarks.has(markId);
  const shouldRenderStatic = Boolean(prefersReducedMotion || alreadyCompleted);

  const wrapperRef = useRef<HTMLSpanElement | null>(null);
  const anchorRef = useRef<HTMLSpanElement | null>(null);
  const textRef = useRef<HTMLSpanElement | null>(null);

  const [boxes, setBoxes] = useState<LineBox[]>([]);
  const [textAppeared, setTextAppeared] = useState(shouldRenderStatic);

  const isInView = useInView(wrapperRef, { once: true, amount: 0.4 });
  const queuedRef = useRef(shouldRenderStatic);
  const drawnRef = useRef(shouldRenderStatic);

  const progress = useMotionValue(shouldRenderStatic ? 1 : 0);
  const penOpacity = useMotionValue(0);
  const penX = useMotionValue(0);
  const penY = useMotionValue(0);

  const penColor = color ?? VARIANT_COLORS[variant].stroke;
  const penCapColor = color ? '#c89b73' : VARIANT_COLORS[variant].cap;

  const measure = useCallback(() => {
    const textEl = textRef.current;
    const anchorEl = anchorRef.current;
    if (!textEl || !anchorEl) return;

    const anchorRect = anchorEl.getBoundingClientRect();
    const clientRects = Array.from(textEl.getClientRects()).filter(
      (r) => r.width > 1 && r.height > 1,
    );

    const nextBoxes: LineBox[] = clientRects.map((r) => ({
      x: r.left - anchorRect.left,
      y: r.top - anchorRect.top,
      width: r.width,
      height: r.height,
    }));

    setBoxes((prev) => {
      if (
        prev.length === nextBoxes.length &&
        prev.every(
          (p, i) =>
            Math.abs(p.x - nextBoxes[i].x) < 0.5 &&
            Math.abs(p.y - nextBoxes[i].y) < 0.5 &&
            Math.abs(p.width - nextBoxes[i].width) < 0.5 &&
            Math.abs(p.height - nextBoxes[i].height) < 0.5,
        )
      ) {
        return prev;
      }
      return nextBoxes;
    });
  }, []);

  useLayoutEffect(() => {
    measure();
    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts.ready.then(() => measure()).catch(() => {});
    }
    const target = textRef.current?.parentElement ?? textRef.current;
    if (!target || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(target);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure, seedText]);

  const strokes = useMemo(
    () =>
      boxes.map((box, idx) =>
        buildHandStroke(box, variant, `${variant}:${seedText}:${idx}`),
      ),
    [boxes, seedText, variant],
  );

  const strokesRef = useRef(strokes);
  strokesRef.current = strokes;

  useEffect(() => {
    if (shouldRenderStatic) {
      progress.set(1);
      penOpacity.set(0);
      drawnRef.current = true;
      return;
    }
    const timer = window.setTimeout(
      () => setTextAppeared(true),
      Math.max(0, appearDelay * 1000),
    );
    return () => window.clearTimeout(timer);
  }, [appearDelay, penOpacity, progress, shouldRenderStatic]);

  useEffect(() => {
    if (shouldRenderStatic) return;
    if (!isInView || !textAppeared || strokes.length === 0) return;
    if (queuedRef.current || drawnRef.current) return;

    queuedRef.current = true;

    const runDraw: DrawTask = async (signal) => {
      if (signal.aborted) return;
      const currentStrokes = strokesRef.current;
      if (currentStrokes.length === 0) return;

      const firstPt = currentStrokes[0].points[0] ?? { x: 0, y: 0 };
      penX.set(firstPt.x);
      penY.set(firstPt.y);

      await animate(penOpacity, 1, { duration: 0.09, ease: ENTRANCE_EASE });
      if (signal.aborted) return;

      const baseDuration =
        variant === 'circle' ? 0.56 : variant === 'highlight' ? 0.44 : 0.42;
      const duration = Math.min(
        0.88,
        baseDuration + (currentStrokes.length - 1) * 0.24,
      );

      const drawCtrl = animate(progress, 1, {
        duration,
        ease: [0.3, 0.05, 0.22, 1],
        onUpdate: (latest) => {
          const activeStrokes = strokesRef.current;
          if (activeStrokes.length === 0) return;
          const total = activeStrokes.length;
          const rawIdx = Math.min(total - 1, Math.floor(latest * total));
          const localT = Math.max(0, Math.min(1, latest * total - rawIdx));
          const pt = samplePoints(activeStrokes[rawIdx].points, localT);
          penX.set(pt.x);
          penY.set(pt.y);
        },
      });

      const onAbort = () => drawCtrl.stop();
      signal.addEventListener('abort', onAbort, { once: true });
      await drawCtrl;
      signal.removeEventListener('abort', onAbort);

      if (signal.aborted) return;
      drawnRef.current = true;
      completedMarks.add(markId);

      await animate(penOpacity, 0, { duration: 0.18, ease: ENTRANCE_EASE });

      await new Promise<void>((resolve) => {
        const id = window.setTimeout(resolve, 65);
        signal.addEventListener(
          'abort',
          () => {
            window.clearTimeout(id);
            resolve();
          },
          { once: true },
        );
      });
    };

    if (queue) {
      queue.enqueue(runDraw);
    } else {
      const fallback = new AbortController();
      void runDraw(fallback.signal);
    }
  }, [
    isInView,
    markId,
    penOpacity,
    penX,
    penY,
    progress,
    queue,
    shouldRenderStatic,
    strokes.length,
    textAppeared,
    variant,
  ]);

  return (
    <span ref={wrapperRef} className="relative inline">
      <span
        ref={anchorRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-0 w-0"
      />
      {strokes.length > 0 && (
        <svg
          aria-hidden="true"
          width="1"
          height="1"
          overflow="visible"
          className="pointer-events-none absolute top-0 left-0 z-0 overflow-visible"
        >
          {shouldRenderStatic
            ? strokes.map((stroke, idx) => (
                <StaticStroke
                  key={idx}
                  stroke={stroke}
                  variant={variant}
                  colorOverride={color}
                />
              ))
            : strokes.map((stroke, idx) => (
                <StrokeLine
                  key={idx}
                  stroke={stroke}
                  variant={variant}
                  lineIndex={idx}
                  totalLines={strokes.length}
                  progress={progress}
                  colorOverride={color}
                />
              ))}

          {!shouldRenderStatic && (
            <motion.g style={{ x: penX, y: penY, opacity: penOpacity }}>
              <g transform="rotate(-36)">
                <path d="M 0 0 L 4.2 -1.9 L 4.2 1.9 Z" fill={penColor} />
                <rect
                  x="4"
                  y="-2.1"
                  width="10.5"
                  height="4.2"
                  rx="1.1"
                  fill={penColor}
                />
                <rect
                  x="11.8"
                  y="-2.1"
                  width="2.7"
                  height="4.2"
                  rx="0.9"
                  fill={penCapColor}
                />
              </g>
            </motion.g>
          )}
        </svg>
      )}
      <span ref={textRef} className="relative z-10">
        {children}
      </span>
    </span>
  );
}

const MARK_TOKEN_REGEX = /(\*\*[^*]+\*\*|==[^=]+==|\(\([^)]+\)\))/g;

interface RichTextProps {
  text: string;
  appearDelay?: number;
}

export function RichText({ text, appearDelay = 0.55 }: RichTextProps) {
  const parts = text.split(MARK_TOKEN_REGEX);

  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return (
            <Mark key={idx} variant="underline" appearDelay={appearDelay}>
              {part.slice(2, -2)}
            </Mark>
          );
        }
        if (part.startsWith('==') && part.endsWith('==') && part.length > 4) {
          return (
            <Mark key={idx} variant="highlight" appearDelay={appearDelay}>
              {part.slice(2, -2)}
            </Mark>
          );
        }
        if (part.startsWith('((') && part.endsWith('))') && part.length > 4) {
          return (
            <Mark key={idx} variant="circle" appearDelay={appearDelay}>
              {part.slice(2, -2)}
            </Mark>
          );
        }
        return <Fragment key={idx}>{part}</Fragment>;
      })}
    </>
  );
}

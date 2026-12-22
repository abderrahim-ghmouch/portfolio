import { useEffect, useMemo, useRef, useState } from 'react';
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'motion/react';

interface StrokeSegment {
  d: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  len: number;
  start: number;
  end: number;
}

// Single-line cursive SVG strokes for "JavaScript" in a 220x46 viewBox.
// Built as ordered polyline waypoints so each sub-segment gets calligraphic
// thick downstrokes (dy > 0) and thin upstrokes (dy < 0).
const RAW_STROKES: Array<Array<[number, number]>> = [
  // J
  [
    [16, 12],
    [29, 10],
    [23, 11],
    [21, 20],
    [19, 30],
    [16, 37],
    [11, 39],
    [7, 36],
    [8, 31],
  ],
  // a
  [
    [40, 23],
    [35, 21],
    [30, 24],
    [29, 30],
    [33, 33],
    [39, 29],
    [41, 22],
    [40, 29],
    [42, 32],
    [46, 29],
  ],
  // v
  [
    [46, 29],
    [49, 22],
    [52, 27],
    [55, 32],
    [59, 26],
    [62, 22],
    [65, 23],
  ],
  // a
  [
    [75, 23],
    [70, 21],
    [65, 24],
    [64, 30],
    [68, 33],
    [74, 29],
    [76, 22],
    [75, 29],
    [77, 32],
    [82, 28],
  ],
  // S
  [
    [99, 14],
    [95, 11],
    [88, 13],
    [87, 18],
    [92, 22],
    [98, 26],
    [98, 31],
    [92, 34],
    [85, 32],
    [84, 29],
  ],
  // c
  [
    [113, 24],
    [109, 21],
    [104, 24],
    [103, 30],
    [107, 33],
    [113, 30],
    [117, 25],
  ],
  // r
  [
    [117, 25],
    [119, 21],
    [119, 32],
    [120, 25],
    [124, 21],
    [129, 23],
  ],
  // i (stem)
  [
    [132, 23],
    [131, 30],
    [134, 32],
    [139, 28],
  ],
  // i (dot)
  [
    [133, 14],
    [134, 15.5],
  ],
  // p
  [
    [143, 22],
    [141, 33],
    [139, 43],
    [141, 30],
    [145, 22],
    [151, 22],
    [153, 27],
    [149, 32],
    [143, 31],
    [155, 27],
  ],
  // t (stem + exit)
  [
    [161, 13],
    [159, 23],
    [158, 30],
    [162, 33],
    [168, 29],
  ],
  // t (crossbar)
  [
    [153, 20],
    [167, 18],
  ],
];

function buildSegments(): StrokeSegment[] {
  const raw: Omit<StrokeSegment, 'start' | 'end'>[] = [];
  let totalLen = 0;

  for (const stroke of RAW_STROKES) {
    for (let i = 0; i < stroke.length - 1; i++) {
      const [x1, y1] = stroke[i];
      const [x2, y2] = stroke[i + 1];
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.max(0.5, Math.hypot(dx, dy));
      // Downstrokes (dy > 0) are thicker; upstrokes (dy < 0) are thinner
      const dir = dy / len;
      const width = dir > 0.15 ? 2.4 + dir * 1.15 : dir < -0.15 ? 1.15 : 1.7;
      raw.push({
        d: `M ${x1} ${y1} L ${x2} ${y2}`,
        x1,
        y1,
        x2,
        y2,
        width,
        len,
      });
      totalLen += len;
    }
  }

  let acc = 0;
  return raw.map((seg) => {
    const start = acc / totalLen;
    acc += seg.len;
    const end = acc / totalLen;
    return { ...seg, start, end };
  });
}

function QuillSegment({
  seg,
  progress,
}: {
  seg: StrokeSegment;
  progress: MotionValue<number>;
}) {
  const pathLength = useTransform(progress, [seg.start, seg.end], [0, 1]);
  const visible = useTransform(progress, (v) => (v > seg.start ? 1 : 0));

  return (
    <motion.path
      d={seg.d}
      fill="none"
      stroke="var(--quill-color)"
      strokeWidth={seg.width}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ pathLength, opacity: visible }}
    />
  );
}

export function QuillSignature() {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: 0.6 });
  const startedRef = useRef(false);
  const [done, setDone] = useState(Boolean(prefersReducedMotion));

  const segments = useMemo(() => buildSegments(), []);
  const progress = useMotionValue(prefersReducedMotion ? 1 : 0);
  const quillOpacity = useMotionValue(0);
  const quillX = useMotionValue(RAW_STROKES[0][0][0]);
  const quillY = useMotionValue(RAW_STROKES[0][0][1]);
  const quillLift = useMotionValue(0);
  const quillRotate = useMotionValue(35);
  const quillCombinedY = useTransform(
    [quillY, quillLift],
    ([y, lift]) => (y as number) + (lift as number),
  );

  useEffect(() => {
    if (prefersReducedMotion) {
      progress.set(1);
      quillOpacity.set(0);
      setDone(true);
      return;
    }
    if (!isInView || startedRef.current) return;
    startedRef.current = true;

    let cancelled = false;

    const run = async () => {
      await animate(quillOpacity, 1, { duration: 0.14 });
      if (cancelled) return;

      await animate(progress, 1, {
        duration: 2,
        ease: [0.25, 0.08, 0.25, 1],
        onUpdate: (latest) => {
          const seg =
            segments.find((s) => latest >= s.start && latest <= s.end) ??
            segments[segments.length - 1];
          const t =
            seg.end > seg.start
              ? Math.max(0, Math.min(1, (latest - seg.start) / (seg.end - seg.start)))
              : 1;
          quillX.set(seg.x1 + (seg.x2 - seg.x1) * t);
          quillY.set(seg.y1 + (seg.y2 - seg.y1) * t);
          quillRotate.set(35 + Math.sin(latest * Math.PI * 9) * 4);
        },
      });
      if (cancelled) return;

      await Promise.all([
        animate(quillLift, -14, { duration: 0.35, ease: [0.23, 1, 0.32, 1] }),
        animate(quillOpacity, 0, { duration: 0.35, ease: [0.23, 1, 0.32, 1] }),
      ]);
      if (!cancelled) setDone(true);
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [
    isInView,
    prefersReducedMotion,
    progress,
    quillLift,
    quillOpacity,
    quillRotate,
    quillX,
    quillY,
    segments,
  ]);

  return (
    <span ref={ref} className="relative inline-flex items-center align-middle">
      <span className="sr-only">JavaScript</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 182 46"
        className="inline-block h-[1.85em] w-auto overflow-visible align-middle"
      >
        {prefersReducedMotion
          ? segments.map((seg, idx) => (
              <path
                key={idx}
                d={seg.d}
                fill="none"
                stroke="var(--quill-color)"
                strokeWidth={seg.width}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))
          : segments.map((seg, idx) => (
              <QuillSegment key={idx} seg={seg} progress={progress} />
            ))}

        {!prefersReducedMotion && !done && (
          <motion.g
            style={{
              x: quillX,
              y: quillCombinedY,
              opacity: quillOpacity,
              rotate: quillRotate,
              transformOrigin: '0px 0px',
            }}
          >
            {/* Feather quill pen with nib tip anchored at (0, 0) */}
            <path
              d="M 0 0 L 2.2 -5.5 L -1.2 -5.2 Z"
              fill="var(--quill-color)"
            />
            <path
              d="M 0 0 L 1.5 -36"
              stroke="var(--quill-color)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <path
              d="M 0.8 -8 C 9 -16, 10 -29, 1.5 -38 C -4.5 -30, -5 -18, 0.8 -8 Z"
              fill="var(--quill-color)"
              fillOpacity="0.88"
            />
            <path
              d="M 1.2 -14 L 5 -18 M 1.4 -21 L 5.8 -25 M 1.4 -28 L 4.5 -31"
              stroke="var(--bg)"
              strokeWidth="0.7"
              strokeLinecap="round"
              strokeOpacity="0.55"
            />
          </motion.g>
        )}
      </svg>
    </span>
  );
}

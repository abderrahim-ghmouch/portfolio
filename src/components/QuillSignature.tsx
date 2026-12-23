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

// Single-line cursive SVG strokes for "JavaScript" in a 182x46 viewBox.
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
      const dir = dy / len;
      const width = dir > 0.15 ? 2.2 + dir * 0.9 : dir < -0.15 ? 1.45 : 1.85;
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

function LaserSegment({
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
  const laserOpacity = useMotionValue(0);
  const laserX = useMotionValue(RAW_STROKES[0][0][0]);
  const laserY = useMotionValue(RAW_STROKES[0][0][1]);
  const sparkScale = useMotionValue(1);
  const sparkRotate = useMotionValue(0);

  useEffect(() => {
    if (prefersReducedMotion) {
      progress.set(1);
      laserOpacity.set(0);
      setDone(true);
      return;
    }
    if (!isInView || startedRef.current) return;
    startedRef.current = true;

    let cancelled = false;

    const run = async () => {
      await animate(laserOpacity, 1, { duration: 0.1 });
      if (cancelled) return;

      await animate(progress, 1, {
        duration: 2.1,
        ease: [0.25, 0.08, 0.25, 1],
        onUpdate: (latest) => {
          const seg =
            segments.find((s) => latest >= s.start && latest <= s.end) ??
            segments[segments.length - 1];
          const t =
            seg.end > seg.start
              ? Math.max(0, Math.min(1, (latest - seg.start) / (seg.end - seg.start)))
              : 1;
          laserX.set(seg.x1 + (seg.x2 - seg.x1) * t);
          laserY.set(seg.y1 + (seg.y2 - seg.y1) * t);
          sparkScale.set(0.8 + Math.abs(Math.sin(latest * 95)) * 0.55);
          sparkRotate.set((latest * 720) % 360);
        },
      });
      if (cancelled) return;

      await animate(laserOpacity, 0, {
        duration: 0.22,
        ease: [0.23, 1, 0.32, 1],
      });
      if (!cancelled) setDone(true);
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [
    isInView,
    laserOpacity,
    laserX,
    laserY,
    prefersReducedMotion,
    progress,
    segments,
    sparkRotate,
    sparkScale,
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
              <LaserSegment key={idx} seg={seg} progress={progress} />
            ))}

        {/* Laser engraver beam + hot focal spark at (0, 0) */}
        {!prefersReducedMotion && !done && (
          <motion.g
            style={{
              x: laserX,
              y: laserY,
              opacity: laserOpacity,
            }}
          >
            {/* Outer glowing beam cone */}
            <path
              d="M -14 -56 L 0 0 L 14 -56 Z"
              fill="#facc15"
              fillOpacity="0.16"
            />
            {/* Mid laser beam */}
            <line
              x1="0"
              y1="-56"
              x2="0"
              y2="0"
              stroke="#facc15"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeOpacity="0.72"
            />
            {/* Razor-sharp hot white laser core */}
            <line
              x1="0"
              y1="-56"
              x2="0"
              y2="0"
              stroke="#ffffff"
              strokeWidth="1.25"
              strokeLinecap="round"
            />

            {/* Radiating etching sparks around the burn point */}
            <motion.g
              style={{
                scale: sparkScale,
                rotate: sparkRotate,
                transformOrigin: '0px 0px',
              }}
            >
              <line x1="-8" y1="-2" x2="-3.5" y2="-1" stroke="#fef08a" strokeWidth="1" strokeLinecap="round" />
              <line x1="3.5" y1="-1" x2="8.5" y2="-3.5" stroke="#fef08a" strokeWidth="1" strokeLinecap="round" />
              <line x1="-5" y1="4.5" x2="-2.2" y2="2" stroke="#facc15" strokeWidth="1" strokeLinecap="round" />
              <line x1="2.5" y1="2.2" x2="6" y2="5.5" stroke="#facc15" strokeWidth="1" strokeLinecap="round" />
              <line x1="-3.5" y1="-7" x2="-1.2" y2="-3" stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round" />
              <line x1="4" y1="-6.5" x2="1.6" y2="-3" stroke="#fef9c3" strokeWidth="0.9" strokeLinecap="round" />
            </motion.g>

            {/* Glowing focal dot */}
            <circle cx="0" cy="0" r="6" fill="#facc15" fillOpacity="0.45" />
            <circle cx="0" cy="0" r="3.1" fill="#fef08a" />
            <circle cx="0" cy="0" r="1.5" fill="#ffffff" />
          </motion.g>
        )}
      </svg>
    </span>
  );
}

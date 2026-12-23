import { motion, useReducedMotion } from 'motion/react';

interface MarkerUnderlineProps {
  color?: string;
  delay?: number;
  tilt?: 'up' | 'down';
  children: string;
}

export function MarkerText({
  color = '#eab308',
  delay = 0.25,
  tilt = 'up',
  children,
}: MarkerUnderlineProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const d =
    tilt === 'up'
      ? 'M -3 9.5 Q 32 7.2, 64 8.2 T 128 6.5'
      : 'M -3 6.8 Q 34 9.5, 66 8 T 128 9.2';

  return (
    <span className="relative inline-block pb-1.5">
      <span className="relative z-10">{children}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 125 14"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-0 left-0 h-[12px] w-full overflow-visible"
      >
        <motion.path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={7.5}
          strokeOpacity={0.52}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : {
                  duration: 0.48,
                  delay,
                  ease: [0.23, 1, 0.32, 1],
                }
          }
        />
      </svg>
    </span>
  );
}

import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export const ENTRANCE_EASE = [0.23, 1, 0.32, 1] as const;
export const ENTRANCE_DURATION = 0.38;
export const EXIT_DURATION = 0.16;
const DEFAULT_STAGGER = 0.05;
const MAX_LAST_DELAY = 0.32;

export function getEntranceDelay(index: number, total = 8): number {
  if (index <= 0 || total <= 1) return 0;
  const step = Math.min(DEFAULT_STAGGER, MAX_LAST_DELAY / (total - 1));
  return index * step;
}

interface EntranceItemProps {
  index: number;
  total?: number;
  as?: 'div' | 'p' | 'li' | 'h1' | 'h2' | 'h3' | 'article' | 'section';
  className?: string;
  id?: string;
  children: ReactNode;
}

export function EntranceItem({
  index,
  total = 8,
  as = 'div',
  className,
  id,
  children,
}: EntranceItemProps) {
  const prefersReducedMotion = useReducedMotion();
  const Component = motion[as];

  if (prefersReducedMotion) {
    const PlainTag = as;
    return (
      <PlainTag id={id} className={className}>
        {children}
      </PlainTag>
    );
  }

  const delay = getEntranceDelay(index, total);

  return (
    <Component
      id={id}
      className={className}
      initial={{ opacity: 0, y: 12 }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: ENTRANCE_DURATION,
        delay,
        ease: ENTRANCE_EASE,
      }}
    >
      {children}
    </Component>
  );
}

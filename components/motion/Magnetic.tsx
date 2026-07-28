'use client';

import { useRef, type ReactNode } from 'react';

/**
 * =============================================================================
 * MAGNETIC HOVER
 * =============================================================================
 * Gives a CTA a subtle "pull" towards the cursor — the small premium detail
 * that makes a button feel physical rather than flat. Desktop only: the effect
 * is skipped on coarse pointers (touch) and for reduced-motion users, and it
 * only ever writes a transform, so it can't shift layout.
 * =============================================================================
 */
export function Magnetic({
  children,
  className = '',
  /** Maximum travel in pixels. Keep it small — this should be felt, not seen. */
  strength = 8,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  const enabled = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handleMove = (event: React.MouseEvent<HTMLSpanElement>) => {
    const node = ref.current;
    if (!node || !enabled()) return;
    const rect = node.getBoundingClientRect();
    const x = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const y = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    node.style.transform = `translate3d(${x * strength}px, ${y * strength}px, 0)`;
  };

  const reset = () => {
    const node = ref.current;
    if (node) node.style.transform = 'translate3d(0, 0, 0)';
  };

  return (
    <span
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      className={`inline-block transition-transform duration-500 ease-cinematic ${className}`}
    >
      {children}
    </span>
  );
}

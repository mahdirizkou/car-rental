'use client';

import { useEffect, useRef, useState, type ElementType, type ReactNode } from 'react';

/**
 * =============================================================================
 * SCROLL REVEAL
 * =============================================================================
 * Wraps any block of content and fades/slides/masks it into view the first
 * time it enters the viewport. The animation itself lives in globals.css and
 * only touches opacity / transform / clip-path, so it runs on the compositor
 * and never causes layout shift.
 *
 *   <Reveal variant="up" delay={120}>…</Reveal>
 *
 * Accessibility: users with `prefers-reduced-motion: reduce` see the content
 * immediately (globals.css force-resets the hidden state), and the content is
 * always present in the DOM — nothing is hidden from screen readers or crawlers.
 * =============================================================================
 */
export type RevealVariant = 'up' | 'fade' | 'scale' | 'mask' | 'side';

interface RevealProps {
  children: ReactNode;
  /** Motion style. `fade` is a pure opacity reveal. */
  variant?: RevealVariant;
  /** Stagger delay in milliseconds. */
  delay?: number;
  /** Transition duration in milliseconds. */
  duration?: number;
  /** Render as a different element (default: div). */
  as?: ElementType;
  className?: string;
  /** How much of the element must be visible before revealing (0–1). */
  threshold?: number;
}

export function Reveal({
  children,
  variant = 'up',
  delay = 0,
  duration = 900,
  as: Tag = 'div',
  className = '',
  threshold = 0.15,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    // No IntersectionObserver (very old browsers) → show immediately.
    if (typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealed(true);
            observer.disconnect();
          }
        }
      },
      { threshold, rootMargin: '0px 0px -8% 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);

  return (
    <Tag
      ref={ref}
      data-reveal={variant}
      data-revealed={revealed ? 'true' : 'false'}
      className={className}
      style={
        {
          '--reveal-delay': `${delay}ms`,
          '--reveal-duration': `${duration}ms`,
        } as React.CSSProperties
      }
    >
      {/* The clip lives on an inner wrapper, never on the observed element:
          a clipped element reports an empty intersection rect, so the
          observer would never fire and the content would stay hidden. */}
      {variant === 'mask' ? <div className="reveal-mask-inner">{children}</div> : children}
    </Tag>
  );
}

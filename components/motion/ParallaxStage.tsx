'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * =============================================================================
 * PARALLAX STAGE
 * =============================================================================
 * Publishes two normalized values as CSS custom properties on its root:
 *
 *   --mx / --my : pointer position, -1 → 1 (desktop pointers only)
 *   --sy        : how far the stage has been scrolled past, 0 → 1
 *
 * Children then consume them in pure CSS (see `.parallax-back` /
 * `.parallax-front` in globals.css), which keeps every frame on the
 * compositor — we never touch layout properties or re-render React on scroll.
 * =============================================================================
 */
export function ParallaxStage({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    const target = { mx: 0, my: 0 };

    const apply = () => {
      frame = 0;
      node.style.setProperty('--mx', target.mx.toFixed(3));
      node.style.setProperty('--my', target.my.toFixed(3));
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const rect = node.getBoundingClientRect();
      target.mx = (event.clientX - rect.left) / rect.width - 0.5;
      target.my = (event.clientY - rect.top) / rect.height - 0.5;
      schedule();
    };

    let scrollFrame = 0;
    const onScroll = () => {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        const rect = node.getBoundingClientRect();
        const progress = Math.min(Math.max(-rect.top / (rect.height || 1), 0), 1);
        node.style.setProperty('--sy', progress.toFixed(3));
      });
    };

    onScroll();
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
      if (scrollFrame) cancelAnimationFrame(scrollFrame);
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

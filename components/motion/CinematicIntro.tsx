'use client';

import { useEffect, useState } from 'react';

/**
 * =============================================================================
 * CINEMATIC PAGE INTRO
 * =============================================================================
 * A ~900ms brand curtain that lifts away like the opening frame of a car
 * commercial: brand mark fades in, a thin line draws under it, the panel
 * lifts. Deliberately short — the page underneath is already rendered and
 * interactive, so nobody ever waits.
 *
 * It is shown once per browser session (sessionStorage), skipped entirely for
 * `prefers-reduced-motion` users, and marked aria-hidden + pointer-events-none
 * so it never traps focus or blocks a click.
 * =============================================================================
 */
export function CinematicIntro({ brand }: { brand: string }) {
  const [play, setPlay] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem('intro-played') === '1';
      sessionStorage.setItem('intro-played', '1');
    } catch {
      // Private mode / storage disabled — just play it.
    }
    if (alreadySeen) return;

    setPlay(true);
    const timer = setTimeout(() => setPlay(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  if (!play) return null;

  return (
    <div
      aria-hidden="true"
      className="intro-curtain pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-ink-950"
    >
      <div className="flex flex-col items-center gap-4">
        <span className="intro-mark font-display text-sm font-semibold uppercase tracking-[0.45em] text-white sm:text-base">
          {brand}
        </span>
        <span className="intro-line h-px w-24 origin-left bg-white/40 sm:w-40" />
      </div>
    </div>
  );
}

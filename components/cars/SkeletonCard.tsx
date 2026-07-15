/**
 * Skeleton placeholder shown while the car grid is (re)loading/filtering.
 * The shimmer animation is defined in tailwind.config.ts.
 */
export function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-200">
        <Shimmer />
      </div>
      <div className="space-y-3 p-4">
        <div className="relative h-5 w-2/3 overflow-hidden rounded bg-slate-200">
          <Shimmer />
        </div>
        <div className="grid grid-cols-2 gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="relative h-4 overflow-hidden rounded bg-slate-200">
              <Shimmer />
            </div>
          ))}
        </div>
        <div className="relative h-10 w-full overflow-hidden rounded-lg bg-slate-200">
          <Shimmer />
        </div>
      </div>
    </div>
  );
}

function Shimmer() {
  return (
    <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/60 to-transparent" />
  );
}

/** Convenience grid of skeletons. */
export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

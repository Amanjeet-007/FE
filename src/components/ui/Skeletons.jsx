/* eslint-disable react/prop-types */
export const Skeleton = ({ className = "" }) => (
  <div className={`skeleton rounded-xl ${className}`} aria-hidden="true" />
);

export const ProductCardSkeleton = () => (
  <div className="rounded-3xl overflow-hidden border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#131b2e]">
    <Skeleton className="aspect-square !rounded-none" />
    <div className="p-4 space-y-3">
      <Skeleton className="h-3 w-1/3" />
      <Skeleton className="h-4 w-3/4" />
      <div className="flex justify-between pt-3">
        <Skeleton className="h-5 w-16" />
        <Skeleton className="h-8 w-8" />
      </div>
    </div>
  </div>
);

export const ProductGridSkeleton = ({ count = 8 }) =>
  Array.from({ length: count }, (_, i) => <ProductCardSkeleton key={i} />);

export const ListSkeleton = ({ rows = 3 }) => (
  <div className="space-y-3.5" role="status" aria-label="Loading">
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="flex gap-4 p-4 rounded-3xl bg-white dark:bg-[#131b2e] border border-slate-200/80 dark:border-white/10">
        <Skeleton className="w-24 h-24 shrink-0" />
        <div className="grow space-y-3 py-2">
          <Skeleton className="h-3 w-1/4" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </div>
    ))}
  </div>
);

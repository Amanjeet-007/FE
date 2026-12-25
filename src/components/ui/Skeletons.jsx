/* eslint-disable react/prop-types */
export const Skeleton = ({ className = "" }) => (
  <div className={`skeleton rounded-xl ${className}`} aria-hidden="true" />
);

// Mirrors the real product card: image with badge and chip, name, price, full-width button.
export const ProductCardSkeleton = () => (
  <div className="rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-white/10 bg-white dark:bg-[#181B20]">
    <div className="relative">
      <Skeleton className="aspect-square !rounded-none" />
      <Skeleton className="absolute bottom-2 left-2 h-5 w-16 !rounded-full opacity-70" />
    </div>
    <div className="p-3 sm:p-4 space-y-3">
      <Skeleton className="h-2.5 w-1/4" />
      <Skeleton className="h-4 w-4/5" />
      <Skeleton className="h-5 w-1/2" />
      <Skeleton className="h-10 w-full" />
    </div>
  </div>
);

export const ProductGridSkeleton = ({ count = 8 }) =>
  Array.from({ length: count }, (_, i) => <ProductCardSkeleton key={i} />);

export const ChipsSkeleton = ({ count = 5 }) => (
  <div className="flex gap-2" aria-hidden="true">
    {Array.from({ length: count }, (_, i) => (
      <Skeleton key={i} className={`h-10 !rounded-full ${i % 2 ? "w-20" : "w-16"}`} />
    ))}
  </div>
);

export const ListSkeleton = ({ rows = 3 }) => (
  <div className="space-y-3.5" role="status" aria-label="Loading">
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="flex gap-4 p-4 rounded-2xl bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-white/10">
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

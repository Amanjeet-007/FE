/* eslint-disable react/prop-types */
import { useEffect, useRef } from "react";
import ProductGrid from "./ProductGrid";
import EmptyState from "../ui/EmptyState";

// After this many pages we switch to a button, so the footer stays reachable.
const AUTO_PAGES = 4;
const PRIMARY = "px-5 py-2.5 rounded-xl bg-[#D9532F] hover:bg-[#B8431F] text-white text-xs font-bold cursor-pointer";

export default function InfiniteProductList({ list, emptyTitle, emptyMessage, emptyActions, showDistance = false }) {
  const { items, total, page, hasMore, status, error, loadMore, retry } = list;
  const sentinelRef = useRef(null);
  const loading = status === "loading";
  const autoLoad = hasMore && status === "ready" && page < AUTO_PAGES;

  useEffect(() => {
    const node = sentinelRef.current;
    if (!autoLoad || !node) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && loadMore(),
      { rootMargin: "500px 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [autoLoad, loadMore, page]);

  if (status === "error" && items.length === 0) {
    return (
      <EmptyState variant="error" title="Something went wrong" message={error || "Connection failed. Please check your network and try again."}>
        <button onClick={retry} className={PRIMARY}>Reload Page</button>
      </EmptyState>
    );
  }

  if (status === "ready" && items.length === 0) {
    return (
      <EmptyState variant="search" title={emptyTitle} message={emptyMessage}>
        {emptyActions}
      </EmptyState>
    );
  }

  return (
    <>
      <ProductGrid products={items} loading={loading} skeletonCount={items.length ? 4 : 8} showDistance={showDistance} />
      <div ref={sentinelRef} className="h-px" />
      <div className="mt-8 flex flex-col items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
        {items.length > 0 && <p>Showing {items.length} of {total} products</p>}
        {status === "error" && (
          <>
            <p className="text-rose-500">{error}</p>
            <button onClick={retry} className={PRIMARY}>Retry</button>
          </>
        )}
        {status === "ready" && hasMore && !autoLoad && (
          <button onClick={loadMore} className={PRIMARY}>Load more</button>
        )}
      </div>
    </>
  );
}

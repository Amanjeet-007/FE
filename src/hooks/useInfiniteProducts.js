import { useCallback, useEffect, useRef, useState } from "react";

// Keeps loaded pages for a few minutes so "Back" restores the list and scroll position.
const cache = new Map();
const TTL = 5 * 60 * 1000;

const readCache = (key) => {
  const entry = cache.get(key);
  return entry && Date.now() - entry.savedAt < TTL ? entry.state : null;
};

const emptyState = (key) => ({
  key, items: [], total: 0, page: 0, hasMore: false, status: "loading", error: null,
});

/**
 * @param {string} key  unique per query + filters; changing it restarts from page 1
 * @param {(page: number, signal: AbortSignal) => Promise<{products, total, totalPages}>} fetchPage
 */
export default function useInfiniteProducts(key, fetchPage) {
  const [state, setState] = useState(() => readCache(key) || emptyState(key));
  const requestRef = useRef(null);
  const fetchRef = useRef(fetchPage);
  fetchRef.current = fetchPage;

  const load = useCallback(async (page, previous) => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    setState({ ...previous, status: "loading", error: null });

    try {
      const data = await fetchRef.current(page, controller.signal);
      if (controller.signal.aborted) return;

      const seen = new Set(previous.items.map((p) => p._id));
      const next = {
        key,
        items: [...previous.items, ...data.products.filter((p) => !seen.has(p._id))],
        total: data.total,
        page,
        hasMore: page < data.totalPages,
        status: "ready",
        error: null,
      };
      cache.set(key, { state: next, savedAt: Date.now() });
      setState(next);
    } catch (err) {
      if (controller.signal.aborted) return;
      setState({ ...previous, status: "error", error: err?.message || "Something went wrong" });
    } finally {
      if (requestRef.current === controller) requestRef.current = null;
    }
  }, [key]);

  useEffect(() => {
    const cached = readCache(key);
    if (cached) setState(cached);
    else load(1, emptyState(key));

    return () => {
      requestRef.current?.abort();
      requestRef.current = null;
    };
  }, [key, load]);

  // Never show the previous query's results while the new one is starting.
  const current = state.key === key ? state : readCache(key) || emptyState(key);

  const loadMore = useCallback(() => {
    if (requestRef.current || !current.hasMore) return;
    load(current.page + 1, current);
  }, [current, load]);

  const retry = useCallback(() => load(current.page + 1, current), [current, load]);

  return { ...current, loadMore, retry };
}

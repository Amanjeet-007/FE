import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { ShoppingBag, MessageCircle, Search, Store as StoreIcon, X } from "lucide-react";
import InfiniteProductList from "../components/product/InfiniteProductList";
import EmptyState from "../components/ui/EmptyState";
import useInfiniteProducts from "../hooks/useInfiniteProducts";
import useSession from "../hooks/useSession";
import { fetchStoreProductPage, getPublicStore } from "../Api/store";

const PAGE_SIZE = 12;

// A seller's own storefront: only their products, search, cart and checkout (all handled by NEO).
export default function ShopStore() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") || "";
  const sort = searchParams.get("sort") || "";
  const [text, setText] = useState(q);
  const [store, setStore] = useState(null);
  const [state, setState] = useState("loading"); // loading | ready | missing | error
  const cartCount = useSelector((s) => s.shop.cartCount);
  const { getSession } = useSession();
  const loggedIn = Boolean(getSession());

  useEffect(() => {
    const controller = new AbortController();
    setState("loading");
    getPublicStore(slug, controller.signal)
      .then((data) => {
        setStore(data);
        setState("ready");
        document.title = `${data.name} | Powered by NEO`;
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setState(err?.status === 404 || /not found/i.test(err?.message || "") ? "missing" : "error");
      });
    return () => controller.abort();
  }, [slug]);

  // Search runs shortly after typing stops; it lives in the URL so links and Back work.
  useEffect(() => {
    if (text === q) return undefined;
    const t = setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      if (text.trim()) next.set("q", text.trim());
      else next.delete("q");
      setSearchParams(next, { replace: true, preventScrollReset: true });
    }, 350);
    return () => clearTimeout(t);
  }, [text, q, searchParams, setSearchParams]);

  const list = useInfiniteProducts(`shop:${slug}:${q}:${sort}`, (page, signal) =>
    fetchStoreProductPage({ slug, params: { page, limit: PAGE_SIZE, q: q || undefined, sort: sort || undefined }, signal })
  );

  const setSort = (value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set("sort", value);
    else next.delete("sort");
    setSearchParams(next, { replace: true, preventScrollReset: true });
  };

  if (state === "loading") {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19]">
        <div className="h-24 skeleton" />
        <div className="max-w-7xl mx-auto p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }, (_, i) => <div key={i} className="aspect-square skeleton rounded-3xl" />)}
        </div>
      </div>
    );
  }

  if (state !== "ready") {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] flex items-center justify-center p-6">
        <EmptyState
          icon={StoreIcon}
          title={state === "missing" ? "This store is not available" : "Could not load the store"}
          message={state === "missing" ? "The link may be wrong, or the shop has paused its store." : "Please check your connection and try again."}
        >
          <Link to="/" className="px-5 py-2.5 rounded-xl bg-[#991b1b] text-white text-xs font-bold">Go to NEO</Link>
        </EmptyState>
      </div>
    );
  }

  const waLink = store.whatsapp
    ? `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(`Hi ${store.name}, I found your store on NEO.`)}`
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-white">
      <header className="bg-white dark:bg-[#131b2e] border-b border-slate-200/80 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex items-center gap-3 min-w-0 grow">
            {store.logo ? (
              <img src={store.logo} alt="" width="56" height="56" className="w-14 h-14 rounded-2xl object-cover bg-slate-100 dark:bg-slate-800 shrink-0" />
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-[#991b1b] text-white flex items-center justify-center text-xl font-black shrink-0" aria-hidden="true">
                {store.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <h1 className="text-lg sm:text-2xl font-black leading-tight truncate">{store.name}</h1>
              {store.tagline && <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{store.tagline}</p>}
              <Link to="/" className="text-[10px] font-semibold tracking-wide text-slate-400 hover:text-[#991b1b]">
                Powered by <span className="font-black">NEO</span>
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {waLink && (
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
              >
                <MessageCircle size={15} /> <span className="hidden sm:inline">Chat on</span> WhatsApp
              </a>
            )}
            <Link
              to="/cart"
              className="relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold"
              aria-label={`Bag, ${cartCount} items`}
            >
              <ShoppingBag size={15} /> Bag
              {cartCount > 0 && (
                <span className="min-w-5 h-5 px-1 rounded-full bg-[#991b1b] text-white text-[10px] flex items-center justify-center">{cartCount}</span>
              )}
            </Link>
            {!loggedIn && (
              <Link to="/auth" state={{ from: { pathname: `/s/${slug}` } }} className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold">
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between mb-6">
          <div className="relative sm:max-w-md w-full">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={`Search in ${store.name}`}
              aria-label={`Search products in ${store.name}`}
              className="w-full pl-10 pr-9 py-2.5 text-base sm:text-sm rounded-2xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-white/10"
            />
            {text && (
              <button onClick={() => setText("")} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer">
                <X size={15} />
              </button>
            )}
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-bold text-slate-400" aria-live="polite">
              {list.page > 0 ? `${list.total} ${list.total === 1 ? "product" : "products"}` : "Loading..."}
            </span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort products"
              className="px-3 py-2 text-xs font-semibold rounded-xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-white/10"
            >
              <option value="">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="best_selling">Best Selling</option>
            </select>
          </div>
        </div>

        <InfiniteProductList
          list={list}
          emptyTitle={q ? `No products match “${q}”` : "No products yet"}
          emptyMessage={q ? "Try a different word." : "This shop has not added any products yet."}
          emptyActions={q ? <button onClick={() => setText("")} className="px-5 py-2.5 rounded-xl bg-[#991b1b] text-white text-xs font-bold cursor-pointer">Clear search</button> : null}
        />
      </main>

      <footer className="py-6 text-center text-[11px] text-slate-400">
        Orders, payments and delivery are handled securely by{" "}
        <Link to="/" className="font-black text-slate-500 hover:text-[#991b1b]">NEO</Link>
      </footer>
    </div>
  );
}

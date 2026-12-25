import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { ShoppingBag, MessageCircle, Search, Store as StoreIcon, X } from "lucide-react";
import InfiniteProductList from "../components/product/InfiniteProductList";
import EmptyState from "../components/ui/EmptyState";
import useInfiniteProducts from "../hooks/useInfiniteProducts";
import useSession from "../hooks/useSession";
import { fetchStoreProductPage, getPublicStore } from "../Api/store";
import { getPreviewDesign } from "../Api/design";
import { themeVars } from "../components/store/storeTheme";
import "../components/store/storeTheme.css";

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
  const previewId = searchParams.get("preview");
  const [previewDesign, setPreviewDesign] = useState(null);
  const [previewError, setPreviewError] = useState("");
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

  // ?preview=<requestId>: the owner (or an admin) sees a proposed design before it goes live.
  useEffect(() => {
    if (!previewId) { setPreviewDesign(null); setPreviewError(""); return undefined; }
    const controller = new AbortController();
    getPreviewDesign(slug, previewId, controller.signal)
      .then((d) => { setPreviewDesign(d.design || null); setPreviewError(""); })
      .catch((err) => !controller.signal.aborted && setPreviewError(err?.message || "Could not load the preview. Please sign in as the shop owner."));
    return () => controller.abort();
  }, [slug, previewId]);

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
      <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1115]">
        <div className="h-24 skeleton" />
        <div className="max-w-7xl mx-auto p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }, (_, i) => <div key={i} className="aspect-square skeleton rounded-3xl" />)}
        </div>
      </div>
    );
  }

  if (state !== "ready") {
    return (
      <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1115] flex items-center justify-center p-6">
        <EmptyState
          icon={StoreIcon}
          title={state === "missing" ? "This store is not available" : "Could not load the store"}
          message={state === "missing" ? "The link may be wrong, or the shop has paused its store." : "Please check your connection and try again."}
        >
          <Link to="/" className="px-5 py-2.5 rounded-xl bg-[#D9532F] text-white text-xs font-bold">Go to NEO</Link>
        </EmptyState>
      </div>
    );
  }

  const waLink = store.whatsapp
    ? `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(`Hi ${store.name}, I found your store on NEO.`)}`
    : null;

  const design = previewId ? previewDesign : store.design;
  const themed = Boolean(design);

  return (
    <div
      className="min-h-screen flex flex-col bg-[#FAF9F6] dark:bg-[#0F1115] text-slate-900 dark:text-white"
      {...(themed && { "data-store-theme": "", style: themeVars(design) })}
    >
      {themed && design.css && <style>{design.css}</style>}
      {previewId && (
        <div role="status" className="bg-[#121417] text-white text-xs text-center px-4 py-2">
          {previewError || "Preview only. Customers still see your current design."}
        </div>
      )}
      <header data-slot="store-header" className="bg-white dark:bg-[#181B20] border-b border-slate-200/80 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex items-center gap-3 min-w-0 grow">
            {store.logo ? (
              <img data-slot="store-logo" src={store.logo} alt="" width="56" height="56" className="w-14 h-14 rounded-2xl object-cover bg-slate-100 dark:bg-slate-800 shrink-0" />
            ) : (
              <div data-slot="store-logo" className="w-14 h-14 rounded-2xl bg-[#D9532F] text-white flex items-center justify-center text-xl font-bold shrink-0" aria-hidden="true">
                {store.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <h1 data-slot="store-name" className="text-lg sm:text-2xl font-bold leading-tight truncate">{store.name}</h1>
              {store.tagline && <p data-slot="store-tagline" className="text-xs text-slate-500 dark:text-slate-400 truncate">{store.tagline}</p>}
              <Link to="/" data-slot="powered-by" className="text-[10px] font-semibold tracking-wide text-slate-400 hover:text-[#D9532F]">
                Powered by <span className="font-bold">NEO</span>
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {waLink && (
              <a
                href={waLink}
                data-slot="whatsapp-button"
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
                <span className="min-w-5 h-5 px-1 rounded-full bg-[#D9532F] text-white text-[10px] flex items-center justify-center">{cartCount}</span>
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
          <div data-slot="store-search" className="relative sm:max-w-md w-full">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={`Search in ${store.name}`}
              aria-label={`Search products in ${store.name}`}
              className="w-full pl-10 pr-9 py-2.5 text-base sm:text-sm rounded-2xl bg-white dark:bg-[#181B20] border border-slate-200 dark:border-white/10"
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
              data-slot="store-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort products"
              className="px-3 py-2 text-xs font-semibold rounded-xl bg-white dark:bg-[#181B20] border border-slate-200 dark:border-white/10"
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
          emptyActions={q ? <button onClick={() => setText("")} className="px-5 py-2.5 rounded-xl bg-[#D9532F] text-white text-xs font-bold cursor-pointer">Clear search</button> : null}
        />
      </main>

      <footer className="py-6 text-center text-[11px] text-slate-400">
        Orders, payments and delivery are handled securely by{" "}
        <Link to="/" className="font-bold text-slate-500 hover:text-[#D9532F]">NEO</Link>
      </footer>
    </div>
  );
}

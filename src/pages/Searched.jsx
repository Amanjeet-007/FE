import { useEffect, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { SlidersHorizontal, X, MapPin } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import InfiniteProductList from "../components/product/InfiniteProductList";
import SearchFilters, { priceLabel } from "../components/product/SearchFilters";
import useInfiniteProducts from "../hooks/useInfiniteProducts";
import BuyerLocationBar from "../components/map/BuyerLocationBar";
import useUserLocation from "../hooks/useUserLocation";
import { fetchProductPage } from "../Api/shop";

const PAGE_SIZE = 12;
const CHIP = "px-3.5 min-h-10 rounded-full border text-sm whitespace-nowrap cursor-pointer shrink-0 flex items-center gap-1.5";
const chipClass = (on) => `${CHIP} ${on ? "border-sky-500 bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300 font-semibold" : "border-slate-300 dark:border-white/20"}`;

export default function Searched() {
  const { productname } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { location } = useUserLocation();
  const [sheet, setSheet] = useState(false);

  // Everything lives in the URL so filters survive refresh, Back and shared links.
  // Location-only options are dropped while we do not know where the buyer is.
  const value = {
    sort: !location && searchParams.get("sort") === "nearest" ? "" : searchParams.get("sort") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    inStock: searchParams.get("inStock") === "true",
    cats: (searchParams.get("cat") || "").split(",").filter(Boolean),
    km: location ? searchParams.get("km") || "" : "",
  };
  const activeCount = [value.maxPrice, value.inStock, value.cats.length, value.km, value.sort && value.sort !== "nearest" ? "s" : ""].filter(Boolean).length;
  const hasFilters = activeCount > 0 || value.sort === "nearest";
  const coords = location ? `${location.lat},${location.lng}` : "";

  const list = useInfiniteProducts(
    `search:${productname}:${value.sort}:${value.maxPrice}:${value.inStock}:${value.cats.join("|")}:${value.km}:${coords}`,
    (page, signal) =>
      fetchProductPage({
        search: productname,
        params: {
          page,
          limit: PAGE_SIZE,
          sort: value.sort || undefined,
          maxPrice: value.maxPrice || undefined,
          inStock: value.inStock || undefined,
          cat: value.cats.length ? value.cats.join(",") : undefined,
          km: value.km || undefined,
          lat: location?.lat,
          lng: location?.lng,
        },
        signal,
      })
  );

  const update = (patch) => {
    const next = new URLSearchParams(searchParams);
    const merged = { ...value, ...patch };
    const set = (k, v) => (v ? next.set(k, v) : next.delete(k));
    set("sort", merged.sort);
    set("maxPrice", merged.maxPrice);
    set("inStock", merged.inStock ? "true" : "");
    set("cat", merged.cats.join(","));
    set("km", merged.km);
    setSearchParams(next, { replace: true, preventScrollReset: true });
  };
  const clear = () => setSearchParams({}, { replace: true, preventScrollReset: true });

  // Lock page scroll behind the phone filter sheet and let Escape close it.
  useEffect(() => {
    if (!sheet) return undefined;
    const onKey = (e) => e.key === "Escape" && setSheet(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [sheet]);

  const filters = <SearchFilters value={value} onChange={update} hasLocation={Boolean(location)} onClear={clear} hasFilters={hasFilters} />;

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1115] text-slate-900 dark:text-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8">
        <nav aria-label="Breadcrumb" className="text-sm text-slate-500 dark:text-slate-400">
          <Link to="/" className="hover:text-[#D9532F]">Home</Link> / <span className="text-slate-700 dark:text-slate-200">Search Results</span>
        </nav>
        <h1 className="text-2xl sm:text-3xl font-bold mt-2">
          Search Results for <span className="text-[#D9532F]">&ldquo;{productname}&rdquo;</span>
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1" aria-live="polite">
          {list.page > 0 ? `${list.total} ${list.total === 1 ? "item" : "items"} from verified local sellers` : "Searching..."}
        </p>

        <div className="mt-5"><BuyerLocationBar /></div>

        {/* Phones: quick chips, the rest lives in the sheet */}
        <div className="lg:hidden -mx-4 px-4 mb-4 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Quick filters">
          <button
            type="button"
            disabled={!location}
            title={location ? undefined : "Share your location first"}
            aria-pressed={value.sort === "nearest"}
            onClick={() => update({ sort: value.sort === "nearest" ? "" : "nearest" })}
            className={`${chipClass(value.sort === "nearest")} disabled:opacity-50`}
          ><MapPin size={14} /> Nearest shop first</button>
          <button type="button" aria-pressed={value.maxPrice === "2000"} onClick={() => update({ maxPrice: value.maxPrice === "2000" ? "" : "2000" })} className={chipClass(value.maxPrice === "2000")}>Under {priceLabel(2000)}</button>
          <button type="button" aria-pressed={value.inStock} onClick={() => update({ inStock: !value.inStock })} className={chipClass(value.inStock)}>In stock</button>
          <button type="button" onClick={() => setSheet(true)} className={chipClass(activeCount > 0)}><SlidersHorizontal size={14} /> Filters{activeCount > 0 ? ` (${activeCount})` : ""}</button>
        </div>

        <div className="lg:grid lg:grid-cols-[16rem_1fr] lg:gap-8 lg:items-start">
          <aside aria-label="Filters" className="hidden lg:block sticky top-4 rounded-2xl bg-white dark:bg-[#181B20] border border-slate-200/80 dark:border-white/10 p-4">
            {filters}
          </aside>

          <InfiniteProductList
            list={list}
            showDistance
            emptyTitle={`No products found for “${productname}”`}
            emptyMessage={hasFilters ? "Try removing a filter, or search for something broader." : "Check the spelling or try a broader term like “Jacket”, “Watch” or “Tech”."}
            emptyActions={
              hasFilters ? (
                <button onClick={clear} className="px-5 py-2.5 rounded-xl bg-[#D9532F] text-white text-xs font-bold cursor-pointer">Clear all filters</button>
              ) : (
                <Link to="/store" className="px-5 py-2.5 rounded-xl bg-[#D9532F] text-white text-xs font-bold">Browse Full Catalog</Link>
              )
            }
          />
        </div>
      </main>

      {sheet && (
        <div className="lg:hidden fixed inset-0 z-[1000] bg-black/50 flex items-end" role="dialog" aria-modal="true" aria-label="Filters" onClick={(e) => e.target === e.currentTarget && setSheet(false)}>
          <div className="w-full max-h-[88vh] overflow-y-auto bg-white dark:bg-[#0F1115] rounded-t-3xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg">Filters</h2>
              <button onClick={() => setSheet(false)} aria-label="Close filters" className="w-10 h-10 flex items-center justify-center cursor-pointer"><X size={20} /></button>
            </div>
            {filters}
            <button onClick={() => setSheet(false)} className="mt-4 w-full min-h-12 rounded-xl bg-[#D9532F] text-white font-bold cursor-pointer">
              Show {list.page > 0 ? list.total : ""} {list.total === 1 ? "item" : "items"}
            </button>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

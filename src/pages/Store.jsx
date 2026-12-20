import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import InfiniteProductList from "../components/product/InfiniteProductList";
import useInfiniteProducts from "../hooks/useInfiniteProducts";
import { fetchProductPage } from "../Api/shop";

const CATEGORIES = ["All", "Men", "Women", "Tech", "Watches", "Home", "Grocery", "Cake"];
const PRICE_LIMITS = [1000, 3000, 5000, 10000];
const PAGE_SIZE = 12;
const SELECT =
  "px-3 min-h-10 grow sm:grow-0 text-xs font-semibold rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200";

export default function Store() {
  // All filters live in the URL so they survive refresh, back and link sharing.
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category") || "All";
  const sort = searchParams.get("sort") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const inStock = searchParams.get("inStock") === "true";

  const list = useInfiniteProducts(`store:${category}:${sort}:${maxPrice}:${inStock}`, (page, signal) =>
    fetchProductPage({
      params: {
        page,
        limit: PAGE_SIZE,
        category: category === "All" ? undefined : category,
        sort: sort || undefined,
        maxPrice: maxPrice || undefined,
        inStock: inStock || undefined,
      },
      signal,
    })
  );

  const setFilter = (name, value) => {
    const next = new URLSearchParams(searchParams);
    if (value && value !== "All") next.set(name, value);
    else next.delete(name);
    setSearchParams(next, { replace: true, preventScrollReset: true });
  };

  const hasFilters = category !== "All" || sort || maxPrice || inStock;
  const resetFilters = () => setSearchParams({}, { replace: true, preventScrollReset: true });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 p-6 sm:p-10 rounded-[2rem] bg-gradient-to-r from-[#dc143c] via-[#d97706] to-[#0ea5e9] text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-black">NEO Marketplace Catalog</h1>
            <p className="text-xs sm:text-sm text-slate-100 mt-1 max-w-md">
              Discover artisan drops, high-performance tech, and luxury timepieces.
            </p>
          </div>
          <span className="self-start md:self-auto text-xs font-bold bg-white/20 backdrop-blur-md px-4 py-2 rounded-2xl" aria-live="polite">
            {list.page > 0 ? `${list.total} items listed` : "Loading..."}
          </span>
        </div>

        {/* Sticks under the navbar on larger screens; phones lack the height for it */}
        <div className="md:sticky md:top-16 z-30 -mx-4 px-4 sm:mx-0 sm:px-4 py-3 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white/95 dark:bg-[#131b2e]/95 backdrop-blur-md sm:rounded-3xl border-y sm:border border-slate-200/80 dark:border-white/10 shadow-sm">
          <div className="flex items-center gap-1 swipe-x">
            {CATEGORIES.map((name) => (
              <button
                key={name}
                onClick={() => setFilter("category", name)}
                aria-pressed={category === name}
                className={`relative px-4 min-h-10 rounded-2xl text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  category === name ? "text-white" : "text-slate-600 dark:text-slate-300 hover:text-[#991b1b]"
                }`}
              >
                {category === name && (
                  <motion.span layoutId="category-pill" className="absolute inset-0 rounded-2xl bg-[#dc143c]" />
                )}
                <span className="relative">{name}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select value={sort} onChange={(e) => setFilter("sort", e.target.value)} aria-label="Sort products" className={SELECT}>
              <option value="">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="best_selling">Best Selling</option>
            </select>

            <select value={maxPrice} onChange={(e) => setFilter("maxPrice", e.target.value)} aria-label="Maximum price" className={SELECT}>
              <option value="">Any price</option>
              {PRICE_LIMITS.map((price) => (
                <option key={price} value={price}>Under ₹{price.toLocaleString("en-IN")}</option>
              ))}
            </select>

            <label className="flex items-center gap-2 min-h-10 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => setFilter("inStock", e.target.checked ? "true" : "")}
                className="w-4 h-4 accent-[#dc143c]"
              />
              In stock
            </label>

            {hasFilters && (
              <button onClick={resetFilters} className="min-h-10 px-2 text-xs font-bold text-[#991b1b] underline cursor-pointer">
                Clear
              </button>
            )}
          </div>
        </div>

        <InfiniteProductList
          list={list}
          emptyTitle="No matching products found"
          emptyMessage="Try changing the category or price filters."
          emptyActions={
            <button onClick={resetFilters} className="px-5 py-2.5 rounded-xl bg-[#0ea5e9] text-white text-xs font-bold">
              Reset Filters
            </button>
          }
        />
      </main>

      <Footer />
    </div>
  );
}

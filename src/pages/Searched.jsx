import { useParams, useSearchParams, Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import InfiniteProductList from "../components/product/InfiniteProductList";
import useInfiniteProducts from "../hooks/useInfiniteProducts";
import BuyerLocationBar from "../components/map/BuyerLocationBar";
import useUserLocation from "../hooks/useUserLocation";
import { fetchProductPage } from "../Api/shop";
import { Search, ArrowLeft } from "lucide-react";

const PAGE_SIZE = 12;

export default function Searched() {
  const { productname } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { location } = useUserLocation();
  // "nearest" only makes sense once we know where the buyer is.
  const sort = location || searchParams.get("sort") !== "nearest" ? searchParams.get("sort") || "" : "";
  const coords = location ? `${location.lat},${location.lng}` : "";

  const list = useInfiniteProducts(`search:${productname}:${sort}:${coords}`, (page, signal) =>
    fetchProductPage({
      search: productname,
      params: {
        page,
        limit: PAGE_SIZE,
        sort: sort || undefined,
        lat: location?.lat,
        lng: location?.lng,
      },
      signal,
    })
  );

  // The sort lives in the URL so it survives refresh, back and link sharing.
  const handleSort = (value) =>
    setSearchParams(value ? { sort: value } : {}, { replace: true, preventScrollReset: true });

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1115] text-slate-900 dark:text-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <Link to="/store" className="inline-flex items-center gap-1.5 min-h-10 text-xs font-bold text-[#0284C7] hover:underline">
              <ArrowLeft size={14} /> Back to Store
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
              <Search className="text-[#D9532F]" /> Search Results
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Showing matching items for{" "}
              <span className="font-bold text-slate-900 dark:text-white">&ldquo;{productname}&rdquo;</span>
            </p>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-bold text-slate-400" aria-live="polite">
              {list.page > 0 ? `${list.total} items found` : "Searching..."}
            </span>
            <select
              value={sort}
              onChange={(e) => handleSort(e.target.value)}
              aria-label="Sort results"
              className="px-3 py-2 text-xs font-semibold rounded-xl bg-white dark:bg-[#181B20] border border-slate-200 dark:border-white/10"
            >
              <option value="">Sort: Relevant</option>
              {location && <option value="nearest">Nearest shop first</option>}
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="best_selling">Best Selling</option>
            </select>
          </div>
        </div>

        <BuyerLocationBar />

        <InfiniteProductList
          list={list}
          showDistance
          emptyTitle={`No products found for “${productname}”`}
          emptyMessage="Check the spelling or try a broader term like “Jacket”, “Watch” or “Tech”."
          emptyActions={
            <Link to="/store" className="px-5 py-2.5 rounded-xl bg-[#D9532F] text-white text-xs font-bold">
              Browse Full Catalog
            </Link>
          }
        />
      </main>

      <Footer />
    </div>
  );
}

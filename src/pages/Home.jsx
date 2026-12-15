import { useState, useEffect } from "react";
import { allProducts } from "../Api/shop";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import SaleGrid from "../components/SalesGrid";
import StoreMap from "../components/StoreMap";
import ProductGrid from "../components/product/ProductGrid";
import EmptyState from "../components/ui/EmptyState";
import Countdown from "../components/Countdown";
import AdsSlider from "../components/AdsSlider";
import useSession from "../hooks/useSession";
import { Link } from "react-router-dom";
import {
  Flame,
  Truck,
  RotateCcw,
  ShieldCheck,
  Headphones,
  ArrowRight,
  Clock,
  PackageSearch,
} from "lucide-react";

const CATEGORIES = [
  { name: "All" },
  { name: "Men" },
  { name: "Women" },
  { name: "Tech" },
  { name: "Watches" },
  { name: "Home" },
  { name: "Grocery" },
  { name: "Cake" },
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  const { getSession } = useSession();
  const user = getSession();
  const isSeller = user?.role === "seller";

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    const params = { limit: 12 };
    if (selectedCategory !== "All") params.category = selectedCategory;

    allProducts(params).then((data) => {
      if (!isMounted) return;
      setProducts(data);
      setLoading(false);
    });
    return () => {
      isMounted = false;
    };
  }, [selectedCategory]);

  return (
    <div className="bg-slate-50 dark:bg-[#0b0f19] min-h-screen font-sans text-slate-900 dark:text-white transition-colors duration-200">
      <Navbar />

      {/* Solid Refined Announcement Ribbon (No Messy Gradient) */}
      <div className="bg-[#991b1b] text-white py-2 px-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-semibold">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span className="uppercase tracking-wider font-bold">
              Limited Edition Curations & Flash Pricing
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-rose-100 flex items-center gap-1">
              <Clock size={13} /> Time Remaining:
            </span>
            <Countdown />
            <Link to="/store" className="text-amber-300 hover:text-white underline text-[11px] font-bold">
              Shop Now &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Hero 3-Column Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row gap-5 h-auto md:h-[60vh]">
          {/* Left: On Sale Drops */}
          <div className="w-full md:w-1/3 flex flex-col">
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Flame className="text-[#991b1b]" size={18} />
                Curated Drops
              </h2>
              <Link to="/store" className="text-xs font-semibold text-[#b45309] hover:underline">
                View all &rarr;
              </Link>
            </div>
            <SaleGrid />
          </div>

          {/* Middle: Ads Slider Banner */}
          <div className="w-full md:w-1/3 relative h-[45vh] md:h-full rounded-3xl overflow-hidden shadow-lg border border-slate-200/80 dark:border-white/10">
            <AdsSlider />
          </div>

          {/* Right: Divided Top (Connected Stores) & Bottom (Live Map) */}
          <StoreMap />
        </div>
      </section>

      {/* Category Filter Chips */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.name;
            return (
              <button
                key={cat.name}
                onClick={() => setSelectedCategory(cat.name)}
                className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#991b1b] text-white shadow-sm"
                    : "bg-white dark:bg-[#131b2e] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:border-slate-400"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </section>

      {/* Product Catalog Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {selectedCategory === "All" ? "Featured Catalog" : `${selectedCategory} Collection`}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Verified local craft, genuine luxury, and direct atelier pieces.
            </p>
          </div>

          <Link
            to="/store"
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 transition-all"
          >
            Explore All <ArrowRight size={14} />
          </Link>
        </div>

        {loading || products.length > 0 ? (
          <ProductGrid products={loading ? [] : products} loading={loading} />
        ) : (
          <EmptyState icon={PackageSearch} title="No products found in this category" message="Check back soon for new seasonal drops." />
        )}
      </section>

      {/* SELLER ONBOARDING BANNER: HIDE IF USER IS ALREADY A SELLER */}
      {!isSeller && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="rounded-3xl bg-[#0f172a] border border-slate-800 p-8 sm:p-10 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-950/60 px-2.5 py-1 rounded-full border border-amber-500/20">
                Merchant Program
              </span>
              <h2 className="text-2xl sm:text-3xl font-black mt-3 leading-snug">
                Own a brand or boutique? Partner with NEO.
              </h2>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Reach discerning shoppers across India. 0% platform commission for the first 30 days, integrated doorstep pickups, and transparent analytics.
              </p>
            </div>

            <div className="shrink-0 flex items-center gap-3">
              <Link
                to="/request"
                className="px-6 py-3.5 rounded-2xl bg-[#991b1b] hover:bg-[#7f1d1d] text-white font-bold text-xs shadow-md transition-all inline-flex items-center gap-2"
              >
                Apply as a Merchant <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Trust & Guarantee Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 border-t border-slate-200/80 dark:border-white/10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-white dark:bg-[#131b2e] border border-slate-200/60 dark:border-white/5">
            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#991b1b] flex items-center justify-center shrink-0">
              <Truck size={20} />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                Pan-India Free Shipping
              </h4>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                On all eligible orders over ₹499
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 rounded-2xl bg-white dark:bg-[#131b2e] border border-slate-200/60 dark:border-white/5">
            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#b45309] flex items-center justify-center shrink-0">
              <RotateCcw size={20} />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                7-Day Easy Return
              </h4>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                No-questions-asked doorstep pickup
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 rounded-2xl bg-white dark:bg-[#131b2e] border border-slate-200/60 dark:border-white/5">
            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-emerald-600 flex items-center justify-center shrink-0">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                100% Genuine Certified
              </h4>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                Directly from verified merchants
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 rounded-2xl bg-white dark:bg-[#131b2e] border border-slate-200/60 dark:border-white/5">
            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-sky-600 flex items-center justify-center shrink-0">
              <Headphones size={20} />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                Dedicated Support
              </h4>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                Prompt WhatsApp resolution
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

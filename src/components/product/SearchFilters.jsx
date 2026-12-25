/* eslint-disable react/prop-types */
import { MapPin } from "lucide-react";

export const SEARCH_CATEGORIES = ["Men", "Women", "Tech", "Watches", "Home", "Grocery", "Cake"];
export const DISTANCES = [2, 5, 10];
const MAX_PRICE = 10000;
const STEP = 500;

export const priceLabel = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

// The filters shared by the desktop sidebar and the phone bottom sheet. `value` mirrors the URL.
export default function SearchFilters({ value, onChange, hasLocation, onClear, hasFilters }) {
  const { sort, maxPrice, inStock, cats, km } = value;
  const price = maxPrice ? Number(maxPrice) : MAX_PRICE;
  const toggleCat = (c) => onChange({ cats: cats.includes(c) ? cats.filter((x) => x !== c) : [...cats, c] });

  return (
    <div className="space-y-5 text-sm">
      <div>
        <label htmlFor="sf-sort" className="sr-only">Sort results</label>
        <div className="relative">
          <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-sky-600 pointer-events-none" aria-hidden="true" />
          <select
            id="sf-sort"
            value={sort}
            onChange={(e) => onChange({ sort: e.target.value })}
            className="w-full h-11 pl-9 pr-3 rounded-lg bg-white dark:bg-[#0F1115] border border-slate-200 dark:border-white/15 text-base sm:text-sm"
          >
            <option value="">Sort: Relevant</option>
            {hasLocation && <option value="nearest">Sort: Nearest shop first</option>}
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="best_selling">Best Selling</option>
          </select>
        </div>
      </div>

      <div className="border-t border-slate-100 dark:border-white/10 pt-4">
        <label htmlFor="sf-price" className="font-medium">
          Max price: {maxPrice ? `Under ${priceLabel(price)}` : "Any"}
        </label>
        <input
          id="sf-price"
          type="range"
          min={STEP}
          max={MAX_PRICE}
          step={STEP}
          value={price}
          onChange={(e) => onChange({ maxPrice: Number(e.target.value) >= MAX_PRICE ? "" : e.target.value })}
          className="w-full mt-2 accent-[#D9532F]"
        />
        <div className="flex justify-between text-xs text-slate-500"><span>₹0</span><span>{maxPrice ? priceLabel(price) : "Any"}</span></div>
      </div>

      <div className="border-t border-slate-100 dark:border-white/10 pt-4 flex items-center justify-between">
        <label htmlFor="sf-stock" className="font-medium">In stock only</label>
        <button
          id="sf-stock"
          type="button"
          role="switch"
          aria-checked={inStock}
          onClick={() => onChange({ inStock: !inStock })}
          className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${inStock ? "bg-emerald-500" : "bg-slate-300 dark:bg-white/20"}`}
        >
          <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${inStock ? "translate-x-5" : ""}`} />
        </button>
      </div>

      <fieldset className="border-t border-slate-100 dark:border-white/10 pt-4">
        <legend className="font-medium mb-2">Categories</legend>
        <div className="space-y-1">
          {SEARCH_CATEGORIES.map((c) => (
            <label key={c} className="flex items-center gap-2.5 min-h-10 cursor-pointer">
              <input type="checkbox" checked={cats.includes(c)} onChange={() => toggleCat(c)} className="w-4 h-4 accent-[#D9532F]" />
              {c}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="border-t border-slate-100 dark:border-white/10 pt-4">
        <legend className="font-medium mb-2">Distance</legend>
        <div className="flex flex-wrap gap-2">
          {DISTANCES.map((d) => (
            <button
              key={d}
              type="button"
              disabled={!hasLocation}
              aria-pressed={km === String(d)}
              onClick={() => onChange({ km: km === String(d) ? "" : String(d) })}
              className={`px-3.5 min-h-10 rounded-full border text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                km === String(d) ? "border-[#D9532F] text-[#D9532F] bg-orange-50 dark:bg-[#D9532F]/10 font-semibold" : "border-slate-300 dark:border-white/20"
              }`}
            >
              Under {d} km
            </button>
          ))}
        </div>
        {!hasLocation && <p className="text-xs text-slate-500 mt-2">Share your location to filter by distance.</p>}
      </fieldset>

      <button
        type="button"
        onClick={onClear}
        disabled={!hasFilters}
        className="w-full min-h-11 rounded-lg border border-slate-300 dark:border-white/20 text-sm font-medium cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Clear all filters
      </button>
    </div>
  );
}

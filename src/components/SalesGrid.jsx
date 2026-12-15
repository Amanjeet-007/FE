import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const SALE_ITEMS = [
  {
    id: "sale-crimson",
    title: "Heritage Outerwear",
    subtitle: "Up to 40% Off",
    tag: "CURATED DROP",
    category: "Men",
    img: "https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?q=80&w=600",
  },
  {
    id: "sale-gold",
    title: "Artisan Timepieces",
    subtitle: "Direct Atelier Pricing",
    tag: "PREMIUM",
    category: "Watches",
    img: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=600",
  },
  {
    id: "sale-ice",
    title: "Acoustic Audio",
    subtitle: "Studio Fidelity",
    tag: "FEATURED",
    category: "Tech",
    img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600",
  },
];

export default function SaleGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 h-full">
      {SALE_ITEMS.map((item) => (
        <Link
          key={item.id}
          to={`/store?category=${encodeURIComponent(item.category)}`}
          className="relative overflow-hidden rounded-3xl group h-36 sm:h-auto bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-sm hover:shadow-lg transition-all duration-300 block"
        >
          {/* Background image */}
          <img
            src={item.img}
            alt={item.title}
            className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-75 group-hover:scale-105 transition-all duration-500"
          />

          {/* Dark Contrast Overlay (Solid, Not Rainbow) */}
          <div className="absolute inset-0 bg-slate-950/50 p-4 flex flex-col justify-between">
            <span className="self-start px-2.5 py-0.5 rounded-full text-white text-[9px] font-bold uppercase tracking-wider bg-black/60 backdrop-blur-md">
              {item.tag}
            </span>

            <div>
              <p className="text-white font-bold text-sm drop-shadow-sm">
                {item.title}
              </p>
              <p className="text-amber-300 text-xs font-semibold">
                {item.subtitle}
              </p>
            </div>
          </div>
        </Link>
      ))}

      {/* Explore All Drops Card */}
      <Link
        to="/store"
        className="relative overflow-hidden rounded-3xl group h-36 sm:h-auto bg-slate-900 dark:bg-[#131b2e] border border-slate-800 p-4 flex flex-col justify-between hover:border-slate-600 transition-all duration-300 shadow-sm"
      >
        <div className="w-8 h-8 rounded-xl bg-[#991b1b] flex items-center justify-center text-white text-xs font-bold">
          N
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Catalog
          </span>
          <h4 className="text-white font-bold text-sm flex items-center justify-between mt-0.5">
            Explore All Collections <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </h4>
        </div>
      </Link>
    </div>
  );
}
import { useState } from "react";
import { MapPin, Store, Clock, Phone, ChevronRight, CheckCircle2 } from "lucide-react";

const CONNECTED_SHOPS = [
  {
    id: "cp-flagship",
    name: "Apex Atelier & Drops",
    area: "Connaught Place, Central Delhi",
    status: "Open • 2h Dispatch",
    phone: "+91 11 4982 7100",
    embedUrl:
      "https://www.openstreetmap.org/export/embed.html?bbox=77.2140%2C28.6280%2C77.2250%2C28.6360&amp;layer=mapnik&amp;marker=28.6315%2C77.2195",
  },
  {
    id: "south-ex",
    name: "Aura Silk & Couture Hub",
    area: "South Extension II, New Delhi",
    status: "Open • Verified Merchant",
    phone: "+91 11 4123 8899",
    embedUrl:
      "https://www.openstreetmap.org/export/embed.html?bbox=77.2150%2C28.5680%2C77.2300%2C28.5780&amp;layer=mapnik&amp;marker=28.5720%2C77.2220",
  },
  {
    id: "khan-market",
    name: "Heritage Timepieces & Craft",
    area: "Khan Market, New Delhi",
    status: "Open • Express Pickup",
    phone: "+91 11 4321 0055",
    embedUrl:
      "https://www.openstreetmap.org/export/embed.html?bbox=77.2200%2C28.5950%2C77.2350%2C28.6050&amp;layer=mapnik&amp;marker=28.6000%2C77.2280",
  },
  {
    id: "nehru-place",
    name: "Metro Audio & Tech Lab",
    area: "Nehru Place Plaza, New Delhi",
    status: "Open • Same-Day Dispatch",
    phone: "+91 11 2644 9900",
    embedUrl:
      "https://www.openstreetmap.org/export/embed.html?bbox=77.2450%2C28.5450%2C77.2600%2C28.5580&amp;layer=mapnik&amp;marker=28.5500%2C77.2510",
  },
];

export default function StoreMap() {
  const [selectedShop, setSelectedShop] = useState(CONNECTED_SHOPS[0]);

  return (
    <div className="w-full md:w-1/3 h-full flex flex-col gap-3">
      {/* =========================================================================
          TOP DIV: Stores Connected in Your Area (User Requested Architecture)
         ========================================================================= */}
      <div className="bg-white dark:bg-[#131b2e] p-5 rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-sm flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Store size={12} className="text-[#991b1b]" /> Local Merchants
            </span>
            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full border border-emerald-500/20">
              Live Network
            </span>
          </div>

          <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-baseline gap-2">
            <span>18+ Connected Stores</span>
            <span className="text-xs font-semibold text-slate-400">in Delhi NCR</span>
          </h3>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Verified local ateliers & brand partners ready for doorstep dispatch.
          </p>
        </div>

        {/* Shop Pills / Selector */}
        <div className="mt-3.5 space-y-1.5">
          {CONNECTED_SHOPS.map((shop) => {
            const isSelected = selectedShop.id === shop.id;
            return (
              <button
                key={shop.id}
                onClick={() => setSelectedShop(shop)}
                className={`w-full p-2 rounded-xl text-left text-xs transition-all flex items-center justify-between cursor-pointer ${
                  isSelected
                    ? "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-bold border-l-3 border-[#991b1b]"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                }`}
              >
                <div className="truncate pr-2">
                  <span className="block truncate">{shop.name}</span>
                  <span className="block text-[10px] text-slate-400 font-normal truncate">
                    {shop.area}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 font-semibold shrink-0">
                  {shop.status.split("•")[1] || "Active"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* =========================================================================
          BOTTOM DIV: Live Map Display
         ========================================================================= */}
      <div className="relative grow rounded-3xl overflow-hidden border border-slate-200/80 dark:border-white/10 shadow-sm bg-slate-900 min-h-[180px]">
        <iframe
          className="w-full h-full opacity-90 transition-opacity duration-300"
          src={selectedShop.embedUrl}
          style={{ border: 0 }}
          title={selectedShop.name}
          loading="lazy"
        />

        {/* Bottom Floating Bar */}
        <div className="absolute bottom-3 inset-x-3 bg-slate-900/90 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-white/10 text-white flex items-center justify-between shadow-xl">
          <div className="truncate pr-2">
            <p className="text-xs font-bold truncate text-white">{selectedShop.name}</p>
            <p className="text-[10px] text-slate-400 truncate">{selectedShop.area}</p>
          </div>
          <a
            href={`tel:${selectedShop.phone}`}
            className="text-[11px] font-bold text-amber-400 hover:underline shrink-0 flex items-center gap-1"
          >
            <Phone size={11} /> Call
          </a>
        </div>
      </div>
    </div>
  );
}
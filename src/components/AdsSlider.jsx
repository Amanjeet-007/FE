import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const ADS = [
  {
    id: "atelier-outerwear",
    img: "https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=1200&auto=format&fit=crop",
    heading: "Heritage Outerwear",
    slogan: "Handcrafted insulated jackets and minimalist streetwear.",
    tag: "FEATURED DROP",
    category: "Men",
  },
  {
    id: "timepieces",
    img: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=1200&auto=format&fit=crop",
    heading: "Swiss Chronographs",
    slogan: "Precision movements with luxury sunburst dials.",
    tag: "ATELIER EDITION",
    category: "Watches",
  },
  {
    id: "studio-sound",
    img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1200&auto=format&fit=crop",
    heading: "Studio Acoustic ANC",
    slogan: "High-fidelity studio wireless with 50-hour battery life.",
    tag: "TECH VAULT",
    category: "Tech",
  },
];

export default function AdsSlider() {
  const [adsIndex, setAdsIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setAdsIndex((prevIndex) =>
        prevIndex === ADS.length - 1 ? 0 : prevIndex + 1
      );
    }, 5500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full relative h-[45vh] md:h-full rounded-3xl overflow-hidden shadow-sm group bg-slate-950">
      {ADS.map((el, i) => (
        <div
          key={el.id}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            i === adsIndex ? "opacity-100 z-10" : "opacity-0 z-0"
          }`}
        >
          <img
            src={el.img}
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
            alt={el.heading}
          />
          {/* Clean Solid Dark Contrast (No harsh rainbow gradient) */}
          <div className="absolute inset-0 bg-slate-950/45 flex flex-col justify-end p-6 sm:p-8 text-white">
            <span className="bg-black/60 backdrop-blur-md text-white text-[9px] uppercase tracking-[0.2em] font-bold w-fit px-3 py-1 rounded-full mb-2.5">
              {el.tag}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black mb-1 drop-shadow-sm">
              {el.heading}
            </h2>
            <p className="text-slate-200 text-xs sm:text-sm mb-4 opacity-90 max-w-sm">
              {el.slogan}
            </p>
            <Link
              to={`/store?category=${el.category}`}
              className="inline-flex items-center gap-2 bg-white text-slate-950 px-5 py-2.5 rounded-xl font-bold text-xs w-fit hover:bg-slate-100 transition-all active:scale-95 shadow-md"
            >
              Shop Collection <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      ))}

      {/* Indicator dots */}
      <div className="absolute bottom-4 right-6 z-20 flex gap-1.5">
        {ADS.map((_, i) => (
          <button
            key={i}
            onClick={() => setAdsIndex(i)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === adsIndex ? "w-5 bg-white" : "w-1.5 bg-white/40"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";

export default function Logo({ size = "text-xl" }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 group select-none">
      {/* 1 Single Color Icon Mark: Refined Deep Crimson */}
      <div className="w-8 h-8 rounded-xl bg-[#991b1b] text-white flex items-center justify-center font-black text-sm tracking-tighter shadow-sm group-hover:scale-105 transition-transform duration-200">
        N
      </div>

      {/* 1 Single Color Clean Typography */}
      <div className="flex flex-col leading-none">
        <span className={`font-black tracking-tight ${size} text-slate-900 dark:text-white`}>
          NEOSHOP
        </span>
        <span className="text-[9px] font-bold tracking-widest uppercase text-slate-400 dark:text-slate-500 mt-0.5">
          Marketplace
        </span>
      </div>
    </Link>
  );
}
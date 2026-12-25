/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";

// Brand mark from the design sheet: a bold terracotta "N" cut by a diagonal.
export function LogoMark({ className = "w-9 h-9" }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <path d="M4 36V4h9l14 20V4h9v32h-9L13 16v20H4Z" fill="#D9532F" />
      <path d="M13 16l14 20h9L22 16H13Z" fill="#B8431F" opacity="0.55" />
    </svg>
  );
}

export default function Logo({ size = "text-xl" }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 group select-none" aria-label="NEOSHOP home">
      <span className="group-hover:scale-105 transition-transform duration-200">
        <LogoMark />
      </span>
      <div className="flex flex-col leading-none">
        <span className={`font-bold tracking-tight ${size} text-[#121417] dark:text-white`}>NEOSHOP</span>
        <span className="text-[9px] font-semibold tracking-widest uppercase text-[#6B7280] mt-0.5">Marketplace</span>
      </div>
    </Link>
  );
}

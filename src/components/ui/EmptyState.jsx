/* eslint-disable react/prop-types */
import { motion } from "framer-motion";

// Line-art illustrations from the design sheet: charcoal strokes, one terracotta accent.
const INK = "#121417";
const ACCENT = "#D9532F";

const Illustration = ({ variant }) => {
  const common = { width: 112, height: 112, viewBox: "0 0 112 112", fill: "none", "aria-hidden": true, className: "mx-auto mb-4" };
  const stroke = { stroke: INK, strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" };
  if (variant === "bag")
    return (
      <svg {...common}>
        <path d="M30 40h52l5 50a4 4 0 0 1-4 4.4H29a4 4 0 0 1-4-4.4L30 40Z" {...stroke} />
        <path d="M42 40v-6a14 14 0 0 1 28 0v6" {...stroke} />
        <path d="M24 22v8M20 26h8M92 18v6M89 21h6" stroke={ACCENT} strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="86" cy="52" r="2.5" stroke={INK} strokeWidth="2" />
      </svg>
    );
  if (variant === "error")
    return (
      <svg {...common}>
        <path d="M38 30 52 44M62 58l14 14" {...stroke} />
        <path d="M30 38l10-10 14 14-10 10a10 10 0 0 1-14-14ZM82 74 72 84 58 70l10-10a10 10 0 0 1 14 14Z" {...stroke} />
        <path d="M70 34l8-8M86 26l-8 8" {...stroke} />
        <path d="M84 84l10 12H74l10-12Z" stroke={ACCENT} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M84 89v3M84 94.5v.01" stroke={ACCENT} strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  // search (default)
  return (
    <svg {...common}>
      <rect x="14" y="20" width="76" height="62" rx="6" {...stroke} />
      <path d="M14 34h76" {...stroke} />
      <circle cx="23" cy="27" r="1.5" fill={INK} />
      <circle cx="29" cy="27" r="1.5" fill={INK} />
      <circle cx="35" cy="27" r="1.5" fill={INK} />
      <rect x="22" y="44" width="16" height="12" rx="2" stroke={INK} strokeWidth="2" strokeDasharray="3 3" />
      <rect x="22" y="62" width="16" height="12" rx="2" stroke={INK} strokeWidth="2" strokeDasharray="3 3" />
      <circle cx="68" cy="60" r="16" fill="#FAF9F6" {...stroke} />
      <path d="M80 72l16 16" stroke={ACCENT} strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
};

export default function EmptyState({ icon: Icon, variant, title, message, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center py-12 sm:py-16 px-6 sm:px-8 bg-white dark:bg-[#181B20] rounded-2xl border border-[#E5E7EB] dark:border-white/10 shadow-sm"
    >
      {variant ? (
        <div className="dark:invert dark:hue-rotate-180">
          <Illustration variant={variant} />
        </div>
      ) : (
        Icon && (
          <div className="w-16 h-16 rounded-full bg-[#F3F4F6] dark:bg-slate-800 text-[#6B7280] flex items-center justify-center mx-auto mb-4">
            <Icon size={28} />
          </div>
        )
      )}
      <h2 className="text-xl font-bold text-[#121417] dark:text-white">{title}</h2>
      {message && <p className="text-sm text-[#6B7280] dark:text-slate-400 mt-1.5 max-w-sm mx-auto">{message}</p>}
      {children && (
        <div
          className="mt-5 flex flex-wrap justify-center gap-3
            [&_button]:min-h-10 [&_button]:px-5 [&_button]:rounded-xl [&_button]:border [&_button]:border-[#D1D5DB] dark:[&_button]:border-white/20
            [&_button]:bg-white dark:[&_button]:bg-transparent [&_button]:text-[#121417] dark:[&_button]:text-white [&_button]:text-sm [&_button]:font-medium
            [&_button:hover]:border-[#D9532F] [&_button:hover]:text-[#D9532F]"
        >
          {children}
        </div>
      )}
    </motion.div>
  );
}

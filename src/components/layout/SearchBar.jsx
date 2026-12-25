/* eslint-disable react/prop-types */
import { useEffect, useId, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { searchProduct } from "../../Api/product";
import HighlightMatch from "../common/HighlightMatch";
import { sizedImage } from "../../utils/image";

const termFromPath = (pathname) => {
  const match = pathname.match(/^\/searched\/(.+)$/);
  if (!match) return "";
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
};

export default function SearchBar({ className = "" }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const listId = useId();
  const rootRef = useRef(null);
  const [query, setQuery] = useState(() => termFromPath(pathname));
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const visible = open && query.trim().length >= 2 && suggestions.length > 0;

  // Debounced; the "stale" flag drops replies that arrive after the user typed more.
  useEffect(() => {
    const term = query.trim();
    setActive(-1);
    if (term.length < 2) {
      setSuggestions([]);
      return;
    }
    let stale = false;
    const timer = setTimeout(async () => {
      const res = await searchProduct(term);
      if (!stale) setSuggestions(res.suggestions || []);
    }, 300);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    const onPointerDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const go = (to) => {
    setOpen(false);
    document.activeElement?.blur();
    navigate(to);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (visible && active >= 0) go(`/productDetails/${suggestions[active]._id}`);
    else if (query.trim()) go(`/searched/${encodeURIComponent(query.trim())}`);
  };

  const handleKeyDown = (e) => {
    if (!visible) return;
    if (e.key === "Escape") {
      e.preventDefault(); // otherwise a search input also erases the typed text
      setOpen(false);
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % suggestions.length);
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    }
  };

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <form onSubmit={handleSubmit} role="search" className="relative w-full">
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search products, brands, categories..."
          aria-label="Search products"
          role="combobox"
          aria-expanded={visible}
          aria-controls={listId}
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          autoComplete="off"
          className="w-full bg-slate-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 pl-10 pr-10 py-2.5 rounded-2xl text-base md:text-xs border border-transparent focus:border-[#D9532F] focus:bg-white dark:focus:bg-[#181B20] focus:outline-none transition-all [&::-webkit-search-cancel-button]:hidden"
        />
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-white"
          >
            <X size={14} />
          </button>
        )}
      </form>

      <AnimatePresence>
        {visible && (
          <motion.ul
            id={listId}
            role="listbox"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-[#181B20] rounded-2xl shadow-xl border border-slate-200 dark:border-white/10 overflow-hidden z-50"
          >
            {suggestions.map((item, i) => (
              <li
                key={item._id}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseEnter={() => setActive(i)}
                onClick={() => go(`/productDetails/${item._id}`)}
                className={`flex items-center gap-3 px-3 py-2 cursor-pointer ${i === active ? "bg-slate-100 dark:bg-slate-800" : ""}`}
              >
                <img
                  src={sizedImage(item.images?.[0]?.name, 80)}
                  alt=""
                  className="w-9 h-9 rounded-lg object-cover bg-slate-100 dark:bg-slate-800"
                />
                <span className="grow text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                  <HighlightMatch text={item.name} query={query.trim()} />
                </span>
                <span className="text-xs font-bold text-[#b45309]">₹{item.price}</span>
              </li>
            ))}
            <li role="presentation" className="border-t border-slate-100 dark:border-white/5">
              <button
                type="button"
                onClick={() => go(`/searched/${encodeURIComponent(query.trim())}`)}
                className="w-full px-3 py-2.5 text-xs font-bold text-[#D9532F] text-left cursor-pointer"
              >
                See all results for “{query.trim()}” →
              </button>
            </li>
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

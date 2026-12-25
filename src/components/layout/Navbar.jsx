import { useState } from "react";
import { useSelector } from "react-redux";
import { AnimatePresence, motion } from "framer-motion";
import SearchBar from "./SearchBar";
import Logo from "../common/Logo";
import { Link, useNavigate } from "react-router-dom";
import useSession from "../../hooks/useSession";
import { logout } from "../../Api/auth";
import { getActiveApiUrl, getApiMode, setApiMode, DEV_API_URL, PROD_API_URL } from "../../Api/axios";
import { useTheme } from "../ThemeContext";
import {
  ShoppingCart,
  Heart,
  User,
  LogOut,
  Store,
  Sun,
  Moon,
  ChevronDown,
  Package,
  Settings,
  Server,
  X,
} from "lucide-react";

export default function Navbar() {
  const [userDropdown, setUserDropdown] = useState(false);
  const [apiModal, setApiModal] = useState(false);
  const cartCount = useSelector((state) => state.shop.cartCount);
  const wishlistCount = useSelector((state) => state.shop.wishlistIds.length);

  const { getSession, removeSession } = useSession();
  const user = getSession();
  const isSeller = user?.role === "seller";
  const isAdmin = user?.role === "admin";

  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const currentApiMode = getApiMode();
  const currentApiUrl = getActiveApiUrl();
  const isLocalApi = currentApiUrl.includes("localhost") || currentApiUrl.includes("127.0.0.1");

  const handleLogout = async () => {
    try {
      await logout();
      removeSession();
      setUserDropdown(false);
      navigate("/");
      window.location.reload();
    } catch {
      removeSession();
      navigate("/");
    }
  };

  return (
    <>

      {/* 2. Top Utility Announcement Strip (Solid Clean Color, No Linear Gradient) */}
      <div className="hidden sm:block bg-[#121417] text-slate-300 text-[11px] font-semibold py-1 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-white font-bold">NEO Marketplace</span>
            <span className="hidden sm:inline text-slate-500">•</span>
            <span className="hidden sm:inline text-slate-400">
              Verified local merchants & zero counterfeit guarantee
            </span>
          </div>

          <div className="flex items-center gap-3">
          
            {import.meta.env.DEV && <span className="text-slate-600">•</span>}

            {/* Dual API Switcher Button (developer tool: not shown to shoppers in production) */}
            {import.meta.env.DEV && <button
              onClick={() => setApiModal(true)}
              className="inline-flex items-center gap-1 text-[10px] text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="Dual API Mode Switcher"
            >
              <Server size={10} />
              <span>{isLocalApi ? "Local API (5000)" : "Cloud API (Render)"}</span>
            </button>}
          </div>
        </div>
      </div>

      {/* 3. Main Sticky Navbar */}
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/95 dark:bg-[#0F1115]/95 border-b border-slate-200/80 dark:border-white/10 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Logo (Single solid color) */}
          <div className="shrink-0">
            <Logo />
          </div>

          <SearchBar className="hidden md:block flex-1 max-w-lg mx-4" />

          {/* Navigation Controls */}
          <div className="flex items-center gap-0.5 sm:gap-4 ml-auto md:ml-0">
            <Link
              to="/store"
              className="hidden lg:inline text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-[#D9532F] transition-colors"
            >
              Catalog
            </Link>

            <Link
              to="/track"
              className="hidden lg:flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-[#D9532F] transition-colors"
            >
              <Package size={15} /> Track Order
            </Link>

            {/* Seller Hub CTA: ONLY IF NOT ALREADY A SELLER */}
            {isAdmin ? (
              <Link
                to="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#121417] dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:bg-[#D9532F] dark:hover:bg-[#D9532F] dark:hover:text-white transition-all"
              >
                <Store size={14} /> Admin
              </Link>
            ) : isSeller ? (
              <Link
                to="/deskboard"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:bg-[#D9532F] dark:hover:bg-[#D9532F] dark:hover:text-white transition-all"
              >
                <Store size={14} /> Seller Studio
              </Link>
            ) : (
              <Link
                to="/request"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-[#D9532F] hover:text-[#D9532F] text-xs font-bold transition-all"
              >
                <Store size={14} /> Sell on NEO
              </Link>
            )}

            {/* Dark / Light Mode */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme" className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Toggle theme"
            >
              {theme === "dark" ? <Sun size={17} className="text-amber-400" /> : <Moon size={17} />}
            </button>

            {/* Wishlist */}
            <Link
              to="/wishlist"
              aria-label="Saved items"
              className="hidden sm:flex relative w-10 h-10 items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:text-[#D9532F] hover:bg-orange-50 dark:hover:bg-orange-950/30 transition-colors"
              title="Saved items"
            >
              <Heart size={19} />
              {wishlistCount > 0 && (
                <motion.span
                  key={wishlistCount}
                  initial={{ scale: 1.6 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 w-4.5 h-4.5 bg-[#D9532F] text-white text-[10px] font-bold rounded-full flex items-center justify-center"
                >
                  {wishlistCount}
                </motion.span>
              )}
            </Link>

            {/* Cart */}
            <Link
              to="/cart"
              aria-label="Shopping bag"
              className="relative w-10 h-10 flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:text-[#D9532F] hover:bg-orange-50 dark:hover:bg-orange-950/30 transition-colors"
              title="Shopping Cart"
            >
              <ShoppingCart size={19} />
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 1.6 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 w-4.5 h-4.5 bg-[#D9532F] text-white text-[10px] font-bold rounded-full flex items-center justify-center"
                >
                  {cartCount}
                </motion.span>
              )}
            </Link>

            {/* User Dropdown */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdown(!userDropdown)}
                  aria-label="Account menu"
                  aria-expanded={userDropdown}
                  className="flex items-center gap-1 min-h-10 px-1 rounded-2xl hover:ring-2 hover:ring-[#D9532F]/30 transition-all cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-xl bg-[#D9532F] text-white font-bold text-xs flex items-center justify-center">
                    {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                  </div>
                  <ChevronDown size={14} className="text-slate-500" />
                </button>

                {userDropdown && <div className="fixed inset-0 z-40 md:hidden" onClick={() => setUserDropdown(false)} aria-hidden="true" />}
                <AnimatePresence>
                {userDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    onMouseLeave={() => setUserDropdown(false)}
                    onKeyDown={(e) => e.key === "Escape" && setUserDropdown(false)}
                    className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#181B20] rounded-2xl shadow-2xl border border-slate-200 dark:border-white/10 py-2 z-50 origin-top-right"
                  >
                    <div className="px-4 py-2 border-b border-slate-100 dark:border-white/5">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {user.name}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                      <span className="inline-block mt-1 text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {isSeller ? "Merchant Account" : "Verified Customer"}
                      </span>
                    </div>

                    <Link
                      to="/profile"
                      onClick={() => setUserDropdown(false)}
                      className="flex items-center gap-2.5 px-4 py-3 md:py-2 text-sm md:text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <User size={14} /> My Profile
                    </Link>

                    <Link
                      to="/order"
                      onClick={() => setUserDropdown(false)}
                      className="flex items-center gap-2.5 px-4 py-3 md:py-2 text-sm md:text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <Package size={14} /> My Orders
                    </Link>

                    <Link
                      to="/wishlist"
                      onClick={() => setUserDropdown(false)}
                      className="flex items-center gap-2.5 px-4 py-3 md:py-2 text-sm md:text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <Heart size={14} /> Saved Wishlist
                    </Link>

                    {isSeller ? (
                      <Link
                        to="/deskboard"
                        onClick={() => setUserDropdown(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-[#b45309] hover:bg-amber-50 dark:hover:bg-amber-950/30"
                      >
                        <Store size={14} /> Seller Studio
                      </Link>
                    ) : (
                      <Link
                        to="/request"
                        onClick={() => setUserDropdown(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-[#b45309] hover:bg-amber-50 dark:hover:bg-amber-950/30"
                      >
                        <Store size={14} /> Become a Seller
                      </Link>
                    )}

                    <Link
                      to="/settings"
                      onClick={() => setUserDropdown(false)}
                      className="flex items-center gap-2.5 px-4 py-3 md:py-2 text-sm md:text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <Settings size={14} /> Settings & Themes
                    </Link>

                    <div className="border-t border-slate-100 dark:border-white/5 mt-1 pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-orange-50 dark:hover:bg-orange-950/30 text-left cursor-pointer"
                      >
                        <LogOut size={14} /> Log Out
                      </button>
                    </div>
                  </motion.div>
                )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                to="/auth"
                className="px-4 min-h-10 inline-flex items-center rounded-xl text-xs font-bold text-white bg-[#D9532F] hover:bg-[#B8431F] shadow-sm transition-all"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
        <SearchBar className="md:hidden px-3 pb-2.5" />
      </header>

      {/* Dual API Switcher Modal */}
      {apiModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#181B20] rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-white/10 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Server className="text-[#D9532F]" size={18} />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Dual-Way API Switcher
                </h3>
              </div>
              <button
                onClick={() => setApiModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
              Toggle between your local machine backend (Port 5000) and deployed cloud backend:
            </p>

            <div className="space-y-2.5 mb-5">
              <button
                onClick={() => setApiMode("auto")}
                className={`w-full p-3 rounded-2xl border text-left flex items-start justify-between transition-all ${
                  currentApiMode === "auto"
                    ? "border-[#D9532F] bg-orange-50/50 dark:bg-orange-950/30"
                    : "border-slate-200 dark:border-slate-700"
                }`}
              >
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-white">
                    Auto-Detect Mode (Default)
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Localhost on local browser, Render on cloud domains.
                  </p>
                </div>
                {currentApiMode === "auto" && <span className="text-[10px] font-bold text-[#D9532F]">ACTIVE</span>}
              </button>

              <button
                onClick={() => setApiMode("local")}
                className={`w-full p-3 rounded-2xl border text-left flex items-start justify-between transition-all ${
                  currentApiMode === "local"
                    ? "border-[#D9532F] bg-orange-50/50 dark:bg-orange-950/30"
                    : "border-slate-200 dark:border-slate-700"
                }`}
              >
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-white">
                    Force Local Development (5000)
                  </p>
                  <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                    {DEV_API_URL}
                  </p>
                </div>
                {currentApiMode === "local" && <span className="text-[10px] font-bold text-[#D9532F]">ACTIVE</span>}
              </button>

              <button
                onClick={() => setApiMode("deployed")}
                className={`w-full p-3 rounded-2xl border text-left flex items-start justify-between transition-all ${
                  currentApiMode === "deployed"
                    ? "border-[#D9532F] bg-orange-50/50 dark:bg-orange-950/30"
                    : "border-slate-200 dark:border-slate-700"
                }`}
              >
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-white">
                    Force Cloud Production (Render)
                  </p>
                  <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                    {PROD_API_URL}
                  </p>
                </div>
                {currentApiMode === "deployed" && <span className="text-[10px] font-bold text-[#D9532F]">ACTIVE</span>}
              </button>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setApiModal(false)}
                className="px-5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

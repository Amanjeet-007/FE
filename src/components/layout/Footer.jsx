import { Link } from "react-router-dom";
import Logo from "../common/Logo";
import BottomMenu from "./BottomMenu";
import { ShieldCheck, Truck, RotateCcw, Headphones } from "lucide-react";

export default function Footer() {
  return (
    <>
      <footer className="bg-slate-200 dark:bg-[#070a12] text-slate-300 w-full pt-10 md:pt-16 pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-8 md:gap-10 mb-8 md:mb-12">
            {/* Col 1: Brand Info */}
            <div className="space-y-4 col-span-2 md:col-span-1">
              <Logo size="text-2xl" />
              <p className="text-xs text-slate-400 leading-relaxed">
                NEO Marketplace connects discerning shoppers with independent designers, verified merchants, and premium ateliers across India.
              </p>
            </div>

            {/* Col 2: Consumer Hub */}
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider dark:text-white text-slate-900  mb-4">
                Shopper Experience
              </h4>
              <ul className="space-y-2.5 text-xs text-slate-900 dark:text-white">
                <li>
                  <Link to="/store" className="hover:text-white transition-colors">
                    Explore Catalog
                  </Link>
                </li>
                <li>
                  <Link to="/track" className="dark:hover:text-white transition-colors">
                    Track Active Orders
                  </Link>
                </li>
                <li>
                  <Link to="/wishlist" className="hover:text-white transition-colors">
                    Saved Wishlist
                  </Link>
                </li>
                <li>
                  <Link to="/cart" className="hover:text-white transition-colors">
                    Shopping Bag
                  </Link>
                </li>
                <li>
                  <Link to="/payment" className="hover:text-white transition-colors">
                    Saved Payment Methods
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 3: Merchant & Seller Hub */}
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-white mb-4">
                Merchant Services
              </h4>
              <ul className="space-y-2.5 text-xs text-slate-400">
                <li>
                  <Link to="/request" className="hover:text-amber-400 transition-colors">
                    Sell on NEO (0% Commission)
                  </Link>
                </li>
                <li>
                  <Link to="/deskboard" className="hover:text-amber-400 transition-colors">
                    Seller Studio Dashboard
                  </Link>
                </li>
                {import.meta.env.DEV && (
                  <li>
                    <Link to="/settings" className="hover:text-white transition-colors">
                      Dual API Endpoint Switcher
                    </Link>
                  </li>
                )}
                <li>
                  <a
                    href="https://wa.me/919876543210?text=Hi%2C%20I%20want%20to%20partner%20with%20NEO"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-emerald-400 transition-colors"
                  >
                    Merchant Support Hotline
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 4: Platform Security & Policy */}
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-white mb-4">
                Trust & Security
              </h4>
              <ul className="space-y-2.5 text-xs text-slate-400">
                <li className="flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-emerald-400" />
                  256-Bit SSL Encrypted
                </li>
                <li className="flex items-center gap-1.5">
                  <Truck size={14} className="text-sky-400" />
                  OpenStreetMap Live Courier GPS
                </li>
                <li className="flex items-center gap-1.5">
                  <RotateCcw size={14} className="text-amber-400" />
                  7-Day Return & Replacement
                </li>
                <li className="flex items-center gap-1.5">
                  <Headphones size={14} className="text-rose-400" />
                  24/7 Priority Resolution
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 md:pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center text-center justify-between gap-4 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} NEO E-Commerce & Marketplace. All rights reserved.</p>
            <div className="hidden md:flex gap-4">
              <span>Dual-Mode API Ready</span>
              <span>•</span>
              <span>Cloud & Local Sync</span>
              <span>•</span>
              <span>OpenStreetMap Integrated</span>
            </div>
          </div>
        </div>
      </footer>

      <BottomMenu />
    </>
  );
}
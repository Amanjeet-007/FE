import { useState } from "react";
import { NavLink } from "react-router-dom";
import { Home, Store, Heart, User, Search, Package } from "lucide-react";

export default function BottomMenu() {
  const options = [
    { path: "/", icon: Home, label: "Home" },
    { path: "/store", icon: Store, label: "Store" },
    { path: "/wishlist", icon: Heart, label: "Saved" },
    { path: "/order", icon: Package, label: "Orders" },
    { path: "/profile", icon: User, label: "Account" },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 h-16 md:hidden bg-white/95 dark:bg-[#0b0f19]/95 backdrop-blur-xl border-t border-slate-200/80 dark:border-white/10 px-4 z-40 shadow-[0_-10px_25px_rgba(0,0,0,0.06)]">
      <ul className="flex items-center justify-between h-full max-w-md mx-auto">
        {options.map((item, idx) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={idx}
              to={item.path}
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center transition-all duration-200 w-14 py-1 ${
                  isActive
                    ? "text-[#dc143c]"
                    : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={20}
                    className={`transition-transform duration-200 ${
                      isActive ? "scale-110 -translate-y-0.5" : ""
                    }`}
                  />
                  <span
                    className={`text-[10px] font-bold mt-1 tracking-tight ${
                      isActive ? "text-[#dc143c]" : ""
                    }`}
                  >
                    {item.label}
                  </span>
                  {isActive && (
                    <div className="absolute bottom-1 w-1 h-1 rounded-full bg-[#dc143c]" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </ul>
    </div>
  );
}

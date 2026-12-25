import { useState } from "react";
import { useTheme } from "../components/ThemeContext";
import { getApiMode, setApiMode, getActiveApiUrl, DEV_API_URL, PROD_API_URL } from "../Api/axios";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { Server, Palette, Bell, Sparkles, } from "lucide-react";

export default function Settings() {
  const { theme, toggleTheme } = useTheme();

  const currentMode = getApiMode();
  const currentUrl = getActiveApiUrl();

  const [notifications, setNotifications] = useState({
    orderUpdates: true,
    promotions: true,
    stockAlerts: true,
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleModeChange = (mode) => {
    setApiMode(mode);
  };

  const handleSavePreferences = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1115] font-sans text-slate-900 dark:text-white transition-colors duration-200">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            System & Theme Settings
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Configure global festival decor, dual backend endpoints, and site appearance.
          </p>
        </div>

        {/* SECTION 1: GLOBAL FESTIVAL & SEASONAL THEME (USER REQUESTED FEATURE) */}
        <section className="bg-white dark:bg-[#181B20] p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-[#b45309] flex items-center justify-center font-bold">
                <Sparkles size={20} />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Global Festival & Seasonal Theme Integration
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Turn on decorative header motifs and ambient side gutter accents for festivals & seasons.
                </p>
              </div>
            </div>


          </div>

        </section>

        {/* SECTION 2: DUAL-WAY NETWORKING */}
        <section className="bg-white dark:bg-[#181B20] p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold">
              <Server size={20} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Dual-Way Backend API Mode
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Switch seamlessly between local development server and deployed cloud production server.
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-white/5 space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Active Base URL:</span>
              <span className="font-mono font-bold text-slate-800 dark:text-white">{currentUrl}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Mode Selection:</span>
              <span className="font-bold uppercase text-[#D9532F]">{currentMode}</span>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            {[
              {
                id: "auto",
                title: "Auto-Detect Mode (Default)",
                desc: "Uses localhost:5000 when developing locally, and Render cloud when deployed.",
              },
              {
                id: "local",
                title: "Force Local Development (Port 5000)",
                desc: `Always connect to: ${DEV_API_URL}`,
              },
              {
                id: "deployed",
                title: "Force Cloud Production (Render)",
                desc: `Always connect to: ${PROD_API_URL}`,
              },
            ].map((option) => (
              <label
                key={option.id}
                onClick={() => handleModeChange(option.id)}
                className={`p-3.5 rounded-2xl border flex items-start justify-between cursor-pointer transition-all ${
                  currentMode === option.id
                    ? "border-[#D9532F] bg-rose-50/40 dark:bg-rose-950/20"
                    : "border-slate-200 dark:border-slate-700 hover:border-slate-300"
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="apiMode"
                      checked={currentMode === option.id}
                      onChange={() => handleModeChange(option.id)}
                      className="accent-[#D9532F]"
                    />
                    <span className="text-xs font-bold text-slate-800 dark:text-white">
                      {option.title}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 pl-5">
                    {option.desc}
                  </p>
                </div>
              </label>
            ))}
          </div>
        </section>

        {/* SECTION 3: APPEARANCE */}
        <section className="bg-white dark:bg-[#181B20] p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold">
              <Palette size={20} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Display Appearance
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Cohesive light and dark obsidian modes.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                if (theme !== "light") toggleTheme();
              }}
              className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all ${
                theme === "light"
                  ? "border-[#D9532F] bg-orange-50/50 text-[#D9532F] font-bold"
                  : "border-slate-200 dark:border-slate-700"
              }`}
            >
              <p className="text-xs font-bold">Light Mode</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Crisp, clean surface with crimson accents</p>
            </button>

            <button
              type="button"
              onClick={() => {
                if (theme !== "dark") toggleTheme();
              }}
              className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all ${
                theme === "dark"
                  ? "border-[#D9532F] bg-rose-950/30 text-[#D9532F] font-bold"
                  : "border-slate-200 dark:border-slate-700"
              }`}
            >
              <p className="text-xs font-bold">Dark Obsidian</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Deep night surface with high contrast</p>
            </button>
          </div>
        </section>

        {/* SECTION 4: NOTIFICATIONS */}
        <section className="bg-white dark:bg-[#181B20] p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold">
              <Bell size={20} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Notifications
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Manage order alerts and deal updates.
              </p>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            {[
              { key: "orderUpdates", label: "Real-time Order Status Updates" },
              { key: "promotions", label: "Special Festive Deal Vouchers" },
              { key: "stockAlerts", label: "Wishlist Low-Stock Alerts" },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 cursor-pointer"
              >
                <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                  {item.label}
                </span>
                <input
                  type="checkbox"
                  checked={notifications[item.key]}
                  onChange={(e) =>
                    setNotifications({
                      ...notifications,
                      [item.key]: e.target.checked,
                    })
                  }
                  className="w-4 h-4 accent-[#D9532F]"
                />
              </label>
            ))}
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={handleSavePreferences}
              className="px-5 py-2.5 rounded-xl bg-[#D9532F] text-white text-xs font-bold hover:bg-[#B8431F] cursor-pointer"
            >
              {savedSuccess ? "Saved!" : "Save Preferences"}
            </button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

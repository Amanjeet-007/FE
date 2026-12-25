import { useSyncExternalStore } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertTriangle, Info, X } from "lucide-react";
import { subscribe, getToasts, dismiss } from "./toast";

// Tinted toasts from the design sheet: green success, red error, blue info.
const STYLES = {
  success: { box: "bg-[#ECFDF5] border-[#A7F3D0] dark:bg-emerald-950/60 dark:border-emerald-500/30", icon: CheckCircle2, color: "text-[#10B981]" },
  error: { box: "bg-[#FEF2F2] border-[#FECACA] dark:bg-red-950/60 dark:border-red-500/30", icon: AlertTriangle, color: "text-[#EF4444]" },
  info: { box: "bg-[#EFF6FF] border-[#BFDBFE] dark:bg-sky-950/60 dark:border-sky-500/30", icon: Info, color: "text-[#0284C7]" },
};

export default function Toaster() {
  const toasts = useSyncExternalStore(subscribe, getToasts);

  return (
    <div
      aria-live="polite"
      className="fixed z-[60] bottom-[calc(5rem+env(safe-area-inset-bottom))] md:bottom-6 inset-x-4 md:inset-x-auto md:right-6 md:w-96 flex flex-col gap-2 pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((t) => {
          const style = STYLES[t.type] || STYLES.info;
          const Icon = style.icon;
          return (
            <motion.div
              key={t.id}
              layout
              role={t.type === "error" ? "alert" : "status"}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40 }}
              className={`pointer-events-auto flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium text-[#121417] dark:text-white shadow-lg ${style.box}`}
            >
              <Icon size={20} className={`${style.color} shrink-0`} />
              <span className="grow">{t.message}</span>
              {t.action && (
                <Link to={t.action.to} onClick={() => dismiss(t.id)} className="underline font-bold whitespace-nowrap">
                  {t.action.label}
                </Link>
              )}
              <button onClick={() => dismiss(t.id)} aria-label="Dismiss notification" className="w-8 h-8 -mr-2 flex items-center justify-center rounded-lg opacity-60 hover:opacity-100 cursor-pointer">
                <X size={16} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

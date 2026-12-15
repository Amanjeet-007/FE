/* eslint-disable react/prop-types */
import { motion } from "framer-motion";

export default function EmptyState({ icon: Icon, title, message, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center py-20 px-8 bg-white dark:bg-[#131b2e] rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-sm"
    >
      {Icon && (
        <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-3">
          <Icon size={28} />
        </div>
      )}
      <h2 className="text-lg font-bold text-slate-800 dark:text-white">{title}</h2>
      {message && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">{message}</p>}
      {children && <div className="mt-5 flex justify-center gap-3">{children}</div>}
    </motion.div>
  );
}

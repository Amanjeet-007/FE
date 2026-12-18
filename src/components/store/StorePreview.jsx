/* eslint-disable react/prop-types */
import { useEffect } from "react";
import { ExternalLink, X } from "lucide-react";

// Shows the public store page inside the dashboard, in a phone-sized frame, the way customers see it.
export default function StorePreview({ url, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[1000] bg-black/60 flex items-center justify-center p-3"
      role="dialog"
      aria-modal="true"
      aria-label="Store preview"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white dark:bg-[#0b0f19] rounded-3xl w-full max-w-[420px] max-h-full flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 dark:border-white/10">
          <span className="text-xs font-bold">Store preview <span className="font-normal text-slate-400">(as customers see it on a phone)</span></span>
          <div className="flex items-center gap-1">
            <a href={url} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Open in a new tab" title="Open in a new tab">
              <ExternalLink size={15} />
            </a>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer" aria-label="Close preview">
              <X size={16} />
            </button>
          </div>
        </div>
        <iframe title="Store preview" src={url} className="w-full border-0 bg-white" style={{ height: "min(72vh, 720px)" }} />
      </div>
    </div>
  );
}

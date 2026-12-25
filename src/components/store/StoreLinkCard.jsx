/* eslint-disable react/prop-types */
import { useCallback, useEffect, useState } from "react";
import { Link2, Copy, ExternalLink, Eye } from "lucide-react";
import { getMyStore } from "../../Api/store";
import { toast } from "../ui/toast";
import StorePreview from "./StorePreview";

export const STORE_UPDATED = "neo-store-updated";

// Always-visible card at the top of Seller Studio: the shop's public link, with copy, open and preview.
export default function StoreLinkCard({ onManage }) {
  const [store, setStore] = useState(null);
  const [preview, setPreview] = useState(false);

  const load = useCallback(() => {
    getMyStore().then(setStore).catch(() => setStore(null));
  }, []);

  useEffect(() => {
    load();
    window.addEventListener(STORE_UPDATED, load);
    return () => window.removeEventListener(STORE_UPDATED, load);
  }, [load]);

  if (!store?.slug) return null;
  const link = `${window.location.origin}/s/${store.slug}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Store link copied");
    } catch {
      toast.error("Could not copy. Select the link and copy it manually.");
    }
  };

  const btn = "inline-flex items-center gap-1.5 px-3.5 min-h-10 rounded-xl text-xs font-bold cursor-pointer";

  return (
    <section className="mb-6 rounded-2xl border border-[#D9532F]/35 bg-orange-50/70 dark:bg-[#D9532F]/10 p-4 flex flex-col lg:flex-row lg:items-center gap-3" aria-label="Your store link">
      <div className="flex items-start gap-3 min-w-0 grow">
        <span className="w-9 h-9 rounded-xl bg-white dark:bg-[#181B20] border border-[#D9532F]/30 text-[#D9532F] flex items-center justify-center shrink-0"><Link2 size={17} /></span>
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Your store link {!store.storeEnabled && <span className="normal-case text-amber-600">· currently hidden</span>}
          </p>
          <p className="font-mono text-xs sm:text-sm break-all select-all">{link}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Share this with your customers. They can only see your products and order through NEO.</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button onClick={copy} className={`${btn} border border-slate-200 dark:border-white/10 bg-white dark:bg-[#181B20]`}><Copy size={13} /> Copy link</button>
        <button onClick={() => setPreview(true)} className={`${btn} border border-slate-200 dark:border-white/10 bg-white dark:bg-[#181B20]`}><Eye size={13} /> Preview</button>
        <a href={link} target="_blank" rel="noopener noreferrer" className={`${btn} border border-slate-200 dark:border-white/10 bg-white dark:bg-[#181B20]`}><ExternalLink size={13} /> Open</a>
        {onManage && <button onClick={onManage} className={`${btn} border border-slate-200 dark:border-white/10 bg-white dark:bg-[#181B20]`}>Edit store page</button>}
      </div>
      {preview && <StorePreview url={link} onClose={() => setPreview(false)} />}
    </section>
  );
}

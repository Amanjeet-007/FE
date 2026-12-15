/* eslint-disable react/prop-types */
import { lazy, Suspense, useState } from "react";
import { MapPin, ChevronDown } from "lucide-react";

const LocationPicker = lazy(() => import("./LocationPicker"));

// Optional checkout step: pin the delivery spot so the order can show a route map afterwards.
export default function DeliveryPin({ value, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <section className="p-5 rounded-3xl bg-white dark:bg-[#131b2e] border border-slate-200/80 dark:border-white/10 shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
      >
        <span className="flex items-center gap-2 min-w-0">
          <MapPin size={16} className="text-[#dc143c] shrink-0" />
          <span className="min-w-0">
            <span className="block text-base font-bold">Pin delivery spot on map</span>
            <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {value ? value.label || "Pin added" : "Optional. Lets you track the rider on a map after ordering."}
            </span>
          </span>
        </span>
        <ChevronDown size={16} className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="mt-4">
          <Suspense fallback={<div className="h-72 skeleton rounded-2xl" />}>
            <LocationPicker value={value} onChange={onChange} height={260} />
          </Suspense>
        </div>
      )}
    </section>
  );
}

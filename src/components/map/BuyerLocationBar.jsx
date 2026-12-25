import { lazy, Suspense, useState } from "react";
import { MapPin, LocateFixed, X, Loader2 } from "lucide-react";
import useUserLocation from "../../hooks/useUserLocation";

const LocationPicker = lazy(() => import("./LocationPicker"));

// Lets the buyer share where they are so search results can show "X km away".
export default function BuyerLocationBar() {
  const { location, loading, error, detect, set, clear } = useUserLocation();
  const [picking, setPicking] = useState(false);
  const [draft, setDraft] = useState(null);

  const openPicker = () => {
    setDraft(location ? { lat: location.lat, lng: location.lng, label: location.label } : null);
    setPicking(true);
  };

  const confirm = () => {
    if (draft) set(draft);
    setPicking(false);
  };

  return (
    <div className="mb-5 rounded-2xl border border-orange-200/70 dark:border-[#D9532F]/30 bg-orange-50/70 dark:bg-[#D9532F]/10 px-4 py-3 flex flex-wrap items-center gap-x-4 gap-y-3">
      <div className="flex items-center gap-2 min-w-0 grow text-xs">
        <MapPin size={18} className="shrink-0 text-[#D9532F]" />
        {location ? (
          <span className="truncate" title={location.label}>
            Distances measured from{" "}
            <span className="font-bold text-slate-900 dark:text-white">{location.label || "your pinned location"}</span>
          </span>
        ) : (
          <span className="text-slate-600 dark:text-slate-300">
            <span className="block font-bold text-slate-900 dark:text-white text-sm">Find nearby local sellers</span>
            Share your location to see how far each product is from you.
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={detect}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 min-h-10 rounded-lg bg-[#D9532F] hover:bg-[#C14625] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
        >
          {loading ? <Loader2 size={13} className="animate-spin" /> : <LocateFixed size={13} />}
          {location ? "Refresh" : "Use my location"}
        </button>
        <button
          onClick={openPicker}
          className="px-3.5 min-h-10 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          {location ? "Change" : "Choose on map"}
        </button>
        {location && (
          <button
            onClick={clear}
            aria-label="Stop using my location"
            title="Stop using my location"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 cursor-pointer"
          >
            <X size={15} />
          </button>
        )}
      </div>

      {error && <p className="basis-full text-xs text-rose-500" role="alert">{error}. You can still pick a spot on the map.</p>}

      {picking && (
        <div
          className="fixed inset-0 z-[1000] bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Choose your location"
          onClick={(e) => e.target === e.currentTarget && setPicking(false)}
        >
          <div className="w-full sm:max-w-xl max-h-[92vh] overflow-y-auto bg-white dark:bg-[#0F1115] rounded-t-3xl sm:rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base">Where should we measure from?</h2>
              <button onClick={() => setPicking(false)} aria-label="Close" className="p-1 cursor-pointer"><X size={18} /></button>
            </div>
            <Suspense fallback={<div className="h-80 skeleton rounded-2xl" />}>
              <LocationPicker value={draft} onChange={setDraft} height={300} />
            </Suspense>
            <button
              onClick={confirm}
              disabled={!draft}
              className="w-full py-3 rounded-xl bg-[#D9532F] text-white text-sm font-bold cursor-pointer disabled:opacity-50"
            >
              Use this location
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

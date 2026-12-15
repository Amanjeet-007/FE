/* eslint-disable react/prop-types */
import { lazy, Suspense, useEffect, useState } from "react";
import { MapPin, Save, Loader2, CheckCircle2 } from "lucide-react";
import { getShopLocation, saveShopLocation } from "../../Api/seller";
import { toast } from "../ui/toast";

const LocationPicker = lazy(() => import("./LocationPicker"));

// Seller dashboard: view, set and later edit where the shop is on the map.
export default function ShopLocationEditor({ onSaved }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(null); // what the server has
  const [draft, setDraft] = useState(null); // what the pin shows now
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    getShopLocation()
      .then((res) => {
        if (cancelled) return;
        const loc = res.data?.location;
        const value = loc?.hasLocation ? { lat: loc.lat, lng: loc.lng, label: loc.label } : null;
        setSaved(value);
        setDraft(value);
      })
      .catch((err) => !cancelled && setError(err?.message || "Could not load your shop location"))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const dirty =
    draft && (!saved || saved.lat !== draft.lat || saved.lng !== draft.lng || saved.label !== draft.label);

  const handleSave = async () => {
    if (!draft) return;
    setSaving(true);
    setError("");
    try {
      await saveShopLocation(draft);
      setSaved(draft);
      onSaved?.(draft);
      toast.success("Shop location saved");
    } catch (err) {
      setError(err?.message || "Could not save the location");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="h-96 skeleton rounded-3xl" />;

  return (
    <section className="bg-white dark:bg-[#131b2e] rounded-3xl border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 space-y-4 max-w-3xl">
      <div>
        <h2 className="font-black text-lg flex items-center gap-2">
          <MapPin size={18} className="text-[#dc143c]" /> Shop location
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Buyers searching for your products see how far your shop is from them. Place the pin exactly at your shop
          entrance. Customers only see an approximate distance and your shop name, never your exact coordinates or phone number.
        </p>
      </div>

      {!saved && (
        <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 rounded-xl px-3 py-2">
          Your shop has no location yet, so your products show no distance in search results.
        </p>
      )}

      <Suspense fallback={<div className="h-80 skeleton rounded-2xl" />}>
        <LocationPicker value={draft} onChange={setDraft} height={340} />
      </Suspense>

      {error && <p className="text-xs text-rose-500" role="alert">{error}</p>}

      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={!dirty || saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#991b1b] hover:bg-[#7f1d1d] text-white text-xs font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          {saved ? "Update location" : "Save location"}
        </button>
        {saved && !dirty && (
          <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
            <CheckCircle2 size={14} /> Saved
          </span>
        )}
      </div>
    </section>
  );
}

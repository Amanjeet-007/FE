import { useEffect, useRef, useState } from "react";
import { Store, Copy, ExternalLink, Eye, ImagePlus, Trash2, Loader2, Save, MessageCircle, Crown } from "lucide-react";
import { getMyStore, updateMyStore, uploadStoreLogo, removeStoreLogo } from "../../Api/store";
import { toast } from "../ui/toast";
import StorePreview from "./StorePreview";
import StoreDesign from "./StoreDesign";
import { STORE_UPDATED } from "./StoreLinkCard";

const MAX_LOGO = 3 * 1000 * 1000;
const SLUG_OK = /^[a-z0-9](?:[a-z0-9-]{1,28})[a-z0-9]$/;

// Seller dashboard: configure the public store page (/s/<name>).
export default function StoreSettings() {
  const [saved, setSaved] = useState(null);
  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [logoBusy, setLogoBusy] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    getMyStore()
      .then((s) => { if (!cancelled) { setSaved(s); setDraft(s); } })
      .catch((e) => !cancelled && setError(e?.message || "Could not load store settings"))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, []);

  if (loading) return <div className="h-96 skeleton rounded-3xl" />;
  if (!draft) return <p className="text-sm text-rose-500" role="alert">{error || "Store settings are unavailable."}</p>;

  const link = `${window.location.origin}/s/${saved.slug}`;
  const slugOk = SLUG_OK.test(draft.slug) && !draft.slug.includes("--");
  const dirty =
    draft.slug !== saved.slug || draft.tagline !== saved.tagline ||
    draft.storeEnabled !== saved.storeEnabled || draft.showWhatsapp !== saved.showWhatsapp ||
    draft.whatsappOrders !== saved.whatsappOrders;

  const set = (patch) => { setError(""); setDraft((d) => ({ ...d, ...patch })); };

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      const next = await updateMyStore({
        slug: draft.slug, tagline: draft.tagline, storeEnabled: draft.storeEnabled, showWhatsapp: draft.showWhatsapp,
        ...(saved.plan.active && { whatsappOrders: draft.whatsappOrders }),
      });
      setSaved(next);
      setDraft(next);
      window.dispatchEvent(new Event(STORE_UPDATED));
      toast.success("Store settings saved");
    } catch (e) {
      setError(e?.message || "Could not save");
    } finally {
      setSaving(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Store link copied");
    } catch {
      toast.error("Could not copy. Select the link and copy it manually.");
    }
  };

  const pickLogo = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return setError("Logo must be a JPG, PNG or WebP image.");
    if (file.size > MAX_LOGO) return setError("Logo must be 3 MB or smaller.");
    setLogoBusy(true);
    setError("");
    try {
      const next = await uploadStoreLogo(file);
      setSaved((s) => ({ ...s, logo: next.logo }));
      setDraft((d) => ({ ...d, logo: next.logo }));
      toast.success("Logo updated");
    } catch (err) {
      setError(err?.message || "Could not upload the logo");
    } finally {
      setLogoBusy(false);
    }
  };

  const dropLogo = async () => {
    setLogoBusy(true);
    try {
      const next = await removeStoreLogo();
      setSaved((s) => ({ ...s, logo: next.logo }));
      setDraft((d) => ({ ...d, logo: next.logo }));
    } catch (err) {
      setError(err?.message || "Could not remove the logo");
    } finally {
      setLogoBusy(false);
    }
  };

  const field = "w-full px-3.5 py-2.5 text-base sm:text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700";

  return (
    <section className="bg-white dark:bg-[#181B20] rounded-3xl border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 space-y-6 max-w-3xl">
      <div>
        <h2 className="font-bold text-lg flex items-center gap-2"><Store size={18} className="text-[#D9532F]" /> My Store page</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Share one link with your customers. They see only your products and can search, add to bag and order.
          Payment, delivery and order tracking are handled by NEO.
        </p>
      </div>

      <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-4 space-y-3">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Your store link</p>
        <p className="font-mono text-xs sm:text-sm break-all select-all">{link}</p>
        <div className="flex flex-wrap gap-2">
          <button onClick={copy} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold cursor-pointer">
            <Copy size={13} /> Copy link
          </button>
          <button onClick={() => setPreview(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold cursor-pointer">
            <Eye size={13} /> Preview
          </button>
          <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold">
            <ExternalLink size={13} /> Open store
          </a>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {draft.logo ? (
          <img src={draft.logo} alt="Store logo" className="w-20 h-20 rounded-2xl object-cover bg-slate-100 dark:bg-slate-800" />
        ) : (
          <div className="w-20 h-20 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center"><ImagePlus size={26} /></div>
        )}
        <div className="space-y-2">
          <p className="text-xs font-bold">Logo <span className="font-normal text-slate-400">(optional, JPG/PNG/WebP, up to 3 MB)</span></p>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={pickLogo} className="hidden" aria-label="Upload logo" />
          <div className="flex gap-2">
            <button onClick={() => fileRef.current?.click()} disabled={logoBusy} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold cursor-pointer disabled:opacity-50">
              {logoBusy ? <Loader2 size={13} className="animate-spin" /> : <ImagePlus size={13} />} {draft.logo ? "Change" : "Upload"}
            </button>
            {draft.logo && (
              <button onClick={dropLogo} disabled={logoBusy} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-rose-600 text-xs font-bold cursor-pointer disabled:opacity-50">
                <Trash2 size={13} /> Remove
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        <label className="text-xs font-bold text-slate-500">
          Store name in the link
          <div className="mt-1 flex items-center gap-1 text-sm">
            <span className="text-slate-400 shrink-0">/s/</span>
            <input value={draft.slug} onChange={(e) => set({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") })} maxLength={30} className={field} aria-invalid={!slugOk} />
          </div>
          {!slugOk && <span className="block mt-1 text-[11px] font-normal text-rose-500">3-30 letters, numbers or hyphens.</span>}
        </label>
        <label className="text-xs font-bold text-slate-500">
          Tagline <span className="font-normal text-slate-400">(optional)</span>
          <input value={draft.tagline} onChange={(e) => set({ tagline: e.target.value })} maxLength={120} placeholder="e.g. Fresh bakes delivered the same day" className={`${field} mt-1`} />
        </label>
      </div>

      <div className="space-y-3">
        <label className="flex items-start gap-3 cursor-pointer">
          <input type="checkbox" checked={draft.showWhatsapp} onChange={(e) => set({ showWhatsapp: e.target.checked })} className="mt-1 w-4 h-4 accent-emerald-600" />
          <span className="text-xs">
            <span className="font-bold flex items-center gap-1.5"><MessageCircle size={14} className="text-emerald-600" /> Show a “Chat on WhatsApp” button <span className="font-normal text-slate-400">(off by default)</span></span>
            <span className="text-slate-500 dark:text-slate-400">
              Uses your WhatsApp number{saved.whatsapp ? ` (${saved.whatsapp})` : ""}, so customers can ask you questions. Orders still go through NEO.
              {!saved.whatsappValid && <span className="text-rose-500"> This number does not look valid, so the button will stay hidden.</span>}
            </span>
          </span>
        </label>
        <label className="flex items-start gap-3 cursor-pointer">
          <input type="checkbox" checked={draft.storeEnabled} onChange={(e) => set({ storeEnabled: e.target.checked })} className="mt-1 w-4 h-4 accent-[#D9532F]" />
          <span className="text-xs">
            <span className="font-bold">Store is public</span>
            <span className="block text-slate-500 dark:text-slate-400">Turn off to hide the page; the link will show “not available”.</span>
          </span>
        </label>
      </div>

      <div className={`rounded-2xl border p-4 space-y-2 ${saved.plan.active ? "border-emerald-300 dark:border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-950/20" : "border-slate-200 dark:border-white/10"}`}>
        <p className="text-xs font-bold flex items-center gap-1.5">
          <Crown size={14} className="text-amber-500" /> Orders on WhatsApp
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${saved.plan.active ? "bg-emerald-600 text-white" : "bg-slate-200 dark:bg-slate-700"}`}>
            {saved.plan.active ? "Paid plan active" : "Paid plan"}
          </span>
        </p>
        <label className={`flex items-start gap-3 ${saved.plan.active ? "cursor-pointer" : "opacity-60"}`}>
          <input
            type="checkbox"
            checked={Boolean(draft.whatsappOrders)}
            disabled={!saved.plan.active}
            onChange={(e) => set({ whatsappOrders: e.target.checked })}
            className="mt-1 w-4 h-4 accent-emerald-600"
          />
          <span className="text-xs text-slate-600 dark:text-slate-300">
            Get a WhatsApp message on {saved.whatsapp || "your WhatsApp number"} the moment a customer places an order.
            Full delivery details stay in Seller Studio.
          </span>
        </label>
        {saved.plan.active ? (
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Active until {new Date(saved.plan.expiresAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}.
            {!saved.whatsappOrdersAvailable && " WhatsApp sending is not set up on the server yet, so no messages will go out until it is."}
          </p>
        ) : (
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Available on the monthly paid plan. Contact NEO support to upgrade. Free stores still get every order in Seller Studio.
          </p>
        )}
      </div>

      {error && <p className="text-xs text-rose-500" role="alert">{error}</p>}
      {preview && <StorePreview url={link} onClose={() => setPreview(false)} />}

      <button onClick={save} disabled={!dirty || !slugOk || saving} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D9532F] hover:bg-[#B8431F] text-white text-xs font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
        {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Save changes
      </button>
      <div className="pt-6 mt-2 border-t border-slate-200 dark:border-white/10"><StoreDesign /></div>
    </section>
  );
}

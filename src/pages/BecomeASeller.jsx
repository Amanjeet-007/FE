import { lazy, Suspense, useState } from "react";
import { useNavigate } from "react-router-dom";
import { requestSeller } from "../Api/seller";
import useSession from "../hooks/useSession";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
const LocationPicker = lazy(() => import("../components/map/LocationPicker"));
import {
  Store,
  Sparkles,
  TrendingUp,
  Truck,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  MessageCircle,
} from "lucide-react";

export default function BecomeSeller() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState({});
  const [shopPin, setShopPin] = useState(null);

  const { getSession, saveSession } = useSession();
  const user = getSession();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    ownerName: user?.name || "",
    phone: user?.phone || "",
    whatsapp: user?.phone || "",
    shopName: "",
    address: "",
    category: "Apparel & Fashion",
    deliveryZones: "Pan-India",
    deliveryAvailable: "yes",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.ownerName.trim()) newErrors.ownerName = "Owner name is required";
    if (!formData.phone.trim()) newErrors.phone = "Phone number is required";
    if (!formData.shopName.trim()) newErrors.shopName = "Store name is required";
    if (!formData.address.trim()) newErrors.address = "Store address is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRequest = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate("/auth");
      return;
    }

    if (!validateForm()) return;

    try {
      setLoading(true);
      const res = await requestSeller({
        ...formData,
        ...(shopPin && { lat: shopPin.lat, lng: shopPin.lng, locationLabel: shopPin.label }),
      });
      if (res.data?.success) {
        setSuccess(true);
        setPending(Boolean(res.data.pending));
        if (res.data.user) {
          saveSession({ ...user, ...res.data.user });
        }
      }
    } catch (error) {
      console.error("Seller registration error:", error);
      alert(error?.message || "Failed to submit seller registration");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1115] font-sans text-slate-900 dark:text-white transition-colors duration-200">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-[#d97706] border border-amber-500/20 text-xs font-bold uppercase tracking-wider mb-4">
            <Sparkles size={14} /> Join 2,500+ Verified Merchants
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
            Launch Your Brand on{" "}
            <span className="text-[#D9532F]">
              NEO Marketplace
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-4 leading-relaxed">
            Sell directly to thousands of high-intent shoppers across India. Enjoy 0% commission on your first 30 days, integrated logistics, and next-day automated payouts.
          </p>
        </div>

        {/* 3 Pillar Benefits */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="p-6 rounded-3xl bg-white dark:bg-[#181B20] border border-slate-200/80 dark:border-white/10 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-orange-50 dark:bg-orange-950/30 text-[#D9532F] flex items-center justify-center font-bold">
              <TrendingUp size={24} />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              0% Platform Fee
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Keep 100% of your earnings for your first month. No hidden listing charges or monthly subscriptions.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-[#181B20] border border-slate-200/80 dark:border-white/10 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-[#d97706] flex items-center justify-center font-bold">
              <Truck size={24} />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Automated Doorstep Pickup
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Courier partners pick up packed orders right from your workshop or warehouse and deliver with live GPS telemetry.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-[#181B20] border border-slate-200/80 dark:border-white/10 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-950/40 text-[#0284C7] flex items-center justify-center font-bold">
              <ShieldCheck size={24} />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Dedicated Seller Studio
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Track revenue, monitor low-stock inventory, generate GST invoices, and connect directly with customer queries.
            </p>
          </div>
        </div>

        {/* Application Form */}
        <div className="max-w-2xl mx-auto bg-white dark:bg-[#181B20] p-8 rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-xl relative overflow-hidden">
          {success ? (
            <div className="text-center py-12 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-500 flex items-center justify-center mx-auto">
                <CheckCircle2 size={36} />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                {pending ? "Application received" : "Shop details updated"}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                {pending
                  ? "Our team will review your shop and approve it shortly. Once approved, sign in again to open Seller Studio."
                  : "Your merchant profile is updated. You can continue in Seller Studio."}
              </p>
              <div className="pt-4 flex justify-center gap-3">
                <button
                  onClick={() => navigate(pending ? "/" : "/deskboard")}
                  className="px-6 py-3 rounded-xl bg-[#D9532F] hover:bg-[#B8431F] text-white text-xs font-bold shadow-lg"
                >
                  {pending ? "Back to shopping" : "Open Seller Studio"} &rarr;
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Store size={20} className="text-[#d97706]" /> Quick Merchant Application
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Fill in your store details. Our team reviews every shop before it goes live.
                </p>
              </div>

              <form onSubmit={handleRequest} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">
                      Business / Store Name*
                    </label>
                    <input
                      type="text"
                      name="shopName"
                      value={formData.shopName}
                      onChange={handleChange}
                      placeholder="e.g. Royal Atelier Crafts"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                      required
                    />
                    {errors.shopName && <p className="text-xs text-rose-500 mt-1">{errors.shopName}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">
                      Proprietor / Owner Name*
                    </label>
                    <input
                      type="text"
                      name="ownerName"
                      value={formData.ownerName}
                      onChange={handleChange}
                      placeholder="e.g. Amanjeet Kumar"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                      required
                    />
                    {errors.ownerName && <p className="text-xs text-rose-500 mt-1">{errors.ownerName}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">
                      Primary Phone Number*
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="e.g. 9876543210"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                      required
                    />
                    {errors.phone && <p className="text-xs text-rose-500 mt-1">{errors.phone}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">
                      WhatsApp Business Number
                    </label>
                    <input
                      type="tel"
                      name="whatsapp"
                      value={formData.whatsapp}
                      onChange={handleChange}
                      placeholder="e.g. 9876543210"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">
                    Store / Warehouse Dispatch Address*
                  </label>
                  <textarea
                    rows={2}
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Full street address, city, state, and pincode..."
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                    required
                  />
                  {errors.address && <p className="text-xs text-rose-500 mt-1">{errors.address}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">
                    Pin your shop on the map (so nearby buyers see the distance)
                  </label>
                  <Suspense fallback={<div className="h-72 skeleton rounded-2xl" />}>
                    <LocationPicker value={shopPin} onChange={setShopPin} height={260} />
                  </Suspense>
                  <p className="text-[11px] text-slate-400 mt-1">Optional now. You can set or change it any time from Seller Studio.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">
                      Product Category
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                    >
                      <option value="Men">Men's Fashion & Streetwear</option>
                      <option value="Women">Women's Apparel & Silk</option>
                      <option value="Tech">Consumer Electronics & Tech</option>
                      <option value="Watches">Luxury Watches & Timepieces</option>
                      <option value="Home">Home Decor & Stoneware</option>
                      <option value="Grocery">Artisan Gourmet & Coffee</option>
                      <option value="Cake">Bakes & Chocolates</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">
                      Shipping Range
                    </label>
                    <select
                      name="deliveryZones"
                      value={formData.deliveryZones}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                    >
                      <option value="Pan-India">Pan-India (All 28 States)</option>
                      <option value="North India">North India Regional Hub</option>
                      <option value="Delhi NCR">Delhi NCR Same-Day Only</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-4 py-3.5 rounded-2xl bg-[#D9532F] hover:bg-[#B8431F] text-white font-bold text-sm shadow-xl shadow-rose-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Submitting Application...
                    </span>
                  ) : (
                    <>
                      Submit Application & Activate Store <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
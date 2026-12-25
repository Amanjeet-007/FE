import { useEffect, useState } from "react";
import { Trash2, Minus, Plus, ArrowRight, ShieldCheck, Truck, CheckCircle2, ChevronDown, Lock, BadgeCheck, MapPin } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { getCart, updateCartQty, deleteProductFromCart } from "../Api/cart";
import { validateCoupon } from "../Api/coupons";
import { placeOrder } from "../Api/order";
import EmptyState from "../components/ui/EmptyState";
import { Link, useNavigate } from "react-router-dom";
import useSession from "../hooks/useSession";
import { useDispatch } from "react-redux";
import { AnimatePresence, motion } from "framer-motion";
import { getMe } from "../Api/auth";
import { refreshCart } from "../redux/features/shop";
import { toast } from "../components/ui/toast";
import { ListSkeleton } from "../components/ui/Skeletons";
import AddressForm from "../components/AddressForm";
import DeliveryPin from "../components/map/DeliveryPin";
import useUserLocation from "../hooks/useUserLocation";

const FALLBACK_IMG = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300";
const CARD = "bg-white dark:bg-[#181B20] rounded-2xl border border-slate-200/80 dark:border-white/10";
const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

// Same rules the form fields use, so the summary can trust an address it shows.
const addressProblem = (a) => {
  if (!a.fullName?.trim()) return "Please enter the receiver's name";
  if (!/^[6-9]\d{9}$/.test(a.phone || "")) return "Enter a valid 10-digit mobile number";
  if (!a.line1?.trim()) return "Please enter your house number and street";
  if (!a.city?.trim() || !a.state?.trim()) return "Please enter your city and state";
  if (!/^[1-9]\d{5}$/.test(a.pincode || "")) return "Enter a valid 6-digit PIN code";
  return "";
};

const PAYMENTS = [
  { id: "COD", label: "Cash on Delivery", hint: "Pay at your doorstep", ready: true },
  { id: "UPI", label: "UPI (GPay / PhonePe / Paytm)", hint: "Coming soon" },
  { id: "Razorpay", label: "Cards and Netbanking", hint: "Coming soon" },
];

export default function Cart() {
  const [cart, setCart] = useState({ items: [], totalPrice: 0 });
  const [loading, setLoading] = useState(true);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState("");
  const [selectedPayment, setSelectedPayment] = useState("COD");
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [placedOrderInfo, setPlacedOrderInfo] = useState(null);
  const { location: savedLocation } = useUserLocation();
  // Starts from the location the buyer already shared while searching, if any.
  const [pinOverride, setPinOverride] = useState(undefined);
  const deliveryPin = pinOverride !== undefined ? pinOverride : savedLocation;

  const { getSession } = useSession();
  const user = getSession();
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState({
    fullName: user?.name || "",
    phone: user?.phone || "",
    line1: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
  });
  const [updatingId, setUpdatingId] = useState(null);
  const [editingAddress, setEditingAddress] = useState(false);
  const [itemsOpen, setItemsOpen] = useState(false);
  const dispatch = useDispatch();

  // Prefill from the saved profile without overwriting what is already typed.
  useEffect(() => {
    getMe()
      .then(({ data }) => {
        const saved = data?.user?.address || {};
        setShippingAddress((current) => {
          const next = {
            ...current,
            fullName: current.fullName || saved.fullName || data?.user?.name || "",
            phone: current.phone || data?.user?.phone || "",
            line1: current.line1 || saved.line1 || "",
            city: current.city || saved.city || "",
            state: current.state || saved.state || "",
            pincode: current.pincode || saved.pincode || "",
          };
          setEditingAddress(Boolean(addressProblem(next)));
          return next;
        });
      })
      .catch(() => setEditingAddress(true));
  }, []);

  const fetchCartData = async () => {
    try {
      setLoading(true);
      const res = await getCart();
      setCart({
        items: res.items || [],
        totalPrice: res.totalPrice || 0,
      });
    } catch (err) {
      console.error("Cart fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCartData();
  }, []);

  const handleQuantityChange = async (productId, currentQty, delta) => {
    const newQty = currentQty + delta;
    if (newQty < 1) {
      handleDelete(productId);
      return;
    }

    try {
      setUpdatingId(productId);
      // A coupon amount was calculated for the old total, so ask to apply it again.
      setAppliedCoupon(null);
      const updated = await updateCartQty(productId, newQty);
      if (updated?.items) {
        setCart({
          items: updated.items,
          totalPrice: updated.totalPrice,
        });
      } else {
        fetchCartData();
      }
    } catch (e) {
      toast.error(e?.message || "Could not update quantity");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (productId) => {
    try {
      await deleteProductFromCart(productId);
      setAppliedCoupon(null);
      setCart((prev) => {
        const remaining = prev.items.filter((item) => item.productId !== productId);
        const newTotal = remaining.reduce((sum, item) => sum + item.price * item.quantity, 0);
        return { items: remaining, totalPrice: newTotal };
      });
      dispatch(refreshCart());
      toast.success("Removed from bag");
    } catch (err) {
      toast.error(err?.message || "Could not remove item");
    }
  };

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    setCouponError("");
    if (!couponInput.trim()) return;

    try {
      const res = await validateCoupon(couponInput.trim(), subtotal);
      if (res.data?.success) {
        setAppliedCoupon(res.data.coupon);
        setCouponInput("");
      }
    } catch (err) {
      setCouponError(err?.message || "Invalid coupon code");
    }
  };

  const subtotal = cart.items.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );
  const shippingFee = subtotal > 499 || subtotal === 0 ? 0 : 49;
  const discount = appliedCoupon?.discountAmount || 0;
  const grandTotal = Math.max(0, subtotal + shippingFee - discount);

  const soldOut = cart.items.filter((i) => (i.stock ?? 1) < 1);

  const handleCheckout = async (e) => {
    e?.preventDefault();
    if (!user) {
      navigate("/auth");
      return;
    }

    if (cart.items.length === 0) return;
    if (soldOut.length > 0) {
      toast.error("Remove the sold-out items to continue");
      return;
    }
    const problem = addressProblem(shippingAddress);
    if (problem) {
      setEditingAddress(true);
      toast.error(problem);
      return;
    }

    try {
      setIsCheckingOut(true);
      const orderPayload = {
        shippingAddress,
        paymentMethod: selectedPayment,
        paymentStatus: "pending",
        couponCode: appliedCoupon?.code || "",
        discountAmount: discount,
        ...(deliveryPin && { deliveryLocation: { lat: deliveryPin.lat, lng: deliveryPin.lng } }),
      };

      const res = await placeOrder(orderPayload);
      if (res.data?.success) {
        // Clear local state and show order confirmation modal (Prevents disappearing item confusion on back)
        setCart({ items: [], totalPrice: 0 });
        setPlacedOrderInfo(res.data.order);
        dispatch(refreshCart());
      }
    } catch (err) {
      console.error("Checkout failed:", err);
      toast.error(err?.message || "Failed to place order. Please try again.");
    } finally {
      setIsCheckingOut(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1115]">
        <Navbar />
        <div className="max-w-6xl mx-auto px-4 py-8">
          <ListSkeleton />
        </div>
      </div>
    );
  }

  const itemCount = cart.items.reduce((n, i) => n + i.quantity, 0);
  const canOrder = cart.items.length > 0 && soldOut.length === 0 && !isCheckingOut;
  const ctaLabel = isCheckingOut ? "Placing order..." : `Place Order · ${money(grandTotal)}`;

  const placeButton = (className) => (
    <button
      type="button"
      onClick={handleCheckout}
      disabled={!canOrder}
      className={`${className} rounded-xl font-bold text-white bg-[#D9532F] hover:bg-[#B8431F] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      {isCheckingOut ? (
        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
      ) : (
        <Lock size={16} className="hidden lg:block" />
      )}
      {ctaLabel}
      {!isCheckingOut && <ArrowRight size={16} className="lg:hidden" />}
    </button>
  );

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1115] font-sans text-slate-900 dark:text-white">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 pb-28 lg:pb-10">
        <div className="mb-5 sm:mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold">Bag &amp; Checkout</h1>
          <nav aria-label="Breadcrumb" className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            <Link to="/" className="hover:text-[#D9532F]">Home</Link> / <Link to="/store" className="hover:text-[#D9532F]">Shopping Bag</Link> / <span className="text-slate-700 dark:text-slate-200">Checkout</span>
          </nav>
        </div>

        {cart.items.length === 0 && !placedOrderInfo ? (
          <EmptyState variant="bag" title="Your bag is empty" message="Your shopping bag is empty. Discover curated collections.">
            <Link to="/store" className="px-5 py-2.5 rounded-xl bg-[#D9532F] text-white text-sm font-bold">Discover Catalog</Link>
          </EmptyState>
        ) : (
          <div className="flex flex-col gap-4 lg:grid lg:grid-cols-3 lg:gap-8 lg:items-start">
            {/* LEFT on desktop: bag + promo. On phones the order is address, pin, items, coupon, payment, summary. */}
            <div className="contents lg:block lg:col-span-2 lg:space-y-5">
              <section className={`${CARD} order-3 lg:order-none p-4 sm:p-6`} aria-label="Your bag">
                <button
                  type="button"
                  onClick={() => setItemsOpen((o) => !o)}
                  aria-expanded={itemsOpen}
                  className="w-full flex items-center justify-between gap-3 lg:pointer-events-none cursor-pointer lg:cursor-default"
                >
                  <h2 className="font-bold text-lg">Your Bag ({itemCount} {itemCount === 1 ? "item" : "items"})</h2>
                  <span className="flex items-center gap-2 lg:hidden">
                    {!itemsOpen && cart.items.slice(0, 3).map((it) => (
                      <img key={it.productId} src={it.image || FALLBACK_IMG} alt="" width="32" height="32" className="w-8 h-8 rounded-md object-cover bg-slate-100" />
                    ))}
                    <ChevronDown size={18} className={`transition-transform ${itemsOpen ? "rotate-180" : ""}`} />
                  </span>
                </button>

                <ul className={`${itemsOpen ? "mt-3" : "hidden"} lg:block lg:mt-3 divide-y divide-slate-100 dark:divide-white/5`}>
                  <AnimatePresence initial={false}>
                    {cart.items.map((item) => {
                      const out = (item.stock ?? 1) < 1;
                      const atMax = item.stock != null && item.quantity >= item.stock;
                      return (
                        <motion.li
                          layout
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: -40 }}
                          key={item.productId}
                          className="py-4 flex gap-3 sm:gap-4 items-center"
                        >
                          <Link to={`/productDetails/${item.productId}`} className="shrink-0">
                            <img src={item.image || FALLBACK_IMG} alt="" width="96" height="96" className={`w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-xl bg-slate-100 dark:bg-slate-800 ${out ? "grayscale opacity-60" : ""}`} />
                          </Link>
                          <div className="grow min-w-0">
                            <Link to={`/productDetails/${item.productId}`} className="font-semibold text-sm sm:text-base line-clamp-2 hover:text-[#D9532F]">{item.name}</Link>
                            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate">{item.category || "General"} · {money(item.price)} each</p>
                            {out ? (
                              <p className="text-xs font-semibold text-rose-600 mt-1">Sold out. Remove it to continue.</p>
                            ) : (
                              item.stock != null && item.stock <= 5 && <p className="text-xs text-amber-600 mt-1">Only {item.stock} left</p>
                            )}
                            <div className="mt-2 flex items-center justify-between gap-2">
                              <div className="inline-flex items-center border border-slate-200 dark:border-white/15 rounded-lg overflow-hidden">
                                <button type="button" disabled={updatingId === item.productId || out} aria-label={`Decrease quantity of ${item.name}`} onClick={() => handleQuantityChange(item.productId, item.quantity, -1)} className="w-10 h-10 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-40 cursor-pointer"><Minus size={14} /></button>
                                <span className="w-8 text-center text-sm font-semibold" aria-live="polite">{item.quantity}</span>
                                <button type="button" disabled={updatingId === item.productId || out || atMax} aria-label={`Increase quantity of ${item.name}`} title={atMax ? "No more stock available" : undefined} onClick={() => handleQuantityChange(item.productId, item.quantity, 1)} className="w-10 h-10 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-40 cursor-pointer"><Plus size={14} /></button>
                              </div>
                              <span className="font-bold">{money(item.price * item.quantity)}</span>
                              <button type="button" onClick={() => handleDelete(item.productId)} aria-label={`Remove ${item.name}`} className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-[#D9532F] cursor-pointer"><Trash2 size={17} /></button>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>

                <div className="mt-2 p-3 rounded-xl bg-slate-50 dark:bg-white/5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 flex items-center gap-2">
                  <Truck size={15} className="text-[#D9532F] shrink-0" />
                  {subtotal > 499 ? "You get free delivery on this order" : `Add ${money(499 - subtotal)} more for free delivery`}
                </div>
              </section>

              <section className={`${CARD} order-4 lg:order-none p-4 sm:p-6`} aria-label="Promo codes">
                <h2 className="font-bold text-lg mb-3">Promo Codes &amp; Offers</h2>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 text-sm">
                    <span className="flex items-center gap-2 min-w-0"><BadgeCheck size={18} className="shrink-0" /><span><b>{appliedCoupon.code}</b> applied · Saved {money(appliedCoupon.discountAmount)}</span></span>
                    <button type="button" onClick={() => setAppliedCoupon(null)} className="text-xs underline text-slate-500 shrink-0 cursor-pointer">Remove</button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2 max-w-md">
                    <input
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      aria-label="Coupon code"
                      placeholder="Enter code (e.g. NEO10)"
                      className="grow h-11 px-3 rounded-lg bg-white dark:bg-[#0F1115] border border-slate-200 dark:border-white/15 text-base sm:text-sm font-mono uppercase"
                    />
                    <button type="submit" className="px-5 h-11 rounded-lg border border-slate-300 dark:border-white/20 text-sm font-bold cursor-pointer">Apply</button>
                  </form>
                )}
                {couponError && <p role="alert" className="text-sm text-rose-500 mt-2">{couponError}</p>}
              </section>
            </div>

            {/* RIGHT on desktop: address, pin, payment, summary (stays in view while scrolling the bag) */}
            <div className="contents lg:block lg:space-y-4 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto lg:pr-1">
              <section className={`${CARD} order-1 lg:order-none p-4 sm:p-5`} aria-label="Delivery address">
                {editingAddress ? (
                  <AddressForm id="checkout" value={shippingAddress} onChange={setShippingAddress} bare onSubmit={(e) => {
                    e.preventDefault();
                    const problem = addressProblem(shippingAddress);
                    if (problem) toast.error(problem);
                    else setEditingAddress(false);
                  }}>
                    <button type="submit" className="mt-3 w-full h-11 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-bold cursor-pointer">Use this address</button>
                  </AddressForm>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <h2 className="font-bold text-lg">Delivery Address</h2>
                      <button type="button" onClick={() => setEditingAddress(true)} className="text-sm font-semibold text-[#D9532F] min-h-10 px-1 cursor-pointer">Change</button>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">{shippingAddress.fullName} · +91 {shippingAddress.phone}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{[shippingAddress.line1, shippingAddress.city, shippingAddress.state].filter(Boolean).join(", ")} - {shippingAddress.pincode}</p>
                  </>
                )}
              </section>

              <div className="order-2 lg:order-none"><DeliveryPin value={deliveryPin} onChange={setPinOverride} /></div>

              <fieldset className={`${CARD} order-5 lg:order-none p-4 sm:p-5`}>
                <legend className="sr-only">Payment method</legend>
                <h2 className="font-bold text-lg mb-2" aria-hidden="true">Payment Method</h2>
                <div className="space-y-1">
                  {PAYMENTS.map((m) => (
                    <label key={m.id} className={`flex items-center gap-3 p-2.5 rounded-xl min-h-12 ${m.ready ? "cursor-pointer hover:bg-slate-50 dark:hover:bg-white/5" : "opacity-50 cursor-not-allowed"}`}>
                      <input type="radio" name="payment" value={m.id} checked={selectedPayment === m.id} disabled={!m.ready} onChange={() => setSelectedPayment(m.id)} className="w-4 h-4 accent-[#D9532F]" />
                      <span className="min-w-0">
                        <span className="block text-sm font-medium">{m.label}</span>
                        <span className="block text-xs text-slate-500 dark:text-slate-400">{m.hint}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <section className={`${CARD} order-6 lg:order-none p-4 sm:p-5`} aria-label="Order summary">
                <h2 className="font-bold text-lg mb-3">Order Summary</h2>
                <dl className="text-sm space-y-2">
                  <div className="flex justify-between"><dt className="text-slate-500">Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})</dt><dd>{money(subtotal)}</dd></div>
                  <div className="flex justify-between"><dt className="text-slate-500">Delivery</dt><dd className={shippingFee === 0 ? "text-emerald-600 font-semibold" : ""}>{shippingFee === 0 ? "FREE" : money(shippingFee)}</dd></div>
                  {discount > 0 && <div className="flex justify-between"><dt className="text-slate-500">Coupon ({appliedCoupon?.code})</dt><dd className="text-emerald-600 font-semibold">-{money(discount)}</dd></div>}
                  <div className="flex justify-between pt-3 border-t border-slate-100 dark:border-white/10 text-base font-bold"><dt>Total Payable</dt><dd>{money(grandTotal)}</dd></div>
                </dl>
                {soldOut.length > 0 && <p role="alert" className="mt-3 text-sm text-rose-600">Remove the sold-out items to place your order.</p>}
                {placeButton("hidden lg:flex w-full h-12 mt-4 text-base")}
                <p className="hidden lg:flex items-center justify-center gap-1.5 mt-2 text-xs text-slate-400"><ShieldCheck size={13} className="text-emerald-500" /> Pay only when your order arrives</p>
                {!deliveryPin && <p className="hidden lg:flex items-center justify-center gap-1.5 mt-1 text-xs text-slate-400"><MapPin size={12} /> Add a delivery pin to follow the rider on a map</p>}
              </section>
            </div>
          </div>
        )}

        {/* Phones: the order button stays at the bottom, above the content, in place of the global menu */}
        {cart.items.length > 0 && (
          <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] bg-white/95 dark:bg-[#0F1115]/95 backdrop-blur border-t border-slate-200 dark:border-white/10">
            {placeButton("w-full h-12 text-base")}
          </div>
        )}

        {placedOrderInfo && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div role="dialog" aria-modal="true" aria-label="Order confirmed" className="bg-white dark:bg-[#181B20] rounded-3xl p-6 sm:p-8 max-w-md w-full border border-slate-200 dark:border-white/10 shadow-2xl text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 size={36} />
              </div>
              <h2 className="text-xl font-bold">Order Confirmed!</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Your order has been safely placed with our merchant partner.</p>
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 text-sm font-mono font-bold text-[#D9532F]">
                Order ID: {placedOrderInfo.orderId || placedOrderInfo._id}
              </div>
              <div className="pt-2 flex flex-col gap-2">
                <button onClick={() => navigate(`/order?id=${placedOrderInfo.orderId || placedOrderInfo._id}`, { replace: true })} className="w-full min-h-11 rounded-xl bg-[#D9532F] text-white text-sm font-bold hover:bg-[#B8431F] cursor-pointer">
                  Track Order Progress &rarr;
                </button>
                <button onClick={() => navigate("/store", { replace: true })} className="w-full min-h-11 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-sm font-semibold cursor-pointer">
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

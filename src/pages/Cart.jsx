import { useEffect, useState } from "react";
import { Trash2, ShoppingBag, ArrowLeft, ArrowRight, ShieldCheck, Truck, CheckCircle2 } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { getCart, updateCartQty, deleteProductFromCart } from "../Api/cart";
import { validateCoupon } from "../Api/coupons";
import { placeOrder } from "../Api/order";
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
  const dispatch = useDispatch();

  // Prefill from the saved profile without overwriting what is already typed.
  useEffect(() => {
    getMe()
      .then(({ data }) => {
        const saved = data?.user?.address || {};
        setShippingAddress((current) => ({
          ...current,
          fullName: current.fullName || saved.fullName || data?.user?.name || "",
          phone: current.phone || data?.user?.phone || "",
          line1: current.line1 || saved.line1 || "",
          city: current.city || saved.city || "",
          state: current.state || saved.state || "",
          pincode: current.pincode || saved.pincode || "",
        }));
      })
      .catch(() => {});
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

  const handleCheckout = async (e) => {
    e.preventDefault(); // native form validation has already passed
    if (!user) {
      navigate("/auth");
      return;
    }

    if (cart.items.length === 0) return;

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
      <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19]">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <ListSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] font-sans text-slate-900 dark:text-white transition-colors duration-200">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white flex items-center gap-2.5">
              <ShoppingBag className="text-[#991b1b]" /> Shopping Bag
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {cart.items.length} items in your order
            </p>
          </div>

          <Link
            to="/store"
            className="inline-flex min-h-10 items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-[#991b1b]"
          >
            <ArrowLeft size={14} /> Back to Catalog
          </Link>
        </div>

        {cart.items.length === 0 && !placedOrderInfo ? (
          <div className="text-center py-20 bg-white dark:bg-[#131b2e] rounded-3xl border border-slate-200/80 dark:border-white/10 p-8 shadow-sm">
            <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <ShoppingBag size={28} />
            </div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">
              Your bag is currently empty
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Explore our curated marketplace catalog to add handcrafted items.
            </p>
            <Link to="/store">
              <button className="mt-5 px-6 py-2.5 rounded-xl bg-[#991b1b] text-white font-bold text-xs hover:bg-[#7f1d1d] transition-all cursor-pointer">
                Discover Catalog
              </button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* LEFT: CART ITEMS */}
            <div className="lg:col-span-2 space-y-3.5">
              <AnimatePresence initial={false}>
              {cart.items.map((item) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -60 }}
                  key={item.productId}
                  className="bg-white dark:bg-[#131b2e] p-4 sm:p-5 rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-sm flex gap-4 items-center"
                >
                  <img
                    src={
                      item.image ||
                      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300"
                    }
                    alt={item.name}
                    className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-2xl bg-slate-100 dark:bg-slate-800 shrink-0"
                  />

                  <div className="flex flex-col justify-between grow h-full py-1">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {item.category || "General"}
                        </span>
                        <h3 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">
                          {item.name}
                        </h3>
                        <p className="text-xs text-slate-400 font-medium">
                          Unit: ₹{item.price}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDelete(item.productId)}
                        className="p-1.5 text-slate-400 hover:text-[#991b1b] rounded-lg transition-colors"
                        title="Remove"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 dark:border-white/5">
                      {/* Quantity Stepper */}
                      <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-800">
                        <button
                          disabled={updatingId === item.productId}
                          aria-label="Change quantity"
                          onClick={() =>
                            handleQuantityChange(item.productId, item.quantity, -1)
                          }
                          className="px-2.5 py-1 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold text-xs"
                        >
                          -
                        </button>
                        <span className="px-3 py-1 text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          disabled={updatingId === item.productId}
                          aria-label="Change quantity"
                          onClick={() =>
                            handleQuantityChange(item.productId, item.quantity, 1)
                          }
                          className="px-2.5 py-1 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold text-xs"
                        >
                          {"+"}
                        </button>
                      </div>

                      {/* Subtotal */}
                      <span className="font-black text-sm text-slate-900 dark:text-white">
                        ₹{item.price * item.quantity}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
              </AnimatePresence>

              <AddressForm id="checkout" value={shippingAddress} onChange={setShippingAddress} onSubmit={handleCheckout} />
              <DeliveryPin value={deliveryPin} onChange={setPinOverride} />

              {/* Free Shipping Indicator */}
              <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800/40 border border-slate-200/60 dark:border-white/5 text-xs text-slate-600 dark:text-slate-300 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Truck size={15} className="text-[#991b1b]" />
                  {subtotal > 499
                    ? "Unlocked Free Pan-India Doorstep Delivery"
                    : `Add ₹${499 - subtotal} more for FREE shipping`}
                </span>
                <span className="font-bold text-slate-800 dark:text-white">
                  {subtotal > 499 ? "Eligible" : "Standard"}
                </span>
              </div>
            </div>

            {/* RIGHT: ORDER SUMMARY */}
            <div className="space-y-4">
              <div className="bg-white dark:bg-[#131b2e] p-6 rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Order Summary
                </h2>

                {/* Promo Coupon Form */}
                <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Coupon (e.g. NEO10)"
                      className="w-full px-3 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 uppercase font-mono"
                    />
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:bg-slate-800"
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && (
                    <p className="text-[11px] text-rose-500 font-medium">{couponError}</p>
                  )}
                  {appliedCoupon && (
                    <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center justify-between">
                      <span>{appliedCoupon.code} applied (-₹{appliedCoupon.discountAmount})</span>
                      <button
                        type="button"
                        onClick={() => setAppliedCoupon(null)}
                        className="text-[11px] text-rose-500 underline"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </form>

                {/* Financial breakdown */}
                <div className="space-y-2 text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-white/5">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-semibold text-slate-800 dark:text-white">₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span className="font-semibold text-slate-800 dark:text-white">
                      {shippingFee === 0 ? "FREE" : `₹${shippingFee}`}
                    </span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-[#991b1b] font-bold">
                      <span>Discount</span>
                      <span>-₹{discount}</span>
                    </div>
                  )}
                  <div className="border-t border-slate-200 dark:border-white/10 pt-2.5 flex justify-between font-black text-base text-slate-900 dark:text-white">
                    <span>Total Amount</span>
                    <span className="text-[#991b1b]">₹{grandTotal}</span>
                  </div>
                </div>

                {/* Payment Methods */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {[
                      { id: "COD", label: "Cash on Delivery" },
                      { id: "Razorpay", label: "Razorpay Sandbox" },
                      { id: "UPI", label: "UPI / GPay" },
                      { id: "Card", label: "Debit / Credit Card" },
                    ].map((m) => (
                      <button
                        type="button"
                        key={m.id}
                        disabled={m.id !== "COD"}
                        title={m.id !== "COD" ? "Online payment is coming soon" : undefined}
                        onClick={() => setSelectedPayment(m.id)}
                        className={`p-2 rounded-xl border text-left font-semibold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                          selectedPayment === m.id
                            ? "border-[#991b1b] bg-rose-50 dark:bg-rose-950/40 text-[#991b1b]"
                            : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Checkout CTA */}
                <p className="text-[10px] text-slate-400">Online payment is coming soon. Pay on delivery for now.</p>

                <button
                  type="submit"
                  form="checkout"
                  disabled={isCheckingOut}
                  className="w-full py-3.5 rounded-2xl font-bold text-xs text-white bg-[#991b1b] hover:bg-[#7f1d1d] shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isCheckingOut ? (
                    <span className="flex items-center gap-2">
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing Order...
                    </span>
                  ) : (
                    <>
                      Confirm & Place Order (₹{grandTotal}) <ArrowRight size={15} />
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400">
                  <ShieldCheck size={13} className="text-emerald-500" />
                  <span>Pay only when your order arrives</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ORDER SUCCESS MODAL (Prevents Disappearing Item Confusion on Browser Back) */}
        {placedOrderInfo && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#131b2e] rounded-3xl p-6 sm:p-8 max-w-md w-full border border-slate-200 dark:border-white/10 shadow-2xl text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 size={36} />
              </div>

              <h2 className="text-xl font-black text-slate-900 dark:text-white">
                Order Confirmed!
              </h2>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Your order has been safely placed with our merchant partner.
              </p>

              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 text-xs font-mono font-bold text-[#991b1b]">
                Order ID: {placedOrderInfo.orderId || placedOrderInfo._id}
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <button
                  onClick={() =>
                    navigate(`/order?id=${placedOrderInfo.orderId || placedOrderInfo._id}`, { replace: true })
                  }
                  className="w-full py-3 rounded-xl bg-[#991b1b] text-white text-xs font-bold hover:bg-[#7f1d1d] transition-all cursor-pointer"
                >
                  Track Order Progress &rarr;
                </button>

                <button
                  onClick={() => navigate("/store", { replace: true })}
                  className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold"
                >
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

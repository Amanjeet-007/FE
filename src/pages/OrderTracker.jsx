/* eslint-disable react/prop-types */
import { lazy, Suspense, useEffect, useState } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { Package, Check, Truck, MapPin, Phone, Headset, Play, ShoppingBag, Search } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { getMyOrders, getOrderById, simulateNextStep, cancelOrder } from "../Api/order";
import useSession from "../hooks/useSession";
import { toast } from "../components/ui/toast";

const DeliveryRouteMap = lazy(() => import("../components/map/DeliveryRouteMap"));

const STEPS = [
  { key: "placed", title: "Order Placed" },
  { key: "processing", title: "Processing" },
  { key: "shipped", title: "Shipped" },
  { key: "out_for_delivery", title: "Out for Delivery" },
  { key: "delivered", title: "Delivered" },
];
const STATUS_LABEL = { ...Object.fromEntries(STEPS.map((s) => [s.key, s.title])), cancelled: "Cancelled" };
const DEMO_ID = "demo-ord-99";
const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const fmtTime = (t) => new Date(t).toLocaleString("en-IN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
const fmtDay = (t) => new Date(t).toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" });
const CARD = "bg-white dark:bg-[#181B20] rounded-2xl border border-slate-200/80 dark:border-white/10";

const demoOrder = () => ({
  _id: DEMO_ID,
  orderId: "NEO-DEMO-2026",
  totalAmount: 2649,
  subtotal: 2649,
  orderStatus: "shipped",
  paymentMethod: "UPI",
  paymentStatus: "paid",
  estimatedDelivery: new Date(Date.now() + 86400000).toISOString(),
  products: [
    { name: "Classic Linen Kurta", priceAtPurchase: 1499, quantity: 1, image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=200" },
    { name: "Leather Juttis", priceAtPurchase: 1150, quantity: 1, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200" },
  ],
  shippingAddress: { fullName: "Demo Buyer", line1: "142, Block C, Green Park", city: "New Delhi", pincode: "110016", phone: "9999999999" },
  timeline: [
    { status: "placed", time: new Date(Date.now() - 86400000).toISOString() },
    { status: "processing", time: new Date(Date.now() - 43200000).toISOString() },
    { status: "shipped", time: new Date(Date.now() - 10800000).toISOString() },
  ],
});

function Timeline({ order }) {
  const status = order.orderStatus;
  const cancelled = status === "cancelled";
  const idx = STEPS.findIndex((s) => s.key === status);
  const timeOf = (key) => order.timeline?.find((t) => t.status === key)?.time;

  return (
    <ol className="grid grid-cols-5" aria-label="Delivery progress">
      {STEPS.map((st, i) => {
        const done = !cancelled && (status === "delivered" || i < idx);
        const current = !cancelled && status !== "delivered" && i === idx;
        const reached = cancelled ? i === 0 : done || current;
        const t = timeOf(st.key);
        let sub = t ? fmtTime(t) : "";
        if (!t) sub = st.key === "delivered" && !cancelled ? `Expected ${fmtDay(order.estimatedDelivery || Date.now())}` : "Pending";
        if (current && st.key === "out_for_delivery") sub = "In transit";
        return (
          <li key={st.key} className="relative flex flex-col items-center text-center px-0.5" aria-current={current ? "step" : undefined}>
            {i < STEPS.length - 1 && (
              <span aria-hidden="true" className={`absolute top-4 sm:top-[18px] left-1/2 w-full border-t-2 ${done ? "border-[#D9532F]" : "border-dashed border-slate-300 dark:border-white/20"}`} />
            )}
            <span className={`relative z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center ${
              reached ? "bg-[#D9532F] text-white" : "bg-white dark:bg-[#181B20] border-2 border-dashed border-slate-300 dark:border-white/25 text-slate-300"
            } ${current ? "ring-4 ring-[#D9532F]/20" : ""}`}>
              {st.key === "out_for_delivery" && reached && !done ? <Truck size={16} /> : reached ? <Check size={16} /> : null}
            </span>
            <span className={`mt-2 text-[10px] sm:text-sm leading-tight font-semibold ${reached ? "text-slate-900 dark:text-white" : "text-slate-400"}`}>{st.title}</span>
            <span className="mt-0.5 text-[9px] sm:text-xs leading-tight text-slate-400">{sub}</span>
          </li>
        );
      })}
    </ol>
  );
}

export default function OrderTracker() {
  const [searchParams] = useSearchParams();
  const orderIdQuery = searchParams.get("id");

  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);
  const [searchIdInput, setSearchIdInput] = useState("");
  const [shop, setShop] = useState(null);

  const { getSession } = useSession();
  const user = getSession();
  const userId = user?._id || user?.id;
  const isDemo = Boolean(user?.isDemo || user?.email === "buyer@test.com" || user?.email === "seller@test.com");
  const navigate = useNavigate();

  useEffect(() => {
    if (!userId) {
      navigate("/auth");
      return;
    }
    async function loadOrders() {
      try {
        setLoading(true);
        const myOrders = (await getMyOrders()) || [];
        const list = myOrders.length === 0 && isDemo ? [demoOrder()] : myOrders;
        setOrders(list);
        let pick = list[0] || null;
        if (orderIdQuery) {
          pick = list.find((o) => o.orderId === orderIdQuery || o._id === orderIdQuery) || null;
          if (!pick) {
            try {
              const res = await getOrderById(orderIdQuery);
              pick = res.data?.order || null;
            } catch {
              pick = null;
            }
          }
        }
        setSelectedOrder(pick);
      } catch (err) {
        console.error("OrderTracker load error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderIdQuery, userId]);

  // The call button belongs to the order that is on screen.
  useEffect(() => { setShop(null); }, [selectedOrder?._id]);

  const replaceOrder = (next) => {
    setSelectedOrder(next);
    setOrders((prev) => prev.map((o) => (o._id === next._id ? next : o)));
  };

  const handleSimulateNextStep = async () => {
    if (!selectedOrder) return;
    if (selectedOrder._id === DEMO_ID) {
      const next = { placed: "processing", processing: "shipped", shipped: "out_for_delivery", out_for_delivery: "delivered" }[selectedOrder.orderStatus] || "delivered";
      replaceOrder({ ...selectedOrder, orderStatus: next, timeline: [...(selectedOrder.timeline || []), { status: next, time: new Date().toISOString() }] });
      return;
    }
    try {
      setSimulating(true);
      const res = await simulateNextStep(selectedOrder.orderId || selectedOrder._id);
      if (res.data?.success) replaceOrder(res.data.order);
    } catch (e) {
      toast.error(e?.message || "Could not move the order to the next stage");
    } finally {
      setSimulating(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!selectedOrder || !window.confirm("Are you sure you want to cancel this order?")) return;
    try {
      const res = await cancelOrder(selectedOrder.orderId || selectedOrder._id);
      if (res.data?.success) replaceOrder(res.data.order);
    } catch (e) {
      toast.error(e?.message || "Failed to cancel order");
    }
  };

  const handleSearchOrder = async (e) => {
    e.preventDefault();
    const id = searchIdInput.trim();
    if (!id) return;
    try {
      setLoading(true);
      const res = await getOrderById(id);
      if (res.data?.order) setSelectedOrder(res.data.order);
      else toast.error(`No order found with ID ${id}`);
    } catch {
      toast.error(`No order found with ID ${id}`);
    } finally {
      setLoading(false);
    }
  };

  const o = selectedOrder;
  const isFinal = o && (o.orderStatus === "delivered" || o.orderStatus === "cancelled");
  const callHref = shop?.phone ? `tel:${shop.phone.replace(/[^\d+]/g, "")}` : null;
  const isCOD = o?.paymentMethod === "COD";

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1115] font-sans text-slate-900 dark:text-white">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5 sm:space-y-6">
        <form onSubmit={handleSearchOrder} className={`${CARD} p-4 max-w-xl mx-auto`}>
          <label htmlFor="track-id" className="block text-sm text-slate-500 dark:text-slate-400 mb-2">Track another order: enter Order ID</label>
          <div className="flex gap-2">
            <div className="relative grow">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="track-id"
                value={searchIdInput}
                onChange={(e) => setSearchIdInput(e.target.value.toUpperCase())}
                placeholder="NEO-123456"
                className="w-full h-11 pl-9 pr-3 rounded-lg bg-white dark:bg-[#0F1115] border border-slate-200 dark:border-white/10 text-base sm:text-sm font-mono"
              />
            </div>
            <button type="submit" className="px-5 h-11 rounded-lg bg-[#D9532F] hover:bg-[#B8431F] text-white text-sm font-bold cursor-pointer">Track</button>
          </div>
        </form>

        {orders.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Your orders">
            {orders.map((ord) => (
              <button
                key={ord._id}
                role="tab"
                aria-selected={selectedOrder?._id === ord._id}
                onClick={() => setSelectedOrder(ord)}
                className={`px-3 min-h-10 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${
                  selectedOrder?._id === ord._id ? "bg-[#D9532F] text-white" : `${CARD} text-slate-600 dark:text-slate-300`
                }`}
              >
                {ord.orderId} · {money(ord.totalAmount)}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="space-y-4"><div className="h-40 skeleton rounded-2xl" /><div className="h-96 skeleton rounded-2xl" /></div>
        ) : !o ? (
          <div className={`${CARD} text-center py-16 px-6`}>
            <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-3"><Package size={28} /></div>
            <h2 className="text-lg font-bold">No orders found</h2>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">Place an order from the catalog to follow its delivery here.</p>
            <Link to="/store" className="inline-block mt-5 px-6 py-2.5 rounded-xl bg-[#D9532F] text-white font-bold text-sm">Shop Catalog</Link>
          </div>
        ) : (
          <>
            <section aria-label="Order status" className="space-y-4">
              <div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <h1 className="text-xl sm:text-3xl font-bold">Track Order <span className="font-mono">#{o.orderId}</span></h1>
                  <span className={`px-3 py-1 rounded-full text-xs sm:text-sm font-semibold ${
                    o.orderStatus === "cancelled" ? "bg-rose-50 text-rose-600 dark:bg-rose-950/40" : o.orderStatus === "delivered" ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300" : "bg-orange-50 text-[#D9532F] dark:bg-[#D9532F]/15"
                  }`}>{STATUS_LABEL[o.orderStatus] || o.orderStatus}</span>
                </div>
                {!isFinal && <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Estimated arrival: {fmtDay(o.estimatedDelivery || Date.now())}</p>}
              </div>
              <div className={`${CARD} px-2 sm:px-8 py-5`}><Timeline order={o} /></div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 lg:items-stretch">
              <div className="lg:col-span-2 min-h-72">
                {o._id !== DEMO_ID ? (
                  <Suspense fallback={<div className="h-72 skeleton rounded-2xl" />}>
                    <DeliveryRouteMap orderId={o.orderId || o._id} status={o.orderStatus} onLoaded={(d) => setShop(d.store || null)} />
                  </Suspense>
                ) : (
                  <div className={`${CARD} h-full min-h-72 flex items-center justify-center text-sm text-slate-500 p-6 text-center`}>
                    <MapPin size={18} className="mr-2 shrink-0" /> The route map is available for real orders.
                  </div>
                )}
              </div>

              <aside className={`${CARD} p-4 sm:p-5 space-y-4`} aria-label="Order details">
                <h2 className="font-bold flex items-center gap-2"><ShoppingBag size={16} className="text-[#D9532F]" /> Order Details</h2>
                <ul className="divide-y divide-slate-100 dark:divide-white/5">
                  {(o.products || []).map((item, i) => (
                    <li key={i} className="py-2.5 flex gap-3 items-center">
                      <img src={item.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200"} alt="" width="48" height="48" className="w-12 h-12 object-cover rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0" />
                      <div className="grow min-w-0">
                        <p className="text-sm font-semibold truncate">{item.name}</p>
                        <p className="text-xs text-slate-400">{item.quantity}x{item.size ? `, Size ${item.size}` : ""}</p>
                      </div>
                      <span className="text-sm font-semibold">{money(item.priceAtPurchase * item.quantity)}</span>
                    </li>
                  ))}
                </ul>

                <dl className="text-sm space-y-3 border-t border-slate-100 dark:border-white/5 pt-3">
                  <div>
                    <dt className="text-xs text-slate-400">Delivery Address</dt>
                    <dd>{[o.shippingAddress?.line1, o.shippingAddress?.city, o.shippingAddress?.pincode].filter(Boolean).join(", ")}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-400">Payment Method</dt>
                    <dd>{o.paymentMethod || "COD"} · <span className={o.paymentStatus === "paid" ? "text-emerald-600" : "text-amber-600"}>{o.paymentStatus === "paid" ? "Paid" : isCOD ? "Pay on delivery" : "Payment pending"}</span></dd>
                  </div>
                </dl>

                <div className="text-sm space-y-1.5 border-t border-slate-100 dark:border-white/5 pt-3">
                  <div className="flex justify-between"><span className="text-slate-500">Subtotal</span><span>{money(o.subtotal || o.totalAmount)}</span></div>
                  {o.discountAmount > 0 && <div className="flex justify-between text-[#D9532F] font-semibold"><span>Discount{o.couponCode ? ` (${o.couponCode})` : ""}</span><span>-{money(o.discountAmount)}</span></div>}
                  <div className="flex justify-between"><span className="text-slate-500">Delivery</span><span>Free</span></div>
                  <div className="flex justify-between font-bold text-base pt-2 border-t border-slate-100 dark:border-white/5"><span>Total</span><span className="text-[#D9532F]">{money(o.totalAmount)}</span></div>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  <Link to="/service" className="min-h-11 rounded-lg border border-slate-200 dark:border-white/15 text-sm font-medium flex items-center justify-center gap-2"><Headset size={16} /> Need help? Support</Link>
                  {callHref && !isFinal && (
                    <a href={callHref} className="min-h-11 rounded-lg border border-slate-200 dark:border-white/15 text-sm font-medium flex items-center justify-center gap-2"><Phone size={16} /> Call {shop.name}</a>
                  )}
                  {!isFinal && (
                    <button onClick={handleCancelOrder} className="min-h-11 rounded-lg text-sm font-medium text-rose-600 border border-rose-200 dark:border-rose-900/50 cursor-pointer">Cancel order</button>
                  )}
                </div>

                {!isFinal && (
                  <button onClick={handleSimulateNextStep} disabled={simulating} className="w-full text-xs text-slate-400 hover:text-[#D9532F] flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50" title="Demo tool: moves the order to its next stage">
                    <Play size={11} /> {simulating ? "Updating..." : "Demo: simulate next stage"}
                  </button>
                )}
              </aside>
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}

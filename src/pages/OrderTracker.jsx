/* eslint-disable react-hooks/exhaustive-deps */
import { lazy, Suspense, useEffect, useState } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import {
  Package,
  Truck,
  CheckCircle,
  MapPin,
  Clock,
  // ArrowLeft,
  // Phone,
  Play,
  // RotateCcw,
  ShoppingBag,
} from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { getMyOrders, getOrderById, simulateNextStep, cancelOrder } from "../Api/order";
import useSession from "../hooks/useSession";

const DeliveryRouteMap = lazy(() => import("../components/map/DeliveryRouteMap"));

export default function OrderTracker() {
  const [searchParams] = useSearchParams();
  const orderIdQuery = searchParams.get("id");

  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);
  const [searchIdInput, setSearchIdInput] = useState("");

  const { getSession } = useSession();
  const user = getSession();
  const userId = user?._id || user?.id;
  const isDemo = Boolean(user?.isDemo || user?.email === "buyer@test.com" || user?.email === "seller@test.com");
  const navigate = useNavigate();

  // Load orders only once on mount or when user ID changes
  useEffect(() => {
    if (!userId) {
      navigate("/auth");
      return;
    }

    async function loadOrders() {
      try {
        setLoading(true);
        const myOrders = await getMyOrders();
        let activeOrders = myOrders || [];
        if (activeOrders.length === 0 && isDemo) {
          // Sample demo order only for Demo accounts to test tracking milestones
          const demoSampleOrder = {
            _id: "demo-ord-99",
            orderId: "NEO-DEMO-2026",
            totalAmount: 3299,
            orderStatus: "Shipped",
            createdAt: new Date().toISOString(),
            items: [
              {
                name: "Vintage Crimson Artisan Oversized Tee",
                price: 3299,
                quantity: 1,
                size: "L",
                color: "Crimson Red",
                image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=200",
              },
            ],
            shippingAddress: {
              street: "742 Evergreen Terrace",
              city: "New Delhi",
              state: "Delhi",
              pincode: "110001",
              country: "India",
            },
            statusHistory: [
              { status: "Placed", note: "Order placed and confirmed", timestamp: new Date(Date.now() - 86400000).toISOString() },
              { status: "Confirmed", note: "Merchant prepared inventory & QC verified", timestamp: new Date(Date.now() - 43200000).toISOString() },
              { status: "Shipped", note: "Handed over to BlueDart express courier", timestamp: new Date(Date.now() - 10800000).toISOString() },
            ],
            trackingNumber: "BD-982341209IN",
            courier: "BlueDart Express",
          };
          activeOrders = [demoSampleOrder];
        }
        setOrders(activeOrders);

        if (orderIdQuery) {
          const match = myOrders.find(
            (o) => o.orderId === orderIdQuery || o._id === orderIdQuery
          );
          if (match) {
            setSelectedOrder(match);
          } else {
            try {
              const res = await getOrderById(orderIdQuery);
              if (res.data?.order) setSelectedOrder(res.data.order);
            } catch (e) {
              console.error(e)
              // ignore
            }
          }
        } else if (myOrders && myOrders.length > 0) {
          setSelectedOrder(myOrders[0]);
        }
      } catch (err) {
        console.error("OrderTracker load error:", err);
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, [orderIdQuery, userId]);

  const handleSimulateNextStep = async () => {
    if (!selectedOrder) return;
    if (selectedOrder._id === "demo-ord-99" || selectedOrder.orderId?.startsWith("NEO-DEMO")) {
      const stepProgression = {
        Placed: "Confirmed",
        Confirmed: "Shipped",
        Shipped: "Out for Delivery",
        "Out for Delivery": "Delivered",
        Delivered: "Delivered",
      };
      const nextStatus = stepProgression[selectedOrder.orderStatus] || "Delivered";
      const updated = {
        ...selectedOrder,
        orderStatus: nextStatus,
        statusHistory: [
          ...(selectedOrder.statusHistory || []),
          {
            status: nextStatus,
            note:"" ,
            timestamp: new Date().toISOString(),
          },
        ],
      };
      setSelectedOrder(updated);
      setOrders((prev) => prev.map((o) => (o._id === updated._id ? updated : o)));
      return;
    }
    try {
      setSimulating(true);
      const res = await simulateNextStep(selectedOrder.orderId || selectedOrder._id);
      if (res.data?.success) {
        setSelectedOrder(res.data.order);
        setOrders((prev) =>
          prev.map((o) => (o._id === res.data.order._id ? res.data.order : o))
        );
      }
    } catch (e) {
      console.error("Simulation error:", e);
    } finally {
      setSimulating(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!selectedOrder) return;
    if (window.confirm("Are you sure you want to cancel this order?")) {
      try {
        const res = await cancelOrder(selectedOrder.orderId || selectedOrder._id);
        if (res.data?.success) {
          setSelectedOrder(res.data.order);
          setOrders((prev) =>
            prev.map((o) => (o._id === res.data.order._id ? res.data.order : o))
          );
        }
      } catch (e) {
        alert(e?.message || "Failed to cancel order");
      }
    }
  };

  const handleSearchOrder = async (e) => {
    e.preventDefault();
    if (!searchIdInput.trim()) return;
    try {
      setLoading(true);
      const res = await getOrderById(searchIdInput.trim());
      if (res.data?.order) {
        setSelectedOrder(res.data.order);
      } else {
        alert("Order not found with ID: " + searchIdInput);
      }
    } catch (err) {
      console.error(err)
      alert("Order not found with ID: " + searchIdInput);
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { key: "placed", title: "Order Placed", desc: "Received & payment confirmed" },
    { key: "processing", title: "Processing", desc: "Quality check & packaging" },
    { key: "shipped", title: "Shipped", desc: "In transit with logistics courier" },
    { key: "out_for_delivery", title: "Out for Delivery", desc: "Arriving with delivery agent" },
    { key: "delivered", title: "Delivered", desc: "Delivered to recipient" },
  ];

  const getStepStatus = (stepKey, currentStatus) => {
    const orderIndex = steps.findIndex((s) => s.key === currentStatus);
    const thisIndex = steps.findIndex((s) => s.key === stepKey);

    if (currentStatus === "cancelled") {
      return stepKey === "placed" ? "completed" : "pending";
    }

    if (thisIndex < orderIndex) return "completed";
    if (thisIndex === orderIndex) return "current";
    return "pending";
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1115] font-sans text-slate-900 dark:text-white transition-colors duration-200">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Package className="text-[#D9532F]" /> Order Tracking
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Live delivery milestones and courier route
            </p>
          </div>

          {/* Quick ID Lookup */}
          <form onSubmit={handleSearchOrder} className="flex gap-2">
            <input
              type="text"
              value={searchIdInput}
              onChange={(e) => setSearchIdInput(e.target.value.toUpperCase())}
              placeholder="Search Order ID (NEO-...)"
              className="px-3.5 py-1.5 text-xs rounded-xl bg-white dark:bg-[#181B20] border border-slate-200 dark:border-white/10 uppercase font-mono"
            />
            <button
              type="submit"
              className="px-4 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:bg-slate-800"
            >
              Track
            </button>
          </form>
        </div>

        {/* Order Selector Chips */}
        {orders.length > 1 && (
          <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
            {orders.map((ord) => (
              <button
                key={ord._id}
                onClick={() => setSelectedOrder(ord)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedOrder?._id === ord._id
                    ? "bg-[#D9532F] text-white shadow-sm"
                    : "bg-white dark:bg-[#181B20] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10"
                }`}
              >
                {ord.orderId} • ₹{ord.totalAmount}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="text-center py-20 bg-white dark:bg-[#181B20] rounded-3xl p-8 border border-slate-200 dark:border-white/10">
            <div className="w-10 h-10 border-3 border-[#D9532F] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-500 text-xs font-semibold">Retrieving order details...</p>
          </div>
        ) : !selectedOrder ? (
          <div className="text-center py-20 bg-white dark:bg-[#181B20] rounded-3xl p-8 border border-slate-200/80 dark:border-white/10 shadow-sm">
            <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <Package size={28} />
            </div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">
              No orders found
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Place an order from our catalog to view real-time delivery tracking.
            </p>
            <Link to="/store">
              <button className="mt-5 px-6 py-2.5 rounded-xl bg-[#D9532F] text-white font-bold text-xs hover:bg-[#B8431F] transition-all">
                Shop Catalog
              </button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* LEFT 2 COLS: TIMELINE & TELEMETRY */}
            <div className="lg:col-span-2 space-y-6">
              {/* Order Status Banner */}
              <div className="bg-white dark:bg-[#181B20] p-6 rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-[#D9532F] flex items-center justify-center shrink-0">
                    <Truck size={24} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-400">
                        {selectedOrder.orderId}
                      </span>
                      <span className="text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 border border-emerald-500/20">
                        {selectedOrder.orderStatus}
                      </span>
                    </div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                      Estimated Delivery:{" "}
                      {new Date(selectedOrder.estimatedDelivery || Date.now()).toLocaleDateString("en-IN", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      })}
                    </h2>
                    <p className="text-xs text-slate-400">
                      Tracking No:{" "}
                      <span className="font-mono font-bold text-slate-700 dark:text-slate-200">
                        {selectedOrder.trackingNumber || "TRK-NEO-991823"}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Simulation Control */}
                <div className="flex flex-wrap sm:flex-col gap-2 shrink-0">
                  <button
                    onClick={handleSimulateNextStep}
                    disabled={
                      simulating ||
                      selectedOrder.orderStatus === "delivered" ||
                      selectedOrder.orderStatus === "cancelled"
                    }
                    className="px-3.5 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:bg-slate-800 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                    title="Simulate progression to next stage"
                  >
                    <Play size={12} />
                    {simulating ? "Updating..." : "Simulate Next Stage"}
                  </button>

                  {selectedOrder.orderStatus !== "delivered" && selectedOrder.orderStatus !== "cancelled" && (
                    <button
                      onClick={handleCancelOrder}
                      className="px-3.5 py-1.5 rounded-xl border border-rose-200 dark:border-rose-900/50 text-rose-600 text-xs font-semibold hover:bg-orange-50 dark:hover:bg-orange-950/30 transition-colors cursor-pointer"
                    >
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>

              {/* Progress Timeline */}
              <div className="bg-white dark:bg-[#181B20] p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-sm">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                  <Clock size={16} className="text-[#D9532F]" /> Delivery Progress
                </h3>

                <div className="relative pl-6 sm:pl-8 space-y-7">
                  <div className="absolute left-2.5 sm:left-3.5 top-3 bottom-3 w-0.5 bg-slate-200 dark:bg-slate-700" />

                  {steps.map((st) => {
                    const status = getStepStatus(st.key, selectedOrder.orderStatus);
                    return (
                      <div key={st.key} className="relative flex items-start gap-4">
                        <div
                          className={`absolute -left-6 sm:-left-8 top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                            status === "completed"
                              ? "bg-emerald-600 text-white"
                              : status === "current"
                              ? "bg-[#D9532F] text-white ring-4 ring-rose-500/20"
                              : "bg-slate-200 dark:bg-slate-700 text-slate-400"
                          }`}
                        >
                          {status === "completed" ? (
                            <CheckCircle size={12} />
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-white" />
                          )}
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <h4
                              className={`text-xs font-bold ${
                                status === "current"
                                  ? "text-[#D9532F]"
                                  : status === "completed"
                                  ? "text-slate-900 dark:text-white"
                                  : "text-slate-400"
                              }`}
                            >
                              {st.title}
                            </h4>
                            {status === "current" && (
                              <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-950/60 text-[#D9532F]">
                                Current Stage
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {st.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Delivery route map: only exists once the order is placed */}
              {!selectedOrder.orderId?.startsWith("NEO-DEMO") && (
                <Suspense fallback={<div className="h-72 skeleton rounded-3xl" />}>
                  <DeliveryRouteMap
                    orderId={selectedOrder.orderId || selectedOrder._id}
                    status={selectedOrder.orderStatus}
                  />
                </Suspense>
              )}
            </div>

            {/* RIGHT COL: PACKAGE CONTENTS */}
            <div className="space-y-4">
              <div className="bg-white dark:bg-[#181B20] p-6 rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-sm space-y-4">
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <ShoppingBag size={14} className="text-[#D9532F]" /> Order Items
                </h3>

                <div className="divide-y divide-slate-100 dark:divide-white/5">
                  {selectedOrder.products?.map((item, idx) => (
                    <div key={idx} className="py-2.5 flex gap-3 items-center">
                      <img
                        src={
                          item.image ||
                          "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200"
                        }
                        alt={item.name}
                        className="w-12 h-12 object-cover rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0"
                      />
                      <div className="grow truncate">
                        <p className="text-xs font-semibold text-slate-800 dark:text-white truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Qty: {item.quantity} • ₹{item.priceAtPurchase}
                        </p>
                      </div>
                      <span className="font-bold text-xs text-slate-900 dark:text-white">
                        ₹{item.priceAtPurchase * item.quantity}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-slate-100 dark:border-white/5 pt-3 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-semibold text-slate-800 dark:text-white">
                      ₹{selectedOrder.subtotal || selectedOrder.totalAmount}
                    </span>
                  </div>
                  {selectedOrder.discountAmount > 0 && (
                    <div className="flex justify-between text-[#D9532F] font-bold">
                      <span>Discount ({selectedOrder.couponCode})</span>
                      <span>-₹{selectedOrder.discountAmount}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-sm text-slate-900 dark:text-white pt-2 border-t border-slate-100 dark:border-white/5">
                    <span>Total Amount</span>
                    <span className="text-[#D9532F]">₹{selectedOrder.totalAmount}</span>
                  </div>
                </div>
              </div>

              {/* Delivery Destination */}
              <div className="bg-white dark:bg-[#181B20] p-6 rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-sm space-y-2 text-xs">
                <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <MapPin size={14} className="text-[#D9532F]" /> Destination Address
                </h3>
                <p className="font-semibold text-slate-800 dark:text-white">
                  {selectedOrder.shippingAddress?.fullName}
                </p>
                <p className="text-slate-500">{selectedOrder.shippingAddress?.line1}</p>
                <p className="text-slate-500">
                  {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.pincode}
                </p>
                <p className="text-slate-400">Phone: {selectedOrder.shippingAddress?.phone}</p>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
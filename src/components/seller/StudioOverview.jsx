/* eslint-disable react/prop-types */
import { MapPin, BadgeCheck, Star, Database } from "lucide-react";
import RevenueChart from "./RevenueChart";

const DAY = 24 * 60 * 60 * 1000;
const money = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const WEEKDAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const STATUS_STYLE = {
  processing: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300 border-amber-200 dark:border-amber-500/20",
  shipped: "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300 border-sky-200 dark:border-sky-500/20",
  delivered: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/20",
  cancelled: "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300 border-rose-200 dark:border-rose-500/20",
};
export const statusStyle = (s) => STATUS_STYLE[String(s || "processing").toLowerCase()] || STATUS_STYLE.processing;

const CARD = "bg-white dark:bg-[#181B20] rounded-2xl border border-slate-200/80 dark:border-white/10";

function sumBetween(orders, from, to) {
  return orders.reduce((sum, o) => {
    const t = new Date(o.createdAt).getTime();
    return t >= from && t < to ? sum + (o.totalAmount || 0) : sum;
  }, 0);
}

export default function StudioOverview({ orders, products, fallbackOrders, isDemo, hasShopLocation, onViewOrders, onViewLocation }) {
  // Last 7 days, ending today (real order data).
  const startOfToday = new Date(); startOfToday.setHours(0, 0, 0, 0);
  const t0 = startOfToday.getTime();
  const series = Array.from({ length: 7 }, (_, i) => {
    const dayStart = t0 - (6 - i) * DAY;
    return { label: WEEKDAY[new Date(dayStart).getDay()], value: sumBetween(orders, dayStart, dayStart + DAY) };
  });
  const sample = isDemo && orders.length === 0;
  const chartData = sample ? series.map((d, i) => ({ ...d, value: [1200, 2100, 3400, 2800, 5200, 4100, 7300][i] })) : series;
  const weekTotal = chartData.reduce((s, d) => s + d.value, 0);
  const prevWeek = sample ? weekTotal / 1.142 : sumBetween(orders, t0 - 13 * DAY, t0 - 6 * DAY);
  const change = prevWeek > 0 ? ((weekTotal - prevWeek) / prevWeek) * 100 : null;

  const active = orders.filter((o) => ["processing", "shipped"].includes(String(o.orderStatus || "processing").toLowerCase())).length;
  const reviews = products.reduce((s, p) => s + (p.numReviews || 0), 0);
  const rating = reviews ? products.reduce((s, p) => s + (p.rating || 0) * (p.numReviews || 0), 0) / reviews : null;

  const recent = (orders.length > 0 ? orders : fallbackOrders).slice(0, 5);

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        <section className={`${CARD} p-4 sm:p-6`} aria-label="Revenue">
          <p className="text-sm text-slate-500 dark:text-slate-400">Revenue, last 7 days{sample && " (sample data)"}</p>
          <p className="text-3xl sm:text-4xl font-bold mt-1">{money(weekTotal)}</p>
          <p className={`text-sm mt-1 ${change == null ? "text-slate-400" : change >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-500"}`}>
            {change == null ? "No earlier week to compare yet" : `${change >= 0 ? "+" : ""}${change.toFixed(1)}% vs previous 7 days`}
          </p>
          <div className="mt-4"><RevenueChart data={chartData} /></div>
        </section>

        <div className="space-y-4 sm:space-y-5">
          <section className={`${CARD} p-4 sm:p-6`} aria-label="Recent orders">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold">Recent Orders</h3>
              <button onClick={onViewOrders} className="text-sm font-semibold text-[#D9532F] hover:underline cursor-pointer">View All Orders</button>
            </div>
            {recent.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                <Database size={22} className="mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                No orders yet. They will appear here as soon as a customer buys.
              </div>
            ) : (
              <div className="overflow-x-auto -mx-1">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="text-xs text-slate-400 bg-slate-50 dark:bg-white/5">
                      <th className="py-2 px-2 font-medium rounded-l-lg">Order</th>
                      <th className="py-2 px-2 font-medium">Customer</th>
                      <th className="py-2 px-2 font-medium">Price</th>
                      <th className="py-2 px-2 font-medium rounded-r-lg">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                    {recent.map((o, i) => (
                      <tr key={o._id || o.id || i}>
                        <td className="py-2.5 px-2 font-mono text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">{o.orderId || o.id || `#${String(o._id || i).slice(-6).toUpperCase()}`}</td>
                        <td className="py-2.5 px-2 max-w-[8rem] truncate">{o.shippingAddress?.fullName || o.user?.name || o.customer || "Customer"}</td>
                        <td className="py-2.5 px-2 font-semibold whitespace-nowrap">{typeof o.totalAmount === "number" ? money(o.totalAmount) : o.amount || "-"}</td>
                        <td className="py-2.5 px-2">
                          <span className={`px-2.5 py-0.5 rounded-full border text-xs font-medium capitalize ${statusStyle(o.orderStatus || o.status)}`}>{o.orderStatus || o.status || "processing"}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className={`${CARD} p-4 sm:p-6`} aria-label="Shop location">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold">Shop Location (Pin on Map)</h3>
              {hasShopLocation === true && <span className="inline-flex items-center gap-1 text-sm text-emerald-600 dark:text-emerald-400"><BadgeCheck size={15} /> Verified Pin</span>}
            </div>
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-xl bg-orange-50 dark:bg-orange-950/30 text-[#D9532F] flex items-center justify-center shrink-0"><MapPin size={20} /></span>
              <p className="text-sm text-slate-600 dark:text-slate-300 grow">
                {hasShopLocation === false ? "Set your pin so nearby buyers can see how far you are." : "Buyers see only the distance to your shop. Your exact address stays hidden until checkout."}
              </p>
              <button onClick={onViewLocation} className="shrink-0 px-3.5 min-h-10 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-bold cursor-pointer">{hasShopLocation === false ? "Set pin" : "Edit"}</button>
            </div>
          </section>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:gap-5">
        {[
          ["Total Orders", orders.length, "all time"],
          ["Active Orders", active, "processing or shipped"],
          ["Store Rating", rating ? <span className="inline-flex items-center gap-1">{rating.toFixed(1)} <Star size={18} className="fill-amber-400 text-amber-400" /></span> : "-", reviews ? `${reviews} reviews` : "no reviews yet"],
        ].map(([label, value, hint]) => (
          <div key={label} className={`${CARD} p-3 sm:p-5`}>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">{label}</p>
            <p className="text-2xl sm:text-3xl font-bold mt-1">{value}</p>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">{hint}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

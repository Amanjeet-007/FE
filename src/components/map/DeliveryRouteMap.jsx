/* eslint-disable react/prop-types */
import { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, Polyline, Marker, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin, Loader2 } from "lucide-react";
import { getOrderTracking } from "../../Api/order";
import { fetchRoute, pointAlong } from "../../utils/route";
import { formatDistance } from "../../utils/geo";

// The rider is simulated (no live GPS yet). While "out for delivery" it advances along the real
// road route, SIM_SPEED times faster than real time so the movement is visible. Progress is derived
// from the time the order went out for delivery, so a page refresh keeps its position.
const SIM_SPEED = 20;

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Round terracotta marker with an optional label next to it (the label text is escaped).
const pinIcon = (emoji, { bg = "#D9532F", size = 38, label = "", sub = "" } = {}) =>
  L.divIcon({
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div style="position:relative;width:${size}px;height:${size}px">
      <div style="width:${size}px;height:${size}px;border-radius:9999px;background:${bg};border:3px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;font-size:${size / 2}px">${emoji}</div>
      ${label ? `<div style="position:absolute;left:${size + 6}px;top:50%;transform:translateY(-50%);background:rgba(255,255,255,.95);color:#121417;border-radius:10px;padding:3px 8px;font:600 11px/1.2 system-ui,sans-serif;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,.18)">${escapeHtml(label)}${sub ? `<br><span style="font-weight:400;color:#6b7280">${escapeHtml(sub)}</span>` : ""}</div>` : ""}
    </div>`,
  });
const riderIcon = pinIcon("🛵", { bg: "#ffffff", size: 42 });

function Fit({ points }) {
  const map = useMap();
  useEffect(() => {
    if (points?.length > 1) map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 17 });
    const t = setTimeout(() => map.invalidateSize(), 200);
    return () => clearTimeout(t);
  }, [map, points]);
  return null;
}

const fmtMinutes = (sec) => {
  const m = Math.max(1, Math.round(sec / 60));
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
};

export default function DeliveryRouteMap({ orderId, status, onLoaded }) {
  const [data, setData] = useState(null); // tracking payload
  const [route, setRoute] = useState(null);
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let cancelled = false;
    setData(null); setRoute(null); setError("");
    getOrderTracking(orderId)
      .then((res) => { if (!cancelled) { setData(res.data); onLoaded?.(res.data); } })
      .catch((e) => !cancelled && setError(e?.message || "Could not load the delivery map"));
    return () => { cancelled = true; };
    // Refetch when the status changes so "out for delivery" picks up its start time.
  }, [orderId, status]);

  const hasPoints = Boolean(data?.store && data?.customer);
  useEffect(() => {
    if (!hasPoints) return;
    const controller = new AbortController();
    fetchRoute(data.store, data.customer, controller.signal)
      .then(setRoute)
      .catch(() => {});
    return () => controller.abort();
  }, [hasPoints, data]);

  const outForDelivery = status === "out_for_delivery";
  const startedAt = useMemo(
    () => (data?.outForDeliverySince ? new Date(data.outForDeliverySince).getTime() : Date.now()),
    [data]
  );

  // Tick only while the rider is moving.
  useEffect(() => {
    if (!outForDelivery || !route) return;
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [outForDelivery, route]);

  if (status === "cancelled") return null;
  if (error) return <Notice text={error} />;
  if (!data) return <div className="h-64 skeleton rounded-3xl" />;
  if (!data.store) return <Notice text="The shop has not pinned its location yet, so the route map is unavailable for this order." />;
  if (!data.customer) return <Notice text="No delivery pin was added to this order, so the route map is unavailable." />;
  if (!route) {
    return (
      <div className="h-64 rounded-3xl bg-white dark:bg-[#181B20] border border-slate-200/80 dark:border-white/10 flex items-center justify-center text-xs text-slate-500 gap-2">
        <Loader2 size={16} className="animate-spin" /> Finding the road route…
      </div>
    );
  }

  const progress =
    status === "delivered" ? 1
    : outForDelivery ? Math.min(1, ((now - startedAt) / 1000 * SIM_SPEED) / route.duration)
    : 0;
  const rider = pointAlong(route, progress);
  const done = progress >= 1;
  const remainingM = route.distance * (1 - progress);
  const remainingS = route.duration * (1 - progress);

  const headline =
    status === "delivered" || done ? "Delivered to your doorstep"
    : outForDelivery ? `Arriving in about ${fmtMinutes(remainingS)}`
    : status === "shipped" ? "Packed — the rider is about to leave the shop"
    : "The shop is preparing your order";

  const traveled = route.points.slice(0, rider.index + 1).concat([rider.position]);
  const ahead = [rider.position].concat(route.points.slice(rider.index + 1));

  return (
    <div className="bg-white dark:bg-[#181B20] rounded-2xl border border-slate-200/80 dark:border-white/10 overflow-hidden h-full flex flex-col">
      <div className="p-3.5 border-b border-slate-100 dark:border-white/5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <MapPin className="text-[#D9532F] shrink-0" size={16} />
          <span className="text-xs font-bold text-slate-800 dark:text-white truncate">{headline}</span>
        </div>
        {outForDelivery && !done && (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center gap-1 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> En route
          </span>
        )}
      </div>

      <div className="h-72 sm:h-96 lg:h-auto lg:min-h-[26rem] grow w-full relative z-0">
        <MapContainer center={route.points[0]} zoom={14} scrollWheelZoom={false} className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />
          <Fit points={route.points} />
          <Polyline positions={ahead} pathOptions={{ color: "#D9532F", weight: 5, opacity: 0.9, dashArray: route.estimated ? "10 8" : undefined }} />
          <Polyline positions={traveled} pathOptions={{ color: "#9ca3af", weight: 5, opacity: 0.9 }} />
          <Marker position={[data.store.lat, data.store.lng]} icon={pinIcon("🏪", { label: data.store.name, sub: "Partner shop" })} />
          <Marker position={[data.customer.lat, data.customer.lng]} icon={pinIcon("🏠", { bg: "#6b4f3a", label: "Home" })} />
          {(outForDelivery || done) && <Marker position={rider.position} icon={riderIcon} zIndexOffset={1000} />}
        </MapContainer>
        {outForDelivery && !done && (
          <div className="absolute bottom-3 left-3 z-[500] px-3 py-1.5 rounded-xl bg-white/95 text-[#121417] text-xs font-semibold shadow-md">
            🛵 Delivery partner on the way · {formatDistance(remainingM / 1000)} away
          </div>
        )}
      </div>

      <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
        <span>
          {done ? "Trip complete" : `${formatDistance(remainingM / 1000)} to go`} · {data.store.name}
        </span>
        <span>
          {route.estimated ? "Estimated straight-line route. " : "Road route. "}
          Rider movement is a simulation, not live GPS.
        </span>
      </div>
    </div>
  );
}

function Notice({ text }) {
  return (
    <div className="rounded-3xl border border-dashed border-slate-300 dark:border-white/15 p-5 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
      <MapPin size={16} className="shrink-0" /> {text}
    </div>
  );
}

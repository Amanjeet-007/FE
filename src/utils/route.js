// Road routing via the free OSRM servers. These are demo servers (fine for development and low
// traffic); swap the endpoints for a paid/self-hosted router in production.
const ENDPOINTS = [
  "https://routing.openstreetmap.de/routed-car/route/v1/driving",
  "https://router.project-osrm.org/route/v1/driving",
];

const R = 6371000;
const rad = Math.PI / 180;
export function haversineMeters(a, b) {
  const dLat = (b[0] - a[0]) * rad;
  const dLng = (b[1] - a[1]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function withCumulative(points, distance, duration, estimated) {
  const cum = [0];
  for (let i = 1; i < points.length; i++) cum.push(cum[i - 1] + haversineMeters(points[i - 1], points[i]));
  return { points, cum, geomLength: Math.max(1, cum[cum.length - 1]), distance, duration, estimated };
}

/** Returns { points: [[lat,lng]...], cum, distance (m), duration (s), estimated } */
export async function fetchRoute(from, to, signal) {
  const coords = `${from.lng},${from.lat};${to.lng},${to.lat}`;
  for (const base of ENDPOINTS) {
    try {
      const timeout = new AbortController();
      const timer = setTimeout(() => timeout.abort(), 8000);
      const onAbort = () => timeout.abort();
      signal?.addEventListener("abort", onAbort);
      const res = await fetch(`${base}/${coords}?overview=full&geometries=geojson`, { signal: timeout.signal });
      clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
      if (!res.ok) continue;
      const data = await res.json();
      const r = data?.routes?.[0];
      if (data?.code === "Ok" && r?.geometry?.coordinates?.length > 1) {
        return withCumulative(
          r.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
          r.distance,
          r.duration,
          false
        );
      }
    } catch {
      if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    }
  }
  // Router unreachable: straight line, road factor 1.3, ~25 km/h in city traffic.
  const a = [from.lat, from.lng];
  const b = [to.lat, to.lng];
  const road = Math.max(100, haversineMeters(a, b) * 1.3);
  return withCumulative([a, b], road, (road / 1000 / 25) * 3600, true);
}

/** Position and index after travelling `fraction` (0..1) of the route. */
export function pointAlong(route, fraction) {
  const f = Math.min(1, Math.max(0, fraction));
  const target = f * route.geomLength;
  const { points, cum } = route;
  let lo = 0;
  let hi = cum.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (cum[mid] <= target) lo = mid;
    else hi = mid;
  }
  const seg = Math.max(0.001, cum[hi] - cum[lo]);
  const t = Math.min(1, Math.max(0, (target - cum[lo]) / seg));
  return {
    position: [points[lo][0] + (points[hi][0] - points[lo][0]) * t, points[lo][1] + (points[hi][1] - points[lo][1]) * t],
    index: lo,
  };
}

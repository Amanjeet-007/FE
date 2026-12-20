// Small geo helpers. Geocoding uses OpenStreetMap Nominatim (free, ~1 request/second fair use),
// so callers should only search on an explicit action, never on every keystroke.

const NOMINATIM = "https://nominatim.openstreetmap.org";

// Default map centre (New Delhi) when nothing else is known.
export const DEFAULT_CENTER = { lat: 28.6139, lng: 77.209 };

export const isValidLatLng = (lat, lng) =>
  Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;

// ~110 m precision: enough for "X km away", and coarse enough to be safe in URLs and logs.
export const roundCoord = (n) => Math.round(n * 1000) / 1000;

export async function searchPlaces(query, signal) {
  const q = query.trim();
  if (q.length < 3) return [];
  const url = `${NOMINATIM}/search?format=jsonv2&limit=5&addressdetails=0&q=${encodeURIComponent(q)}`;
  const res = await fetch(url, { signal, headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error("Place search is unavailable right now");
  const data = await res.json();
  return data
    .map((p) => ({ label: p.display_name, lat: Number(p.lat), lng: Number(p.lon) }))
    .filter((p) => isValidLatLng(p.lat, p.lng));
}

export async function reversePlace(lat, lng, signal) {
  try {
    const url = `${NOMINATIM}/reverse?format=jsonv2&zoom=17&lat=${lat}&lon=${lng}`;
    const res = await fetch(url, { signal, headers: { Accept: "application/json" } });
    if (!res.ok) return "";
    const data = await res.json();
    return data?.display_name || "";
  } catch {
    return "";
  }
}

export function getCurrentPosition(options = {}) {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("Your browser does not support location"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) =>
        reject(
          new Error(
            err.code === 1
              ? "Location permission was denied"
              : err.code === 3
                ? "Getting your location took too long"
                : "Could not determine your location"
          )
        ),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000, ...options }
    );
  });
}

export function formatDistance(km) {
  if (km === null || km === undefined || !Number.isFinite(km)) return "";
  if (km < 1) return `${Math.max(100, Math.round((km * 1000) / 100) * 100)} m`;
  if (km < 10) return `${km.toFixed(1)} km`;
  return `${Math.round(km)} km`;
}

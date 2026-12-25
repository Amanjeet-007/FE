/* eslint-disable react/prop-types */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { LocateFixed, Search, Loader2, MapPin } from "lucide-react";
import { DEFAULT_CENTER, getCurrentPosition, reversePlace, searchPlaces } from "../../utils/geo";

// Inline pin so we don't depend on Leaflet's default image paths (they break under bundlers).
const pinIcon = L.divIcon({
  className: "",
  iconSize: [32, 42],
  iconAnchor: [16, 42],
  html: `<svg width="32" height="42" viewBox="0 0 32 42" xmlns="http://www.w3.org/2000/svg">
    <path d="M16 0C7.2 0 0 7 0 15.7 0 27 16 42 16 42s16-15 16-26.3C32 7 24.8 0 16 0z" fill="#D9532F"/>
    <circle cx="16" cy="15.5" r="6" fill="#fff"/></svg>`,
});

function ClickToMove({ onPick }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
  return null;
}

function FlyTo({ target }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo([target.lat, target.lng], Math.max(map.getZoom(), 16), { duration: 0.8 });
  }, [target, map]);
  return null;
}

// Fixes the grey-tiles bug when the map mounts inside a container that was just revealed.
function Resize() {
  const map = useMap();
  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 200);
    return () => clearTimeout(t);
  }, [map]);
  return null;
}

/**
 * value: { lat, lng, label } | null     onChange: ({ lat, lng, label }) => void
 * The pin can be dragged, the map clicked, "my location" used, or an address searched.
 */
export default function LocationPicker({ value, onChange, height = 320 }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [flyTarget, setFlyTarget] = useState(null);
  const markerRef = useRef(null);
  const abortRef = useRef(null);

  const center = value ? [value.lat, value.lng] : [DEFAULT_CENTER.lat, DEFAULT_CENTER.lng];

  const commit = useCallback(
    async (lat, lng, label, { fly = false } = {}) => {
      onChange({ lat, lng, label: label || "" });
      if (fly) setFlyTarget({ lat, lng, at: Date.now() });
      if (!label) {
        abortRef.current?.abort();
        const controller = new AbortController();
        abortRef.current = controller;
        const found = await reversePlace(lat, lng, controller.signal);
        if (!controller.signal.aborted && found) onChange({ lat, lng, label: found });
      }
    },
    [onChange]
  );

  useEffect(() => () => abortRef.current?.abort(), []);

  const useMyLocation = async () => {
    setBusy(true);
    setMessage("");
    try {
      const pos = await getCurrentPosition();
      await commit(pos.lat, pos.lng, "", { fly: true });
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  };

  const runSearch = async (e) => {
    e?.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const found = await searchPlaces(query);
      setResults(found);
      if (!found.length) setMessage(query.trim().length < 3 ? "Type at least 3 characters" : "No places found, try a landmark or area name");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  };

  const choose = (place) => {
    setResults([]);
    setQuery(place.label);
    commit(place.lat, place.lng, place.label, { fly: true });
  };

  const dragHandlers = useMemo(
    () => ({
      dragend() {
        const m = markerRef.current;
        if (m) {
          const { lat, lng } = m.getLatLng();
          commit(lat, lng, "");
        }
      },
    }),
    [commit]
  );

  return (
    <div className="space-y-3">
      <form onSubmit={runSearch} className="flex gap-2" role="search">
        <div className="relative grow">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your area, landmark or street"
            aria-label="Search for a place"
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold cursor-pointer disabled:opacity-50"
        >
          Search
        </button>
        <button
          type="button"
          onClick={useMyLocation}
          disabled={busy}
          title="Use my current location"
          aria-label="Use my current location"
          className="px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-[#D9532F] cursor-pointer disabled:opacity-50"
        >
          {busy ? <Loader2 size={16} className="animate-spin" /> : <LocateFixed size={16} />}
        </button>
      </form>

      {results.length > 0 && (
        <ul className="rounded-xl border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden bg-white dark:bg-[#181B20]">
          {results.map((p) => (
            <li key={`${p.lat},${p.lng}`}>
              <button
                type="button"
                onClick={() => choose(p)}
                className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 flex gap-2 cursor-pointer"
              >
                <MapPin size={14} className="shrink-0 mt-0.5 text-[#D9532F]" />
                <span className="line-clamp-2">{p.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {message && <p className="text-xs text-rose-500" role="status">{message}</p>}

      <div
        className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 relative z-0"
        style={{ height }}
        data-testid="location-map"
      >
        <MapContainer center={center} zoom={value ? 16 : 11} scrollWheelZoom className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />
          <Resize />
          <ClickToMove onPick={(lat, lng) => commit(lat, lng, "")} />
          <FlyTo target={flyTarget} />
          {value && (
            <Marker
              position={[value.lat, value.lng]}
              icon={pinIcon}
              draggable
              ref={markerRef}
              eventHandlers={dragHandlers}
            />
          )}
        </MapContainer>
      </div>

      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        {value
          ? <>Pin: <span className="font-semibold">{value.label || `${value.lat.toFixed(5)}, ${value.lng.toFixed(5)}`}</span>. Drag the pin or tap the map to fine-tune.</>
          : "Tap the map, search a place, or use your current location to drop the pin on your shop."}
      </p>
    </div>
  );
}

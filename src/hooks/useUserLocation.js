import { useCallback, useSyncExternalStore } from "react";
import { getCurrentPosition, isValidLatLng, reversePlace, roundCoord } from "../utils/geo";

// The buyer's chosen location lives only in this browser (never stored on the server).
const KEY = "neo_buyer_location";
const MAX_AGE = 24 * 60 * 60 * 1000;

const listeners = new Set();
let snapshot = read();
let statusSnapshot = { loading: false, error: "" };

function read() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "null");
    if (raw && isValidLatLng(raw.lat, raw.lng) && Date.now() - raw.savedAt < MAX_AGE) return raw;
  } catch {
    /* ignore corrupt value */
  }
  return null;
}

function emit() {
  listeners.forEach((l) => l());
}

function setStatus(next) {
  statusSnapshot = { ...next };
  emit();
}

export function setBuyerLocation({ lat, lng, label = "" }) {
  const value = { lat: roundCoord(lat), lng: roundCoord(lng), label, savedAt: Date.now() };
  localStorage.setItem(KEY, JSON.stringify(value));
  snapshot = value;
  emit();
}

export function clearBuyerLocation() {
  localStorage.removeItem(KEY);
  snapshot = null;
  emit();
}

const subscribe = (cb) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

export default function useUserLocation() {
  const location = useSyncExternalStore(subscribe, () => snapshot);
  const state = useSyncExternalStore(subscribe, () => statusSnapshot);

  // Asks the browser for the current position (shows the permission prompt).
  const detect = useCallback(async () => {
    setStatus({ loading: true, error: "" });
    try {
      const pos = await getCurrentPosition();
      setBuyerLocation({ ...pos, label: "Current location" });
      setStatus({ loading: false, error: "" });
      // Fill in a readable place name afterwards, without blocking the search.
      reversePlace(roundCoord(pos.lat), roundCoord(pos.lng)).then((label) => {
        if (label && snapshot) setBuyerLocation({ lat: snapshot.lat, lng: snapshot.lng, label });
      });
      return true;
    } catch (err) {
      setStatus({ loading: false, error: err.message });
      return false;
    }
  }, []);

  const set = useCallback((value) => {
    setBuyerLocation(value);
    setStatus({ loading: false, error: "" });
  }, []);

  return {
    location,
    loading: state.loading,
    error: state.error,
    detect,
    set,
    clear: clearBuyerLocation,
  };
}
